# Plan Review — docs/plans/20261218-html-app-fix-c7.md

**Target:** docs/plans/20261218-html-app-fix-c7.md
**Parts:** docs/plans/20261218-html-app-fix-c7.md
**Source:** subagent
**Apply mode:** apply
**Round:** 2 of 2 (final)
**Reviewed at:** master@9ace353 on 2026-12-19 (dirty tree: plan and several docs are untracked)
**Slug note:** `skills.py` is not present under the skill directory in this install (`review-plan/` holds only `SKILL.md` and `src/`), so the slug (`html-app-fix-c7`) is derived by the documented algorithm (basename → strip date → lowercase/hyphenate) and cross-checked against the sibling `20261219-html-app-fix-c6-plan-review.md`; the CLI could not be cited.

## Summary

Independent re-review of the current plan text. All recorded pre-state values were re-probed at HEAD (`9ace353`, not the round-1 `108f0d7`) and still hold exactly: `archive/` 63 files, 10 MD5 duplicate groups, `z34p.css` 5,937 bytes, 8 delete targets present, 0 `@import` matches, `total=14 resolved=13` index hrefs. The 10 duplicate groups are the 9 `.dwt.html`/`.html` pairs plus `z33.css` == `z34p.css`; the 8 Task 1 paths are all tracked (so `git status` will report deletions), no tracked or working-tree file references any `.dwt.html` (`git grep dwt.html HEAD` → exit 1), and no other plan in `docs/plans/` mentions these files.

Round-1 items: **H1 resolved** (Task 1 now expects `2`, Task 2 still asserts `1`; arithmetic 10−8=2, 2−1=1 matches measurement). **L1 still open** (anchor `bf8fcc3` now four commits behind `9ace353`; values unchanged). **L2 still open** (guard covers `index.html` only; Assumptions line 7 already records that `README.md` links only `.html`). **L3 fixed this round** (re-adjudicated `confidence:high`: the correction is purely mechanical). Round-1's "C7 owned files unverifiable" note is answered: `quality-F9`'s `evidence.trace` in `docs/audits/20261218-html-app-audit-run/findings.json` lists exactly the 8 Task 1 paths (plus the CSS pair), corroborating the plan's scope and the `z10-simple` deferral.

Two new findings: the Task 1 Verification assumed unstaged deletions only (fixed), and the Goal over-states the result while one `.dwt.html` pair is deliberately deferred (surfaced).

Completeness score: 9/10. No HIGH or MEDIUM finding remains; the residual items are documentation nits.

## HIGH

None.

## MEDIUM

None.

## LOW

**[L3 · conf:high] Size-check parenthetical misdescribes the 9th file.**
"~2 tasks / ~9 files → single plan (… the 9th file is a deletion)" — the 9 files are 8 deletions (Task 1) plus 1 modification (`z34p.css`, Task 2); the 9th file is the modification. Re-adjudicated from round 1's `conf:low` because the correction is purely mechanical with no design decision. Applied: the parenthetical now reads "8 deletions + 1 CSS alias".

**[N1 · conf:high] Task 1 Verification assumes unstaged deletions (` D`).**
`git status --short` prints ` D` after a plain `Remove-Item`, but `D ` when the deletion is staged (e.g. the natural `git rm`). An implementer who uses `git rm` would see a "wrong" status and could try to undo the staging. Applied: the line now reads "shown as deleted (` D` after a plain remove; `D ` if `git rm` staged them)".

## Pending (batched — severity:LOW, confidence:low)

**[L1 · conf:low] Pre-state anchors point at `bf8fcc3`, but HEAD is now `9ace353`.**
`bf8fcc3` is an ancestor four commits behind (commits `108f0d7`, `5b4d426`, `76fd894`, `9ace353`; only archive README and unrelated v6/5.2 files changed). Every recorded value was re-probed at `9ace353` and is unchanged, so no total is stale. Recommendation: when the implementation worktree exists, add one line under Global Constraints ("pre-state values re-verified unchanged at `<SHA>` on `<date>`") or refresh the anchor. Not applied: the canonical SHA depends on where implementation happens.

