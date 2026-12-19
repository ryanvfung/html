import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import {
  candidatePaths,
  parseSpecifiers,
  verifyPathCase,
} from '../../scripts/check-import-case.mjs';

const v6 = resolve(import.meta.dirname, '../..');
const cli = resolve(v6, 'scripts/check-import-case.mjs');

const makeTree = (files) => {
  const root = mkdtempSync(join(tmpdir(), 'import-case-'));
  for (const [relativePath, content] of Object.entries(files)) {
    const full = resolve(root, relativePath);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, content);
  }
  return root;
};

const runCli = (args, cwd = v6) =>
  spawnSync(process.execPath, [cli, ...args], { cwd, encoding: 'utf8' });

const fakeReaddir = (root, entries) => {
  const norm = (path) => path.split(sep).join('/');
  const table = Object.fromEntries(
    Object.entries(entries).map(([path, names]) => [norm(resolve(root, path)), names]),
  );
  return (dir) => table[norm(dir)] ?? [];
};

test('scss: parses @use/@forward/@import, ignores bare packages and url()', () => {
  const source = `
@use 'tailwindcss';
@use './tokens';
@use './tokens';
@import url('./ignored.css');
@forward "./mixins";
`;
  assert.deepEqual(parseSpecifiers(source, 'scss'), ['./tokens', './mixins']);
});

test('scss: ignores commented-out directives', () => {
  const source = `
// @use './line-comment';
/* @forward './block-comment'; */
@use './real';
`;
  assert.deepEqual(parseSpecifiers(source, 'scss'), ['./real']);
});

test('scss: checks every URL in a comma-separated @import', () => {
  assert.deepEqual(
    parseSpecifiers("@import './a', url('./ignored.css'), './b';", 'scss'),
    ['./a', './b'],
  );
});

test('js: parses static, side-effect, multi-line, dynamic and export-from imports', () => {
  const source = `
import x from './static.js';
import './side-effect.js';
import {
  a,
  b
} from './multi.js';
const y = await import('./dynamic.js');
export { z } from './re-export.js';
import fs from 'node:fs';
import pkg from 'pkg';
`;
  assert.deepEqual(parseSpecifiers(source, 'js'), [
    './static.js',
    './side-effect.js',
    './multi.js',
    './dynamic.js',
    './re-export.js',
  ]);
});

test('js: skips interpolated template literals but keeps static ones', () => {
  const source = `
const a = await import(\`./\${name}.js\`);
const b = await import(\`./static.js\`);
`;
  assert.deepEqual(parseSpecifiers(source, 'js'), ['./static.js']);
});

test('pug: parses include/extends and normalizes bare targets to ./', () => {
  const source = `
include ./partial.pug
extends layout
include /absolute.pug
`;
  assert.deepEqual(parseSpecifiers(source, 'pug'), ['./partial.pug', './layout']);
  assert.deepEqual(parseSpecifiers('include partial.pug', 'pug'), ['./partial.pug']);
});

test('pug: ignores include/extends inside comment blocks', () => {
  const source = `
//- unbuffered
  include ./disabled.pug
// buffered
  extends ./layout
include ./real.pug
`;
  assert.deepEqual(parseSpecifiers(source, 'pug'), ['./real.pug']);
});

test('candidatePaths: scss tokens partial resolves first', () => {
  const candidates = candidatePaths(resolve('src/styles/index.scss'), '../tokens/tokens', 'scss');
  assert.equal(candidates[0], resolve('src/tokens/_tokens.scss'));
});

test('candidatePaths: scss generated partial resolves', () => {
  const candidates = candidatePaths(resolve('src/styles/index.scss'), './spec-generated', 'scss');
  assert.equal(candidates[0], resolve('src/styles/_spec-generated.scss'));
});

test('candidatePaths: js extensionless prefers <name>.js before index.js', () => {
  const candidates = candidatePaths(resolve('src/js/app.js'), './util', 'js');
  assert.equal(candidates[0], resolve('src/js/util'));
  assert.ok(
    candidates.indexOf(resolve('src/js/util.js'))
      < candidates.indexOf(resolve('src/js/util/index.js')),
  );
});

test('candidatePaths: pug include partial resolves to partial.pug', () => {
  const candidates = candidatePaths(resolve('src/pug/page.pug'), 'partial', 'pug');
  assert.equal(candidates[1], resolve('src/pug/partial.pug'));
});

