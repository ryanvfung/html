// check-token-refs.mjs - zero-dependency guard: every var(--name) reference in
// the token source and the styles must resolve to a token or to a custom
// property declared somewhere in the scanned sources. Token parsing and comment
// stripping are reused from gen-spec.mjs, never duplicated here.
//
// Exit codes: 0 = clean, 1 = undefined references (listed on stdout, one
// `<relative-path>: <--name>` line each), 2 = operational error (unreadable
// file, malformed token source) with a `check-token-refs: <message>` line.
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, relative, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseTokens, stripComments } from './gen-spec.mjs';

// Permissive on purpose: a name outside the token parser's charset must still be
// captured so it is reported as undefined instead of silently skipped.
const CUSTOM_PROPERTY = /(--[A-Za-z0-9_-]+)\s*:/g;
const VAR_REFERENCE = /var\(\s*(--[^,\s)]+)/g;

export const collectCustomProperties = (css) => [
  ...new Set([...stripComments(css).matchAll(CUSTOM_PROPERTY)].map(([, name]) => name)),
].sort();

export const collectVarReferences = (css) => [
  ...new Set([...stripComments(css).matchAll(VAR_REFERENCE)].map(([, name]) => name)),
].sort();

export const findUndefinedReferences = (definitions, references) => {
  const defined = new Set(definitions);
  return [...new Set(references)].filter((name) => !defined.has(name)).sort();
};

const walkScss = (dir) =>
  readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) => {
      const full = resolve(dir, entry.name);
      if (entry.isDirectory()) return walkScss(full);
      return entry.name.endsWith('.scss') ? [full] : [];
    })
    .sort();

const scannedFiles = (root) => {
  const rel = (full) => relative(root, full).split(sep).join('/');
  return [
    'src/tokens/_tokens.scss',
    'src/tokens/_tailwind-theme.css',
    ...walkScss(resolve(root, 'src/styles')).map(rel),
  ].sort();
};

const main = () => {
  const root = resolve(import.meta.dirname, '..');
  try {
    const tokenSource = readFileSync(resolve(root, 'src/tokens/_tokens.scss'), 'utf8');
    const files = scannedFiles(root);
    const perFile = files.map((file) => {
      const css = readFileSync(resolve(root, file), 'utf8');
      return {
        file,
        references: collectVarReferences(css),
        customProperties: collectCustomProperties(css),
      };
    });
    const definitions = [
      ...parseTokens(tokenSource).map((token) => token.name),
      ...perFile.flatMap(({ customProperties }) => customProperties),
    ];
    // R counts unique reference names, F counts scanned files.
    const references = [...new Set(perFile.flatMap(({ references: names }) => names))];
    const violations = perFile.flatMap(({ file, references: names }) =>
      findUndefinedReferences(definitions, names).map((name) => `${file}: ${name}`));
    if (violations.length > 0) {
      for (const violation of violations) console.log(violation);
      process.exitCode = 1;
      return;
    }
    console.log(
      `check-token-refs: ${references.length} references across ${files.length} files; no undefined references`,
    );
  } catch (error) {
    console.error(`check-token-refs: ${error.message}`);
    process.exitCode = 2;
  }
};

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) main();
