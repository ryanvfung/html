import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import {
  collectCustomProperties,
  collectVarReferences,
  findUndefinedReferences,
} from '../../scripts/check-token-refs.mjs';

const v6Root = resolve(import.meta.dirname, '../..');

test('flags an undefined var() reference', () => {
  const references = collectVarReferences('.a { color: var(--missing); }');
  assert.deepEqual(findUndefinedReferences(['--known'], references), ['--missing']);
});

test('ignores references inside block and line comments', () => {
  const css = `
    /* var(--ghost-block) */
    .a {
      // var(--ghost-line)
      color: var(--real);
    }
  `;
  assert.deepEqual(collectVarReferences(css), ['--real']);
});

test('accepts a locally declared custom property', () => {
  const css = '.a { --local: red; color: var(--local); }';
  assert.ok(collectCustomProperties(css).includes('--local'));
  assert.deepEqual(findUndefinedReferences(collectCustomProperties(css), collectVarReferences(css)), []);
});

test('accepts var(--x, fallback) when --x is defined', () => {
  const css = ':root { --x: red; } .a { color: var(--x, blue); }';
  assert.deepEqual(findUndefinedReferences(collectCustomProperties(css), collectVarReferences(css)), []);
});

test('flags an undefined reference inside an @theme block', () => {
  const css = '@theme { --color-x: var(--missing); }';
  const definitions = collectCustomProperties(css);
  assert.ok(definitions.includes('--color-x'));
  assert.deepEqual(findUndefinedReferences(definitions, collectVarReferences(css)), ['--missing']);
});

test('reports non-lowercase and underscore names instead of skipping them', () => {
  assert.deepEqual(collectVarReferences('.a { color: var(--Foo); border: var(--my_token); }'), [
    '--Foo',
    '--my_token',
  ]);
});

test('tolerates whitespace inside var()', () => {
  assert.deepEqual(collectVarReferences('.a { color: var( --x ); }'), ['--x']);
});

test('flags a fallback reference whose name is undefined', () => {
  assert.deepEqual(findUndefinedReferences([], collectVarReferences('.a { color: var(--missing, red); }')), [
    '--missing',
  ]);
});

test('CLI succeeds on the real tree', () => {
  const output = execFileSync(process.execPath, ['scripts/check-token-refs.mjs'], {
    cwd: v6Root,
    encoding: 'utf8',
  });
  assert.match(output, /no undefined references/);
});
