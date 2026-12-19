# Import-Case Guard Implementation Plan

**Goal:** Add a zero-dependency import-case guard that (1) parses every relative import in the v6 sources (SCSS `@use`/`@forward`/`@import`, JS/TS `import`/`export ... from`, Pug `include`/`extends`), (2) flags a specifier whose resolved path differs from the on-disk name only by case (plus relative imports that resolve to nothing), (3) is unit-tested, (4) is wired into `npm run check:imports`, `verify` and the unit-test script, and (5) is documented in the v6 README.

**Architecture:** One Node ESM script at `v6/scripts/check-import-case.mjs`. `parseSpecifiers(source, kind)` extracts relative specifiers by file kind; `candidatePaths(fromFile, specifier, kind)` expands Sass partial/index and JS/Pug extension rules into ordered absolute candidates; `verifyPathCase(root, target, readdir)` walks the target's segments against real directory entries with a case-sensitive compare (on Windows `existsSync` is case-insensitive, so it cannot prove case). The CLI walks `src/`, `scripts/` and `test/` for `.scss/.css/.js/.mjs/.ts/.pug`, checks each relative specifier, and prints `<relative-path>: <specifier> -> ...` per violation. Exit codes: 0 clean, 1 violations, 2 operational error.

**Spec:** prompt-only (docs/designs listed: only `20261101-pyrocarbon-v6-design.md`, an unrelated topic — not adopted)

**Assumptions:**
- Node ≥ 22 is available (measured v24.15.0) so `node:test`, `import.meta.dirname` and ESM `.mjs` files work.
- `v6/node_modules` is absent in this checkout, so verification uses dependency-free commands only (`node`, `npm run` for node-only scripts); Vite/Playwright gates are out of scope for this plan.
- Scanned roots are `src/`, `scripts/` and `test/`; root config files (`vite.config.ts`, `playwright.config.ts`), `dist/` and `node_modules/` are out of scope.
- Extension → kind: `.scss` and `.css` → `scss`, `.js`/`.mjs`/`.ts` → `js`, `.pug` → `pug`.
- Relative specifiers are checked: leading `.` for SCSS/JS, and every Pug `include`/`extends` target not starting with `/` (Pug resolves it relative to the importing file, so it is normalized to `./`); bare packages (`tailwindcss`) and `node:` builtins are skipped.
- Resolution order: SCSS `_<name>.scss` → `<name>.scss` → `_<name>.sass` → `<name>.sass` → `_<name>.css` → `<name>.css`, then `_index`/`index` variants; JS exact path first, then `.js`/`.mjs`/`.ts` and `index.*` only when the specifier has no extension; Pug exact, then `.pug`, then `index.pug`.
- Candidate combination: candidates are tried in order - the first `ok` wins; a `mismatch` or `outside` stops the import as a violation; `missing` continues to the next candidate; an import whose candidates are all `missing` is unresolved and reported as a violation.
- A violation is reported as a case mismatch only when the on-disk entry matches case-insensitively; a truly absent path is reported as unresolved.
- deferred: none.

**Global Constraints:**
- Node built-ins only (`node:fs`, `node:path`, `node:url`, `node:test`, `node:assert/strict`, `node:child_process`, `node:os`); no new dependencies, no network.
- Case comparison must read `readdirSync` entries and compare strings exactly; never use `existsSync` for the case check (Windows would always pass).
- CLI contract: clean tree → exit 0 and a line containing `no case mismatches`; violation → exit 1 and one `<relative-path>: <specifier> -> <detail>` line per violation, where `<detail>` is `mismatch: <wanted> != <actual> at <at>` (case mismatch), `missing: <at>` (unresolved import) or `outside <root>` (resolved outside the CLI root, `<root>` being the root path the CLI scanned - never skipped); operational error → exit 2 with `check-import-case: <message>`.
- Do not hand-edit `dist/` or generated artifacts; this feature changes neither.
- All commands run from `v6/`; PowerShell-native commands only; LF endings.
- Commit format: `docs: <summary> - docs/plans/20261219-html-app-import-case-guard.md`.

