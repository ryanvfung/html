# Code Review — branch feat/20261219-html-app-token-parity-guard

**Target:** feat/20261219-html-app-token-parity-guard
**Source:** session
**Diff source:** range 7f1399d..HEAD
**Review status:** complete
**Plan:** docs/plans/20261219-html-app-token-parity-guard.md (fixed by the orchestration caller; `docs/` is sparse-excluded from the feature worktree, so the plan is read via `git show master:docs/plans/20261219-html-app-token-parity-guard.md`)
**Axes recorded:** correctness, edge cases, style, security, performance, tests, spec fidelity, verification scope, text integrity, plan coverage

## Automated checks

Run from `v6/` in the feature worktree (Node v24.15.0):

| Check | Command | Result |
|---|---|---|
| Syntax | `node --check scripts/check-token-parity.mjs` | exit 0 |
| Guard, real tree | `node scripts/check-token-parity.mjs` | exit 0 — `check-token-parity: 30 theme tokens x 2 themes, 8 density tokens x 3 densities; no gaps` |
| Guard, bad root | `node scripts/check-token-parity.mjs does-not-exist` | exit 2 — stderr `check-token-parity: ENOENT: no such file or directory, open '…\does-not-exist\src\tokens\_tokens.scss'` |
| npm wiring | `npm run check:parity` | exit 0, same summary line |
| New suite | `node --test test/unit/check-token-parity.test.mjs` | pass 23 / fail 0 |
| Full unit suite | `node --test test/unit/*.test.mjs` (`npm run test:unit`) | pass 59 / fail 0 |
| package.json acceptance | `node -e "...s.verify.includes('npm run check:imports && npm run check:parity')"` | `node scripts/check-token-parity.mjs true` |
| README acceptance | `(Select-String -Path README.md -Pattern 'npm run check:parity' \| Measure-Object).Count` | 1 |
| Whitespace | `git diff master..HEAD --check` | exit 0 |

Lint/typecheck: the repo's lint chain targets TS (`tsc`), SCSS (`stylelint`), `dist/*.html` (`html-validate`) and Pug (`pug-lint`) only. No configured linter targets `.mjs`, and `v6/node_modules` is absent in this worktree so the chain cannot run here; this diff touches no TS/SCSS/HTML/Pug, so no configured linter applies to it.

## Per-axis findings

1. **Correctness** — PASS. `node --check` exits 0; the real-tree run exits 0 with the documented summary shape; the 23 new tests pin every rule's exact message grammar. After comment stripping, `src/tokens/_tokens.scss` holds 140 declarations and `parseTokenBlocks` returns 140, so nothing in the real source is dropped.
2. **Edge cases** — findings [L1 · conf:high] (fixed) and [L2 · conf:low] (batched), below.
3. **Style/consistency** — PASS. Matches the sibling guards (`check-token-refs.mjs`, `check-import-case.mjs`): zero-dependency ESM, pure exported functions, a `main()` behind the `pathToFileURL(process.argv[1]) === import.meta.url` guard, one-line comments. Observation, not a finding: `groupDeclarations` re-derives per-member classification instead of calling `classifySelector`; both agree on every tested selector, so it is duplication, not a defect.
4. **Security** — PASS. No dependencies, no network, no shell; the CLI's only input is a local root path read as a file; no secrets or trust-boundary changes.
5. **Performance** — PASS. One linear character scan plus small `Map`s; the regexes are non-global, so `.test()` carries no `lastIndex` state; the source is 89 lines.
6. **Tests** — PASS. Covers plan items (a)–(o) plus the summary shape and the documented-variant-with-no-block case; parity asserts both directions (dark drops a light token, and the symmetric light-missing-dark case) and the CLI asserts exits 0/1/2. The missing-trailing-semicolon input is not covered before this review (it is the test gap attached to L1 and is now added).
7. **Spec fidelity** — PASS. All eight planned exports exist with the planned shapes; the message grammar, exit contract, `KNOWN_VARIANTS` matrix, `check:parity` wiring and the README bullet match the plan. Additive deviation: `splitSelectorMembers` is exported though absent from the plan's interface list (harmless; used by the tests).
8. **Verification scope** — PASS. Every plan acceptance command was re-run (table above); no claim of "green" exceeds what the assertions state. The plan's `verify` chain itself cannot run here (no `node_modules`: Vite/Playwright/lint) — an assumption the plan already declares.
9. **Text integrity** — PASS. Both new files are LF (`.gitattributes`: `* text=auto eol=lf`); the README bullet reuses the em dash of its neighbours; no mojibake or control characters in the diff (`git diff --check` clean).
10. **Plan coverage** — one commit, 25ee310, covering all four tasks' `**Files:**` scope; see the table.

