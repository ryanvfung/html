# Token Parity Guard Implementation Plan

**Goal:** Add a zero-dependency token-parity guard that (1) parses the token source into selector blocks and classifies them as primitives, theme values or density values, (2) flags a semantic token declared in one theme but not another (same for densities), (3) flags a primitive redefined inside a themed block and a token declared twice in one variant, (4) rejects theme/density selectors outside the documented matrix, (5) is unit-tested, (6) is wired into `npm run check:parity` and `verify`, and (7) is documented in the v6 README.

**Architecture:** One Node ESM script at `v6/scripts/check-token-parity.mjs`. `parseTokenBlocks(source)` walks the `@layer tokens` wrappers and returns `{ selector, declarations }` per token block; `classifySelector(selector)` maps a selector to `{ group: 'primitive' | 'theme' | 'density' | 'mixed', variants }`; `groupDeclarations(blocks)` aggregates names per variant with declaration counts; four pure rule functions (`findParityGaps`, `findTierViolations`, `findDuplicateDeclarations`, `findUnknownVariants`) return sorted violation lines; `inspectTokenSource(source)` composes them into `{ violations, summary }`. The CLI takes an optional root, prints one summary line on success or one `<selector>: <detail>` line per violation, and uses exit codes 0/1/2.

Data flow:

```
src/tokens/_tokens.scss
  → parseTokenBlocks      (layer-aware block walk)
  → classifySelector      (primitive | theme | density | mixed)
  → groupDeclarations     (variant → name → declaration count)
      ├─ findParityGaps           missing name in a sibling variant
      ├─ findTierViolations       primitive shadowed by a themed block
      ├─ findDuplicateDeclarations name declared twice in one variant
      └─ findUnknownVariants      selector outside the matrix / mixed
  → inspectTokenSource → CLI (0 clean | 1 violations | 2 error)
```

**Spec:** prompt-only (docs/designs: `20261101-pyrocarbon-v6-design.md` § 4 Token architecture consulted - it delegates the persistent token contract to `v6/DESIGN.md` § 6.1; the design contract is `v6/DESIGN.md` § Token philosophy and § Matrix)

**Assumptions:**
- Node ≥ 22 is available (measured v24.15.0) so `node:test`, `import.meta.dirname` and ESM `.mjs` files work.
- `v6/node_modules` is absent in this checkout, so verification uses dependency-free commands only; the `verify` chain itself cannot run here (Vite/Playwright gates).
- `src/tokens/_tokens.scss` is the only source of theme/density token blocks (a grep of `data-theme`/`data-density` over v6 sources shows token declarations only here; the other matches are JS/test attribute selectors, and `dist/` is generated and out of scope).
- The documented matrix is themes `light`, `dark` and densities `default`, `compact`, `comfortable` (`v6/DESIGN.md` § Matrix); `KNOWN_VARIANTS` in the script is the single code-side list, and adding a variant means editing both deliberately.
- A **variant** is one value of a group: a theme value or a density value. A block whose selector names a theme/density value belongs to that variant; `:root` alone is the primitive tier (the `:root` part of `:root, [data-theme="light"]` is the default selector, not a second variant).
- Token names are matched permissively (`--[A-Za-z0-9_-]+`), so a name outside the generator's charset is compared and reported, never silently skipped (same principle as `check-token-refs`).
- The summary reports the union of names per group, so it measures coverage, not one variant's list.
- deferred: none.

**Global Constraints:**
- Node built-ins only (`node:fs`, `node:path`, `node:url`, `node:test`, `node:assert/strict`, `node:child_process`, `node:os`); no new dependencies, no network.
- Exit contract: clean → exit 0 and exactly one `check-token-parity: <T> theme tokens x <N> themes, <D> density tokens x <M> densities; no gaps` line; violations → exit 1 and one `<normalized-selector>: <detail>` line each, sorted, no summary; operational error → exit 2 with `check-token-parity: <message>` on stderr. An unterminated token block (an opened `{` with no matching `}`) is an operational error (exit 2), never silently truncated.
- Message grammar: parity `[data-theme="dark"]: missing --text-code (declared in light)` (multiple sources comma-joined, sorted); tier `[data-theme="dark"]: --orange-5 is a primitive redefined in a themed block`; duplicate `[data-theme="dark"]: --accent declared 2 times` (the primitive tier prints `[primitive]: <name> declared 2 times`); unknown `[data-theme="drak"]: unknown theme value "drak" (expected dark, light)` / density analogous; mixed `[data-theme="dark"] [data-density="compact"]: selector mixes theme and density`. Variant messages print the canonical attribute selector for the variant (`[data-theme="<value>"]` / `[data-density="<value>"]`), never the raw selector list; the mixed line prints the offending selector with whitespace normalized.
- Do not hand-edit `dist/` or generated artifacts; this feature changes neither (`check-dist` stays green).
- All commands run from `v6/`; PowerShell-native commands only; LF endings.
- Commit format: `docs: <summary> - docs/plans/20261219-html-app-token-parity-guard.md` for the plan; implementation commits use `feat:`/`test:` with the same plan token.

