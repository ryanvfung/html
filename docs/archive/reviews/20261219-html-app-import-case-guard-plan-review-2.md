# Plan Review — docs/plans/20261219-html-app-import-case-guard.md
**Target:** docs/plans/20261219-html-app-import-case-guard.md
**Source:** session
**Parts:** docs/plans/20261219-html-app-import-case-guard.md
**Apply mode:** apply
**Date:** 2026-12-19 · **Round:** 2 · **Repo:** html_app

Light plan review (in-session), round 2. Round-1 findings: `docs/reviews/20261219-html-app-import-case-guard-plan-review.md` (6 findings: 2 applied, 4 surfaced). Completeness score: 8/10.

Round-2 user adjudications folded in (central decision log, `C:\Users\Ryan\Documents\dev\wip\20261219-orchestrate-five-repos\open-questions.md`): Pug include/extends targets are relative (normalize bare paths to `./`, add a bare-include fixture); `.css` files map to the scss parser; `verifyPathCase` `outside` is reported as a violation (`-> outside <root>`, exit 1) and tested.

Probes run against the tree (read-only, HEAD 39a36e1):
- `node --version` → `v24.15.0` (the Node ≥ 22 assumption holds).
- `node -e "...require('./package.json').scripts..."` → `node scripts/check-token-refs.mjs true node --test test/unit/gen-spec.test.mjs` (Task 3 pre-state matches: no `check:imports`, no adjacency, gen-spec-only `test:unit`).
- 26 files hold the scanned extensions and 15 relative specifiers were found (10 SCSS in `src/styles/index.scss`, 1 JS in `src/js/pyrocarbon.js`, 1 bare Pug in `src/pug/spec.pug`, 1 in `scripts/`, 2 in `test/`) → Task 1's `I >= 10` / `F >= 20` are satisfiable today.
- `v6/src/pug/spec.pug:1` is `include _generated.pug`; all 10 `@use` targets in `src/styles/index.scss` exist with exact case; `v6/src/js/pyrocarbon.js:1` is `import '../styles/index.scss'`; `src/tokens/_tailwind-theme.css` exists inside the scanned roots.
- `v6/README.md:22` still says `no configured lint enforces this` about import case.

## HIGH

**[H1 · conf:high] Pug `include`/`extends` targets are bare paths, so the leading-dot rule skips every real Pug import.**
Round-1 H1, carried open. Under "Only relative specifiers (leading `.`) are checked", `include _generated.pug` (`v6/src/pug/spec.pug:1`) is never parsed, so the Goal's Pug clause is not exercised in this repo and the `I >= 10` / `F >= 20` acceptance cannot reveal it. User adjudicated in round 2: treat Pug targets that do not start with `/` as relative (normalize to `./`) and add a bare-include fixture. Re-adjudicated `conf:high`; fix in Section 9 (#1).

## MEDIUM