**[L2 · conf:low] The regression guard covers `archive/index.html` links but not `archive/README.md` links.**
The Goal says "without breaking any archive link"; the Task 1 guard parses only `index.html`. `README.md` is a link surface too (currently 14 markdown links to `.html` artifacts, none to a `.dwt.html`; verified). Assumptions line 7 already records that fact, but the guard does not prove it. Recommendation: add "README.md links are out of scope (C5 owns the file); its links name only `.html` artifacts, none deleted here" to Task 1's Verification, or extend the guard. Not applied: judgment call on scope.

**[N2 · conf:low] The Goal over-states the outcome while one duplicate pair is deliberately deferred.**
"Remove the byte-identical duplicate blobs kept in `archive/`" implies all of them; the plan intentionally leaves `archive/1.0/z10-simple.dwt.html` for re-cluster, so the duplicate-group count ends at `1`, not `0`. The deferral is documented in Assumptions and "Re-cluster requests", so this is wording only. Recommendation: append "(C7 scope; the `z10-simple` pair is deferred to re-cluster)" to the Goal.

## Section 9 — Fixes

1. **Size-check parenthetical misdescribes the 9th file.**
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c7.md`
   - Section: `Size check` (line 11)
   - Change: replace `the 9th file is a deletion` with `8 deletions + 1 CSS alias`
   - Verify: `Select-String -Path docs/plans/20261218-html-app-fix-c7.md -Pattern '1 CSS alias' | Measure-Object` → Count 1; `… -Pattern '9th file is a deletion'` → Count 0

2. **Task 1 Verification assumes unstaged deletions.**
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c7.md`
   - Section: `Task 1 → Verification` (line 41)
   - Change: replace ``shown as ` D` (deleted)`` with ``shown as deleted (` D` after a plain remove; `D ` if `git rm` staged them)``
   - Verify: `Select-String -Path docs/plans/20261218-html-app-fix-c7.md -Pattern 'plain remove' | Measure-Object` → Count 1

## Fix review (apply gate)

**Applied (N = 2), not committed:** the reviewer subagent does not run `git commit`; the plan is untracked, so the orchestrator commits it. Backup written to `docs/plans/20261218-html-app-fix-c7.md.bak.20261219-123601` (untracked, not in `.gitignore`; a path-scoped `git add -- <plan>` will not stage it, but it should be removed after the orchestrator commits).

| id | disposition | evidence |
|---|---|---|
| L3 | applied | `Select-String … -Pattern '1 CSS alias'` → `1`; `-Pattern '9th file is a deletion'` → `0` |
| N1 | applied | `Select-String … -Pattern 'plain remove'` → `1` |
| L1 | surfaced | batched — anchor SHA depends on the implementation worktree |
| L2 | surfaced | batched — guard scope is a judgment call |
| N2 | surfaced | batched — Goal wording |

**Re-review of the fix delta (read-back):**

- Line 11: `**Size check:** ~2 tasks / ~9 files → single plan (noise floor: ≤ 3 tasks; 8 deletions + 1 CSS alias)`
- Line 41: `**Verification:** `git status --short -- archive` → Expected: exactly the 8 paths above shown as deleted (` D` after a plain remove; `D ` if `git rm` staged them), nothing else under `archive/`; and the Acceptance commands above print `0`, `55`, `2`, `total=14 resolved=13` (Task 2 then drops the MD5 group count to `1`).`

No acceptance value changed; both edits are wording-only.

## Residual risks

- C7's owned-file list is an orchestrator assignment, not a repo file. Scope is corroborated by `quality-F9`'s trace (8 paths + CSS pair) but `quality-F9`'s title says "10 pairs" and `docs/audits/20261218-html-app-quality-audit.md` lists all 10, so a reader of the audit alone may expect the `z10-simple` pair to be handled here. The plan tracks it under "Re-cluster requests".
- The `archive/index.html` guard is anchored to today's 14/13 counts; it stays green only while `index.html` is unchanged. That is the intended invariant.
- Pre-state anchors were measured at `bf8fcc3` and are unchanged at `9ace353`; if `archive/` changes before implementation, the anchors need a refresh (L1).
- Deleting tracked historical files is irreversible outside git history; the plan keeps content in history and rewrites nothing.

**Findings summary:** 5 findings (2 applied, 3 surfaced)