test('verifyPathCase: ok on an injected exact-case tree', () => {
  const root = resolve(tmpdir(), 'import-case-fake-ok');
  const readdir = fakeReaddir(root, {
    '.': ['src'],
    src: ['styles'],
    'src/styles': ['index.scss'],
  });
  assert.deepEqual(
    verifyPathCase(root, resolve(root, 'src/styles/index.scss'), readdir),
    { status: 'ok' },
  );
});

test('verifyPathCase: Components vs components is a mismatch', () => {
  const root = resolve(tmpdir(), 'import-case-fake-mismatch');
  const readdir = fakeReaddir(root, {
    '.': ['src'],
    src: ['styles'],
    'src/styles': ['Components'],
    'src/styles/Components': ['button.scss'],
  });
  assert.deepEqual(
    verifyPathCase(root, resolve(root, 'src/styles/components/button.scss'), readdir),
    { status: 'mismatch', wanted: 'components', actual: 'Components', at: 'src/styles' },
  );
});

test('verifyPathCase: missing segment reports the missing path', () => {
  const root = resolve(tmpdir(), 'import-case-fake-missing');
  const readdir = fakeReaddir(root, { '.': ['src'], src: [] });
  assert.deepEqual(
    verifyPathCase(root, resolve(root, 'src/nope.scss'), readdir),
    { status: 'missing', at: 'src/nope.scss' },
  );
});

test('verifyPathCase: target escaping root is outside', () => {
  const root = resolve(tmpdir(), 'import-case-fake-outside');
  assert.deepEqual(verifyPathCase(root, resolve(root, '..', 'escape.scss')), { status: 'outside' });
});

test('verifyPathCase: a segment starting with dots is not outside', () => {
  const root = resolve(tmpdir(), 'import-case-fake-dotdot');
  const readdir = fakeReaddir(root, { '.': ['..data'], '..data': ['file.scss'] });
  assert.deepEqual(
    verifyPathCase(root, resolve(root, '..data/file.scss'), readdir),
    { status: 'ok' },
  );
});

test('cli: the real tree has no case mismatches', () => {
  const result = runCli([]);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /no case mismatches/);
});

test('cli: a Components import against components/ exits 1 with a mismatch line', () => {
  const root = makeTree({
    'src/styles/index.scss': "@use './Components/button';\n",
    'src/styles/components/button.scss': '',
  });
  try {
    const result = runCli([root]);
    assert.equal(result.status, 1);
    assert.match(result.stdout, /mismatch: Components != components at /);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('cli: a missing first candidate continues to the ok one', () => {
  const root = makeTree({
    'src/styles/index.scss': "@use './reset';\n",
    'src/styles/reset.scss': '',
  });
  try {
    const result = runCli([root]);
    assert.equal(result.status, 0, result.stdout);
    assert.match(result.stdout, /no case mismatches/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('cli: a directory without an index is unresolved, a directory with index.js resolves', () => {
  const withoutIndex = makeTree({
    'src/js/app.js': "import './components';\n",
    'src/js/components/notes.txt': '',
  });
  try {
    const result = runCli([withoutIndex]);
    assert.equal(result.status, 1, result.stdout);
    assert.match(result.stdout, /missing: /);
  } finally {
    rmSync(withoutIndex, { recursive: true, force: true });
  }
  const withIndex = makeTree({
    'src/js/app.js': "import './components';\n",
    'src/js/components/index.js': '',
  });
  try {
    const result = runCli([withIndex]);
    assert.equal(result.status, 0, result.stdout);
  } finally {
    rmSync(withIndex, { recursive: true, force: true });
  }
});

test('cli: an unresolved import exits 1 with a missing line', () => {
  const root = makeTree({ 'src/styles/index.scss': "@use './nope';\n" });
  try {
    const result = runCli([root]);
    assert.equal(result.status, 1);
    assert.match(result.stdout, /missing: /);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('cli: an import escaping the root exits 1 with an outside line', () => {
  const root = makeTree({ 'src/styles/index.scss': "@use '../../../outside';\n" });
  try {
    const result = runCli([root]);
    assert.equal(result.status, 1);
    assert.match(result.stdout, /-> outside /);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('cli: a nonexistent root exits 2 with an operational error line', () => {
  const result = runCli(['does-not-exist']);
  assert.equal(result.status, 2);
  assert.match(result.stderr, /^check-import-case: /m);
});
