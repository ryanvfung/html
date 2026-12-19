# Code Review — v6/src/styles/spec.scss

**Target:** v6/src/styles/spec.scss
**Source:** subagent
**Diff source:** range dc2a7ef..HEAD (master..HEAD; merge-base dc2a7ef)
**Plan:** docs/plans/20261218-html-app-fix-c8.md
**Review status:** complete
**Axes recorded:** correctness, edge cases, style/consistency, security, performance, tests, spec fidelity, verification scope, text integrity, plan coverage
**Completeness score:** 9/10
**Spec axis outcome:** pass

## Summary

One commit, one file: `f78850c` wraps the five spec-only rules of `v6/src/styles/spec.scss` in `:where(body:has(.combo))` inside `@layer components`. Every acceptance probe was re-run independently in the worktree (`C:\Users\Ryan\Documents\dev\html\html_app\.worktrees\fix\20261219-html-app-fix-c8`, clean tree) rather than trusted from the implement report, and every one matches its Expected value:

| Probe (Task 1 acceptance) | Expected | Measured |
|---|---|---|
| `:where(body:has(.combo))` occurrences | 1 | **1** |
| top-level rules `^\.[a-z]` | 0 | **0** |
| nested rules `^    \.[a-z]` | 5 | **5** |
| semicolons total | 22 | **22** |
| removed lines vs master `^-[^-]` (ignore-all-space) | 0 | **0** |
| added lines vs master `^\+[^+]` (ignore-all-space) | 2 | **2** |
| `combo` in `v6/src/pug` (files) | 1 | **1** (`spec.pug:17`) |

The file reads as `@layer components {` → `:where(body:has(.combo)) {` → five rules at 4-space indent → `}` → `}`. Braces balance 2/2, line endings are LF-only, the file ends with a newline, and it carries no control characters. The `--ignore-all-space` diff against master has zero removals and exactly two additions (the guard line and its closing brace), so no declaration was lost or swapped; the remaining changed lines differ only by indentation.

Specificity math: `:where()` contributes zero, so the maximum is `.token-swatch span` / `.token-row small` at (0,1,1) — well under `selector-max-specificity: 0,4,0`. Cascade position inside `@layer components` is unchanged, so the spec page renders as before.

Guard premise checked beyond the probe: `.token-grid` / `.token-swatch` / `.token-row` are only emitted by `v6/src/pug/_generated.pug`, and that partial is included only by `v6/src/pug/spec.pug` (which always renders six `div.combo` blocks, 2 themes × 3 densities). No production page loses styling. The `.combo` rule is itself under the guard, and `:has()` on `body` matches any descendant, so the token rules keep applying outside the `.combo` blocks on the spec page.

## Plan coverage

| commit | subject | task # | verdict |
|---|---|---|---|
| f78850c | fix: scope spec stylesheet rules under the spec page marker - docs/plans/20261218-html-app-fix-c8.md | Task 1 | clean |

Task 1 (`**Files:** Modify v6/src/styles/spec.scss`) is the plan's only task; the commit touches exactly that file and its subject carries the resolved plan token. Nothing is `not executed`, out of scope, or a plan mismatch.

## HIGH

None.

## MEDIUM

**[M1 · conf:high] The tracked `v6/dist` bundle still ships the unscoped spec rules, so the isolation only exists in source.**
`v6/dist/pyrocarbon.css` contains `.token-grid` and none of `:where(body:has(.combo))` (`Select-String -SimpleMatch` → guard `0`, `.token-grid` `1`), and `dist/*` mtimes equal the worktree checkout time while `spec.scss` was edited later. Production pages load the stale bundle, and `npm run verify` is `build && check:dist …`, so a build followed by `check:dist` will report `dist` dirty until it is regenerated and committed.
This is the plan's declared re-cluster item (Re-cluster requests row 2: `dist/` is tracked build output; regenerating needs `npm install` + `npm run build`), not a defect in the diff, and it is outside C8's owned files. Recommendation before merge: confirm the orchestrator will rebuild/commit `dist` (or accept the known `check:dist` failure) in the re-cluster. No action inside this branch.
Verify: `Select-String -Path v6/dist/pyrocarbon.css -SimpleMatch ':where(body:has(.combo))' | Measure-Object` → 0.

## LOW

**[L1 · conf:high] No automated check ran: stylelint, the Vite build and the Playwright suite are unavailable without `v6/node_modules`.**
`Test-Path v6/node_modules` → `False`, and no global `sass`/`stylelint` exists (`npm ls -g --depth=0` → only `@opencode/cli`, `command-code`). The project has `lint:css`, `build`, `test` and `verify` scripts plus `v6/.stylelintrc.mjs`, so this is a declared gap, not "no linter configured". The static probes above are the whole verification; compiled-CSS equivalence and `v6/test/spec.spec.ts` (which queries `.combo`) remain unobserved. Recommendation: run `npm run verify` in the re-cluster or CI.
Verify: `Test-Path v6/node_modules` → False.

**[L2 · conf:high] `:has()` drops the guarded rules wholesale on browsers that lack it.**
Each compiled selector contains `:has()`, so an unsupporting browser discards all five rules: the spec page loses its token layout and card styling. Production pages are unaffected (that is the point of the guard), and the repo declares no browser matrix (`v6/DESIGN.md` has no browser-support section), so this is the documented tradeoff rather than a regression. Recommendation: none inside C8; revisit if a browser matrix is ever declared.
Verify: `Select-String -Path v6/src/styles/spec.scss -SimpleMatch ':has(' | Measure-Object` → 1 (inside the single guard).

## Pending (batched — severity:LOW, confidence:low)

**[L3 · conf:low] `.combo` is a generic marker: the must-stay-green probe only covers pug.**
`(git grep -l -F 'combo' -- v6/src/pug | Measure-Object).Count` → 1 protects the premise for hand-written pug, but a `.combo` added from JS (or a future page reusing the class) would silently re-scope the spec rules to that page while every acceptance probe still passes. A rename of the marker would also un-scope the spec page itself. Recommendation: if `.combo` ever spreads, switch to a dedicated marker (`body.spec`) via the re-cluster that owns `spec.pug`.

## Section 9 — Fixes

No entries. This is a read-only verification run: nothing was merged, pushed, committed or edited, so there is no fix delta to re-review.

## Verification gate

- Automated checks: **not runnable** (no toolchain) — declared gap, recorded as L1; static probes pasted above.
- Findings file: `docs/reviews/20261219-html-app-fix-c8-code-review.md`; path validated with `python C:\Users\Ryan\Documents\dev\skills\bin\skills.py review-path docs/reviews/20261219-html-app-fix-c8-code-review.md --kind code-review` → `ok: html-app-fix-c8 code-review` (exit 0).
- Slug: `python … skills.py slugify docs/plans/20261218-html-app-fix-c8.md` → `html-app-fix-c8`.
- `**Review status:** complete`; no `pending` verdict remains in `## Plan coverage`; `**Axes recorded:**` lists all ten axes.
- `**Diff source:** range dc2a7ef..HEAD` agrees with the one-commit `## Plan coverage` table.
- Spec axis outcome: **pass** (plan resolved, Task 1 implemented faithfully, nothing out of scope).
- No fixes applied, so no fix-review resolution table is required.

**Findings summary:** 4 findings (1 MEDIUM, 3 LOW; 0 HIGH)
