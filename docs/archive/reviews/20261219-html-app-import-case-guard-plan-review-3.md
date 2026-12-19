# Plan Review — docs/plans/20261219-html-app-import-case-guard.md
**Target:** docs/plans/20261219-html-app-import-case-guard.md
**Source:** session
**Parts:** docs/plans/20261219-html-app-import-case-guard.md
**Apply mode:** apply
**Date:** 2026-12-19 · **Round:** 3 (final) · **Repo:** html_app

Light plan review (in-session), round 3 of at most 3. Round-2 findings: `docs/reviews/20261219-html-app-import-case-guard-plan-review-2.md` (12 findings: 6 applied, 6 surfaced). Completeness score: 9/10.

Round-2 user adjudications folded in (central decision log, `C:\Users\Ryan\Documents\dev\wip\20261219-orchestrate-five-repos\open-questions.md`): M4 detail vocabulary, M5 candidate-combination rule, M6 unresolved-import CLI test - all delegated, applied here as `Confidence: high`, and not re-asked.

Probes run against the tree (read-only, HEAD ebce336):
- `Test-Path src/pug/_generated.pug` → `True`, so the one real Pug include resolves and Task 1's clean-run acceptance stays achievable.
- Every relative import in `scripts/` (1: `./gen-spec.mjs`) and `test/` (2: `../../scripts/check-token-refs.mjs`, `../../scripts/gen-spec.mjs`) points at an existing file; the 10 `@use` targets in `src/styles/index.scss` were verified exact-case in round 2 → no unresolved real-tree import.
- `node -e "...require('./package.json').scripts..."` → `undefined false node --test test/unit/gen-spec.test.mjs` (matches Task 3's pre-state exactly).
- v6 README: `npm run check:imports` count 0, `no configured lint enforces this` count 1 (matches Task 4's pre-states); the `check:tokens` Commands bullet is README:18.

## MEDIUM

**[M4 · conf:high] The CLI's `<detail>` vocabulary was undefined for every status.**
Carried from round 2 (then conf:low). The user delegated: define `mismatch: <wanted> != <actual> at <at>`, `missing: <at>`, `outside <root>`. Applied in Section 9 (#1): the Global Constraints CLI contract now defines `<detail>`, and Task 2 (j) asserts the mismatch line. The `outside` detail was already asserted by the round-2 outside bullet (Task 2, line 77).

**[M5 · conf:high] How per-candidate outcomes combine into one verdict was unstated.**
Carried from round 2 (then conf:low). The user delegated: first `ok` wins, `mismatch` stops as a violation, `missing` continues, all missing becomes unresolved. Applied in Section 9 (#2) as an Assumptions bullet plus a CLI-level `./reset` test. The rule also names `outside` in the stop clause: candidates share one base directory, so an outside target is all-or-nothing across the list and must never be skipped (already a Global Constraint).

**[M6 · conf:high] No CLI-level test proved an unresolved import is reported.**
Carried from round 2 (then conf:low). The user delegated: add a temp-fixture CLI test asserting exit 1 plus the unresolved line. Applied in Section 9 (#3).

## LOW

**[L1 · conf:low] `pass >= 9` stays below the enumerated coverage areas.**
Round-1 L1, carried unchanged and still unadjudicated. (a)–(j) alone is ten areas, and this round adds three more CLI bullets (reset, nope, outside), so the bound leaves even more slack for a silently vanished area. Recommendation: raise it (the count grows with every added area) or state which areas share a test. Batched below.

**[L4 · conf:low] The `readdir` injection contract is unstated (names vs `Dirent[]`).**
Round-2 L4, carried. `verifyPathCase(root, target, readdir = readdirSync)` - the default returns `string[]` names, but (f) only says "an injected exact-case tree"; a fake returning `Dirent` objects would need a different walk. Recommendation: state `readdir(dir) -> string[]` names. Batched below.

**[L5 · conf:low] SCSS resolution has no exact-path candidate, so an explicit-extension specifier never resolves.**
Round-2 L5, carried. The order `_<name>.scss → <name>.scss → ...` assumes an extensionless name: for `@use 'foo.scss'` no candidate equals `foo.scss` (JS and Pug already try the exact path first). Recommendation: decide whether to add exact-first for SCSS - noting Sass treats `@import 'x.css'` as a plain CSS import - or document extensionless-only. Batched below.

**[L6 · conf:low] The detail vocabulary's placeholder values are not pinned (`at`'s cut-off, which candidate's `at` when unresolved, `<root>`'s form).**
New this round. `at` is "the repo-relative path walked so far" - readable as the last verified prefix (`src/styles`) or as the wanted path including the failing segment (`src/styles/Components`); for an all-missing import the rule says "unresolved" but not which candidate's `at` is printed; and `outside <root>` does not say whether `<root>` is absolute or root-relative. No test can pin the full line until one reading is chosen. Recommendation: settle one reading in Task 1's `verifyPathCase` interface (e.g. the wanted path including the failing segment; the first candidate for unresolved) and state `<root>` as the root path the CLI was given, then assert the full line in Task 2. Batched below.

## Pending (batched — severity:LOW, confidence:low)

- **[L1 · conf:low]** `pass >= 9` stays below the enumerated coverage areas - (a)–(j) alone is ten, and three more CLI bullets were added.
- **[L4 · conf:low]** `verifyPathCase`'s injected `readdir` return shape (names vs `Dirent[]`) is unstated.
- **[L5 · conf:low]** SCSS has no exact-path candidate, so explicit-extension `@use`/`@import` specifiers can never resolve.
- **[L6 · conf:low]** The detail vocabulary's placeholder values are not pinned (`at` cut-off, unresolved candidate choice, `<root>` form).

## Section 9 — Fixes

1. **Define the CLI `<detail>` vocabulary and assert it.**
   User delegated in round 3: `mismatch: <wanted> != <actual> at <at>`, `missing: <at>`, `outside <root>`.
   - Confidence: high
   - File: `docs/plans/20261219-html-app-import-case-guard.md`
   - Section: `**Global Constraints:**` CLI-contract bullet; `### Task 2` → `**Acceptance:**` (j)
   - Change: (1) in the CLI contract replace ``including a specifier that resolves outside the CLI root (`-> outside <root>`, never skipped)`` with ``where `<detail>` is `mismatch: <wanted> != <actual> at <at>` (case mismatch), `missing: <at>` (unresolved import) or `outside <root>` (resolved outside the CLI root, `<root>` being the root path the CLI scanned - never skipped)``; (2) in (j) replace ``exits 1 and prints the mismatch`` with ``exits 1 and prints a line matching `mismatch: Components != components at <at>``.
   - Verify: `Select-String -Path docs/plans/20261219-html-app-import-case-guard.md -Pattern 'mismatch: <wanted>|mismatch: Components'` → 2 matching lines.

2. **State the per-candidate combination rule and test it.**
   User delegated in round 3: first `ok` wins, `mismatch` stops as a violation, `missing` continues, all missing becomes unresolved.
   - Confidence: high
   - File: `docs/plans/20261219-html-app-import-case-guard.md`
   - Section: `**Assumptions:**` after the resolution-order bullet; `### Task 2` → `**Acceptance:**`, new bullet after (j)
   - Change: (1) insert `- Candidate combination: candidates are tried in order - the first `ok` wins; a `mismatch` or `outside` stops the import as a violation; `missing` continues to the next candidate; an import whose candidates are all `missing` is unresolved and reported as a violation.` after the resolution-order bullet; (2) insert `- [ ] The CLI on a temp fixture tree whose `src/styles/index.scss` contains `@use './reset'` and which has `src/styles/reset.scss` (no `_reset.scss`) exits 0 (a `missing` first candidate continues to the `ok` one; pre-state: file absent at 63256f2 on 2026-12-19).` after (j).
   - Verify: `Select-String -Path docs/plans/20261219-html-app-import-case-guard.md -Pattern "Candidate combination|@use './reset'"` → 2 matching lines.

3. **Prove the unresolved-import path at CLI level.**
   User delegated in round 3: a temp-fixture CLI test asserting exit 1 plus the unresolved line.
   - Confidence: high
   - File: `docs/plans/20261219-html-app-import-case-guard.md`
   - Section: `### Task 2` → `**Acceptance:**`, new bullet after the `./reset` bullet
   - Change: insert `- [ ] The CLI on a temp fixture tree whose `src/styles/index.scss` contains `@use './nope'` and which has no `nope`/`_nope` file exits 1 and prints a line matching `missing: <at>` (unresolved import; pre-state: file absent at 63256f2 on 2026-12-19).`
   - Verify: `Select-String -Path docs/plans/20261219-html-app-import-case-guard.md -SimpleMatch -Pattern "@use './nope'"` → 1 matching line.

## Fix review

Applied fixes committed as `79f1075` (`chore: apply plan review fixes - docs/plans/20261219-html-app-import-case-guard.md`); autopush was suppressed with `GIT_AUTOPUSH=0`, so nothing was pushed. Backup: `docs/plans/20261219-html-app-import-case-guard.md.bak.20261219-202329` (untracked - this repo has no `*.bak.*` ignore rule; it was never staged). The plan was clean before apply, so no pre-apply commit was needed. No two entries share an anchor (M4 edits the Global Constraints bullet + (j); M5 inserts an Assumptions bullet + a bullet after (j); M6 inserts a further bullet), so all three applied sequentially and each was read back.

**Resolution table**

| id | disposition | evidence |
|---|---|---|
| M4 | applied | `Select-String -Path docs/plans/20261219-html-app-import-case-guard.md -Pattern 'mismatch: <wanted>\|mismatch: Components'` → 2 matching lines (23, 74) |
| M5 | applied | `Select-String -Path docs/plans/20261219-html-app-import-case-guard.md -Pattern "Candidate combination\|@use './reset'"` → 2 matching lines (16, 75) |
| M6 | applied | `Select-String -Path docs/plans/20261219-html-app-import-case-guard.md -SimpleMatch -Pattern "@use './nope'"` → 1 matching line (76) |
| L1 | surfaced (batched) | n/a - no Section 9 entry |
| L4 | surfaced (batched) | n/a - no Section 9 entry |
| L5 | surfaced (batched) | n/a - no Section 9 entry |
| L6 | surfaced (batched) | n/a - no Section 9 entry |

**Re-review of the fix delta:** re-read the whole plan after the edits (121 lines). The new Assumptions combination bullet (16) agrees with the CLI-contract vocabulary (23) and the three CLI tests (75-77): the reset test exercises the `missing` → `ok` path, the nope test the all-`missing` → unresolved path, and the outside bullet still pins the outside detail. Task 1's `verifyPathCase` fields (`wanted`/`actual`/`at`) feed the mismatch line (j) asserts. Task 3 and Task 4 are untouched; their pre-states were re-probed at HEAD ebce336 (package.json expression `undefined false node --test test/unit/gen-spec.test.mjs`; README counts 0 and 1). No new HIGH/MEDIUM findings in the delta; one new LOW (L6) is batched.

**Findings summary:** `7 findings (3 applied, 4 surfaced)`
