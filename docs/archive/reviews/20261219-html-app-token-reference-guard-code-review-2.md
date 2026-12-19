# Code Review — chore/20261219-html-app-token-reference-guard

**Target:** chore/20261219-html-app-token-reference-guard
**Source:** session
**Diff source:** range 301585e..HEAD (base = `git merge-base master HEAD` = 301585e; origin/master merged in, already up to date)
**Plan:** docs/plans/20261219-html-app-token-reference-guard.md
**Review status:** complete
**Completeness score:** 8/10
**Spec axis:** pass
**Axes recorded:** correctness, edge cases, style/consistency, security, performance, tests, spec fidelity, verification scope, text integrity, plan coverage

This is ship's merged-state review (in-session). It re-derives the findings independently; `20261219-html-app-token-reference-guard-code-review.md` is the earlier pre-merge review of the same branch diff, and its dispositions still stand.

## Plan coverage

| sha | subject | task # | verdict |
|---|---|---|---|
| 77d8021 | docs: add token-reference guard with tests, npm wiring and README docs - docs/plans/20261219-html-app-token-reference-guard.md | 1, 2, 3, 4 | clean |
| 983681b | docs: add code review findings for token-reference guard - docs/plans/20261219-html-app-token-reference-guard.md | n/a (bookkeeping) | clean |

77d8021 touches exactly `v6/scripts/check-token-refs.mjs` (Task 1), `v6/test/unit/check-token-refs.test.mjs` (Task 2), `v6/package.json` (Task 3) and `v6/README.md` (Task 4). 983681b touches only `docs/reviews/`, which is in the shared bookkeeping set. No plan task is unexecuted.

## Automated checks (run from `v6/`)

- `node --check scripts/check-token-refs.mjs` → exit 0
- `node scripts/check-token-refs.mjs` → exit 0, `check-token-refs: 82 references across 12 files; no undefined references`
- `npm run check:tokens` → exit 0 (same summary line)
- `node --test test/unit/gen-spec.test.mjs test/unit/check-token-refs.test.mjs` → tests 13, pass 13, fail 0
- `npm run test:unit` → pass 4, fail 0 (gen-spec only — see M1)
- Lint/typecheck: **not runnable in this checkout** (`v6/node_modules` is absent; tsc/stylelint/html-validate/pug-lint and Playwright are devDependencies). Gap labelled, not silently skipped.

## Summary

5 findings (0 HIGH, 2 MEDIUM, 3 LOW). No finding has an unambiguous `confidence:high` remedy, so nothing was applied.

## HIGH

_None._

## MEDIUM

**[M1 · conf:low] The new unit suite is still not executed by any project gate.**
`v6/test/unit/check-token-refs.test.mjs` guards the three pure functions and the CLI success path, but `test:unit` still names only `gen-spec.test.mjs` (`npm run test:unit` → pass 4), and `verify` runs `check:tokens` (the CLI) but not the new suite. A regression in `collectVarReferences` / `findUndefinedReferences` would not fail any gate. Already surfaced and logged as a deliberate scope decision (`open-questions.md` → "html_app - summary metric and out-of-scope review items").
*Recommendation:* extend `test:unit` to `node --test test/unit/gen-spec.test.mjs test/unit/check-token-refs.test.mjs` (or `test/unit/*.test.mjs`).
**Disposition:** pending-surfaced → already in open-questions.md

**[M2 · conf:low] The CLI's violation (exit 1) and operational-error (exit 2) paths are untested.**
The Global Constraint's core contract — exit 1 with one `<relative-path>: <--name>` line per undefined reference, exit 2 with a stderr line on operational error — has no test; Task 2's fixtures drive the pure functions plus one CLI success run. The root is hard-coded from `import.meta.dirname`, so exercising it needs an exported `run(root)` or a fixture tree, which is a design choice. Already surfaced (`open-questions.md` → "html_app - review (code): CLI failure paths untested").
*Recommendation:* export `run(root)` returning the violation lines, format in `main`, and test exit 1 / exit 2 against a temp fixture tree.
**Disposition:** pending-surfaced → already in open-questions.md

## LOW

**[L1 · conf:low] `VAR_REFERENCE` is case-sensitive, so `VAR(--x)` is skipped.**
`/var\(\s*(--[^,\s)]+)/g` matches only lowercase `var(`. No source uses `VAR(` today (grep over `v6/src` → no matches).
*Recommendation:* add the `i` flag + a test if `VAR()` is confirmed valid CSS; otherwise document the lowercase-only assumption.

**[L2 · conf:low] A `var()` inside a string literal is counted as a reference.**
`collectVarReferences('content: "var(--x)"')` returns `['--x']`, which the browser never resolves. Latent: no such string exists in the scanned tree.

**[L3 · conf:low] `//` comment directly after code is not stripped.**
`stripComments` only removes `//` when preceded by whitespace or line start, so `color: red;// var(--ghost)` yields a ghost reference. The helper is shared with `gen-spec.mjs`, so a fix belongs there.

## Pending (batched — severity:LOW, confidence:low)

- **[L1 · conf:low]** case-sensitive `VAR(` matching.
- **[L2 · conf:low]** `var()` inside string literals counted.
- **[L3 · conf:low]** `//` comment directly after code not stripped.

## Section 9 — Fixes

None applied: no finding reached `confidence:high`. Resolution table:

| finding | disposition | evidence |
|---|---|---|
| M1 | surfaced | `npm run test:unit` → pass 4 (gen-spec only) |
| M2 | surfaced | `node --test test/unit/check-token-refs.test.mjs` → 9 pass, none spawning a failing fixture root |
| L1 | batched | no `VAR(`/`Var(` occurrences in `v6/src` |
| L2 | batched | `collectVarReferences` has no string-literal handling in `v6/scripts/check-token-refs.mjs` |
| L3 | batched | `stripComments` line rule `/(^|\s)\/\/.*$/` in `v6/scripts/gen-spec.mjs` |
