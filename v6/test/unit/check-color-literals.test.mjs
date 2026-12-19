import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { collectColorLiterals, EXCLUDED_FILES } from '../../scripts/check-color-literals.mjs';

const v6Root = resolve(import.meta.dirname, '../..');

// Both scanned dirs always exist, so only an explicitly bare root exercises the
// missing-dir exit 2 case (k).
const makeRoot = (files) => {
  const root = mkdtempSync(join(tmpdir(), 'color-literals-'));
  mkdirSync(join(root, 'src/styles'), { recursive: true });
  mkdirSync(join(root, 'src/pug'), { recursive: true });
  for (const [rel, content] of Object.entries(files)) {
    const full = join(root, rel);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, content);
  }
  return root;
};

const runCli = (root) =>
  spawnSync(process.execPath, ['scripts/check-color-literals.mjs', ...(root ? [root] : [])], {
    cwd: v6Root,
    encoding: 'utf8',
  });

const literals = (source, kind = 'css') => collectColorLiterals(source, kind).map(({ literal }) => literal);

test('(a) flags hex literals in declaration values', () => {
  const source = '.a { color: #fff; border-color: #f60; background: #331800; outline-color: #11223344; }';
  assert.deepEqual(literals(source), ['#fff', '#f60', '#331800', '#11223344']);
});

test('(b) flags rgb/rgba/hsl/hsla function forms case-insensitively', () => {
  const source = '.a { a: rgb(1,2,3); b: rgba(1,2,3,.4); c: hsl(1,2%,3%); d: hsla(1,2%,3%,.4); e: RGB(1,2,3); }';
  assert.deepEqual(literals(source), ['rgb(', 'rgba(', 'hsl(', 'hsla(', 'RGB(']);
});

test('(c) ignores literals inside block and line comments', () => {
  const source = '/* color: #fff; */\n.a {\n  // color: #000;\n  color: #111;\n}';
  assert.deepEqual(literals(source), ['#111']);
});

test('(d) ignores hex-shaped id selectors', () => {
  assert.deepEqual(literals('#abc { color: red; }\n#fade { color: blue; }'), []);
});

test('(e) ignores Pug ids, reference attributes and data-* attributes', () => {
  assert.deepEqual(literals('main#fade\na(href="#fade")\ndiv(data-color="#fff")', 'pug'), []);
});

test('(f) flags Pug style attributes and non-reference attributes', () => {
  assert.deepEqual(literals('div(style="color:#f60")\npath(fill="#fff")', 'pug'), ['#f60', '#fff']);
});

test('(g) flags both declarations on one line', () => {
  assert.deepEqual(literals('.a { color: #111; background: #222; }'), ['#111', '#222']);
});

test('(h) excludes the generated spec files', (t) => {
  assert.ok(EXCLUDED_FILES.has('src/pug/_generated.pug'));
  assert.ok(EXCLUDED_FILES.has('src/styles/_spec-generated.scss'));
  const root = makeRoot({ 'src/styles/_spec-generated.scss': '.sw { --swatch: #fff; }' });
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const result = runCli(root);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /no raw color literals/);
});

test('(i) CLI succeeds on the real tree', () => {
  const result = runCli();
  assert.equal(result.status, 0);
  assert.match(result.stdout, /^check-color-literals: \d+ files scanned; no raw color literals$/m);
  assert.equal(result.stderr, '');
});

test('(j) CLI reports a violation with exit 1', (t) => {
  const root = makeRoot({ 'src/styles/bad.scss': 'color: #fff;' });
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const result = runCli(root);
  assert.equal(result.status, 1);
  assert.equal(result.stdout.trim(), 'src/styles/bad.scss: #fff');
});

test('(k) CLI exits 2 when the scanned dirs are missing', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'color-literals-bare-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const result = runCli(root);
  assert.equal(result.status, 2);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /^check-color-literals: /m);
});

test('(l) flags every literal in a multi-line declaration value', () => {
  const source = '.a {\n  background: linear-gradient(\n    to right,\n    #fff,\n    #000\n  );\n}';
  assert.deepEqual(literals(source), ['#fff', '#000']);
});