**Size check:** ~4 tasks / ~4 files → single plan

## Requirement coverage

| Goal clause | Owner |
|---|---|
| parses and classifies token blocks | Task 1 |
| theme parity | Task 1 (rule) + Task 2 (fixtures) |
| density parity | Task 1 (rule) + Task 2 (fixtures) |
| primitive redefined in a themed block | Task 1 + Task 2 |
| duplicate declaration in one variant | Task 1 + Task 2 |
| selector outside the documented matrix | Task 1 + Task 2 |
| unit-tested | Task 2 |
| wired into `check:parity` and `verify` | Task 3 |
| documented in the v6 README | Task 4 |

### Task 1: Token-parity guard script

**Files:**
- Create `v6/scripts/check-token-parity.mjs`

**Interfaces:**
- Consumes: `stripComments` from `./gen-spec.mjs`; `node:fs`, `node:path`, `node:url`.
- Produces:
  - `parseTokenBlocks(source) -> Array<{ selector: string, declarations: Array<{ name: string, value: string }> }>` — only blocks opened inside an `@layer` wrapper are returned, in source order; declarations keep source order and whole values (commas, `rgba(...)` intact).
  - `classifySelector(selector) -> { group: 'primitive' | 'theme' | 'density' | 'mixed', variants: string[] }` — variant values in source order; `mixed` when both a theme and a density value appear.
  - `groupDeclarations(blocks) -> { primitive: Map<string, number>, theme: Map<string, Map<string, number>>, density: Map<string, Map<string, number>>, mixed: string[] }`.
  - `findParityGaps(variants, label) -> string[]`, `findTierViolations(primitives, groups) -> string[]`, `findDuplicateDeclarations(groups) -> string[]` (covers the primitive tier and both variant groups), `findUnknownVariants(groups) -> string[]` — `label` is `'theme' | 'density'`; every returned line follows the message grammar in Global Constraints. `findUnknownVariants` also reports every `KNOWN_VARIANTS` value that has no token block as `[data-theme="dark"]: missing variant (no token block)` (density analogous), so a deleted or unrecognized variant cannot pass as "no gaps".
  - `inspectTokenSource(source) -> { violations: string[], summary: { themeTokens: number, themes: number, densityTokens: number, densities: number } }`.
  - CLI `node scripts/check-token-parity.mjs [root]` — `root` defaults to `resolve(import.meta.dirname, '..')`; reads `<root>/src/tokens/_tokens.scss`.

**Delegable:** yes

**Acceptance:**
- [ ] `node --check scripts/check-token-parity.mjs` exits 0 and `node scripts/check-token-parity.mjs` exits 0 printing one line matching `^check-token-parity: \d+ theme tokens x 2 themes, \d+ density tokens x 3 densities; no gaps$` with both token counts > 0 (pre-state: file absent → `Error: Cannot find module ... 'scripts\check-token-parity.mjs'`, exit 1 at 77e4d19 on 2026-12-19; the counts are not pinned, the group shape and positivity are).
- [ ] `node scripts/check-token-parity.mjs does-not-exist` exits 2 and stderr starts with `check-token-parity: ` (pre-state: file absent at 77e4d19 on 2026-12-19).

**Verification:** `node scripts/check-token-parity.mjs` → Expected: exit 0; summary names 2 themes and 3 densities with positive token counts.

### Task 2: Unit tests for the guard

**Files:**
- Create `v6/test/unit/check-token-parity.test.mjs`

**Interfaces:**
- Consumes: `parseTokenBlocks`, `classifySelector`, `groupDeclarations`, `findParityGaps`, `findTierViolations`, `findDuplicateDeclarations`, `findUnknownVariants`, `inspectTokenSource` from Task 1; `node:test`, `node:assert/strict`, `node:child_process`, `node:fs`, `node:os`, `node:path`.

