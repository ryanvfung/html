# Code Review — branch feat/20261219-html-app-token-parity-guard

**Target:** feat/20261219-html-app-token-parity-guard
**Source:** session (ship subagent; in-session review, no nested reviewer subagent available)
**Diff source:** range 77e4d19..HEAD
**Review status:** complete
**Plan:** docs/plans/20261219-html-app-token-parity-guard.md (feature worktree is sparse and excludes `docs/`, so the plan was read from the main checkout at `C:\Users\Ryan\Documents\dev\html\html_app\docs\plans\`)
**Axes recorded:** correctness, edge cases, style, security, performance, tests, spec fidelity, verification scope, text integrity, plan coverage

## Automated checks

Run from `v6/` in the feature worktree (Node v24.15.0; no `node_modules` in this checkout):

| Check | Command | Result |
|---|---|---|
| Syntax | `node --check scripts/check-token-parity.mjs` | exit 0 |
| Guard, real tree | `node scripts/check-token-parity.mjs` | exit 0 — `check-token-parity: 30 theme tokens x 2 themes, 8 density tokens x 3 densities; no gaps` |
| Guard, bad root | `node scripts/check-token-parity.mjs does-not-exist` | exit 2 — `check-token-parity: ENOENT: no such file or directory, open '…\does-not-exist\src\tokens\_tokens.scss'` |
| npm wiring | `npm run check:parity` | exit 0, same summary line |
| Full unit suite | `node --test test/unit/*.test.mjs` | tests 60 / pass 60 / fail 0 |
| Import guard | `node scripts/check-import-case.mjs` | exit 0 — `18 imports across 30 files; no case mismatches` |
| Token-ref guard | `node scripts/check-token-refs.mjs` | exit 0 — `82 references across 12 files; no undefined references` |
| Dist guard | `node scripts/check-dist.mjs` | exit 0 — `dist and generated artifacts are current` |
| Whitespace | `git diff 77e4d19..HEAD --check` | exit 0 |

Not runnable in this checkout: `check:tailwind` fails with `Cannot find module …@tailwindcss/cli` (no `node_modules`), and the `lint` / `playwright` steps of `verify` need installed dependencies. No configured linter targets `.mjs`, and the diff touches no TS/SCSS/HTML/Pug.

## Per-axis findings

1. **Correctness** — PASS. `node --check` exits 0; the real-tree run exits 0 with the documented summary shape; `parseTokenBlocks` returns 140 declarations from `src/tokens/_tokens.scss`, equal to the file's 140 `--name:` occurrences, so nothing in the real source is dropped.
2. **Edge cases** — one LOW confidence:low finding ([L1]) on a quoted/parenthesised `;`; no current source value is affected.
3. **Style/consistency** — PASS. Matches the sibling guards (`check-token-refs.mjs`, `check-import-case.mjs`): zero-dependency ESM, pure exported functions, `main()` behind the `pathToFileURL(process.argv[1]) === import.meta.url` guard. Observation, not a finding: `groupDeclarations` re-derives member classification instead of calling `classifySelector`; both agree on every tested selector.
4. **Security** — PASS. No dependencies, no network, no shell; the only input is a local root path read as a file; no secrets or trust-boundary changes.
5. **Performance** — PASS. One linear character scan and small `Map`s; the regexes used with `.test()` are non-global, so no `lastIndex` state leaks between calls.
6. **Tests** — PASS. Covers plan items (a)–(o) plus the summary shape, the unterminated-source error and the missing-variant case; parity is asserted in both directions and the CLI asserts exits 0/1/2.
7. **Spec fidelity** — PASS. All eight planned exports exist with the planned shapes; message grammar, exit contract, `KNOWN_VARIANTS`, `check:parity` wiring and the README bullet match the plan. Additive deviation: `splitSelectorMembers` and `KNOWN_VARIANTS` are exported though absent from the plan's interface list (harmless; used by the tests).
8. **Verification scope** — PASS. Every runnable plan acceptance command was re-run (table above); no "green" claim exceeds what the assertions state. The plan itself declares that the full `verify` chain cannot run without `node_modules`.
9. **Text integrity** — PASS. Both new files are LF (`.gitattributes`: `* text=auto eol=lf`); the README bullet reuses its neighbours' em dash; `git diff --check` is clean.
10. **Plan coverage** — 4 commits; see the table. 921cc8b and 7f1399d touch only the resolved plan path (bookkeeping set); 25ee310 covers all four tasks' `**Files:**` scope; d03ef82 is a parser fix (Tasks 1–2 files). No task is unexecuted and no commit is out of scope.

## Plan coverage

| sha | subject | task # | verdict |
|---|---|---|---|
| 921cc8b | docs: add token parity guard plan - docs/plans/20261219-html-app-token-parity-guard.md | — (bookkeeping) | clean |
| 7f1399d | chore: apply plan review fixes - docs/plans/20261219-html-app-token-parity-guard.md | — (bookkeeping) | clean |
| 25ee310 | feat: add token parity guard - docs/plans/20261219-html-app-token-parity-guard.md | 1–4 | clean |
| d03ef82 | fix: keep a final token declaration without a trailing semicolon - docs/plans/20261219-html-app-token-parity-guard.md | 1–2 | clean |

## HIGH

None.

## MEDIUM

None.

## LOW

None applied.

## Pending (batched — severity:LOW, confidence:low)

**[L1 · conf:low] A `;` inside a quoted or parenthesised value splits the declaration.**
The scanner treats every `;` as a terminator without tracking quote or parenthesis depth. Evidence: `parseTokenBlocks('@layer tokens { :root { --label: "a;b"; --n: 2; } }')` → `[{"selector":":root","declarations":[{"name":"--label","value":"\"a"},{"name":"--n","value":"2"}]}]` (the `b"` remainder is lost); a `url("data:…;base64,…")` value would truncate the same way. The remedy needs a scanner change the plan does not specify, hence confidence:low. No such value exists in the current token source, so this is not a ship blocker.

## Section 9 — Fixes

None (no confidence:high finding).

**Completeness score:** 9/10
**Spec axis outcome:** pass

1 batched
