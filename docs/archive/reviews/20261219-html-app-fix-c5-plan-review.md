# Plan Review — docs/plans/20261218-html-app-fix-c5.md

**Target:** docs/plans/20261218-html-app-fix-c5.md
**Parts:** docs/plans/20261218-html-app-fix-c5.md
**Source:** subagent
**Apply mode:** apply
**Round:** 1 of 2
**Reviewed at:** master@af524b5 on 2026-12-19 (dirty tree: plan and several docs are untracked)
**Slug note:** `skills.py slugify` was not found under the skill directory (`review-plan/bin/` is absent in this install), so the slug (`html-app-fix-c5`) was derived by the documented algorithm and cross-checked against the sibling `20261219-html-app-fix-c3-plan-review.md`; the CLI could not be cited.

## Summary

The plan is sound and well-scoped: one task, one file (`archive/README.md`), repairing the nine v1–v3 links named by `perceived-quality-F6`. I re-ran every checkable claim against the tree and they all hold:

- pre-state (re-measured at `af524b5`): `TOTALLINKS: 16`, `PREFIXED: 9`, `MISSING: 9` — exactly the recorded annotation
- all nine corrected targets exist: `3.3/z34ps.html`, `3.3/z33.html`, `3.2/ze32.html`, `3.1/z31-pyro.html`, `3.0/z30.html`, `2.1/z21.html`, `2.0/z20.html`, `1.0/z10-simple.html`, `1.0/z10.html` → `Test-Path` all `True`
- simulated post-fix (in-memory rewrite of the targets): `TOTALLINKS: 16`, `PREFIXED: 0`, `MISSING: 0` — the Expected is satisfiable, not never-green
- the cited finding exists and matches: `docs/audits/20261218-html-app-audit-run/findings.json:928` (`perceived-quality-F6`, `archive/README.md:72-130`, recommendation "Drop the leading archive/ from links inside archive/")
- the nine line numbers named in **Files:** (72, 76, 83, 88, 101, 113, 118, 128, 130) are exactly the archive/-prefixed links

Completeness score: 9/10. The two applied items are rationale/coverage precision; the remaining items are a guard-invariant annotation and a scheme-filter robustness nit.

## HIGH

None.

## MEDIUM

**[M1 · conf:low] Acceptance criterion 3 is already-green at its recorded pre-state.**
`Total link count unchanged at 16` has pre-state `16` and Expected `16`. Read literally against `plan-writing` § Acceptance pre-state ("Already-green → re-anchor"), it certifies nothing. It is not fully vacuous: it is a regression guard, because the edit could delete a link while the other two criteria still pass (a deleted *working* link leaves `PREFIXED: 0` and `MISSING: 0`). But the plan does not say it is a guard, so a reader cannot tell it apart from a tautology. Recommendation: either annotate it as an invariant (`old = 16; must remain 16`) or fold it into the `MISSING` criterion. I did not invent a replacement count: re-anchoring is a decision for the author.

## LOW

**[L1 · conf:high] The Architecture rationale over-generalizes "v4/v5 links".**
It says the sibling-relative form matches "the already-correct v4/v5 links", but only v5.0 and v4.x are sibling-relative; v5.1 and v5.2 are written `../5.1/z51.html` and `../5.2/dist/z52.html` (parent-relative). The claim is wrong for two of the four v5 links. Applied: reworded to `5.0/4.x links` with a note that v5.1/v5.2 use the `../` form.

## Pending (batched — severity:LOW, confidence:low)

**[L2 · conf:low] The `MISSING` probe excludes only `https?:` and `#`.**
`Where-Object { $_ -notmatch '^(https?:|#)' }` would treat any other scheme (`mailto:`, `ftp:`, `data:`) as a filesystem path and count it missing. No such link exists today, so the probe is correct now, but the next edit that adds one turns the check red for a non-defect. Recommendation: exclude any URI scheme (`-notmatch '^[a-z][a-z0-9+.-]*:'`) or add a one-line note that only `http(s)` and anchors are expected.

## Section 9 — Fixes

1. **Correct the Architecture link-form claim.** Only 5.0/4.x are sibling-relative; v5.1/v5.2 use `../`.
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c5.md`
   - Section: header `**Architecture:**` (line 4)
   - Change: replace `matching the already-correct v4/v5 links (\`4.1/z41.html\`, \`5.0/z50.html\`).` with `matching the already-correct 5.0/4.x links (\`4.1/z41.html\`, \`5.0/z50.html\`; note v5.1/v5.2 use the parent-relative \`../\` form instead).`
   - Verify: `Select-String -Path docs\plans\20261218-html-app-fix-c5.md -Pattern '5\.0/4\.x links'`

2. **Name the 404 metric in the Requirement coverage row.** The clause is about links 404ing, which is measured by `MISSING`, but the owner named only `PREFIXED`.
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c5.md`
   - Section: `## Requirement coverage` table row (line 46)
   - Change: replace `Task 1 — PREFIXED 9 → 0` with `Task 1 — PREFIXED 9 → 0 and MISSING 9 → 0`
   - Verify: `Select-String -Path docs\plans\20261218-html-app-fix-c5.md -Pattern 'and MISSING 9'`

## Fix review

| id | disposition | evidence |
|---|---|---|
| L1 | applied | `Select-String ... -Pattern '5\.0/4\.x links'` → line 4: `... matching the already-correct 5.0/4.x links (4.1/z41.html, 5.0/z50.html; note v5.1/v5.2 use the parent-relative ../ form instead).` |
| L2 | applied | `Select-String ... -Pattern 'and MISSING 9'` → line 46: `| v1–v3 links stop 404ing (drop leading archive/) | Task 1 — PREFIXED 9 → 0 and MISSING 9 → 0 |` |

Re-review of the fix delta: both edits are prose only. No acceptance value, pre-state, verification command, Expected line, file set, or Delegable field changed, so the task's acceptance semantics are untouched. Remaining findings (M1, L2) are surfaced for round 2.

`3 findings (2 applied, 1 surfaced)` — 1 batched.

_Fix commit skipped: this review subagent is constrained to not run git commit; the plan is left modified and uncommitted._