**Delegable:** yes

**Acceptance:**
- [ ] `node --test test/unit/check-token-parity.test.mjs` → `fail 0`, `pass >= 12`; the tests cover (a) `parseTokenBlocks` ignores the `@layer theme, tokens, ...;` statement and comments and returns only inner token blocks; (b) two declarations on one line split while `rgba(22,20,19,0.55)` stays a whole value; (c) a permissive name `--My_token` is captured, not skipped; (d) `classifySelector(':root, [data-theme="light"]')` is theme `light`, `[data-density="compact"]` is density `compact`, `:root` is primitive, a theme+density selector is `mixed`; (e) `groupDeclarations` keeps per-variant declaration counts (a name twice in dark → count 2); (f) `findParityGaps` prints the exact line `[data-theme="dark"]: missing --text-code (declared in light)` when dark drops a light token, and the density analogue `[data-density="comfortable"]: missing --control-height (declared in default)` when the fixture (default + comfortable only) drops a token that default alone declares; (g) parity is symmetric (a token only in dark is reported missing in light); (h) `findTierViolations` prints the exact line when `--orange-5` is redefined in dark; (i) `findDuplicateDeclarations` prints the exact line when dark declares `--accent` twice and `[primitive]: <name> declared 2 times` when two `:root` blocks declare the same name; (j) `findUnknownVariants` prints the exact theme and density lines for `drak`/`tight`, plus the mixed-selector line; (k) `inspectTokenSource` on the real `src/tokens/_tokens.scss` returns `violations: []` with `themes === 2`, `densities === 3` and both token counts > 0; (l) the CLI on the real tree matches `/no gaps/`; (m) the CLI pointed at a temp fixture tree whose token source drops dark's `--text-code` exits 1 printing exactly `[data-theme="dark"]: missing --text-code (declared in light)`; (n) the CLI pointed at an empty temp root exits 2 printing `/check-token-parity: /` on stderr; (o) `findUnknownVariants` reports `[data-theme="dark"]: missing variant (no token block)` when the fixture omits the dark block (pre-state: file absent, command fails at 77e4d19 on 2026-12-19).
- [ ] No regression in the existing suites: `node --test test/unit/*.test.mjs` → `fail 0` and `pass >= 48` (pre-state: pass 36 / fail 0 at 77e4d19 on 2026-12-19).

**Verification:** `node --test test/unit/*.test.mjs` → Expected: `fail 0`, `pass >= 48`.

### Task 3: Wire the guard into npm scripts

**Files:**
- Modify `v6/package.json`

**Interfaces:**
- Produces: `"check:parity": "node scripts/check-token-parity.mjs"`; `verify` contains `npm run check:parity` immediately after `npm run check:imports`. `test:unit` already globs `test/unit/*.test.mjs`, so it picks up the new test file unchanged.

**Delegable:** yes

**Acceptance:**
- [ ] `npm run check:parity` exits 0 printing the summary line (pre-state: `npm error Missing script: "check:parity"` at 77e4d19 on 2026-12-19).
- [ ] `node -e "const s=require('./package.json').scripts; console.log(s['check:parity'], s.verify.includes('npm run check:imports && npm run check:parity'))"` prints `node scripts/check-token-parity.mjs true` (pre-state: `undefined false` at 77e4d19 on 2026-12-19).
- [ ] `npm run test:unit` → `fail 0` and `pass >= 48` (pre-state: pass 36 / fail 0 at 77e4d19 on 2026-12-19).

**Verification:** `npm run check:parity` → Expected: exit 0.

### Task 4: Document the command in the v6 README

**Files:**
- Modify `v6/README.md`

**Interfaces:**
- Produces: one Commands bullet after `check:imports`: `- npm run check:parity — fails when a theme or density value is missing a token, a primitive is redefined in a themed block, or a variant is declared twice` (em dash, matching the neighboring bullets).

**Delegable:** yes

**Acceptance:**
- [ ] `(Select-String -Path README.md -Pattern 'npm run check:parity' | Measure-Object).Count` → `1` (pre-state: `0` at 77e4d19 on 2026-12-19).

**Verification:** `Select-String -Path README.md -Pattern 'check:parity'` → Expected: exactly one matching line in the Commands list.

## Conventions

- Glossary: none needed (variant/parity are local to this guard and defined inline in the plan).
- ADR: none - conditions not met (easily reversible, no surprising trade-off).
