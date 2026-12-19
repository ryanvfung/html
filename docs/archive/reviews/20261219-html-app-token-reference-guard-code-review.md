# Code Review — chore/20261219-html-app-token-reference-guard

**Target:** chore/20261219-html-app-token-reference-guard
**Source:** session
**Diff source:** range master..HEAD (base = `git merge-base master HEAD` = 301585e; one commit, 77d8021)
**Plan:** docs/plans/20261219-html-app-token-reference-guard.md
**Review status:** complete
**Completeness score:** 8/10
**Spec axis:** pass
**Axes recorded:** correctness, edge cases, style/consistency, security, performance, tests, spec fidelity, verification scope, text integrity, plan coverage

## Plan coverage

| sha | subject | task # | verdict |
|---|---|---|---|
| 77d8021 | docs: add token-reference guard with tests, npm wiring and README docs - docs/plans/20261219-html-app-token-reference-guard.md | 1, 2, 3, 4 | clean |

The commit's four files are inside their tasks' `**Files:**` scopes (`v6/scripts/check-token-refs.mjs`, `v6/test/unit/check-token-refs.test.mjs`, `v6/package.json`, `v6/README.md`), and the subject carries the resolved plan path. No plan task is unexecuted.

## Automated checks (run from `v6/`)

- `node --check scripts/check-token-refs.mjs` → exit 0
- `node scripts/check-token-refs.mjs` → exit 0, `check-token-refs: 82 references across 12 files; no undefined references`
- `npm run check:tokens` → exit 0 (same summary line)
- `node --test test/unit/gen-spec.test.mjs test/unit/check-token-refs.test.mjs` → tests 13, pass 13, fail 0
- Lint/typecheck: **not runnable in this checkout** (`v6/node_modules` is absent; eslint/tsc/stylelint are devDependencies). Gap labelled, not silently skipped.

## Summary

5 findings (0 HIGH, 2 MEDIUM, 3 LOW). No confidence:high remedy was found; nothing was applied.

## HIGH

_None._

## MEDIUM

**[M1 · conf:low] The new unit suite is never executed by a project gate.**
`v6/test/unit/check-token-refs.test.mjs` guards the three pure functions and the CLI success path, but no npm script runs it: `test:unit` still names only `gen-spec.test.mjs`, and `verify` runs `check:tokens` (the CLI) but not the new suite. The tests pass today only because they are invoked by hand, so a regression in `collectVarReferences` / `findUndefinedReferences` would not fail any gate.
*Recommendation:* extend `test:unit` to `node --test test/unit/gen-spec.test.mjs test/unit/check-token-refs.test.mjs` (or `node --test test/unit/*.test.mjs`). Recorded as a deliberate scope decision in the orchestration log, so it is surfaced, not applied.
**Disposition:** pending-surfaced → open-questions.md

**[M2 · conf:low] The CLI's violation (exit 1) and operational-error (exit 2) paths are untested.**
Task 2 covers fixtures (a)–(f), all of which drive the pure functions plus one CLI success run. The Global Constraint's core contract — violation → exit 1 with one `<relative-path>: <--name>` line per undefined reference, operational error → exit 2 with a stderr line — has no test. The root is hard-coded from `import.meta.dirname`, so exercising it needs either an exported `run(root)`/line formatter or a fixture tree the CLI can be pointed at; that is a design choice, hence low confidence.
*Recommendation:* export a `run(root)` returning the violation lines (and format them in `main`), then unit-test exit 1 and exit 2 against a temp fixture tree.
**Disposition:** pending-surfaced → open-questions.md

## LOW

**[L1 · conf:low] `VAR_REFERENCE` is case-sensitive, so `VAR(--x)` is skipped.**
`/var\(\s*(--[^,\s)]+)/g` only matches lowercase `var(`. CSS function names are ASCII case-insensitive, so an uppercase `VAR(--missing)` would be a false negative if it is valid in the browser. No source uses `VAR(` today (grep over `v6/src` → no matches), and `.stylelintrc.mjs` enforces lowercase custom-property names but not function case.
*Recommendation:* if `VAR()` is confirmed valid CSS, add the `i` flag and a test; otherwise document the lowercase-only assumption.

**[L2 · conf:low] A `var()` inside a string literal is counted as a reference.**
`collectVarReferences('content: "var(--x)"')` returns `['--x']`, which the browser never resolves. No such string exists in the scanned tree today, and stripping quoted strings would change shared behaviour, so this is latent.

**[L3 · conf:low] Line comments that directly follow code are not stripped.**
`stripComments` only removes `//` when preceded by whitespace or line start, so `color: red;// var(--ghost)` yields a ghost reference. The helper is reused from `gen-spec.mjs` by Global Constraint, so the fix belongs in the shared helper, not here.

## Pending (batched — severity:LOW, confidence:low)

- **[L1 · conf:low]** case-sensitive `VAR(` matching.
- **[L2 · conf:low]** `var()` inside string literals counted.
- **[L3 · conf:low]** `//` comment directly after code not stripped.

## Section 9 — Fixes

None applied: no finding reached `confidence:high`. Resolution table:

| finding | disposition | evidence |
|---|---|---|
| M1 | surfaced | `test:unit` script line in `v6/package.json` names only `gen-spec.test.mjs` |
| M2 | surfaced | `node --test test/unit/check-token-refs.test.mjs` → 9 pass, none spawning a failing fixture root |
| L1 | batched | `grep 'VAR\(\|Var\(' v6/src` → no matches |
| L2 | batched | `collectVarReferences` has no string-literal handling in `v6/scripts/check-token-refs.mjs` |
| L3 | batched | `stripComments` line rule `/(^|\s)\/\/.*$/` in `v6/scripts/gen-spec.mjs` |