**[M1 · conf:high] The extension → `parseSpecifiers` kind mapping is undefined; `.css` is scanned but there is no `css` kind.**
Round-1 M1, carried open. The CLI walks `.scss/.css/.js/.mjs/.ts/.pug` while `parseSpecifiers(source, kind)` accepts only `'scss' | 'js' | 'pug'`, and `src/tokens/_tailwind-theme.css` sits inside a scanned root. User adjudicated in round 2: map `.css` to the scss parser. Re-adjudicated `conf:high`; fix in Section 9 (#2).

**[M2 · conf:high] `verifyPathCase` can return `{ status: 'outside' }`, but the CLI contract never says what to do with it and no test covers it.**
Round-1 M2, carried open. The return union includes `outside`; the CLI contract defines only clean (0), violation (1) and operational error (2), so an escaping specifier is silently undefined. User adjudicated in round 2: report it as a violation (`-> outside <root>`, exit 1) and test it. Re-adjudicated `conf:high`; fix in Section 9 (#3).

**[M3 · conf:high] Task 4 leaves the README's Windows note claiming no lint enforces import case, which the new guard makes false.**
`v6/README.md:22` says `Imports must match file case exactly (no configured lint enforces this; ...)`. After this plan, `npm run check:imports` enforces exactly that, so Task 4's single Commands bullet leaves a contradicting sentence behind. Fix in Section 9 (#4) - reword the parenthetical to `the import-case guard enforces this`, which keeps the `npm run check:imports` count at 1 so the existing acceptance still holds.

**[M4 · conf:low] The CLI's `<detail>` vocabulary is undefined for every status.**
The Global Constraints promise `<relative-path>: <specifier> -> <detail>` lines but never define `<detail>` for `mismatch`, `missing` or `outside` (Task 2 (j) only says "prints the mismatch"). An implementer must invent the words, and no test can assert the line without a decision. Recommendation: define one detail per status, e.g. `mismatch: <wanted> != <actual> at <at>`, `missing: <at>`, `outside <root>`, and assert them in Task 2. Logged as OPEN in the central decision log.

**[M5 · conf:low] How per-candidate outcomes combine into one verdict is unstated.**
`candidatePaths` returns an ordered list and `verifyPathCase` judges one candidate, but nothing says what happens across the list. Concrete case: `@use './reset'` yields `_reset.scss` (missing) before `reset.scss` (ok) - an implementer could report the first candidate's `missing` as a violation on a clean tree. Recommendation: state the rule (first `ok` wins; a `mismatch` stops with a violation; `missing` moves on; all missing → unresolved) and test the `./reset` case. Logged as OPEN.

**[M6 · conf:low] No CLI-level test proves an unresolved import is reported.**
The Goal includes "relative imports that resolve to nothing", but Task 2 (h) only exercises `verifyPathCase` `missing`; the CLI mapping from a fully-missing candidate list to an exit-1 line is untested. Recommendation: add a temp-fixture CLI test with an import that resolves to nothing and assert exit 1 plus the unresolved line (after M4 fixes the vocabulary). Logged as OPEN.

## LOW

**[L1 · conf:low] `pass >= 9` is one below the ten enumerated coverage areas (a)–(j).**
Round-1 L1, carried open and not adjudicated. The bound lets one area silently vanish while the acceptance still passes. Recommendation: raise it to `pass >= 10` (total `>= 23`), or state which areas share a test. Batched below.

**[L2 · conf:high] Task 2 (e) does not name its `fromFile`, unlike (d).**
`candidatePaths` needs a fromFile; (d) names one and (e) does not, so the implementer picks arbitrarily. Fix in Section 9 (#5).

**[L3 · conf:high] Task 2 (j) does not pin the fixture layout, so the CLI test can pass on a `missing` path instead of a case `mismatch`.**
The fixture must contain a different-case entry (e.g. `src/styles/components/button.scss` for `@use './Components/button'`) or the reported detail is a missing path, not the mismatch the bullet claims to test. Fix in Section 9 (#6).

**[L4 · conf:low] The `readdir` injection contract is unstated (names vs `Dirent[]`).**
`verifyPathCase(root, target, readdir = readdirSync)` - the default returns `string[]` names, but (f) only says "an injected exact-case tree"; a fake returning `Dirent` objects would need a different walk. Recommendation: state `readdir(dir) -> string[]` names. Batched below.

**[L5 · conf:low] SCSS resolution has no exact-path candidate, so an explicit-extension specifier never resolves.**
The order `_<name>.scss → <name>.scss → ...` assumes an extensionless name: for `@use 'foo.scss'` no candidate equals `foo.scss` (JS and Pug already try the exact path first). Recommendation: decide whether to add exact-first for SCSS - noting Sass treats `@import 'x.css'` as a plain CSS import - or document extensionless-only. Batched below.

## Pending (batched — severity:LOW, confidence:low)

- **[L1 · conf:low]** `pass >= 9` vs the ten enumerated coverage areas (a)–(j) in Task 2's acceptance.
- **[L4 · conf:low]** `verifyPathCase`'s injected `readdir` return shape (names vs `Dirent[]`) is unstated.
- **[L5 · conf:low]** SCSS has no exact-path candidate, so explicit-extension `@use`/`@import` specifiers can never resolve.

## Section 9 — Fixes

1. **Pug include/extends targets are bare paths, so the leading-dot rule skips every real Pug import.**
   Round-1 H1; user adjudicated in round 2: Pug resolves targets relative to the importing file, so normalize non-`/` targets to `./` and add a bare-include fixture.
   - Confidence: high
   - File: `docs/plans/20261219-html-app-import-case-guard.md`
   - Section: `**Assumptions:**` 4th bullet; `### Task 1` → `parseSpecifiers` interface bullet; `### Task 2` → `**Acceptance:**` (c)
   - Change:
     1. Replace `- Only relative specifiers (leading `.`) are checked; bare packages (`tailwindcss`) and `node:` builtins are skipped.` with `- Relative specifiers are checked: leading `.` for SCSS/JS, and every Pug `include`/`extends` target not starting with `/` (Pug resolves it relative to the importing file, so it is normalized to `./`); bare packages (`tailwindcss`) and `node:` builtins are skipped.`
     2. Replace `returns relative specifiers (leading `.`) in source order, de-duplicated.` with `returns relative specifiers in source order, de-duplicated (leading `.`; a Pug target not starting with `/` is normalized to `./`).`
     3. Replace `(c) Pug `include`/`extends` parsed;` with `(c) Pug `include`/`extends` parsed, including a bare `include partial.pug` returned as `./partial.pug`;`
   - Verify: `Select-String -Path docs/plans/20261219-html-app-import-case-guard.md -Pattern 'normalized to|bare `include partial.pug`'` → 3 matching lines.

2. **The extension → `parseSpecifiers` kind mapping is undefined; `.css` is scanned but there is no `css` kind.**
   Round-1 M1; user adjudicated in round 2: `.css` maps to the scss parser.
   - Confidence: high
   - File: `docs/plans/20261219-html-app-import-case-guard.md`
   - Section: `**Assumptions:**`, new bullet after the scanned-roots bullet
   - Change: insert `- Extension → kind: `.scss` and `.css` → `scss`, `.js`/`.mjs`/`.ts` → `js`, `.pug` → `pug`.` after `- Scanned roots are `src/`, `scripts/` and `test/`; root config files (`vite.config.ts`, `playwright.config.ts`), `dist/` and `node_modules/` are out of scope.`
   - Verify: `Select-String -Path docs/plans/20261219-html-app-import-case-guard.md -Pattern 'Extension' -CaseSensitive` → 1 matching line.

3. **`verifyPathCase` can return `{ status: 'outside' }`, but the CLI contract never says what to do with it and no test covers it.**
   Round-1 M2; user adjudicated in round 2: report it as a violation (`-> outside <root>`, exit 1) and test it.
   - Confidence: high
   - File: `docs/plans/20261219-html-app-import-case-guard.md`
   - Section: `**Global Constraints:**` CLI-contract bullet; `### Task 2` → `**Acceptance:**`, new bullet after (j)
   - Change:
     1. Replace `line per violation; operational error` with `line per violation, including a specifier that resolves outside the CLI root (`-> outside <root>`, never skipped); operational error`
     2. Insert after the (j) bullet: `- [ ] `verifyPathCase` returns `outside` for a target escaping `root`, and the CLI on a temp fixture tree whose relative import escapes the root exits 1 printing `-> outside <root>` (pre-state: file absent at 63256f2 on 2026-12-19).`
   - Verify: `Select-String -Path docs/plans/20261219-html-app-import-case-guard.md -Pattern '-> outside'` → 2 matching lines.

4. **Task 4 leaves the README's Windows note claiming no lint enforces import case, which the new guard makes false.**
   - Confidence: high
   - File: `docs/plans/20261219-html-app-import-case-guard.md`
   - Section: `### Task 4: Document the command in the v6 README` → `**Interfaces:**` (new line after Produces) and `**Acceptance:**` (new bullet)
   - Change:
     1. Insert after the Interfaces Produces line: `- Also reword the Windows notes parenthetical `no configured lint enforces this` to `the import-case guard enforces this` (the README then still contains `npm run check:imports` exactly once, so the count acceptance is unchanged).`
     2. Insert after the acceptance bullet: `- [ ] `(Select-String -Path README.md -Pattern 'no configured lint enforces this' | Measure-Object).Count` → `0` (pre-state: `1` at 63256f2 on 2026-12-19).`
   - Verify: `Select-String -Path docs/plans/20261219-html-app-import-case-guard.md -Pattern 'import-case guard enforces'` → 1 matching line.

5. **Task 2 (e) does not name its `fromFile`, unlike (d).**
   - Confidence: high
   - File: `docs/plans/20261219-html-app-import-case-guard.md`
   - Section: `### Task 2` → `**Acceptance:**` (e)
   - Change: replace `(e) `candidatePaths` for `./spec-generated` resolves to `_spec-generated.scss`;` with `(e) `candidatePaths` for `./spec-generated` from `src/styles/index.scss` resolves to `_spec-generated.scss`;`
   - Verify: `Select-String -Path docs/plans/20261219-html-app-import-case-guard.md -SimpleMatch -Pattern 'for `./spec-generated` from'` → 1 matching line.

6. **Task 2 (j) does not pin the fixture layout, so the CLI test can pass on a `missing` path instead of a case `mismatch`.**
   - Confidence: high
   - File: `docs/plans/20261219-html-app-import-case-guard.md`
   - Section: `### Task 2` → `**Acceptance:**` (j)
   - Change: replace `(j) the CLI pointed at a temp fixture tree containing `@use './Components/button'` exits 1 and prints the mismatch` with `(j) the CLI pointed at a temp fixture tree whose `src/styles/index.scss` contains `@use './Components/button'` and which has `src/styles/components/button.scss` exits 1 and prints the mismatch`
   - Verify: `Select-String -Path docs/plans/20261219-html-app-import-case-guard.md -SimpleMatch -Pattern 'components/button.scss'` → 1 matching line.

## Fix review

Applied fixes committed as `ebce336` (`chore: apply plan review fixes - docs/plans/20261219-html-app-import-case-guard.md`); the repo's post-commit hook autopushed `origin/master @ ebce336`. Backup: `docs/plans/20261219-html-app-import-case-guard.md.bak.20261219-201534` (untracked - this repo has no `*.bak.*` ignore rule; it was never staged). The plan was clean before apply, so no pre-apply commit was needed. No two entries share an anchor (Task 2 edits hit distinct sub-bullets (c)/(e)/(j) of line 73, Assumptions edits distinct bullets); each entry was applied sequentially and read back.

**Resolution table**

| id | disposition | evidence |
|---|---|---|
| H1 | applied | `Select-String -Path docs/plans/20261219-html-app-import-case-guard.md -Pattern 'normalized to|bare `include partial.pug`'` → 3 matching lines (14, 49, 73) |
| M1 | applied | `Select-String -Path ... -Pattern 'Extension' -CaseSensitive` → 1 matching line (13) |
| M2 | applied | `Select-String -Path ... -Pattern '-> outside'` → 2 matching lines (22, 74) |
| M3 | applied | `Select-String -Path ... -Pattern 'import-case guard enforces'` → 1 matching line (105) |
| M4 | surfaced (pending; conf:low) | n/a - no Section 9 entry |
| M5 | surfaced (pending; conf:low) | n/a - no Section 9 entry |
| M6 | surfaced (pending; conf:low) | n/a - no Section 9 entry |
| L1 | surfaced (batched) | n/a - no Section 9 entry |
| L2 | applied | `Select-String -Path ... -SimpleMatch -Pattern 'for `./spec-generated` from'` → 1 matching line (73) |
| L3 | applied | `Select-String -Path ... -SimpleMatch -Pattern 'components/button.scss'` → 1 matching line (73) |
| L4 | surfaced (batched) | n/a - no Section 9 entry |
| L5 | surfaced (batched) | n/a - no Section 9 entry |

**Re-review of the fix delta:** re-read the whole plan after the edits (118 lines). The Assumptions extension→kind bullet (13) and Pug-normalization bullet (14) now agree with the `parseSpecifiers` contract (49) and Task 2 (c) (73); the outside-root contract (22) matches the new Task 2 bullet (74); Task 2 (c)/(e)/(j) stay consistent with (d)/(g); Task 4's Windows-note reword (105) keeps `npm run check:imports` at exactly one occurrence in README, so the existing count acceptance stays exact. The three round-1 decision-log entries for H1/M1/M2 can now be marked closed by the orchestrator. No new findings in the delta.

**Findings summary:** `12 findings (6 applied, 6 surfaced)`
