# Plan Review — docs/plans/20261218-html-app-fix-c8.md

**Target:** docs/plans/20261218-html-app-fix-c8.md
**Parts:** docs/plans/20261218-html-app-fix-c8.md
**Source:** subagent
**Apply mode:** apply
**Round:** 2 of 2
**Reviewed at:** master@1182ded on 2026-12-19 (dirty tree: the plan, sibling reviews and the audit run are untracked)
**Slug note:** `python C:\Users\Ryan\Documents\dev\skills\bin\skills.py slugify docs/plans/20261218-html-app-fix-c8.md` → `html-app-fix-c8` (CLI cited; the installed skill dir has no `bin/skills.py`).

## Summary

The plan is small, correctly scoped to C8, and its central mechanism is sound: nesting the five spec-only rules under `:where(body:has(.combo))` inside `@layer components` keeps their cascade position and leaves the guard at zero specificity, so the spec page renders as today while production pages cannot match. This round I re-probed every claim at the current HEAD and additionally **simulated the planned edit** on a scratch copy of `spec.scss`: with the five rules indented four spaces under the guard, `git diff --ignore-all-space` yields `0` removals / `2` additions, the guard occurs once, `^    \.[a-z]` → `5`, `^\.[a-z]` → `0`, `;` → `22`. Every acceptance Expected is therefore achievable, and the round-1 diff-probe split does exactly what it claims.

Evidence re-checked this round:

- HEAD moved since round 1 (`1182ded` now, `277b6f8` in round 1). `76fd894` is still an ancestor and `git diff 76fd894..HEAD -- v6/src/styles v6/src/pug v6/vite.config.ts v6/.stylelintrc.mjs v6/dist` is empty, so all pre-states remain current.
- Pre-states at HEAD: guard `0`, top-level `^\.[a-z]` `5`, 4-space `^    \.[a-z]` `0`, `;` `22`, `git diff` `0`/`0`; `combo` in exactly one pug file (`v6/src/pug/spec.pug:17`, rendered six times: 2 themes × 3 densities, so the marker is always present on the spec page); `Test-Path v6/node_modules` → `False`; `v6/src/styles/index.scss:9-10` = `@use './spec-generated';` / `@use './spec';`; `v6/DESIGN.md` has no browser/legacy/support text; `.stylelintrc.mjs` declares `selector-max-specificity: '0,4,0'` and `color-no-hex`.
- `architecture-F8` exists in the audit run (severity `LOW`, `smallest_fix` = remove `index.scss:9-10` and load a separate spec stylesheet from `spec.pug`), matching the Re-cluster row.

Round-1 adjudication: **M1, M2, L1, L2 resolved** (all four Verify commands pass against the plan text). **L3 (anchor SHA) and L4 (dist baseline) still open**, kept batched at `confidence:low`; their current measurements are recorded below.

Completeness score: 9/10. The remaining gap is the missing dist baseline (documentation only); nothing in the plan is unsound or non-satisfiable.

## HIGH

None.

## MEDIUM

None.

## LOW

None (round-1 L1 and L2 are resolved in the plan text).

## Pending (batched — severity:LOW, confidence:low)

**[L3 · conf:low] Pre-state anchors point at `76fd894`, but HEAD is now `1182ded`.**
`76fd894` is an ancestor and every relevant path is unchanged since it (`git diff 76fd894..HEAD -- v6/src/styles v6/src/pug v6/vite.config.ts v6/.stylelintrc.mjs v6/dist` → empty), and every probe re-run at HEAD matches the plan's recorded value, so nothing is stale. Recommendation: at implementation time re-anchor to the worktree HEAD (or append "values re-verified unchanged at `<SHA>`"). Not applied: the canonical SHA depends on where implementation happens, and a new SHA is a value the plan never supplies (narrative only, never `confidence:high`).

**[L4 · conf:low] The deferred shipped-bundle metric has no recorded baseline.**
The Requirement-coverage row says the dist metric "stays at the pre-state value" without stating it. Measured at HEAD (starting value, not a decision): `v6/dist/pyrocarbon.css` contains all five `spec.scss` rules (`.token-grid`, `.token-swatch span`, `.token-row`, `.token-row small`, `.combo`) plus 23 `.sw-*` occurrences from `_spec-generated.scss` → **5 spec.scss selectors / 28 spec-only rules**; `v6/dist` is unchanged since `76fd894`. Recommendation: record the baseline in the coverage row so the deferral is checkable. Not applied: a value the plan never supplies is narrative-only under the skill's rule.

## Section 9 — Fixes

No entries: round 2 produced no `confidence:high` finding, so no plan edit and no commit (the plan is untracked and stays untouched; the orchestrator commits it).

## Fix review (apply gate)

N = 0 applied this round. Round-1 fixes re-verified, not re-applied:

| id | disposition | evidence |
|---|---|---|
| M1 | resolved | plan's own Verify: `'^[-+][^-+]'` → 0 hits; `'^-[^-]'` → 1; `'^\+[^+]'` → 1 |
| M2 | resolved | `"git grep -l -F 'combo' -- v6/src/pug"` → 2 hits (Assumptions + Acceptance) |
| L1 | resolved | `'re-indented four spaces (declarations unchanged)'` → 1 hit |
| L2 | resolved | `'no legacy-browser support is declared in'` → 1 hit |
| L3 | surfaced | batched — anchor SHA is a narrative-only value |
| L4 | surfaced | batched — starting value only, never invented into the plan |

Residual risks (accepted, not defects):

- `:has()` is unsupported on old browsers: the guarded rules drop there (spec page degrades, production unaffected). Accepted by assumption; the repo declares no browser matrix.
- Without `v6/node_modules` the compiled CSS, the spec page's rendering and `v6/test/spec.spec.ts` (which queries `.combo`) cannot be run; equivalence is argued from cascade rules, not observed.
- `v6/dist` goes stale after the source edit; `npm run check:dist` would flag it until a rebuild (re-cluster).
- `.combo` is a generic class name: a production page adding it in pug is caught by the must-stay-green probe, one added via JS is not.
- This is a mitigation: the rules stay in the shipped bundle; the audit finding's full fix is re-clustered.
- Acceptance #5/#6 are index-sensitive (`git diff` vs the index); run them before staging. The Verification's ` M v6/src/styles/spec.scss` expectation already implies an unstaged result.

**Findings summary:** 2 findings (2 surfaced)
