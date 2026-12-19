import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import {
  parseTokenBlocks,
  classifySelector,
  groupDeclarations,
  findParityGaps,
  findTierViolations,
  findDuplicateDeclarations,
  findUnknownVariants,
  inspectTokenSource,
} from '../../scripts/check-token-parity.mjs';

const v6Root = resolve(import.meta.dirname, '../..');

const tokenSource = (body) => `@layer theme, tokens, reset;\n@layer tokens {\n${body}\n}\n`;

const makeRoot = (scss) => {
  const root = mkdtempSync(join(tmpdir(), 'check-token-parity-'));
  mkdirSync(join(root, 'src', 'tokens'), { recursive: true });
  if (scss != null) writeFileSync(join(root, 'src', 'tokens', '_tokens.scss'), scss);
  return root;
};

const runCli = (args = []) => spawnSync(process.execPath, ['scripts/check-token-parity.mjs', ...args], {
  cwd: v6Root,
  encoding: 'utf8',
});

// (a) layer statement, comments and top-level rules are not token blocks.
test('parseTokenBlocks ignores the @layer statement, comments and top-level rules', () => {
  const source = `@layer theme, tokens, reset;
@layer tokens {
  /* --ghost: 1; */
  // --ghost-line: 2;
  :root { --real: 1; }
}
.outside { --ignored: 2; }`;
  assert.deepEqual(parseTokenBlocks(source), [
    { selector: ':root', declarations: [{ name: '--real', value: '1' }] },
  ]);
});

test('parseTokenBlocks returns every inner block of a layer in source order', () => {
  const source = tokenSource(`:root, [data-density="default"] { --h: 1; }
[data-density="compact"] { --h: 2; }
[data-density="comfortable"] { --h: 3; }`);
  assert.deepEqual(parseTokenBlocks(source).map((block) => block.selector), [
    ':root, [data-density="default"]',
    '[data-density="compact"]',
    '[data-density="comfortable"]',
  ]);
});

// (b) same-line declarations split; a parenthesised value stays whole.
test('parseTokenBlocks splits one-line declarations and keeps rgba values whole', () => {
  const [block] = parseTokenBlocks(tokenSource(':root { --a: 1; --b: 2; --overlay: rgba(22,20,19,0.55); }'));
  assert.deepEqual(block.declarations, [
    { name: '--a', value: '1' },
    { name: '--b', value: '2' },
    { name: '--overlay', value: 'rgba(22,20,19,0.55)' },
  ]);
});

test('parseTokenBlocks keeps a final declaration without a trailing semicolon', () => {
  const [block] = parseTokenBlocks(tokenSource(':root { --x: 1; --y: 2 }'));
  assert.deepEqual(block.declarations, [
    { name: '--x', value: '1' },
    { name: '--y', value: '2' },
  ]);
});

// (c) permissive charset: unusual names are captured, never skipped.
test('parseTokenBlocks captures a name outside the generator charset', () => {
  const [block] = parseTokenBlocks(tokenSource(':root { --My_token: 1px; }'));
  assert.deepEqual(block.declarations, [{ name: '--My_token', value: '1px' }]);
});

test('parseTokenBlocks throws on an unterminated token block', () => {
  assert.throws(() => parseTokenBlocks('@layer tokens { :root { --x: 1;'), /unterminated token block/);
});

// (d) selector classification.
test('classifySelector maps matrix selectors to groups and variants', () => {
  assert.deepEqual(classifySelector(':root, [data-theme="light"]'), { group: 'theme', variants: ['light'] });
  assert.deepEqual(classifySelector('[data-density="compact"]'), { group: 'density', variants: ['compact'] });
  assert.deepEqual(classifySelector(':root'), { group: 'primitive', variants: [] });
  assert.deepEqual(classifySelector('[data-theme="dark"] [data-density="compact"]'), {
    group: 'mixed',
    variants: ['dark', 'compact'],
  });
});

