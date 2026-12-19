// check-import-case.mjs - zero-dependency guard: every relative import in the
// v6 sources must resolve to an on-disk path whose case matches exactly.
// Windows filesystems are case-insensitive, so existsSync cannot prove case:
// the walk below reads real directory entries and compares strings exactly.
//
// Exit codes: 0 = clean, 1 = violations (listed on stdout, one
// `<relative-path>: <specifier> -> <detail>` line each), 2 = operational error
// with a `check-import-case: <message>` line.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, dirname, extname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const SCANNED_DIRS = ['src', 'scripts', 'test'];
const KIND_BY_EXT = {
  '.scss': 'scss',
  '.css': 'scss',
  '.js': 'js',
  '.mjs': 'js',
  '.ts': 'js',
  '.pug': 'pug',
};
const SASS_EXTENSIONS = ['.scss', '.sass', '.css'];
const JS_EXTENSIONS = ['.js', '.mjs', '.ts'];

const SCSS_SPECIFIER = /@(?:use|forward)\s+(?!url\()['"]([^'"]+)['"]/g;
const SCSS_IMPORT = /@import\s+([^;]+)/g;
const SCSS_IMPORT_URL = /url\([^)]*\)|['"]([^'"]+)['"]/g;
const PUG_TARGET = /^\s*(?:include|extends)\s+(\S+)/;

const isRelative = (specifier) => specifier.startsWith('.');

const matches = (source, pattern) => [...source.matchAll(pattern)].map((match) => ({
  index: match.index,
  specifier: match[1],
}));

const collect = (found) => [
  ...new Set(
    found
      .sort((left, right) => left.index - right.index)
      .map(({ specifier }) => specifier)
      .filter(isRelative),
  ),
];

const isWordAt = (source, index, length) =>
  (index === 0 || !/[A-Za-z0-9_$]/.test(source[index - 1]))
  && !/[A-Za-z0-9_$]/.test(source[index + length] ?? '');

const skipTrivia = (source, start) => {
  let i = start;
  while (i < source.length) {
    if (/\s/.test(source[i])) {
      i += 1;
      continue;
    }
    if (source[i] === '/' && source[i + 1] === '/') {
      const end = source.indexOf('\n', i);
      i = end === -1 ? source.length : end + 1;
      continue;
    }
    if (source[i] === '/' && source[i + 1] === '*') {
      const end = source.indexOf('*/', i + 2);
      i = end === -1 ? source.length : end + 2;
      continue;
    }
    break;
  }
  return i;
};

// Reads a quoted literal (or template) starting at `start`; returns its raw
// contents and the index just past the closing quote.
const readString = (source, start) => {
  const quote = source[start];
  if (quote !== '"' && quote !== "'" && quote !== '`') return null;
  let value = '';
  let i = start + 1;
  while (i < source.length) {
    const char = source[i];
    if (char === '\\') {
      value += source[i + 1] ?? '';
      i += 2;
      continue;
    }
    if (char === quote) return { value, end: i + 1 };
    value += char;
    i += 1;
  }
  return null;
};

// Removes SCSS comments without touching quoted strings.
const stripSassComments = (source) => {
  let out = '';
  let i = 0;
  while (i < source.length) {
    const char = source[i];
    if (char === '"' || char === "'") {
      const literal = readString(source, i);
      if (literal) {
        out += source.slice(i, literal.end);
        i = literal.end;
        continue;
      }
    }
    if (char === '/' && source[i + 1] === '/') {
      const end = source.indexOf('\n', i);
      i = end === -1 ? source.length : end;
      continue;
    }
    if (char === '/' && source[i + 1] === '*') {
      const end = source.indexOf('*/', i + 2);
      i = end === -1 ? source.length : end + 2;
      continue;
    }
    out += char;
    i += 1;
  }
  return out;
};

// An interpolated template literal has no static specifier to check.
const readStaticString = (source, start) => {
  const literal = readString(source, start);
  if (!literal) return null;
  if (source[start] === '`' && literal.value.includes('${')) return null;
  return literal;
};

