# Code Review — docs/plans/20261219-html-app-import-case-guard.md

**Target:** chore/20261219-html-app-import-case-guard (v6/README.md, v6/package.json, v6/scripts/check-import-case.mjs, v6/test/unit/check-import-case.test.mjs)
**Source:** session
**Diff source:** range master..5146ad0 (HEAD at review start; the fix commit 937c198 is reviewed separately in §Fixes)
**Review status:** complete
**Plan:** docs/plans/20261219-html-app-import-case-guard.md
**Summary:** 6 findings (0 HIGH, 4 MEDIUM, 2 LOW)
**Axes recorded:** correctness, edge cases, style, security, performance, tests, spec fidelity, verification scope, text integrity, plan coverage
**Completeness score:** 8/10 (Boil the Ocean)
**Spec axis:** findings (the plan's explicit acceptance criteria all pass; four MEDIUM edge-case deviations from the Goal clauses found and fixed)

This review is in-session (`**Source:** session`) because the reviewing session could not spawn a nested reviewer subagent. Automated checks were run before the review and re-run after the fixes (§Fixes).

## Axes

| Axis | Outcome |
|---|---|
| Correctness | 4 MEDIUM, 2 LOW (below) |
| Edge cases | Same findings: comments, interpolated templates, multi-URL `@import`, directory candidates, dot-prefixed segments |
| Style / consistency | No findings. Helpers are small and named like the sibling guards; `parseScss`/`parsePug` now mirror `parseJs`. The project precedent `check-token-refs.mjs` strips comments before matching; the guard now does too. |
| Security | No findings. Local, dependency-free script; no shell, no network; `argv[2]` is only used as an fs root; no secrets are printed. |
| Performance | No findings. One `readdir` per candidate segment over 28 files is trivial; the fix adds one `stat` per accepted candidate. |
| Tests | The plan's acceptance items (a)-(j) are all covered. The six edge cases below were untested, which is why they slipped; a regression test was added with each fix, asserting both polarities. |
| Spec fidelity | Findings: goal clauses "parses every relative import" and "flags relative imports that resolve to nothing" had the gaps M4/L2; false positives M1-M3 would break `verify`. All explicit Task acceptance criteria pass (see §Checks). |
| Verification scope | Post-state acceptance re-run and pasted below. The plan's pre-state claims ("file absent at 63256f2") are historical and were not re-checked out. The claim "no case mismatches" on the real tree is covered by the CLI run and by the `cli: the real tree has no case mismatches` test, which asserts exit 0 and the summary text. |
| Text integrity | No findings. `v6/README.md` is valid UTF-8: 0 U+FFFD, 12 U+2014 em dashes, byte round-trip true; no control characters. `v6/package.json` parses as JSON. Diff lines are LF-clean. |
| Plan coverage | Clean: one commit covers Tasks 1-4 (see table). |

## HIGH

None.

## MEDIUM

**[M1 · conf:high] SCSS directives inside comments are treated as imports.**
`parseScss` matched `@use`/`@forward`/`@import` text inside `//` and `/* */` comments, so a commented-out import is reported as a violation and fails `npm run verify`. The sibling guard `check-token-refs.mjs` strips comments before matching; this guard did not.
Pre-fix evidence: `parseSpecifiers("// @use './commented';\n@use './real';", 'scss')` → `["./commented","./real"]`.
Fix: a quote-aware `stripSassComments` runs before matching.
Verify: `node --test --test-name-pattern "scss: ignores commented-out directives" test/unit/check-import-case.test.mjs`

**[M2 · conf:high] Pug directives inside comment blocks are treated as includes.**
The line scanner did not know that the indented block under `//-` (unbuffered) or `//` (buffered) is comment content, so a disabled include/extends was reported.
Pre-fix evidence: `parseSpecifiers("//- disabled\n  include ./disabled.pug\ninclude ./real.pug", 'pug')` → `["./disabled.pug","./real.pug"]`.
Fix: `parsePug` tracks the comment's indentation and skips more-indented lines.
Verify: `node --test --test-name-pattern "pug: ignores include/extends inside comment blocks" test/unit/check-import-case.test.mjs`

**[M3 · conf:high] An interpolated template literal in a dynamic import is reported as a static specifier.**
`` import(`./${name}.js`) `` was read as the literal specifier `./${name}.js`, which resolves to nothing → a false violation that fails `verify`. Static templates are legitimate and must still be checked.
Pre-fix evidence: `parseSpecifiers('const x = await import(`./${name}.js`);', 'js')` → `["./${name}.js"]`.
Fix: `readStaticString` returns null for a template literal containing `${`; the scanner still skips the literal.
Verify: `node --test --test-name-pattern "js: skips interpolated template literals but keeps static ones" test/unit/check-import-case.test.mjs`

**[M4 · conf:high] A comma-separated `@import` only checks its first URL.**
The single-URL regex captured `@import './a', './b';` as just `./a`, so a case error in `./b` went unchecked (a false negative for the guard's main purpose).
Pre-fix evidence: `parseSpecifiers("@import './a', './b';", 'scss')` → `["./a"]`.
Fix: `@import` statements are scanned separately; every quoted URL is collected while `url(...)` arguments stay ignored.
Verify: `node --test --test-name-pattern "scss: checks every URL in a comma-separated @import" test/unit/check-import-case.test.mjs`

## LOW

**[L1 · conf:high] `verifyPathCase` reports an in-root path as `outside` when its first segment starts with dots.**
`rel.startsWith('..')` also matched a legitimate entry such as `..data`, so a real file under the root was classified as outside.
Pre-fix evidence: `verifyPathCase(root, root/../..foo/x.scss)` → `{"status":"outside"}`.
Fix: the check is now `rel === '..' || rel.startsWith('..' + sep) || isAbsolute(rel)`.
Verify: `node --test --test-name-pattern "verifyPathCase: a segment starting with dots is not outside" test/unit/check-import-case.test.mjs`

**[L2 · conf:high] An extensionless import that resolves to a bare directory is accepted.**
The first JS/Pug candidate is the specifier path itself; if it was a directory with no index file, `verifyPathCase` returned `ok` and the unresolvable import passed. The plan's goal says such imports must be flagged.
Pre-fix evidence: CLI on a fixture with `src/js/app.js` containing `import './components';` and an empty `src/js/components/` → exit 0, `no case mismatches`.
Fix: an `ok` candidate that is a directory no longer resolves the import; the loop continues to the index candidates.
Verify: `node --test --test-name-pattern "cli: a directory without an index is unresolved, a directory with index.js resolves" test/unit/check-import-case.test.mjs`

## Pending (batched — severity:LOW, confidence:low)

None.

## Plan coverage

| sha | subject | task # | verdict |
|---|---|---|---|
| 5146ad0 | docs: add import-case guard with tests, npm wiring and README docs | 1-4 | clean |

Task mapping: Task 1 → `v6/scripts/check-import-case.mjs`; Task 2 → `v6/test/unit/check-import-case.test.mjs`; Task 3 → `v6/package.json`; Task 4 → `v6/README.md`. Every file touched by the commit is inside a task's `**Files:**` scope, and the subject names the resolved plan. No plan task is unexecuted.

## Section 9 — Fixes

All six findings are `confidence:high`, so all were applied. Fix commit: **937c198** `fix: harden import-case guard parsing and resolution - docs/plans/20261219-html-app-import-case-guard.md` (2 files, +154/−18). `GIT_AUTOPUSH=0` was set for the commit; the auto-push hook skipped and nothing was pushed.

### Resolution table

| id | disposition | evidence command | result |
|---|---|---|---|
| M1 | applied | `node --test --test-name-pattern "scss: ignores commented-out directives" test/unit/check-import-case.test.mjs` | tests 1, pass 1, fail 0 |
| M2 | applied | `node --test --test-name-pattern "pug: ignores include/extends inside comment blocks" test/unit/check-import-case.test.mjs` | tests 1, pass 1, fail 0 |
| M3 | applied | `node --test --test-name-pattern "js: skips interpolated template literals but keeps static ones" test/unit/check-import-case.test.mjs` | tests 1, pass 1, fail 0 |
| M4 | applied | `node --test --test-name-pattern "scss: checks every URL in a comma-separated @import" test/unit/check-import-case.test.mjs` | tests 1, pass 1, fail 0 |
| L1 | applied | `node --test --test-name-pattern "verifyPathCase: a segment starting with dots is not outside" test/unit/check-import-case.test.mjs` | tests 1, pass 1, fail 0 |
| L2 | applied | `node --test --test-name-pattern "cli: a directory without an index is unresolved, a directory with index.js resolves" test/unit/check-import-case.test.mjs` | tests 1, pass 1, fail 0 |

Each new test was confirmed to fail against the pre-fix code: the pre-fix outputs quoted in the findings above are exactly what the test asserts against (commented directives returned, interpolated specifier returned, second `@import` URL absent, `outside` for `..data`, exit 0 for the bare directory). Post-fix every one passes.

### Delta re-review (937c198)

Scoped to the fix diff only (`git show 937c198`), checking over-reach and half-fixes:

- `stripSassComments` copies quoted strings verbatim, so a `//` or `/*` inside a string is not stripped; it only removes real comments.
- `readStaticString` is used only for the three places that return a specifier; literal skipping inside the scanners still uses `readString`, so no text is re-scanned as code.
- The `@import` scan consumes `url(...)` as one token before the quoted alternative, so `url('./x.css')` stays ignored while sibling URLs are checked.
- `parsePug` indentation tracking closes a comment block on an equal-or-shallower line; blank lines do not close it.
- `verifyPathCase` still returns `outside` for a genuine escape (`..\escape.scss`, covered by the existing test).
- The directory check runs `statSync` only on a candidate already proven to exist with exact case, so it cannot throw ENOENT.

No new defect, no over-reach and no half-fixed finding was found in the delta.

## Checks

Environment: `v6/node_modules` is absent and the checkout has no JS linter for `.mjs`; `tsc`/`stylelint`/`pug-lint` could not run. `node --check` was used as the syntax gate.

```
node --check scripts/check-import-case.mjs                                  -> exit 0
node scripts/check-import-case.mjs
  check-import-case: 16 imports across 28 files; no case mismatches         -> exit 0
node --test test/unit/*.test.mjs
  tests 36 / pass 36 / fail 0 / skipped 0                                    -> exit 0
npm run check:imports
  check-import-case: 16 imports across 28 files; no case mismatches         -> exit 0
npm run test:unit
  tests 36 / pass 36 / fail 0                                                -> exit 0
```

Plan acceptance re-checked post-fix: Task 1 `I=16 >= 10`, `F=28 >= 20`; Task 2 file has 23 tests (`pass >= 9`) and the suite has 36 (`pass >= 22`); Task 3 `node scripts/check-import-case.mjs true node --test test/unit/*.test.mjs`; Task 4 README `check:imports` count 1 and `no configured lint enforces this` count 0.
