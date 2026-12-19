// check-color-literals.mjs - zero-dependency guard: authored styles and
// templates must reference color tokens, never raw color literals (hex,
// rgb()/rgba(), hsl()/hsla()). Comment stripping is reused from gen-spec.mjs,
// never duplicated here.
//
// Authored scope: src/styles/**/*.{scss,css} and src/pug/**/*.pug, minus the two
// generated files that must display raw token values. src/tokens/_tokens.scss is
// the value truth and stays out of scope.
//
// A literal is reported only inside a declaration segment: the text after the
// first `:` of a segment ending at `;` or `}` (or at a newline in `.pug`; a
// segment ending at `{` is a selector). Pug quoted attribute values are scanned
// too, except the reference attributes href/src/id/for/aria-*/data-*.
//
// Known false positive: a hex-shaped fragment inside url() (e.g. url(#fff)) is
// reported, because the scanner cannot tell it from a color value.
//
// Exit codes: 0 = clean, 1 = literals found (one `<relative-path>: <literal>`
// line each on stdout), 2 = operational error (unreadable root, missing scanned
// dir) with a `check-color-literals: <message>` line on stderr.
import { readFileSync, readdirSync } from 'node:fs';
import { extname, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { stripComments } from './gen-spec.mjs';

export const EXCLUDED_FILES = new Set(['src/styles/_spec-generated.scss', 'src/pug/_generated.pug']);

const EXTENSIONS = new Set(['.scss', '.css', '.pug']);

// Hex needs a non-name boundary after it so `#abcdefg` is not read as `#abcdef`;
// the function form only matches the opening (`rgb(`), case-insensitive.
const colorPattern = () =>
  /#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})(?![0-9a-zA-Z_-])|\b(?:rgba?|hsla?)\(/gi;

const PUG_ATTRIBUTE = /([A-Za-z][A-Za-z0-9_-]*)\s*=\s*(["'])([^"'\n]*)\2/g;

const isReferenceAttribute = (name) => /^(?:href|src|id|for)$/i.test(name) || /^(?:aria|data)-/i.test(name);

// Splits at each terminator, remembering the terminator and the segment start so
// a match index can be mapped back to an offset in the stripped source.
const segments = (source, terminators) => {
  const result = [];
  let start = 0;
  for (let index = 0; index < source.length; index += 1) {
    if (!terminators.includes(source[index])) continue;
    result.push({ text: source.slice(start, index), terminator: source[index], start });
    start = index + 1;
  }
  if (start < source.length) result.push({ text: source.slice(start), terminator: '', start });
  return result;
};

const declarationLiterals = (source, terminators) =>
  segments(source, terminators).flatMap(({ text, terminator, start }) => {
    if (terminator === '{') return []; // a selector, not a declaration
    const colon = text.indexOf(':');
    if (colon === -1) return [];
    const value = text.slice(colon + 1);
    if (!/\S/.test(value)) return [];
    return [...value.matchAll(colorPattern())].map((match) => ({
      literal: match[0],
      index: start + colon + 1 + match.index,
    }));
  });

// Scans non-reference quoted attribute values first, then blanks every value
// (same length) so the declaration rules cannot re-flag a literal through a
// preceding `:` (e.g. `li: a(href="#fade")`).
const pugAttributeLiterals = (source) => {
  const found = [];
  let blanked = source;
  for (const match of source.matchAll(PUG_ATTRIBUTE)) {
    const [full, name, , value] = match;
    const valueStart = match.index + full.length - 1 - value.length;
    if (!isReferenceAttribute(name)) {
      for (const inner of value.matchAll(colorPattern())) {
        found.push({ literal: inner[0], index: valueStart + inner.index });
      }
    }
    blanked = blanked.slice(0, valueStart) + ' '.repeat(value.length) + blanked.slice(valueStart + value.length);
  }
  return { found, blanked };
};

export const collectColorLiterals = (source, kind) => {
  const stripped = stripComments(source);
  const pug = kind === 'pug';
  const { found, blanked } = pug ? pugAttributeLiterals(stripped) : { found: [], blanked: stripped };
  const declarations = declarationLiterals(blanked, pug ? '{};\n' : '{};');
  const seen = new Set();
  return [...found, ...declarations]
    .filter(({ index }) => (seen.has(index) ? false : seen.add(index)))
    .sort((a, b) => a.index - b.index);
};

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = resolve(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return EXTENSIONS.has(extname(entry.name)) ? [full] : [];
  });

const scannedFiles = (root) =>
  ['src/styles', 'src/pug']
    .flatMap((dir) => walk(resolve(root, dir)))
    .map((full) => ({ full, rel: relative(root, full).split(sep).join('/') }))
    .filter(({ rel }) => !EXCLUDED_FILES.has(rel))
    .sort((a, b) => a.rel.localeCompare(b.rel));

const main = () => {
  const root = resolve(process.argv[2] ?? resolve(import.meta.dirname, '..'));
  try {
    const files = scannedFiles(root);
    const violations = files.flatMap(({ full, rel }) =>
      collectColorLiterals(readFileSync(full, 'utf8'), extname(full) === '.pug' ? 'pug' : 'css').map(
        ({ literal }) => `${rel}: ${literal}`,
      ),
    );
    if (violations.length > 0) {
      for (const violation of violations) console.log(violation);
      process.exitCode = 1;
      return;
    }
    console.log(`check-color-literals: ${files.length} files scanned; no raw color literals`);
  } catch (error) {
    console.error(`check-color-literals: ${error.message}`);
    process.exitCode = 2;
  }
};

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) main();