// Finds the specifier of one import/export statement starting after the
// keyword. Strings and comments are skipped, so import-like text inside a
// literal is never reported.
const readSpecifier = (source, start) => {
  let i = skipTrivia(source, start);
  if (source[i] === '.') return null;
  if (source[i] === '(') {
    i = skipTrivia(source, i + 1);
    const dynamic = readStaticString(source, i);
    return dynamic ? { specifier: dynamic.value, end: dynamic.end } : null;
  }
  const direct = readStaticString(source, i);
  if (direct) return { specifier: direct.value, end: direct.end };
  let depth = 0;
  while (i < source.length) {
    const char = source[i];
    if (char === '/' && (source[i + 1] === '/' || source[i + 1] === '*')) {
      i = skipTrivia(source, i);
      continue;
    }
    if (char === '"' || char === "'" || char === '`') {
      const literal = readString(source, i);
      if (!literal) return null;
      i = literal.end;
      continue;
    }
    if (char === '{' || char === '(' || char === '[') {
      depth += 1;
      i += 1;
      continue;
    }
    if (char === '}' || char === ')' || char === ']') {
      depth -= 1;
      i += 1;
      continue;
    }
    if (char === ';' && depth <= 0) return null;
    if (depth <= 0 && source.startsWith('from', i) && isWordAt(source, i, 4)) {
      const target = readStaticString(source, skipTrivia(source, i + 4));
      return target ? { specifier: target.value, end: target.end } : null;
    }
    i += 1;
  }
  return null;
};

const parseJs = (source) => {
  const found = [];
  let i = 0;
  while (i < source.length) {
    const char = source[i];
    if (char === '/' && (source[i + 1] === '/' || source[i + 1] === '*')) {
      i = skipTrivia(source, i);
      continue;
    }
    if (char === '"' || char === "'" || char === '`') {
      const literal = readString(source, i);
      i = literal ? literal.end : i + 1;
      continue;
    }
    const keyword = ['import', 'export'].find(
      (word) => source.startsWith(word, i) && isWordAt(source, i, word.length),
    );
    if (keyword && source[i - 1] !== '.') {
      const parsed = readSpecifier(source, i + keyword.length);
      if (parsed) {
        found.push({ index: i, specifier: parsed.specifier });
        i = parsed.end;
        continue;
      }
    }
    i += 1;
  }
  return collect(found);
};

const parseScss = (source) => {
  const stripped = stripSassComments(source);
  const found = matches(stripped, SCSS_SPECIFIER);
  for (const match of stripped.matchAll(SCSS_IMPORT)) {
    const statementStart = match.index + match[0].length - match[1].length;
    for (const quoted of match[1].matchAll(SCSS_IMPORT_URL)) {
      if (quoted[1]) found.push({ index: statementStart + quoted.index, specifier: quoted[1] });
    }
  }
  return collect(found);
};

const parsePug = (source) => {
  const found = [];
  let commentIndent = null;
  for (const line of source.split(/\r?\n/)) {
    if (line.trim() === '') continue;
    const indent = line.length - line.trimStart().length;
    if (commentIndent !== null) {
      // A comment owns every more-indented line that follows it.
      if (indent > commentIndent) continue;
      commentIndent = null;
    }
    if (line.trimStart().startsWith('//')) {
      commentIndent = indent;
      continue;
    }
    const match = PUG_TARGET.exec(line);
    if (!match) continue;
    const target = match[1];
    // Root-relative targets are not resolved against the importing file.
    if (target.startsWith('/')) continue;
    found.push(target.startsWith('.') ? target : `./${target}`);
  }
  return [...new Set(found)];
};

export const parseSpecifiers = (source, kind) => {
  if (kind === 'scss') return parseScss(source);
  if (kind === 'js') return parseJs(source);
  if (kind === 'pug') return parsePug(source);
  throw new Error(`unknown file kind: ${kind}`);
};

