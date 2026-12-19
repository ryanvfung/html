# Plan Review — docs/plans/20261218-html-app-fix-c6.md

**Target:** docs/plans/20261218-html-app-fix-c6.md
**Parts:** docs/plans/20261218-html-app-fix-c6.md
**Source:** subagent
**Apply mode:** apply
**Round:** 1 of 2
**Reviewed at:** master@bf8fcc3 on 2026-12-19 (dirty tree: plan and several docs are untracked)
**Slug note:** `skills.py` was not found under the skill directory (`review-plan/bin/` is absent in this install), so the slug (`html-app-fix-c6`) was derived by the documented algorithm (basename → strip date → lowercase/hyphenate) and cross-checked against the sibling `20261219-html-app-fix-c5-plan-review.md`; the CLI could not be cited.

## Summary

The plan is sound and correctly scoped: one task, one file (`AGENTS.md`), adding three one-line index bullets for the three unlisted topic files named by audit finding `docs-F7` (`docs/audits/20261218-html-app-audit-run/findings.json:635`, "AGENTS.md index omits topic files that exist in the instructions folder", severity LOW). I re-ran every checkable claim against the tree at the anchor and they hold:

- pre-state re-measured at `bf8fcc3` (HEAD): index entries `0 / 0 / 0`; placement `False / False / False`; unindexed topic files `3` — exactly the recorded annotations
- `git status --short -- docs/agentic-instructions` is empty at the anchor
- all three topic files exist and the proposed one-line descriptions match their content (branch format `<type>/YYYYMMDD-<slug>`; commit msg / milestone / archive / close sequence; layout tree with `.root/` shadow sync and excluded files)
- the workspace-root `AGENTS.md` is generated from `.root/AGENTS.md` and differs from the repo-root project index, so the Assumptions' scope claim is correct
- the edit's placement instructions match the current file: `agents-baseline-commit-conventions.md` is the last `Git workflow:` bullet, and `Structure & conventions:` starts with `agents-baseline-docs-lifecycle.md`
- requirement coverage: all three Goal clauses (repo-layout, commit-message, branch-naming) map to T1, and the two excluded files are deferred in Assumptions with a stated reason

Completeness score: 9/10. The applied item is a vacuous placement check; the remaining item is a probe-robustness nit.

## HIGH

None.

## MEDIUM

**[M1 · conf:high] Placement checks are vacuous: `(?ms)` lets `.*` cross lines.**
In the Verification block, `'(?ms)^Git workflow:\r?\n(?<b>(?:- .*\r?\n)+)'` has the `s` flag, so `.` matches newlines and the capture group runs from the first bullet to the end of the file — `$gitBlock` contains the `Structure & conventions:` header and everything after it. I simulated the wrong placement (branch-naming bullet inserted under `Structure & conventions:`) and the check still printed `branch-naming under Git workflow: True`. The criterion can only fail when the bullet is absent, not when it is misplaced, so for two of the three placement claims it certifies nothing. Applied: changed both `(?ms)` to `(?m)`; the same simulation now prints `False`, and correct placement prints `True`.

## LOW

None (L1 is batched below).

## Pending (batched — severity:LOW, confidence:low)

**[L1 · conf:low] The completeness probe matches the topic filename anywhere in AGENTS.md, not just as an index bullet.**
`$topic | Where-Object { $raw -notmatch [regex]::Escape($_) }` would count a file as indexed if its name merely appeared in prose. No such prose exists today (pre-state 3 is correct), so the probe is sound now, but a future mention would hide a genuinely unlisted file. Recommendation: anchor the probe to the bullet form, e.g. `(?m)^- `docs/agentic-instructions/` + `[regex]::Escape($_)` + '`'`. Not applied: the current check is a heuristic guard and tightening it is a judgment call for the author.

## Section 9 — Fixes

1. **Drop the `s` flag from both placement regexes.** `(?ms)` makes `.*` span newlines, so `$gitBlock`/`$structBlock` capture to EOF and the placement assertions pass on wrong placement.
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c6.md`
   - Section: Task 1 `**Verification:**` block (lines 59–60)
   - Change: replace `'(?ms)^Git workflow:\r?\n` with `'(?m)^Git workflow:\r?\n` and `'(?ms)^Structure & conventions:\r?\n` with `'(?m)^Structure & conventions:\r?\n`
   - Verify: `(Get-Content docs\plans\20261218-html-app-fix-c6.md -Raw) -match '\(\?m\)\^Git workflow'` → `True`

## Fix review

| id | disposition | evidence |
|---|---|---|
| M1 | applied | `(Get-Content docs\plans\20261218-html-app-fix-c6.md -Raw)` probes → `has (?m)^Git workflow: True`, `has (?m)^Structure: True`, `still has (?ms): False`; wrong-placement simulation with the fixed regex → `wrong placement now detected as under Git workflow: False` |

Re-review of the fix delta: two regex flags changed (`s` removed); no acceptance value, pre-state, Expected line, file set, or Delegable field changed. The placement checks now discriminate placement instead of mere presence. Remaining finding (L1) is surfaced for round 2.

`2 findings (1 applied, 1 surfaced)` — 1 batched.

_Commit skipped: this review subagent is constrained to not run git commit; the plan is left modified and uncommitted._
