# Plan Review — docs/plans/20261218-html-app-fix-c7.md

**Target:** docs/plans/20261218-html-app-fix-c7.md
**Parts:** docs/plans/20261218-html-app-fix-c7.md
**Source:** subagent
**Apply mode:** apply
**Round:** 1 of 2
**Reviewed at:** master@108f0d7 on 2026-12-19 (dirty tree: plan and several docs are untracked)
**Slug note:** `skills.py` was not found under the skill directory (`review-plan/bin/` is absent in this install), so the slug (`html-app-fix-c7`) was derived by the documented algorithm (basename → strip date → lowercase/hyphenate) and cross-checked against the sibling `20261219-html-app-fix-c6-plan-review.md`; the CLI could not be cited.

## Summary

The plan is small, archive-only and correctly scoped to C7: delete 8 byte-identical `.dwt.html` copies and collapse the `z33.css` / `z34p.css` pair with a one-line `@import` alias. Every factual claim I could probe against the tree holds:

- `archive/` holds 63 files at HEAD; deleting the 8 named paths gives exactly 55 (Task 1 acceptance #2 pre-state/post-state correct).
- MD5 grouping over all 63 archive files yields exactly 10 duplicate groups: the 9 `.dwt.html`/`.html` pairs plus `z33.css` == `z34p.css` (both 5,937 bytes). The 8 Task 1 paths are each the second member of their own two-file group; `archive/1.0/z10-simple.dwt.html` is the deferred 9th; `archive/3.3/z33.dwt.html` is genuinely not a duplicate (38 insertions / 31 deletions vs `z33.html`).
- No tracked content at HEAD references any `dwt.html` (`git grep dwt.html HEAD` → no output, exit 1), and `archive/README.md` / `archive/index.html` contain no `.dwt.html` link, so the deletions break nothing.
- `z33.css` is linked by `z33.html` and `z33.dwt.html`; `z34p.css` by `z34p.html` and `z34p.dwt.html`. After Task 1 deletes `z34p.dwt.html`, the alias keeps `z34p.html`'s only remaining `<link>` target valid.
- `archive/index.html` has 15 single-quoted `href`s; 14 after dropping the http font URL, 13 resolve (`z51` is dangling, pre-existing) — the recorded `total=14 resolved=13` is exact.
- No other plan in `docs/plans/` mentions the archive duplicate files → no cross-plan overlap.

Completeness score: 8/10. The one applied finding is a real arithmetic/ordering defect in Task 1's acceptance; the batched items are guard-and-anchor nits.

## HIGH

**[H1 · conf:high] Task 1's MD5 duplicate-group acceptance expects `1`, but Task 1 alone can only reach `2` — it stalls the implementer.**
Task 1's third checkbox (and its Verification line) assert the MD5 duplicate-group count drops `10 → 1` after deleting the 8 `.dwt.html` copies. Each deletion breaks exactly one two-member group, so after Task 1 the count is `10 − 8 = 2`: the deferred `z10-simple` pair **and** the `z33.css`/`z34p.css` pair, which only Task 2 collapses. Running Task 1's acceptance in isolation prints `2` and fails. If the author instead intends acceptance at end-of-plan, the criterion should say so explicitly; under the plan's own per-task Verification structure it does not. Applied: Task 1 now expects `2` and names both remaining pairs, with a note that Task 2 brings it to `1`.

## MEDIUM

None.

## LOW

None (L1–L3 are batched below).

## Pending (batched — severity:LOW, confidence:low)

**[L1 · conf:low] Pre-state anchors point at `bf8fcc3`, but HEAD is `108f0d7`.**
`bf8fcc3` is an ancestor one commit behind HEAD (`108f0d7` only; only `archive/README.md` changed). I re-probed every recorded value at HEAD and they are unchanged (63 files, 10 MD5 groups, 5,937 bytes, 8 duplicate paths, 0 import matches, 14/13 hrefs), so the totals are not stale. Recommendation: when the plan is picked up, refresh the anchor to the implementation worktree's HEAD (or add "values re-verified unchanged at `108f0d7`") so the annotation is checkable against the tree it will run on. Not applied: which SHA is canonical depends on where implementation happens, so this needs an author decision.

**[L2 · conf:low] The regression guard covers `archive/index.html` links but not `archive/README.md` links.**
The Goal says "without breaking any archive link"; Task 1's href guard parses only `index.html`. `README.md` is a link surface too (edited recently by C5). Today it contains no `.dwt.html` reference (verified), so the deletions break nothing, but the guard does not prove it. Recommendation: extend the guard to `README.md` hrefs, or state in the plan that README links are out of scope because C5 owns that file.

**[L3 · conf:low] Size-check parenthetical misdescribes the 9th file.**
"~2 tasks / ~9 files → single plan (… the 9th file is a deletion)" — the 9 files are 8 deletions (Task 1) plus 1 modification (`z34p.css`, Task 2); the 9th file is the modification, not a deletion. Cosmetic; recommendation: drop the parenthetical or reword to "8 deletions + 1 CSS alias".

## Section 9 — Fixes

1. **Task 1's MD5 duplicate-group acceptance cannot pass after Task 1.**
   Task 1 alone leaves 2 duplicate groups (the deferred `z10-simple` pair and the `z33.css`/`z34p.css` pair Task 2 collapses), so the criterion must expect `2`, not `1`.
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c7.md`
   - Section: `Task 1 → Acceptance (third checkbox) and Verification`
   - Change: replace `Remaining duplicate MD5 groups drop from 10 to 1 (the \`z10-simple\` pair, deferred by re-cluster):` … `→ \`1\`` with `Remaining duplicate MD5 groups drop from 10 to 2 after this task (the \`z10-simple\` pair, deferred by re-cluster, and the \`z33.css\`/\`z34p.css\` pair Task 2 collapses; Task 2's Verification asserts the final \`1\`):` … `→ \`2\``; in the Verification line replace the expected sequence `` `0`, `55`, `1`, `total=14 resolved=13` `` with `` `0`, `55`, `2`, `total=14 resolved=13` (Task 2 then drops the MD5 group count to `1`) ``.
   - Verify: `Select-String -Path docs/plans/20261218-html-app-fix-c7.md -Pattern 'drop from 10 to 2 after this task','print `0`, `55`, `2`' | Measure-Object` → Count 2; and the arithmetic at HEAD: 10 measured groups − the 8 two-member groups Task 1 breaks = 2.

## Fix review (apply gate)

**Applied (N = 1), not committed:** the subagent brief forbids `git commit`; the plan is untracked, so the orchestrator commits it.

| id | disposition | evidence |
|---|---|---|
| H1 | applied | `Select-String -Path docs/plans/20261218-html-app-fix-c7.md -Pattern 'drop from 10 to 2 after this task','print `0`, `55`, `2`' \| Measure-Object` → `2` |
| L1 | surfaced | batched — anchor SHA needs an author decision |
| L2 | surfaced | batched — guard scope is a judgment call |
| L3 | surfaced | batched — cosmetic |

**Re-review of the fix delta (read-back diff):**

- Task 1 Acceptance #3: `… drop from 10 to 1 (the z10-simple pair …) … → 1` → `… drop from 10 to 2 after this task (the z10-simple pair …, and the z33.css/z34p.css pair Task 2 collapses; Task 2's Verification asserts the final 1) … → 2`
- Task 1 Verification: expected sequence `0, 55, 1, total=14 resolved=13` → `0, 55, 2, total=14 resolved=13 (Task 2 then drops the MD5 group count to 1)`

The fix is consistent with Task 2's Verification (still asserts `1`) and with the measured pre-state (10 groups at HEAD, 8 two-member groups broken by Task 1 → 2). No other acceptance criterion changed.

**Open items for round 2:** L1–L3 (batched, never applied); C7's owned-files list is not in the repo (the audit run holds only `findings.json`, `manifest.json`, `run-metadata.json`), so the 8-file scope and the `z10-simple` deferral rest on the orchestrator's cluster assignment and could not be independently verified; and the per-task vs end-of-plan acceptance semantics is the root cause behind H1.

**Findings summary:** 4 findings (1 applied, 3 surfaced)
