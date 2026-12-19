# Plan Review — docs/plans/20261219-html-app-import-case-guard.md
**Target:** docs/plans/20261219-html-app-import-case-guard.md
**Source:** session
**Parts:** docs/plans/20261219-html-app-import-case-guard.md
**Apply mode:** apply
**Date:** 2026-12-19 · **Round:** 1 · **Repo:** html_app

Light plan review (in-session). Completeness score: 7/10.

Probes run against the tree (read-only):
- `node --test test/unit/*.test.mjs` → tests 13, pass 13, fail 0 (matches Task 2's pre-state).
- `npm run test:unit` → pass 4, fail 0 (matches Task 3's pre-state).
- The walked roots hold 26 files with the scanned extensions and 15 candidate relative specifiers (12 in `src/`, 1 in `scripts/`, 2 in `test/`) → Task 1's `I >= 10` / `F >= 20` are satisfiable today.
- `node --check scripts/check-token-refs.mjs` → exit 0, so `node --check` on `.mjs` is a valid gate.
- `v6/src/pug/spec.pug:1` is `include _generated.pug`; `v6/src/tokens/_tailwind-theme.css` exists inside the scanned roots.

## HIGH

**[H1 · conf:low] Pug `include`/`extends` targets are bare paths, so the leading-dot rule skips every real Pug import in this repo.**
Task 1's `parseSpecifiers` contract returns "relative specifiers (leading `.`)" and the Assumptions say "Only relative specifiers (leading `.`) are checked", but Pug resolves `include _generated.pug` relative to the importing file without a `./` prefix. Under the literal rule the only Pug import in the tree is never parsed, so the Goal's Pug clause is not met in this repo. The acceptance does not reveal it: "covers all three kinds" is measured only by `I >= 10` / `F >= 20`, which SCSS alone satisfies.
Recommendation: treat Pug include/extends as relative by definition (normalize to `./` when the target does not start with `/`) and add a bare `include partial.pug` fixture; or amend the Goal/Assumptions to drop Pug. Logged as OPEN in the central decision log.

## MEDIUM

**[M1 · conf:low] The extension → `parseSpecifiers` kind mapping is undefined; `.css` is scanned but there is no `css` kind.**
The CLI walks `.scss/.css/.js/.mjs/.ts/.pug`, while `parseSpecifiers(source, kind)` accepts only `'scss' | 'js' | 'pug'`. `src/tokens/_tailwind-theme.css` sits inside a scanned root, so the implementer must guess (crash, skip, or map it to scss).
Recommendation: state the table (`scss`→scss, `css`→scss, `js`/`mjs`/`ts`→js, `pug`→pug) or drop `.css` from the walk. Logged as OPEN.

**[M2 · conf:low] `verifyPathCase` can return `{ status: 'outside' }`, but the CLI contract never says what to do with it and no test covers it.**
The return union includes `outside`; the CLI contract defines only clean (0), violation (1) and operational error (2). A specifier that escapes the root reaches this branch.
Recommendation: report it as a violation line (`-> outside <root>`, exit 1) rather than skipping it silently, state that in the CLI contract, and test it. Logged as OPEN.

**[M3 · conf:high] Task 2 leaves the CLI's exit-2 path and the JS/Pug resolution branches untested.**
The CLI contract defines exit 2 with `check-import-case: <message>`, but no Task 2 item exercises it. `candidatePaths` is tested only for SCSS partials ((d), (e)); the JS extension/index order and the Pug `.pug`/`index.pug` order from the Assumptions have no test. Fix in Section 9 (#1).

## LOW

**[L1 · conf:low] `pass >= 9` is one below the ten enumerated coverage areas (a)–(j).**
The bound lets one area silently vanish while the acceptance still passes. Recommendation: raise it to `pass >= 10` (total `>= 23`), or state which areas share a test. Batched below.

**[L2 · conf:high] Task 3's acceptance checks that `verify` contains `check:imports` but not that it runs immediately after `check:tokens`.**
The Interfaces line promises the adjacency; the assertion would still pass if the script moved elsewhere in `verify`. Fix in Section 9 (#2).

## Pending (batched — severity:LOW, confidence:low)

- **[L1 · conf:low]** `pass >= 9` vs the ten enumerated coverage areas (a)–(j) in Task 2's acceptance.

## Section 9 — Fixes

1. **Task 2 leaves the CLI exit-2 path and the JS/Pug resolution branches untested.**
   - Confidence: high
   - File: `docs/plans/20261219-html-app-import-case-guard.md`
   - Section: `### Task 2: Unit tests for the guard` → `**Acceptance:**`, after the (j) bullet
   - Change: insert two bullets after the (j) bullet and before the "No regression" bullet:
     `- [ ] `node scripts/check-import-case.mjs does-not-exist` exits 2 and prints a line starting `check-import-case: ` (pre-state: script absent, exit 1 at 63256f2 on 2026-12-19).`
     `- [ ] `candidatePaths` resolves an extensionless JS specifier to `<name>.js` before `<name>/index.js`, and a Pug `include partial` to `partial.pug` (pre-state: file absent at 63256f2 on 2026-12-19).`
   - Verify: `Select-String -Path docs/plans/20261219-html-app-import-case-guard.md -Pattern 'does-not-exist|include partial'` → two matching lines.

2. **Task 3's acceptance does not assert that `check:imports` runs immediately after `check:tokens`.**
   - Confidence: high
   - File: `docs/plans/20261219-html-app-import-case-guard.md`
   - Section: `### Task 3: Wire the guard into npm scripts` → `**Acceptance:**`, second bullet
   - Change: in the `node -e` assertion replace `s.verify.includes('npm run check:imports')` with `s.verify.includes('npm run check:tokens && npm run check:imports')` (expected output stays `node scripts/check-import-case.mjs true node --test test/unit/*.test.mjs`).
   - Verify: `Select-String -Path docs/plans/20261219-html-app-import-case-guard.md -Pattern "check:tokens && npm run check:imports"` → one matching line.

## Fix review

Applied fixes committed as `39a36e1` (`chore: apply plan review fixes - docs/plans/20261219-html-app-import-case-guard.md`). Backup: `docs/plans/20261219-html-app-import-case-guard.md.bak.20261219-195013` (gitignored).

**Resolution table**

| id | disposition | evidence |
|---|---|---|
| H1 | surfaced (pending; conf:low) | n/a — no Section 9 entry |
| M1 | surfaced (pending; conf:low) | n/a — no Section 9 entry |
| M2 | surfaced (pending; conf:low) | n/a — no Section 9 entry |
| M3 | applied | `Select-String -Path docs/plans/20261219-html-app-import-case-guard.md -Pattern 'does-not-exist\|include partial'` → 2 matching lines: `73: - [ ] `node scripts/check-import-case.mjs does-not-exist` exits 2 and prints a line starting `check-import-case: ` ...` and `74: - [ ] `candidatePaths` resolves an extensionless JS specifier ... and a Pug `include partial` to `partial.pug` ...` |
| L1 | surfaced (batched) | n/a — no Section 9 entry |
| L2 | applied | `Select-String -Path docs/plans/20261219-html-app-import-case-guard.md -Pattern "check:tokens && npm run check:imports"` → 1 matching line: `91: - [ ] `node -e "... s.verify.includes('npm run check:tokens && npm run check:imports') ...` prints `node scripts/check-import-case.mjs true node --test test/unit/*.test.mjs`` |

**Re-review of the fix delta:** re-read the edited sections (Task 2 Acceptance lines 71–75; Task 3 Acceptance lines 89–92). The two new Task 2 bullets sit between the (j) bullet and the "No regression" bullet, so the (a)–(j) enumeration is unchanged; the Task 3 assertion now pins the adjacency the Interfaces line promises and the expected output string is unchanged. Both pre-state notes remain accurate (the script is absent today → exit 1; `verify` currently has no `check:tokens` → `check:imports` adjacency). No new findings in the delta.

**Findings summary:** `6 findings (2 applied, 4 surfaced)`
