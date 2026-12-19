// check-token-parity.mjs - zero-dependency guard: the token source declares the
// same semantic names in every theme and every density, primitives are never
// redefined inside a themed block, a variant never declares a name twice, and
// every selector belongs to the documented theme/density matrix.
//
// Comment stripping is reused from gen-spec.mjs, never duplicated here.
//
// Exit codes: 0 = clean (one summary line), 1 = violations (one
// `<selector>: <detail>` line each on stdout), 2 = operational error (missing
// root, malformed token source) with a `check-token-parity: <message>` line on
// stderr.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { stripComments } from './gen-spec.mjs';

// The documented matrix (DESIGN.md § Matrix). Adding a variant means editing
// both this list and the design deliberately.
export const KNOWN_VARIANTS = {
  theme: ['light', 'dark'],
  density: ['default', 'compact', 'comfortable'],
};

// Permissive on purpose: a name outside the token parser's charset must still
// be compared and reported, never silently skipped (same principle as
// check-token-refs).
const DECLARATION = /^(--[A-Za-z0-9_-]+)\s*:\s*([\s\S]+)$/;
const THEME_VALUE = /\[data-theme\s*=\s*["']([^"']+)["']\]/;
const DENSITY_VALUE = /\[data-density\s*=\s*["']([^"']+)["']\]/;

const normalizeSelector = (selector) => selector.trim().replace(/\s+/g, ' ');

export const splitSelectorMembers = (selector) => normalizeSelector(selector)
  .split(',')
  .map((member) => member.trim())
  .filter(Boolean);

// Walk the token source brace by brace. Only blocks opened inside an `@layer`
// wrapper are token blocks: the `@layer theme, tokens, ...;` statement and
// top-level rules are ignored. An opened `{` with no matching `}` is an
// operational error, never silently truncated.
export const parseTokenBlocks = (source) => {
  const css = stripComments(source);
  const blocks = [];
  const stack = [];
  let buffer = '';
  for (const char of css) {
    if (char === '{') {
      const selector = normalizeSelector(buffer);
      const insideLayer = stack.some((entry) => entry.kind === 'layer');
      const kind = selector.startsWith('@layer') ? 'layer' : selector.startsWith('@') ? 'wrapper' : 'block';
      stack.push({ kind, selector, declarations: [], insideLayer });
      buffer = '';
    } else if (char === '}') {
      const entry = stack.pop();
      if (!entry) throw new Error('unbalanced "}" in token source');
      if (entry.kind === 'block' && entry.insideLayer) {
        // A final declaration may omit its trailing `;` (valid CSS): keep it.
        const statement = buffer.trim();
        const match = statement ? DECLARATION.exec(statement) : null;
        if (match) entry.declarations.push({ name: match[1], value: match[2].trim() });
        blocks.push({ selector: entry.selector, declarations: entry.declarations });
      }
      buffer = '';
    } else if (char === ';') {
      const statement = buffer.trim();
      buffer = '';
      const top = stack[stack.length - 1];
      if (top?.kind === 'block') {
        const match = DECLARATION.exec(statement);
        if (match) top.declarations.push({ name: match[1], value: match[2].trim() });
      }
    } else {
      buffer += char;
    }
  }
  if (stack.length > 0) {
    throw new Error(`unterminated token block: ${stack[stack.length - 1].selector}`);
  }
  return blocks;
};

// Classify one selector. Member-wise: a `mixed` member is one that carries both
// a theme and a density value (`[data-theme="dark"] [data-density="compact"]`);
// a comma list of independent members is not mixed. `:root` is the primitive
// tier only when the block names no variant (in `:root, [data-theme="light"]`
// it is the default selector, not a second variant).
export const classifySelector = (selector) => {
  const variants = [];
  const groups = new Set();
  let mixed = false;
  for (const member of splitSelectorMembers(selector)) {
    const theme = THEME_VALUE.exec(member);
    const density = DENSITY_VALUE.exec(member);
    if (theme && density) {
      mixed = true;
      variants.push(theme[1], density[1]);
    } else if (theme) {
      variants.push(theme[1]);
      groups.add('theme');
    } else if (density) {
      variants.push(density[1]);
      groups.add('density');
    } else if (member === ':root') {
      groups.add('primitive');
    }
    // A member naming no variant and not :root is an unknown selector; it is
    // not part of the documented matrix model and is left alone here.
  }
  // A comma list of independent members is not mixed (only a member that
  // carries both values is); its group is the first non-primitive member's.
  const primary = [...groups].find((group) => group !== 'primitive');
  const group = mixed ? 'mixed' : primary ?? 'primitive';
  return { group, variants };
};