test('classifySelector does not call an independent comma list mixed', () => {
  const { group, variants } = classifySelector('[data-theme="light"], [data-density="default"]');
  assert.notEqual(group, 'mixed');
  assert.deepEqual(variants, ['light', 'default']);
});

// (e) per-variant declaration counts.
test('groupDeclarations keeps per-variant declaration counts', () => {
  const groups = groupDeclarations(parseTokenBlocks(tokenSource(`
:root, [data-theme="light"] { --shared: 1; --accent: 1; }
[data-theme="dark"] { --shared: 2; --accent: 3; --accent: 4; }
`)));
  assert.equal(groups.primitive.size, 0);
  assert.deepEqual([...groups.theme.keys()], ['light', 'dark']);
  assert.equal(groups.theme.get('dark').get('--accent'), 2);
  assert.equal(groups.theme.get('light').get('--shared'), 1);
});

test('groupDeclarations counts plain :root blocks in the primitive tier', () => {
  const groups = groupDeclarations(parseTokenBlocks(tokenSource(':root { --p: 1; }\n:root { --p: 2; }')));
  assert.equal(groups.primitive.get('--p'), 2);
});

// (f) parity, theme and density, exact message grammar.
test('findParityGaps prints the exact theme line when dark drops a light token', () => {
  const groups = groupDeclarations(parseTokenBlocks(tokenSource(`
:root, [data-theme="light"] { --text-code: #8a3f00; --text-primary: #111; }
[data-theme="dark"] { --text-primary: #eee; }
`)));
  assert.deepEqual(findParityGaps(groups.theme, 'theme'), [
    '[data-theme="dark"]: missing --text-code (declared in light)',
  ]);
});

test('findParityGaps prints the exact density line', () => {
  const groups = groupDeclarations(parseTokenBlocks(tokenSource(`
:root, [data-density="default"] { --control-height: 2.75rem; --pad-card: 1rem; }
[data-density="comfortable"] { --pad-card: 1.5rem; }
`)));
  assert.deepEqual(findParityGaps(groups.density, 'density'), [
    '[data-density="comfortable"]: missing --control-height (declared in default)',
  ]);
});

// (g) symmetry: a token only in dark is reported missing in light.
test('findParityGaps is symmetric', () => {
  const groups = groupDeclarations(parseTokenBlocks(tokenSource(`
[data-theme="light"] { --shared: 1; }
[data-theme="dark"] { --shared: 2; --only-dark: 3; }
`)));
  assert.deepEqual(findParityGaps(groups.theme, 'theme'), [
    '[data-theme="light"]: missing --only-dark (declared in dark)',
  ]);
});

// (h) primitive redefined in a themed (and density) block.
test('findTierViolations prints the exact line for a primitive redefined in dark', () => {
  const groups = groupDeclarations(parseTokenBlocks(tokenSource(`
:root { --orange-5: #ff7700; }
[data-theme="dark"] { --orange-5: #f70; }
`)));
  assert.deepEqual(findTierViolations(groups.primitive, groups), [
    '[data-theme="dark"]: --orange-5 is a primitive redefined in a themed block',
  ]);
});

test('findTierViolations also guards density blocks', () => {
  const groups = groupDeclarations(parseTokenBlocks(tokenSource(`
:root { --orange-5: #ff7700; }
[data-density="compact"] { --orange-5: #f70; }
`)));
  assert.deepEqual(findTierViolations(groups.primitive, groups), [
    '[data-density="compact"]: --orange-5 is a primitive redefined in a density block',
  ]);
});

// (i) duplicate declarations in one variant, and in the primitive tier.
test('findDuplicateDeclarations reports a variant duplicate and a primitive duplicate', () => {
  const groups = groupDeclarations(parseTokenBlocks(tokenSource(`
:root { --x: 1; }
:root { --x: 2; }
[data-theme="dark"] { --accent: 1; --accent: 2; }
`)));
  assert.deepEqual(findDuplicateDeclarations(groups), [
    '[data-theme="dark"]: --accent declared 2 times',
    '[primitive]: --x declared 2 times',
  ]);
});

