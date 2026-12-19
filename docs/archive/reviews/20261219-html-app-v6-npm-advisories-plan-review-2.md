# Plan review — docs/plans/20261219-html-app-v6-npm-advisories.md

**Target:** docs/plans/20261219-html-app-v6-npm-advisories.md
**Parts:** docs/plans/20261219-html-app-v6-npm-advisories.md
**Source:** subagent
**Apply mode:** apply
**Round:** 2 of 2 (final)

## Summary

Completeness: 8/10. Re-reviewed the current plan text independently of round 1. The plan is
small, well-scoped and factually accurate on everything I probed: HEAD is `262d24c` on `master`
(only untracked `.skills/`, `docs/audits/`, `docs/plans/`, `docs/reviews/` dirty), `v6/package.json`
line 36 is `"vite": "8.3.6"` with every devDependency exact-pinned, the plan writes the pin as
`"8.4.4"` (never a range), the touched file set is `v6/package.json` + `v6/package-lock.json` (with
`v6/dist/` transient and restored), both tasks carry `**Delegable:** yes`, every acceptance
criterion carries an anchored pre-state at `262d24c` on 2026-12-19, and the requirement-coverage
table maps each objective clause to a task or a justified assumption. No placeholders remain.

Probes run this round (read-only; cheap budget respected):

- `git rev-parse --short HEAD` / `git branch --show-current` / `git status --short` → `262d24c`,
  `master`, only the four untracked dirs above.
- `v6/package.json` read → exact pins; scripts `prebuild` (`gen-spec`) → `build` (`vite build`) →
  `postbuild` (`build-pages`); `test:unit` = `node --test test/unit/gen-spec.test.mjs`;
  `vite.config.ts` sets `emptyOutDir: true`.
- `node --test test/unit` from `v6/` on Node 24.15.0 → `Error: Cannot find module
  '…\v6\test\unit'` (the plan's quoted error did not reproduce; see L3).
- `$PSNativeCommandUseErrorActionPreference` → `False`, so the non-zero exit of `npm audit` does
  not break the `npm audit --json | node -e …` pipeline in this environment (no finding).

## Round-1 items adjudicated

- **M1 (round 1) — audit metadata expectations:** *resolved*. Plan lines 52 and 54 now state the
  full six-key object (`info`, `low`, `moderate`, `high`, `critical`, `total`), matching what the
  verification command prints.
- **L1 (round 1) — no rationale for 8.4.4 instead of the minimal patched 8.3.7:** *still open*.
  The plan still records no reason for choosing 8.4.4; see L1 below.
- **L2 (round 1) — `npx vite build` is a subset of `npm run build`, and `dist` is restored only on
  success:** *still open*. Confirmed against `package.json` scripts; see L2 below.
- **L3 (round 1) — the quoted `node --test test/unit` error does not reproduce:** *still open*;
  the quote is still wrong, so it was fixed in place this round (confidence re-adjudicated to
  high: the observed message is certain and dropping/replacing the quote needs no design
  decision).

## HIGH

None.

## MEDIUM

**[M2 · conf:low] Whether the 8.4.4 build output still matches the tracked `dist/` is never
observed.**
Task 2 runs `npx vite build` and immediately `git checkout -- dist`, so the only recorded check is
that `dist/` is clean *after restore* — which is true by construction and certifies nothing about
whether the new toolchain (rolldown 1.2.19 → ~1.5.0) emits byte-different output. `npm run
check:dist` (`scripts/check-dist.mjs`) fails on any `git status --porcelain` under `dist/`, so if
the output differs, the repo's `verify` pipeline goes red after this change lands even though this
plan's acceptance passes. Recommendation: after `npm run build`, inspect `git status --short --
dist` (or run `npm run check:dist`) *before* restoring; if it is non-empty, decide explicitly
whether to regenerate and commit `dist/` or record the deferral. Remedy needs a decision (change
the owned file set vs. defer), hence confidence low; the main session should raise it before
implementation.

## LOW

**[L1 · conf:low] No recorded rationale for targeting 8.4.4 instead of the minimal patched
8.3.7.** The advisory's patched 8.3-line release is 8.3.7 (per the registry data recorded in round
1), while 8.4.4 moves `rolldown` to `~1.5.0` — a larger blast radius than the advisory requires.
8.4.4 is `latest` and is what `npm audit` proposes, so the choice is defensible; the plan just
never says why. Recommendation: one sentence in `Assumptions` (or pin 8.3.7 for a minimal diff).

**[L2 · conf:low] "Build → exit 0" is `npx vite build`, a subset of the project's `npm run build`,
and `dist` is restored only on success.** `npm run build` = `prebuild` (`gen-spec`) + `vite build`
+ `postbuild` (`build-pages`); `npx vite build` skips both lifecycle steps and, with
`emptyOutDir: true`, wipes the tracked `dist/*.html` first. If `npx vite build` fails, the paired
`git checkout -- dist` never runs and `dist/` stays wiped. The narrower gate may be deliberate
(only the upgraded tool is in scope), but it is undocumented and does not prove the build script
green. Recommendation: use `npm run build` (generated `src/` artifacts are current per round 1)
and restore `dist` unconditionally, or record why the narrower gate is intended.

**[L3 · conf:high] The quoted `node --test test/unit` pre-state error was not the one Node
24.15.0 emits.** Observed here: `Error: Cannot find module '…\v6\test\unit'` (round 1 also saw a
`Could not find 'test\unit'` variant), not `test at test\unit:1:1 … test failed`. The conclusion
(the directory form fails; use the `test:unit` script form) still holds. Fixed in place this round
(Section 9 entry 1).

## Pending (batched — severity:LOW, confidence:low)

- 2 batched: L1, L2 (both surfaced above; recommended changes need a choice, so they were not
  applied).

## Section 9 — Fixes

1. **The quoted directory-form test error did not reproduce.**
   The plan asserted a specific Node error string that this Node version does not emit; the
   descriptive parenthetical is corrected to the observed message.
   - Confidence: high
   - File: `docs/plans/20261219-html-app-v6-npm-advisories.md`
   - Section: Assumptions (line 13)
   - Change: replace ``(`test at test\unit:1:1 … test failed`)`` with
     ``(`Error: Cannot find module '…\v6\test\unit'`)``
   - Verify: `Select-String -Path docs/plans/20261219-html-app-v6-npm-advisories.md -Pattern 'Cannot find module'`

## Fix review

| id | disposition | evidence |
|---|---|---|
| L3 | applied | `Select-String … -Pattern 'Cannot find module'` → match on line 13; line read back: ``(`Error: Cannot find module '…\v6\test\unit'`)`` |

Re-review of the fix delta: only the descriptive parenthetical on line 13 changed; the claim it
supports (directory form not runnable → use `test:unit`) and the pre-state (4 pass / 0 fail) are
unchanged, so no acceptance criterion or assumption is affected.

**Apply note:** the plan lives under untracked `docs/plans/`, so this subagent made the in-place
edit without a commit; the main session owns staging/committing the plan and this findings file.

## Residual risks (final round)

- M2: `dist` byte-stability under vite 8.4.4 is unverified and could redden `npm run verify` after
  merge; cheap to settle during implementation.
- L1: 8.4.4 vs 8.3.7 is a blast-radius choice with no recorded rationale.
- L2: the build gate is narrower than the project's `build` script; `dist` restore is not
  unconditional.

None of the three blocks implementation; M2 should be decided (observe, then regenerate or defer)
when the build is first run.

Findings summary: 4 findings (1 applied, 3 surfaced)