export const candidatePaths = (fromFile, specifier, kind) => {
  const base = resolve(dirname(fromFile), specifier);
  const dir = dirname(base);
  const name = basename(base);
  if (kind === 'scss') {
    const extension = extname(base);
    if (SASS_EXTENSIONS.includes(extension)) return [join(dir, `_${name}`), base];
    return [
      ...SASS_EXTENSIONS.flatMap((ext) => [join(dir, `_${name}${ext}`), join(dir, `${name}${ext}`)]),
      ...SASS_EXTENSIONS.flatMap((ext) => [
        join(base, `_index${ext}`),
        join(base, `index${ext}`),
      ]),
    ];
  }
  if (kind === 'js') {
    if (extname(base) !== '') return [base];
    return [
      base,
      ...JS_EXTENSIONS.map((ext) => `${base}${ext}`),
      ...JS_EXTENSIONS.map((ext) => join(base, `index${ext}`)),
    ];
  }
  if (kind === 'pug') return [base, `${base}.pug`, join(base, 'index.pug')];
  throw new Error(`unknown file kind: ${kind}`);
};

export const verifyPathCase = (root, target, readdir = readdirSync) => {
  const rootAbs = resolve(root);
  const targetAbs = resolve(target);
  const rel = relative(rootAbs, targetAbs);
  if (rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel)) return { status: 'outside' };
  const segments = rel === '' ? [] : rel.split(sep);
  let current = rootAbs;
  let at = '';
  for (const segment of segments) {
    const entries = readdir(current);
    if (entries.includes(segment)) {
      current = join(current, segment);
      at = at === '' ? segment : `${at}/${segment}`;
      continue;
    }
    const actual = entries.find((entry) => entry.toLowerCase() === segment.toLowerCase());
    if (actual) return { status: 'mismatch', wanted: segment, actual, at };
    return { status: 'missing', at: at === '' ? segment : `${at}/${segment}` };
  }
  return { status: 'ok' };
};

const walk = (dir, extensions) => {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
  return entries
    .sort((left, right) => left.name.localeCompare(right.name))
    .flatMap((entry) => {
      const full = resolve(dir, entry.name);
      if (entry.isDirectory()) return walk(full, extensions);
      return extensions.includes(extname(entry.name)) ? [full] : [];
    });
};

const toPosix = (path) => path.split(sep).join('/');

const checkFile = (root, file, violations) => {
  const kind = KIND_BY_EXT[extname(file)];
  const source = readFileSync(file, 'utf8');
  const specifiers = parseSpecifiers(source, kind);
  const display = toPosix(relative(root, file));
  for (const specifier of specifiers) {
    let detail = null;
    let resolved = false;
    for (const candidate of candidatePaths(file, specifier, kind)) {
      const result = verifyPathCase(root, candidate);
      if (result.status === 'ok') {
        // A bare directory is not a resolved module; keep trying index files.
        if (statSync(candidate).isDirectory()) continue;
        resolved = true;
        break;
      }
      if (result.status === 'mismatch') {
        detail = `mismatch: ${result.wanted} != ${result.actual} at ${result.at}`;
        break;
      }
      if (result.status === 'outside') {
        detail = `outside ${root}`;
        break;
      }
    }
    if (!resolved && detail === null) {
      detail = `missing: ${toPosix(relative(root, resolve(dirname(file), specifier)))}`;
    }
    if (detail !== null) violations.push(`${display}: ${specifier} -> ${detail}`);
  }
  return specifiers.length;
};

const main = () => {
  const root = process.argv[2]
    ? resolve(process.argv[2])
    : resolve(import.meta.dirname, '..');
  try {
    if (!statSync(root).isDirectory()) throw new Error(`not a directory: ${root}`);
    const files = SCANNED_DIRS
      .flatMap((dir) => walk(resolve(root, dir), Object.keys(KIND_BY_EXT)))
      .sort();
    const violations = [];
    let imports = 0;
    for (const file of files) imports += checkFile(root, file, violations);
    if (violations.length > 0) {
      for (const violation of violations) console.log(violation);
      process.exitCode = 1;
      return;
    }
    console.log(
      `check-import-case: ${imports} imports across ${files.length} files; no case mismatches`,
    );
  } catch (error) {
    console.error(`check-import-case: ${error.message}`);
    process.exitCode = 2;
  }
};

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) main();