// (j) unknown values and a truly mixed selector.
test('findUnknownVariants reports unknown theme/density values and the mixed selector', () => {
  const groups = groupDeclarations(parseTokenBlocks(tokenSource(`
:root, [data-theme="light"] { --x: 1; }
[data-theme="dark"] { --x: 1; }
:root, [data-density="default"] { --y: 1; }
[data-density="compact"] { --y: 1; }
[data-density="comfortable"] { --y: 1; }
[data-theme="drak"] { --x: 1; }
[data-density="tight"] { --y: 1; }
[data-theme="dark"] [data-density="compact"] { --z: 1; }
`)));
  assert.deepEqual(findUnknownVariants(groups), [
    '[data-density="tight"]: unknown density value "tight" (expected comfortable, compact, default)',
    '[data-theme="dark"] [data-density="compact"]: selector mixes theme and density',
    '[data-theme="drak"]: unknown theme value "drak" (expected dark, light)',
  ]);
});

// (o) a documented variant that disappears is a violation, not "no gaps".
test('findUnknownVariants reports a documented variant with no token block', () => {
  const groups = groupDeclarations(parseTokenBlocks(tokenSource(`
:root, [data-theme="light"] { --x: 1; }
:root, [data-density="default"] { --y: 1; }
[data-density="compact"] { --y: 1; }
[data-density="comfortable"] { --y: 1; }
`)));
  assert.ok(findUnknownVariants(groups).includes('[data-theme="dark"]: missing variant (no token block)'));
});

// (k) the real token source is clean and covers the documented matrix.
test('inspectTokenSource is clean on the real token source', () => {
  const source = readFileSync(join(v6Root, 'src', 'tokens', '_tokens.scss'), 'utf8');
  const { violations, summary } = inspectTokenSource(source);
  assert.deepEqual(violations, []);
  assert.equal(summary.themes, 2);
  assert.equal(summary.densities, 3);
  assert.ok(summary.themeTokens > 0);
  assert.ok(summary.densityTokens > 0);
});

// (l) the CLI succeeds on the real tree.
test('CLI succeeds on the real tree', () => {
  const result = runCli();
  assert.equal(result.status, 0);
  assert.match(result.stdout, /no gaps/);
  assert.equal(result.stderr, '');
});

// (m) the CLI fails on a fixture tree whose dark theme drops --text-code.
test('CLI exits 1 with the exact parity line for a dropped token', (t) => {
  const root = makeRoot(tokenSource(`
:root, [data-theme="light"] { --text-code: #8a3f00; --text-primary: #111; }
[data-theme="dark"] { --text-primary: #eee; }
:root, [data-density="default"] { --control-height: 1; }
[data-density="compact"] { --control-height: 1; }
[data-density="comfortable"] { --control-height: 1; }
`));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const result = runCli([root]);
  assert.equal(result.status, 1);
  assert.equal(result.stdout.trim(), '[data-theme="dark"]: missing --text-code (declared in light)');
});

// (n) an unreadable root is an operational error on stderr, not a violation.
test('CLI exits 2 on an empty root with the error line on stderr', (t) => {
  const root = makeRoot(null);
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const result = runCli([root]);
  assert.equal(result.status, 2);
  assert.match(result.stderr, /^check-token-parity: /);
  assert.equal(result.stdout, '');
});

test('CLI exits 2 on an unterminated token source', (t) => {
  const root = makeRoot('@layer tokens { :root { --x: 1;');
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const result = runCli([root]);
  assert.equal(result.status, 2);
  assert.match(result.stderr, /^check-token-parity: unterminated token block/);
});

// The documented summary shape, not pinned counts.
test('CLI summary names two themes and three densities', () => {
  const result = runCli();
  assert.match(
    result.stdout,
    /^check-token-parity: \d+ theme tokens x 2 themes, \d+ density tokens x 3 densities; no gaps\r?\n$/,
  );
});
