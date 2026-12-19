# Code Review — chore/20261219-html-app-import-case-guard

**Target:** chore/20261219-html-app-import-case-guard (merged diff master..937c198: v6/scripts/check-import-case.mjs, v6/test/unit/check-import-case.test.mjs, v6/package.json, v6/README.md)
**Source:** session
**Diff source:** range master..HEAD
**Review status:** complete
**Plan:** docs/plans/20261219-html-app-import-case-guard.md
**Summary:** 1 finding (0 HIGH, 0 MEDIUM, 1 LOW)
**Axes recorded:** correctness, edge cases, style, security, performance, tests, spec fidelity, verification scope, text integrity, plan coverage
**Completeness score:** 8/10 (Boil the Ocean)
**Spec axis:** pass (all Task 1-4 acceptance criteria are covered by the committed tests and the CLI runs below)

This is the ship-time in-session re-review of the merged diff (`Source: session`): the shipping session cannot spawn a nested reviewer subagent. The branch was already at `origin/master` (merge was a no-op), so `master..HEAD` is exactly the two feature commits. A prior session review (`...-code-review.md`) covered the same range plus the fix commit; its four MEDIUM and two LOW findings were all fixed in 937c198. This pass re-reads the final code independently.

## Axes

| Axis | Outcome |
|---|---|
| Correctness | No HIGH/MEDIUM. `parseSpecifiers`/`candidatePaths`/`verifyPathCase` behave as the plan's Interfaces specify; the CLI contract (0 clean, 1 violations, 2 operational) is honored. |
| Edge cases | One LOW (below): an unguarded `readdir` on a non-directory segment. Otherwise the fixed cases (comments, interpolated templates, comma-separated `@import`, dot-prefixed segments, bare directories) are covered by regression tests. |
| Style / consistency | Clean. Small named helpers mirror the sibling `check-token-refs.mjs`; PowerShell-native commands in docs only. |
| Security | Clean. Dependency-free, local, no shell/network; `argv[2]` is only an fs root; no secrets printed. |
| Performance | Clean. One `readdir` per candidate segment over 28 files. |
| Tests | Strong. 23 tests in the new file assert both polarities for every fix; the full unit suite is 36 pass / 0 fail. |
| Spec fidelity | Pass. Goal clauses (parse SCSS/JS/Pug relative imports, flag case mismatches and unresolved imports, unit-tested, wired into `check:imports`/`verify`/`test:unit`, documented) are all implemented; no out-of-scope change. |
| Verification scope | The "no case mismatches" claim is backed by the CLI run and by `cli: the real tree has no case mismatches`, which asserts both exit 0 and the summary text. |
| Text integrity | Clean. README is valid UTF-8; package.json parses; diff lines are LF. |
| Plan coverage | Clean: two commits, every touched file inside a task's `**Files:**` scope, both subjects name the plan. |

## HIGH

None.

## MEDIUM

None.

## LOW

**[L1 · conf:low] `verifyPathCase` can throw `ENOTDIR` when a non-final segment is a file.**
`readdir(current)` is called without a guard. For a contrived specifier like `@use './index.scss/extra'`, the walk accepts the exact-case file `index.scss` and then calls `readdir` on it → the whole CLI exits 2 (`check-import-case: ENOTDIR ...`) instead of reporting one per-import violation. An operational-error exit is acceptable, just coarse; real sources never produce this.
Disposition: pending (batched) — not fixed at ship time.

## Pending (batched — severity:LOW, confidence:low)

1 batched:
- [L1 · conf:low] guard the per-segment `readdir` (treat `ENOTDIR` as `missing`).

## Plan coverage

| sha | subject | task # | verdict |
|---|---|---|---|
| 5146ad0 | docs: add import-case guard with tests, npm wiring and README docs | 1-4 | clean |
| 937c198 | fix: harden import-case guard parsing and resolution | 1-2 (review fixes) | clean |

Task mapping: Task 1 → `v6/scripts/check-import-case.mjs`; Task 2 → `v6/test/unit/check-import-case.test.mjs`; Task 3 → `v6/package.json`; Task 4 → `v6/README.md`. No plan task is unexecuted, and no commit touches a file outside every task's scope.

## Checks

Environment: `v6/node_modules` is absent, so Vite/build/stylelint/pug-lint/tsc/Playwright gates cannot run; verification uses the dependency-free node commands the plan assumes.

```
node --check scripts/check-import-case.mjs          -> exit 0
node scripts/check-import-case.mjs
  check-import-case: 16 imports across 28 files; no case mismatches   -> exit 0
npm run check:imports
  check-import-case: 16 imports across 28 files; no case mismatches   -> exit 0
npm run check:tokens
  check-token-refs: 82 references across 12 files; no undefined references -> exit 0
npm run test:unit
  tests 36 / pass 36 / fail 0 / skipped 0                              -> exit 0
```

Plan acceptance counts re-confirmed: Task 1 `I=16 >= 10`, `F=28 >= 20`; Task 2 suite `pass 36 >= 22`; Task 3 `check:imports` present and in `verify`; Task 4 README names `check:imports` once and no longer says "no configured lint enforces this".