**Size check:** ~4 tasks / ~4 files → single plan

## Requirement coverage

| Goal clause | Owner |
|---|---|
| parses relative imports (SCSS, JS/TS, Pug) | Task 1 |
| flags case mismatches and unresolved imports | Task 1 (positive run) + Task 2 (fixtures) |
| unit-tested | Task 2 |
| wired into `check:imports` | Task 3 |
| wired into `verify` | Task 3 |
| wired into the unit-test script | Task 3 |
| documented in the v6 README | Task 4 |

### Task 1: Import-case guard script

**Files:**
- Create `v6/scripts/check-import-case.mjs`

**Interfaces:**
- Consumes: `node:fs`, `node:path`, `node:url`.
- Produces:
  - `parseSpecifiers(source, kind) -> string[]` — `kind` is `'scss' | 'js' | 'pug'`; returns relative specifiers in source order, de-duplicated (leading `.`; a Pug target not starting with `/` is normalized to `./`). SCSS matches quoted paths in `@use`, `@forward`, `@import`; JS/TS matches `import ... from`, `export ... from`, side-effect `import '...'` and dynamic `import('...')`; Pug matches `include`/`extends`.
  - `candidatePaths(fromFile, specifier, kind) -> string[]` — absolute normalized candidates in resolution order per the Assumptions.
  - `verifyPathCase(root, target, readdir = readdirSync) -> { status: 'ok' } | { status: 'mismatch', wanted: string, actual: string, at: string } | { status: 'missing', at: string } | { status: 'outside' }` — `at` is the repo-relative path walked so far.
  - CLI `node scripts/check-import-case.mjs [root]` — `root` defaults to `resolve(import.meta.dirname, '..')`; summary `check-import-case: <I> imports across <F> files; no case mismatches` where `I` counts checked relative specifiers and `F` counts scanned files.

**Delegable:** yes

**Acceptance:**
- [ ] `node --check scripts/check-import-case.mjs` exits 0 and `node scripts/check-import-case.mjs` exits 0 printing a line containing `no case mismatches` (pre-state: file absent → `Error: Cannot find module ... 'scripts\check-import-case.mjs'`, exit 1 at 63256f2 on 2026-12-19).
- [ ] The scan is non-empty and covers all three kinds: the summary reports `I >= 10` imports and `F >= 20` files (pre-state: 0 imports / 0 files, script absent at 63256f2 on 2026-12-19; anchored on the new output, not an absolute count).

**Verification:** `node scripts/check-import-case.mjs` → Expected: exit 0; summary contains `no case mismatches` with a positive import and file count.

### Task 2: Unit tests for the guard

**Files:**
- Create `v6/test/unit/check-import-case.test.mjs`

**Interfaces:**
- Consumes: `parseSpecifiers`, `candidatePaths`, `verifyPathCase` from Task 1; `node:test`, `node:assert/strict`, `node:child_process`, `node:fs`, `node:os`, `node:path`.

**Delegable:** yes