## Plan coverage

| sha | subject | task # | verdict |
|---|---|---|---|
| 25ee310 | feat: add token parity guard - docs/plans/20261219-html-app-token-parity-guard.md | 1–4 | clean |
| d03ef82 | fix: keep a final token declaration without a trailing semicolon - docs/plans/20261219-html-app-token-parity-guard.md | 1–2 (L1 fix) | clean (fix delta, see Dispositions) |

Every task's `**Files:**` scope is touched by 25ee310 (Task 1 `scripts/check-token-parity.mjs`, Task 2 `test/unit/check-token-parity.test.mjs`, Task 3 `package.json`, Task 4 `README.md`); no commit touches files outside every task's scope, and the subjects carry the resolved plan token. d03ef82 is this review's own L1 fix (script + its test), reviewed in the delta re-review below. No plan task is unexecuted.

## HIGH

None.

## MEDIUM

None.

## LOW

**[L1 · conf:high] `parseTokenBlocks` drops a block's last declaration when it has no trailing `;`.**
The `}` branch discards the pending `buffer` instead of parsing it, so valid CSS like `:root { --x: 1 }` yields `declarations: []`. Evidence: `parseTokenBlocks('@layer tokens { :root { --x: 1 } }')` → `[{"selector":":root","declarations":[]}]`, while `:root { --x: 1; --y: 2 }` keeps only `--x`. A dropped last declaration can produce a false parity gap or hide a duplicate for that variant. The real source is unaffected today (140 parsed = 140 occurrences), but the parser silently truncates valid input.
Verify: new test `parseTokenBlocks keeps a final declaration without a trailing semicolon` fails before the fix and passes after it.

## Pending (batched — severity:LOW, confidence:low)

**[L2 · conf:low] A `;` inside a quoted or parenthesised value splits the declaration.**
The scanner treats every `;` as a terminator without tracking quotes or parentheses. Evidence: `parseTokenBlocks('@layer tokens { :root { --label: "a;b"; --n: 2; } }')` → `--label` = `"a` (the remainder is lost); a data-URI value (`url("data:…;base64,…")`) would truncate the same way. The remedy needs a scanner change (quote/paren depth) the plan does not specify, hence confidence:low; no such value exists in the current token source.

## Section 9 — Fixes

### L1

- File: `v6/scripts/check-token-parity.mjs`
- Section: `parseTokenBlocks`, the `char === '}'` branch
- Change: before closing a layer token block, parse the pending `buffer` as a declaration when non-empty, so a final declaration without `;` is kept.
- Verify: `node --test test/unit/check-token-parity.test.mjs` (new test fails pre-fix, passes post-fix).
- Confidence: high

## Dispositions and fix review

Resolution table (evidence commands run and pasted):

| finding | disposition | evidence |
|---|---|---|
| L1 | applied (commit d03ef82) | pre-fix: `parseTokenBlocks('@layer tokens { :root { --x: 1 } }')` → `[{"selector":":root","declarations":[]}]`; post-fix: `node --test test/unit/check-token-parity.test.mjs` → `tests 24 / pass 24 / fail 0`, and `node scripts/check-token-parity.mjs` → `check-token-parity: 30 theme tokens x 2 themes, 8 density tokens x 3 densities; no gaps` (counts unchanged) |
| L2 | surfaced, batched (severity:LOW, confidence:low) | `node C:\Users\Ryan\AppData\Local\Temp\opencode\parity-edge.mjs` → `[{"selector":":root","declarations":[{"name":"--label","value":"\"a"},{"name":"--n","value":"2"}]}]` |

Delta re-review of the fix commit (`git show d03ef82`): the change only flushes the pending buffer when a layer token block closes; layer and wrapper closes are untouched, an empty buffer stays a no-op, and `DECLARATION` still requires a leading `--`, so it cannot over-reach into a nested at-rule statement. The regression test asserts the no-semicolon declaration is kept while the existing tests still assert semicolon-separated declarations split and `rgba(...)` stays whole. No new defect introduced; the defect is fully fixed (does not just narrow it).

Post-fix automated checks re-run: `node --check scripts/check-token-parity.mjs` → exit 0; `node --test test/unit/*.test.mjs` → `tests 60 / pass 60 / fail 0`. No configured linter targets `.mjs` (see Automated checks).

**Completeness score:** 9/10
**Spec axis outcome:** pass (plan resolved; the diff implements it faithfully, the two notes above are non-fidelity observations)