// Aggregate declaration counts per variant. A block's `:root` member counts as
// primitive only when the block names no theme/density variant at all.
export const groupDeclarations = (blocks) => {
  const primitive = new Map();
  const theme = new Map();
  const density = new Map();
  const mixed = [];
  const bump = (map, variant, name) => {
    if (!map.has(variant)) map.set(variant, new Map());
    const names = map.get(variant);
    names.set(name, (names.get(name) ?? 0) + 1);
  };
  for (const block of blocks) {
    const members = splitSelectorMembers(block.selector);
    const variantMembers = members.filter((member) => THEME_VALUE.test(member) || DENSITY_VALUE.test(member));
    if (variantMembers.length === 0) {
      if (members.includes(':root')) {
        for (const { name } of block.declarations) primitive.set(name, (primitive.get(name) ?? 0) + 1);
      }
      continue;
    }
    for (const member of variantMembers) {
      const themeValue = THEME_VALUE.exec(member);
      const densityValue = DENSITY_VALUE.exec(member);
      if (themeValue && densityValue) {
        mixed.push(member);
        continue;
      }
      const map = themeValue ? theme : density;
      const value = themeValue ? themeValue[1] : densityValue[1];
      for (const { name } of block.declarations) bump(map, value, name);
    }
  }
  return { primitive, theme, density, mixed };
};

const attribute = (label, variant) => `[data-${label}="${variant}"]`;

// Every name declared in one variant of a group must exist in all its siblings.
export const findParityGaps = (variants, label) => {
  const union = [...new Set([...variants.values()].flatMap((names) => [...names.keys()]))].sort();
  const lines = [];
  for (const name of union) {
    const sources = [...variants.entries()].filter(([, names]) => names.has(name)).map(([variant]) => variant).sort();
    for (const variant of [...variants.keys()].sort()) {
      if (variants.get(variant).has(name)) continue;
      lines.push(`${attribute(label, variant)}: missing ${name} (declared in ${sources.join(', ')})`);
    }
  }
  return lines.sort();
};

// A primitive must never be redefined by a themed or density block.
export const findTierViolations = (primitives, groups) => {
  const lines = [];
  for (const [label, variants] of [['theme', groups.theme], ['density', groups.density]]) {
    for (const [variant, names] of variants) {
      for (const name of names.keys()) {
        if (!primitives.has(name)) continue;
        const tier = label === 'theme' ? 'themed' : 'density';
        lines.push(`${attribute(label, variant)}: ${name} is a primitive redefined in a ${tier} block`);
      }
    }
  }
  return lines.sort();
};

// A name declared twice in one variant is a conflict, in the primitive tier too.
export const findDuplicateDeclarations = (groups) => {
  const lines = [];
  for (const [name, count] of groups.primitive) {
    if (count > 1) lines.push(`[primitive]: ${name} declared ${count} times`);
  }
  for (const [label, variants] of [['theme', groups.theme], ['density', groups.density]]) {
    for (const [variant, names] of variants) {
      for (const [name, count] of names) {
        if (count > 1) lines.push(`${attribute(label, variant)}: ${name} declared ${count} times`);
      }
    }
  }
  return lines.sort();
};

// Every variant value must be documented, every documented value must exist,
// and no selector may mix the two groups.
export const findUnknownVariants = (groups) => {
  const lines = [];
  for (const [label, variants] of [['theme', groups.theme], ['density', groups.density]]) {
    const known = KNOWN_VARIANTS[label];
    const expected = [...known].sort().join(', ');
    for (const variant of variants.keys()) {
      if (!known.includes(variant)) lines.push(`${attribute(label, variant)}: unknown ${label} value "${variant}" (expected ${expected})`);
    }
    for (const variant of known) {
      if (!variants.has(variant)) lines.push(`${attribute(label, variant)}: missing variant (no token block)`);
    }
  }
  for (const selector of groups.mixed) lines.push(`${selector}: selector mixes theme and density`);
  return lines.sort();
};

// Union of names per group: the summary measures coverage, not one variant.
const unionSize = (variants) => new Set([...variants.values()].flatMap((names) => [...names.keys()])).size;

export const inspectTokenSource = (source) => {
  const groups = groupDeclarations(parseTokenBlocks(source));
  const violations = [
    ...findUnknownVariants(groups),
    ...findTierViolations(groups.primitive, groups),
    ...findDuplicateDeclarations(groups),
    ...findParityGaps(groups.theme, 'theme'),
    ...findParityGaps(groups.density, 'density'),
  ].sort();
  return {
    violations,
    summary: {
      themeTokens: unionSize(groups.theme),
      themes: groups.theme.size,
      densityTokens: unionSize(groups.density),
      densities: groups.density.size,
    },
  };
};

const main = () => {
  const root = process.argv[2] ? resolve(process.argv[2]) : resolve(import.meta.dirname, '..');
  try {
    const source = readFileSync(resolve(root, 'src/tokens/_tokens.scss'), 'utf8');
    const { violations, summary } = inspectTokenSource(source);
    if (violations.length > 0) {
      for (const violation of violations) console.log(violation);
      process.exitCode = 1;
      return;
    }
    console.log(
      `check-token-parity: ${summary.themeTokens} theme tokens x ${summary.themes} themes, `
      + `${summary.densityTokens} density tokens x ${summary.densities} densities; no gaps`,
    );
  } catch (error) {
    console.error(`check-token-parity: ${error.message}`);
    process.exitCode = 2;
  }
};

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) main();
