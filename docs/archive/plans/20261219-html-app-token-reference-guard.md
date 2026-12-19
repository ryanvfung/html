# Token-Reference Guard Implementation Plan

**Goal:** Add a zero-dependency token-reference guard that (1) flags any `var(--…)` reference not defined by the token source or a local custom-property definition, (2) is unit-tested, (3) is wired into `npm run check:tokens` and `verify`, and (4) is documented in the v6 README.
**Architecture:** One Node ESM script at `v6/scripts/check-token-refs.mjs` reuses `parseTokens` and `stripComments` from `v6/scripts/gen-spec.mjs`. Definitions = every token name plus every `--name:` declaration in the scanned sources; references = every `var(--name…)`. `findUndefinedReferences` returns the sorted set difference; the CLI exits 1 listing `<relative-path>: <--name>` per undefined reference or exits 0 with one summary line. Scanned sources: `v6/src/tokens/_tokens.scss`, `v6/src/tokens/_tailwind-theme.css`, and `v6/src/styles/**/*.scss`. Unit tests drive the pure functions with inline fixtures plus one CLI integration check; `package.json` and `README.md` wire and document it.
**Spec:** prompt-only
**Assumptions:**
- Node ≥ 22 is available (measured v24.15.0) so `node --test`, `import.meta.dirname`, and ESM `.mjs` files work.
- `v6/node_modules` is absent in this checkout, so verification uses dependency-free commands only (`node`, and `npm run` for a node-only script); Vite/Playwright gates are out of scope for this plan.
- Only source CSS/SCSS is scanned, never compiled `dist/` output.
- A custom property declared anywhere in the scanned sources counts as defined (e.g. `--swatch` in `_spec-generated.scss`), matching cascade reality.
- deferred: none.

**Global Constraints:**
- Node built-ins only (`node:fs`, `node:path`, `node:test`, `node:assert/strict`, `node:child_process`); no new dependencies, no network.
- Reuse `parseTokens` and `stripComments` from `v6/scripts/gen-spec.mjs`; do not duplicate token parsing or comment stripping.
- CLI contract: clean tree → exit 0 and a line containing `no undefined references`; violation → exit 1 and one `<relative-path>: <--name>` line per undefined reference.
- Do not hand-edit `dist/` or generated artifacts; this feature changes neither.
- All commands run from `v6/`; PowerShell-native commands only; LF endings.
- Commit format: `docs: <summary> - docs/plans/20261219-html-app-token-reference-guard.md`.

**Size check:** ~4 tasks / ~4 files → single plan

## Requirement coverage

| Goal clause | Owner |
|---|---|
| flags undefined references | Task 1 (positive run) + Task 2 (negative fixtures) |
| unit-tested | Task 2 |
| wired into `check:tokens` | Task 3 |
| wired into `verify` | Task 3 |
| documented in the v6 README | Task 4 |

### Task 1: Token-reference guard script

**Files:**
- Create `v6/scripts/check-token-refs.mjs`

**Interfaces:**
- Consumes: `parseTokens(source) -> {name, value}[]` from `v6/scripts/gen-spec.mjs`; `node:fs`, `node:path`.
- Produces:
  - `collectCustomProperties(css) -> string[]` — sorted unique `--name` declarations, comments stripped via `stripComments`.
  - `collectVarReferences(css) -> string[]` — sorted unique `--name` inside `var(...)`, comments stripped via `stripComments`.
  - `findUndefinedReferences(definitions, references) -> string[]` — sorted references absent from definitions.
  - CLI `node scripts/check-token-refs.mjs`: root resolved from `import.meta.dirname`; summary format `check-token-refs: <R> references across <F> files; no undefined references`.

**Delegable:** yes

**Acceptance:**
- [ ] Script parses and passes the real tree: `node --check scripts/check-token-refs.mjs` exits 0 and `node scripts/check-token-refs.mjs` exits 0 printing a line containing `no undefined references` (pre-state: file absent → `Could not find 'scripts/check-token-refs.mjs'` at 0762180 on 2026-12-19).
- [ ] The scan is non-empty and covers every source group (token file, `@theme` track, component styles): the summary reports a reference count `R > 0` and a file count `F >= 4` (pre-state: no script at 0762180 on 2026-12-19; anchored on the new output, not an absolute count).

**Verification:** `node scripts/check-token-refs.mjs` → Expected: exit 0; summary contains `no undefined references` and a positive reference count.

### Task 2: Unit tests for the guard

**Files:**
- Create `v6/test/unit/check-token-refs.test.mjs`

**Interfaces:**
- Consumes: `collectCustomProperties`, `collectVarReferences`, `findUndefinedReferences` from Task 1; `node:test`, `node:assert/strict`, `node:child_process`.

**Delegable:** yes

**Acceptance:**
- [ ] `node --test test/unit/check-token-refs.test.mjs` → `fail 0`, `pass >= 5`; fixtures cover (a) undefined `var(--missing)` flagged, (b) references inside `/* */` and `//` comments ignored, (c) a locally declared `--local` accepted, (d) `var(--x, fallback)` accepted when `--x` is defined, (e) `@theme { --color-x: var(--missing); }` flagged, (f) CLI integration `execFileSync(process.execPath, ['scripts/check-token-refs.mjs'])` succeeds on the real tree (pre-state: `Could not find 'test/unit/check-token-refs.test.mjs'`, exit 1 at 0762180 on 2026-12-19).
- [ ] No regression in the generator suite: `node --test test/unit/gen-spec.test.mjs` still prints `pass 4` / `fail 0`, and the combined run moves `PASS: 4 → PASS: >= 9` (pre-state: pass 4 / fail 0, new suite absent → exit 1 at 0762180 on 2026-12-19).

**Verification:** `node --test test/unit/gen-spec.test.mjs test/unit/check-token-refs.test.mjs` → Expected: `fail 0`, `pass >= 9` (pre-state: pass 4 / fail 0 plus the missing-file error).

### Task 3: Wire the guard into npm scripts

**Files:**
- Modify `v6/package.json`

**Interfaces:**
- Produces: script `"check:tokens": "node scripts/check-token-refs.mjs"`; `verify` appends `npm run check:tokens` after `check:tailwind`.

**Delegable:** yes

**Acceptance:**
- [ ] `npm run check:tokens` exits 0 (pre-state: `npm error Missing script: "check:tokens"` at 0762180 on 2026-12-19).
- [ ] `node -e "const s=require('./package.json').scripts; console.log(s['check:tokens'], s.verify.includes('npm run check:tokens'))"` prints `node scripts/check-token-refs.mjs true` (pre-state: `undefined false` at 0762180 on 2026-12-19).

**Verification:** `npm run check:tokens` → Expected: exit 0.

### Task 4: Document the command in the v6 README

**Files:**
- Modify `v6/README.md`

**Interfaces:**
- Produces: one Commands bullet: `- npm run check:tokens — fails when a var(--token) reference is not defined in the token source`.

**Delegable:** yes

**Acceptance:**
- [ ] `(Select-String -Path README.md -Pattern 'npm run check:tokens' | Measure-Object).Count` → `1` (pre-state: `0` at 0762180 on 2026-12-19).

**Verification:** `Select-String -Path README.md -Pattern 'check:tokens'` → Expected: exactly one matching line in the Commands list.
