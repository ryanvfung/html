# Plan Review — docs/plans/20261218-html-app-fix-c6.md

**Target:** docs/plans/20261218-html-app-fix-c6.md
**Parts:** docs/plans/20261218-html-app-fix-c6.md
**Source:** subagent
**Apply mode:** apply
**Round:** 2 of 2 (final)
**Reviewed at:** master@76fd894 on 2026-12-19 (dirty tree: the plan and several review docs are untracked)
**Slug note:** `skills.py` is absent from this install's `review-plan` skill directory (only `SKILL.md` and `src/`), so the slug `html-app-fix-c6` was derived by the documented algorithm (basename → strip date → lowercase/hyphenate) and cross-checked against the sibling `20261219-html-app-fix-c6-plan-review.md`; the CLI could not be cited.

## Round-1 items (judged independently)

| Round-1 id | Item | Round-2 status |
|---|---|---|
| M1 | Placement regexes used `(?ms)`, so `.*` crossed lines and the placement checks passed even on wrong placement | **Resolved.** The plan now uses `(?m)` in both regexes. Re-simulated wrong placement: branch-naming bullet moved under `Structure & conventions:` → `branch-naming under Git workflow: False`; file-layout moved under `Git workflow:` → `file-layout under Structure & conventions: False`. Correct placement prints `True`. |
| L1 | Completeness probe matches the topic filename anywhere in `AGENTS.md`, not only as an index bullet | **Still open** (LOW, confidence:low, batched again below). No prose mention of these filenames exists today, so the probe is sound now. |

## Summary

The plan is sound and correctly scoped: one task, one file (`AGENTS.md`), three one-line index bullets for the three unlisted topic files named by audit finding `docs-F7`. I re-verified it against the tree independently of round 1:

- Pre-state re-measured at HEAD (`76fd894`): index entries `0 / 0 / 0`, placement `False / False / False`, unindexed topic files `3`, `git status --short -- docs/agentic-instructions` empty. The recorded anchor `bf8fcc3` is an ancestor and `git diff bf8fcc3..HEAD -- AGENTS.md docs/agentic-instructions` is empty, so the recorded pre-states still hold at HEAD even though the anchor is no longer HEAD.
- The three topic files exist, there are no nested instruction folders, and the proposed one-line descriptions match their content (branch format `<type>/YYYYMMDD-<slug>` with the slug matching the plan; commit msg / milestone / archive link / close sequence; layout tree with `.root/` shadow sync and excluded files).
- The two excluded files are what the Assumptions say: `README.md` is the folder readme, `agents-project-placeholder.md` is a template placeholder.
- The exact-edit placement matches the current file: `agents-baseline-commit-conventions.md` is the last `Git workflow:` bullet; `Structure & conventions:` starts with `agents-baseline-docs-lifecycle.md`.
- Round-1 M1 is genuinely fixed (wrong placement is now detected).
- New gap found: the acceptance criteria verify the added entries but not the negative side of the Global Constraints ("edit exactly one file", "no new headings or sections") — an unrelated deletion or reflow in `AGENTS.md` would pass all four criteria. Applied a one-line diff guard (M1 below).

Completeness score: 9/10. The applied item closes the collateral-edit gap; the remaining item is a probe-robustness nit.

## HIGH

None.

## MEDIUM

**[M1 · conf:high] No guard that `AGENTS.md` gained only the three index lines.**
The four acceptance criteria check the three new entries, their placement, completeness and the docs folder; an implementer who deleted an existing index bullet (or added a stray heading) would still satisfy all of them. `AGENTS.md` is tracked and clean, so the exact edit is directly observable as `3 0 AGENTS.md` from `git diff --numstat HEAD -- AGENTS.md`. Applied: that probe was added to the Verification block, with its expected line and a matching acceptance checkbox.

## LOW

None (L1 is batched below).

## Pending (batched — severity:LOW, confidence:low)

**[L1 · conf:low] The completeness probe matches the topic filename anywhere in `AGENTS.md`, not just as an index bullet.**
`$topic | Where-Object { $raw -notmatch [regex]::Escape($_) }` would count a file as indexed if its name merely appeared in prose. No such prose exists today (pre-state 3 is correct), so the probe is sound now, but a future mention would hide a genuinely unlisted file. Recommendation: anchor the probe to the bullet form, e.g. `(?m)^- `docs/agentic-instructions/` + `[regex]::Escape($_)` + '`'`. Not applied: whether to tighten a heuristic guard is a judgment call for the author, and the stricter form could false-positive on a differently formatted entry.

## Section 9 — Fixes

1. **Assert the `AGENTS.md` diff is exactly three added lines.** Add a probe that fails if the edit removes or rewrites anything.
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c6.md`
   - Section: Task 1 `**Acceptance:**` and `**Verification:**` block
   - Change: added `"AGENTS.md diff lines: " + ((git diff --numstat HEAD -- AGENTS.md) -replace "`t", ' ')` before the final `git status` line, the expected line `AGENTS.md diff lines: 3 0 AGENTS.md`, and the acceptance checkbox `` `AGENTS.md` gained only the three index lines, nothing removed (`3 0 AGENTS.md` from the diff probe; `pre-state: no diff at bf8fcc3 on 2026-12-19`). ``
   - Verify: `Select-String -Path docs\plans\20261218-html-app-fix-c6.md -Pattern 'numstat HEAD -- AGENTS.md'` → 1 match

2. **Anchor the completeness probe to the bullet form.** Restrict the unindexed check to index bullets so a prose mention cannot mask an unlisted file.
   - Confidence: low
   - File: `docs/plans/20261218-html-app-fix-c6.md`
   - Section: Task 1 `**Verification:**` block (unindexed topic files line)
   - Change: replace `$raw -notmatch [regex]::Escape($_)` with `$raw -notmatch ('(?m)^- `docs/agentic-instructions/' + [regex]::Escape($_) + '`')`
   - Verify: `Select-String -Path docs\plans\20261218-html-app-fix-c6.md -SimpleMatch -Pattern "notmatch ('(?m)^- "` → 1 match
   - Not applied: confidence:low.

## Fix review

| id | disposition | evidence |
|---|---|---|
| M1 | applied | `Select-String -Path docs\plans\20261218-html-app-fix-c6.md -Pattern 'numstat HEAD -- AGENTS.md'` → 1 match; the probe at pre-state prints `AGENTS.md diff lines: ` (empty diff), and `git diff --numstat HEAD -- AGENTS.md` is empty on the clean tree |
| L1 | surfaced | batched; not applied |

Re-review of the fix delta: only a verification line, its expected line and one acceptance checkbox were added; no existing acceptance value, pre-state, file set, or Delegable field changed.

`2 findings (1 applied, 1 surfaced)` — 1 batched.

_Commit skipped: this review subagent is constrained to not run git commit; the plan is left modified and uncommitted._
