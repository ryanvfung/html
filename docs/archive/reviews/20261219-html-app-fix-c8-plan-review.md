# Plan Review — docs/plans/20261218-html-app-fix-c8.md

**Target:** docs/plans/20261218-html-app-fix-c8.md
**Parts:** docs/plans/20261218-html-app-fix-c8.md
**Source:** subagent
**Apply mode:** apply
**Round:** 1 of 2
**Reviewed at:** master@277b6f8 on 2026-12-19 (dirty tree: the plan, the audit run and sibling reviews are untracked)
**Slug note:** `python C:\Users\Ryan\Documents\dev\skills\bin\skills.py slugify docs/plans/20261218-html-app-fix-c8.md` → `html-app-fix-c8` (CLI cited).

## Summary

The plan is small, correctly scoped to C8 and its central mechanism is sound: nesting the five spec-only rules under `:where(body:has(.combo))` inside `@layer components` keeps their cascade position and leaves specificity at `0,1,1` or less, so the spec page renders as today while production pages cannot match. Every factual claim I could probe against the tree holds:

- Pre-states re-probed at HEAD: top-level `.` selectors `5`, 4-space-indented `.` selectors `0`, guard occurrences `0`, semicolons `22`, `git diff --ignore-all-space` changed lines `0` — all match the plan's recorded values.
- `combo` appears in exactly one pug file, `v6/src/pug/spec.pug:17` (also the only source hit outside `spec.scss`'s own `.combo` rule).
- `Test-Path v6/node_modules` → `False`; `git ls-files v6/dist` → 5 files (so the no-toolchain constraint and the tracked-dist note are accurate).
- `v6/src/styles/index.scss:9-10` are exactly `@use './spec-generated';` and `@use './spec';`, matching the audit trace and the Re-cluster row.
- `architecture-F8` exists in the audit run, severity `LOW`, and its `smallest_fix` ("remove lines 9-10 from index.scss and load a separate spec stylesheet from spec.pug") matches the plan's Re-cluster row.
- `v6/DESIGN.md` has no browser-support section (see L2), and `.stylelintrc.mjs` does declare `selector-max-specificity: '0,4,0'` and `color-no-hex`.
- `76fd894` is an ancestor of HEAD (`277b6f8`) and `git diff 76fd894..HEAD` over `v6/src/styles`, `v6/src/pug`, `v6/vite.config.ts`, `v6/.stylelintrc.mjs` is empty, so the pre-state values are current even though the anchor SHA is stale (see L3).

Completeness score: 8/10. The tasks are sound and non-vacuous; the two MEDIUM findings are acceptance-strength gaps (a probe that cannot prove its own claim, and no guard on the premise the whole isolation rests on). The remaining items are anchor/wording nits.

## HIGH

None.

## MEDIUM

**[M1 · conf:high] The diff probe counts changed lines of either sign, so it cannot prove "only added".**
The fifth checkbox is labelled "only the guard line and its closing brace are added" but proves `(git diff … | Select-String -Pattern '^[-+][^-+]' | Measure-Object).Count → 2`. One removed line plus one added line also totals `2`, and the semicolon count (22, an absolute total) would survive a declaration swap such as `overflow-wrap: anywhere` → `break-word` on `.token-row small`. Applied: the probe is split into `^-[^-]` → `0` and `^\+[^+]` → `2`, which asserts the claim exactly (re-indentation stays ignored by `--ignore-all-space`).

**[M2 · conf:high] Nothing in Task 1's acceptance protects the premise the isolation rests on: `.combo` is spec-page-only.**
The whole guard is `body:has(.combo)`; the Assumptions line measures that `combo` lives in exactly one pug file today, but no acceptance criterion keeps it that way. If a production page ever gains `.combo`, the spec rules silently apply there again and every existing criterion still passes. Applied: a must-stay-green checkbox re-running the Assumption's own probe (`git grep -l -F 'combo' -- v6/src/pug` → `1`).

## LOW

**[L1 · conf:high] Verification says "the five indented rules unchanged", but acceptance #3 requires them at four spaces.**
Read literally, "unchanged" means keeping the rules at column 0, which fails `^    \.[a-z]` → `5`. Applied: reworded to "the five rules re-indented four spaces (declarations unchanged)".

**[L2 · conf:high] The `:has()` assumption cites `v6/DESIGN.md` for a browser-support policy it does not state.**
`v6/DESIGN.md` contains no browser/legacy/support section (grep for `browser|legacy|has(|support` → no hits), so "declares no legacy-browser support" is literally true but reads as if the document is the authority. Applied: reworded to "no legacy-browser support is declared in `v6/DESIGN.md` (it has no browser-support section)". The degradation claim itself (invalid `:has()` drops the guarded rules, production unaffected) is correct.

## Pending (batched — severity:LOW, confidence:low)

**[L3 · conf:low] Pre-state anchors point at `76fd894`, but HEAD is `277b6f8`.**
`76fd894` is an ancestor and every relevant path is unchanged since it (`git diff 76fd894..HEAD -- v6/src/styles v6/src/pug v6/vite.config.ts v6/.stylelintrc.mjs` → empty; all five probes re-run at HEAD match), so no value is stale. Recommendation: when the plan is picked up, re-anchor to the implementation worktree's HEAD (or append "values re-verified unchanged at `277b6f8`"). Not applied: which SHA is canonical depends on where implementation happens (same call as the C7 round-1 review).

**[L4 · conf:low] The deferred shipped-bundle metric has no recorded baseline.**
The Requirement-coverage row says the dist metric "stays at the pre-state value" without stating it. Starting value measured at HEAD (not a decision): `v6/dist/pyrocarbon.css` contains all five spec.scss rules (`.token-grid`, `.token-swatch span`, `.token-row`, `.token-row small`, `.combo`) and the 23 `.sw-*` rules from `_spec-generated.scss` → `5` spec.scss selectors / `28` spec-only rules. Recommendation: record the baseline in the coverage row so the deferral is checkable.

## Section 9 — Fixes

1. **Split the diff probe so it proves "only added".**
   The single `^[-+][^-+]` → `2` probe passes on a swap; assert removals and additions separately.
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c8.md`
   - Section: `Task 1 → Acceptance (fifth checkbox)`
   - Change: replace `- [ ] only the guard line and its closing brace are added: `(git diff --ignore-all-space -- v6/src/styles/spec.scss | Select-String -Pattern '^[-+][^-+]' | Measure-Object).Count` → `2` (pre-state: `0` — file clean at 76fd894)` with two checkboxes: `^-[^-]` → `0` and `^\+[^+]` → `2`, each `(pre-state: `0` at 76fd894 on 2026-12-19)`.
   - Verify: `Select-String -Path docs/plans/20261218-html-app-fix-c8.md -SimpleMatch "Select-String -Pattern '^[-+][^-+]'"` → 0 hits, and `"Select-String -Pattern '^-[^-]'"` / `"Select-String -Pattern '^\+[^+]'"` → 1 hit each.

2. **Add a must-stay-green guard on the `.combo` premise.**
   The guard is only correct while `.combo` is spec-page-only; Task 1 should re-check the Assumption's probe.
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c8.md`
   - Section: `Task 1 → Acceptance (after the diff checkboxes)`
   - Change: add `- [ ] guard premise holds (must stay green): `(git grep -l -F 'combo' -- v6/src/pug | Measure-Object).Count` → `1` (pre-state: `1` at 76fd894 on 2026-12-19)`.
   - Verify: `(Select-String -Path docs/plans/20261218-html-app-fix-c8.md -SimpleMatch "git grep -l -F 'combo' -- v6/src/pug" | Measure-Object).Count` → `2` (Assumptions + Acceptance).

3. **Fix the "unchanged" wording in Verification.**
   It contradicts the 4-space indent acceptance #3 requires.
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c8.md`
   - Section: `Task 1 → Verification`
   - Change: `the five indented rules unchanged` → `the five rules re-indented four spaces (declarations unchanged)`.
   - Verify: `(Select-String -Path docs/plans/20261218-html-app-fix-c8.md -SimpleMatch 're-indented four spaces (declarations unchanged)' | Measure-Object).Count` → `1`.

4. **Correct the browser-support assumption's evidence.**
   `v6/DESIGN.md` has no browser-support section, so cite the absence honestly.
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c8.md`
   - Section: `Assumptions (second bullet)`
   - Change: `v6/DESIGN.md` declares no legacy-browser support → no legacy-browser support is declared in `v6/DESIGN.md` (it has no browser-support section).
   - Verify: `(Select-String -Path docs/plans/20261218-html-app-fix-c8.md -SimpleMatch 'no legacy-browser support is declared in' | Measure-Object).Count` → `1`.

## Fix review (apply gate)

**Applied (N = 4), not committed:** the subagent brief forbids `git commit`; the plan is untracked, so the orchestrator commits it.

| id | disposition | evidence |
|---|---|---|
| M1 | applied | old `'^[-+][^-+]'` probe → `0` hits; new `'^-[^-]'` → `1`, `'^\+[^+]'` → `1` (`Select-String … -SimpleMatch \| Measure-Object`) |
| M2 | applied | `Select-String … -SimpleMatch "git grep -l -F 'combo' -- v6/src/pug" \| Measure-Object` → `2` (Assumptions + Acceptance) |
| L1 | applied | `Select-String … -SimpleMatch 're-indented four spaces (declarations unchanged)' \| Measure-Object` → `1` |
| L2 | applied | `Select-String … -SimpleMatch 'no legacy-browser support is declared in' \| Measure-Object` → `1` |
| L3 | surfaced | batched — anchor SHA needs an author/worktree decision |
| L4 | surfaced | batched — starting value only, never invented into the plan |

**Re-review of the fix delta (read-back):**

- Line 11 (Assumptions): `v6/DESIGN.md` declares no legacy-browser support → no legacy-browser support is declared in `v6/DESIGN.md` (it has no browser-support section).
- Lines 39-41 (Acceptance): the single `^[-+][^-+]` → `2` checkbox became `^-[^-]` → `0`, `^\+[^+]` → `2`, and a new `git grep … combo` → `1` invariant.
- Line 43 (Verification): `the five indented rules unchanged` → `the five rules re-indented four spaces (declarations unchanged)`.

The new probes are consistent with the measured pre-state (clean tree: `0` changed lines) and with each other: after the edit the added-lines probe expects exactly the guard and its closing brace, and the removals probe pins zero. No other criterion changed.

**Open items for round 2:** L3 (stale anchor SHA) and L4 (unrecorded dist baseline) are batched and never applied. Also unverified by design: the plan is a mitigation only, the full split is re-clustered; `:has()` degradation on old browsers is accepted by assumption because the repo declares no browser matrix; and the compiled CSS cannot be inspected without the toolchain.

**Findings summary:** 6 findings (4 applied, 2 surfaced)
