# Plan review — docs/plans/20261219-html-app-v6-npm-advisories.md

**Target:** docs/plans/20261219-html-app-v6-npm-advisories.md
**Parts:** docs/plans/20261219-html-app-v6-npm-advisories.md
**Source:** subagent
**Apply mode:** apply
**Round:** 1 of 2

## Summary

Completeness: 8/10. The plan is small, well-scoped, and factually accurate on nearly every
claim probed. The exact-pin convention is respected (every `devDependencies` entry in
`v6/package.json` is exact; the plan writes `"vite": "8.4.4"`, never a range), the file set
(`v6/package.json` line 36 + `v6/package-lock.json`) is correct, the size check
(~2 tasks / ~2 files -> single plan) is correct, no placeholders remain, and every
acceptance criterion carries an anchored pre-state at `262d24c` on 2026-12-19.

Probes run against the repo at `262d24c` (branch `master`; only untracked `.skills/`,
`docs/audits/`, `docs/plans/` dirty):

- Pin and lock agree: `v6/package.json` line 36 `"vite": "8.3.6"`; lock root
  `packages[""].devDependencies.vite` = `8.3.6`; `packages["node_modules/vite"].version` =
  `8.3.6`; `rolldown` = `1.2.19` while vite 8.3.6 declares `rolldown ~1.2.16` (the plan's
  assumption is exact).
- `v6/node_modules` absent; `v6/dist` tracked with exactly 5 files.
- `npm audit` in `v6`: 3 vulnerabilities (2 moderate = the pug-lint/glob chain, 1 critical =
  vite) -> metadata `{"info":0,"low":0,"moderate":2,"high":0,"critical":1,"total":3}`.
- `node --test test/unit/gen-spec.test.mjs` -> `pass 4` / `fail 0` on Node 24.15.0.
- Registry: `vite@8.4.4` exists, engines `^20.19.0 || >=22.12.0`, dependency
  `rolldown ~1.5.0`, peer `sass ^1.70.0` (satisfied by the pinned `sass 1.108.1`);
  dist-tag `latest` = `8.4.4`.
- Advisory GHSA-p4f5-76q4-ffq7: Critical, RCE on a network-exposed dev server, affected
  `>= 8.3.0, < 8.3.7` (so the current 8.3.6 is affected), patched `8.3.7` on the 8.3 line.
- Generated artifacts are current: `src/pug/_generated.pug` and
  `src/styles/_spec-generated.scss` are byte-identical to `renderArtifacts(...)` output, so a
  full `npm run build` (prebuild included) would not dirty `src/`.
- `5.1/` and `5.2/` have `package.json` and no lockfile - the declared audit gap is accurate.

## HIGH

None.

## MEDIUM

**[M1 · conf:high] Audit metadata expectation does not match the shape the verification command prints.**
The Task 1 verification prints `JSON.stringify(metadata.vulnerabilities)`, which always emits all
six keys (`info`, `low`, `moderate`, `high`, `critical`, `total`), but the Expected string listed
only three, so a literal comparison can never match even after a successful bump. The acceptance
pre-state used the same three-key shorthand. Fixed in place (Section 9 entry 1).

## Pending (batched — severity:LOW, confidence:low)

- **[L1 · conf:low] No recorded rationale for targeting 8.4.4 instead of the minimal patched 8.3.7.**
  The advisory lists `8.3.7` as the patched 8.3-line release (its fix rides Rolldown 1.2.17),
  while 8.4.4 pulls `rolldown ~1.5.0` (current lock: 1.2.19) - a larger blast radius than the
  advisory requires. 8.4.4 is `latest` and is what `npm audit` itself proposes, so the choice is
  defensible; recommendation: record that reason in `Assumptions` (or pin 8.3.7 for a minimal diff).
- **[L2 · conf:low] "Build -> exit 0" is `npx vite build`, a subset of the project's `npm run build`.**
  `npm run build` = prebuild (`gen-spec`) + `vite build` + postbuild (`build-pages`); `npx vite build`
  skips both npm lifecycle steps (and `emptyOutDir: true` wipes the tracked HTML first). The narrower
  gate is arguably deliberate (only the upgraded tool is in scope), but it is undocumented and does
  not prove the build *script* is green. Also: if `npx vite build` fails, the paired
  `git checkout -- dist` never runs and `dist/` stays wiped. Recommendation: use `npm run build`
  (generated `src/` artifacts are current - verified - and `dist/` is restored anyway) or record why
  the narrower gate is intended, and restore `dist` unconditionally.
- **[L3 · conf:low] The quoted `node --test test/unit` pre-state error does not reproduce on Node 24.15.0.**
  Observed here: `Could not find 'test\unit'` (backslash form) and a `Cannot find module ...\test\unit`
  error (forward-slash form) - not `test at test\unit:1:1 … test failed`. The conclusion (the
  directory form fails; use the `test:unit` script form) still holds. Recommendation: re-derive or
  drop the exact quote.

## Section 9 — Fixes

1. **Audit metadata expectations written as a subset of the command's actual output.**
   - Confidence: high
   - File: `docs/plans/20261219-html-app-v6-npm-advisories.md`
   - Section: Task 1 Acceptance (line 52) + Task 1 Verification (line 54)
   - Change: replace the pre-state `{"moderate":2,"critical":1,"total":3}` with
     `{"info":0,"low":0,"moderate":2,"high":0,"critical":1,"total":3}`; replace Expected
     `{"moderate":2,"critical":0,"total":2}` with
     `{"info":0,"low":0,"moderate":2,"high":0,"critical":0,"total":2}`.
   - Verify: `Select-String -Path docs/plans/20261219-html-app-v6-npm-advisories.md -Pattern '"info":0'`

## Fix review

| id | disposition | evidence |
|---|---|---|
| M1 | applied | `Select-String … -Pattern '"info":0'` -> matches on lines 52 and 54 (full metadata object now stated in both) |

Re-review of the fix delta: the two changed lines now state the exact object the command prints;
the underlying values are unchanged (`moderate:2`, `critical:1 -> 0`, `total:3 -> 2`), so no other
criterion or assumption is affected.

**Round 2 context:** unresolved items are L1, L2, L3 (all LOW, confidence low - batched, not
applied). No HIGH items were raised.

Findings summary: 4 findings (1 applied, 3 surfaced)