**Acceptance:**
- [ ] `node --test test/unit/check-import-case.test.mjs` → `fail 0`, `pass >= 9`; the tests cover (a) SCSS `@use`/`@forward`/`@import` parsed, bare `tailwindcss` and `url()` ignored; (b) JS static, side-effect, dynamic and `export ... from` parsed, `node:` and bare packages ignored; (c) Pug `include`/`extends` parsed, including a bare `include partial.pug` returned as `./partial.pug`; (d) `candidatePaths` for `@use '../tokens/tokens'` from `src/styles/index.scss` resolves first to `_tokens.scss` inside `tokens/`; (e) `candidatePaths` for `./spec-generated` from `src/styles/index.scss` resolves to `_spec-generated.scss`; (f) `verifyPathCase` returns `ok` on an injected exact-case tree; (g) a `Components` vs `components` segment returns `mismatch` with `wanted`/`actual` set; (h) a missing segment returns `missing`; (i) the CLI on the real tree matches `/no case mismatches/`; (j) the CLI pointed at a temp fixture tree whose `src/styles/index.scss` contains `@use './Components/button'` and which has `src/styles/components/button.scss` exits 1 and prints a line matching `mismatch: Components != components at <at>` (pre-state: file absent, exit 1 at 63256f2 on 2026-12-19).
- [ ] The CLI on a temp fixture tree whose `src/styles/index.scss` contains `@use './reset'` and which has `src/styles/reset.scss` (no `_reset.scss`) exits 0 (a `missing` first candidate continues to the `ok` one; pre-state: file absent at 63256f2 on 2026-12-19).
- [ ] The CLI on a temp fixture tree whose `src/styles/index.scss` contains `@use './nope'` and which has no `nope`/`_nope` file exits 1 and prints a line matching `missing: <at>` (unresolved import; pre-state: file absent at 63256f2 on 2026-12-19).
- [ ] `verifyPathCase` returns `outside` for a target escaping `root`, and the CLI on a temp fixture tree whose relative import escapes the root exits 1 printing `-> outside <root>` (pre-state: file absent at 63256f2 on 2026-12-19).
- [ ] `node scripts/check-import-case.mjs does-not-exist` exits 2 and prints a line starting `check-import-case: ` (pre-state: script absent, exit 1 at 63256f2 on 2026-12-19).
- [ ] `candidatePaths` resolves an extensionless JS specifier to `<name>.js` before `<name>/index.js`, and a Pug `include partial` to `partial.pug` (pre-state: file absent at 63256f2 on 2026-12-19).
- [ ] No regression in the existing suites: `node --test test/unit/*.test.mjs` → `fail 0` and `pass >= 22` (pre-state: pass 13 / fail 0 at 63256f2 on 2026-12-19).

**Verification:** `node --test test/unit/*.test.mjs` → Expected: `fail 0`, `pass >= 22`.

### Task 3: Wire the guard into npm scripts

**Files:**
- Modify `v6/package.json`

**Interfaces:**
- Produces: `"check:imports": "node scripts/check-import-case.mjs"`; `verify` contains `npm run check:imports` immediately after `npm run check:tokens`; `"test:unit": "node --test test/unit/*.test.mjs"`.

**Delegable:** yes

**Acceptance:**
- [ ] `npm run check:imports` exits 0 (pre-state: `npm error Missing script: "check:imports"` at 63256f2 on 2026-12-19).
- [ ] `node -e "const s=require('./package.json').scripts; console.log(s['check:imports'], s.verify.includes('npm run check:tokens && npm run check:imports'), s['test:unit'])"` prints `node scripts/check-import-case.mjs true node --test test/unit/*.test.mjs` (pre-state: `undefined false node --test test/unit/gen-spec.test.mjs` at 63256f2 on 2026-12-19).
- [ ] `npm run test:unit` → `fail 0` and `pass >= 22` (pre-state: pass 4 / fail 0 at 63256f2 on 2026-12-19).

**Verification:** `npm run check:imports` → Expected: exit 0.

### Task 4: Document the command in the v6 README

**Files:**
- Modify `v6/README.md`

**Interfaces:**
- Produces: one Commands bullet after `check:tokens`: `- npm run check:imports — fails when a relative import's path case does not match the file on disk`.
- Also reword the Windows notes parenthetical `no configured lint enforces this` to `the import-case guard enforces this` (the README then still contains `npm run check:imports` exactly once, so the count acceptance is unchanged).

**Delegable:** yes

**Acceptance:**
- [ ] `(Select-String -Path README.md -Pattern 'npm run check:imports' | Measure-Object).Count` → `1` (pre-state: `0` at 63256f2 on 2026-12-19).
- [ ] `(Select-String -Path README.md -Pattern 'no configured lint enforces this' | Measure-Object).Count` → `0` (pre-state: `1` at 63256f2 on 2026-12-19).

**Verification:** `Select-String -Path README.md -Pattern 'check:imports'` → Expected: exactly one matching line in the Commands list.

## Conventions

- Glossary: none needed (no new project term).
- ADR: none — conditions not met (easily reversible, no surprising trade-off).
