# Code Review — html-app-fix-c4

**Target:** html-app-fix-c4 (branch, merged head 9ace353; base master 76fd894)
**Source:** session
**Diff source:** range 76fd894..HEAD
**Review status:** complete
**Plan:** docs/plans/20261218-html-app-fix-c4.md
**Axes recorded:** correctness, edge cases, style/consistency, security, performance, tests, spec fidelity, verification scope, text integrity, plan coverage
**Slug note:** `skills.py` is absent from `C:\Users\Ryan\.config\opencode\skills\verify-code` (only `SKILL.md` and `src/SKILL.md` exist), so the slug `html-app-fix-c4` was derived by the documented algorithm and the `review-path` CLI could not be cited. `**Source:** session` because this nested ship context has no subagent-dispatch tool; the review ran in-session instead of a native reviewer subagent (declared gap, not a silent skip).

## Summary

Ship-time light review of the **merged** state (master 76fd894 merged into the branch at 9ace353). The code diff is exactly the one already reviewed at `docs/reviews/20261219-html-app-fix-c4-code-review.md` (pass-with-findings, 0 HIGH / 0 MEDIUM / 1 LOW): two lines in `5.2/src/z52.js` and the byte-identical `5.2/dist/z52.js` mirror convert the two body-scoped `scrollTop` reads to window-scoped reads; the `$('body').scrollspy` call, the offset math and the `$("body").height()` denominator are untouched. The merge brought only unrelated master content (archive README links, c5 plan/review archives, `todo-completed.md`).

Static acceptance re-run on the merged state (worktree paths, not the plan's hardcoded main-checkout paths):

- `git diff --numstat origin/master..HEAD` → `2 2 5.2/dist/z52.js` and `2 2 5.2/src/z52.js` (nothing else).
- body-scoped `scrollTop` reads (`body\W\)\.scrollTop`) → `0` in `src`, `0` in `dist`.
- window-scoped reads (`$(window).scrollTop` simple match) → `2` in `src`, `2` in `dist`.
- `(Get-FileHash src).Hash -eq (Get-FileHash dist).Hash` → `True` (both `651A038ABD6913DC79A19560EB25031C76B4B35A67CB6FF765CD7EFC51385C25`).
- `node --check` on both files → exit 0.

No test suite exists in this repo (`5.2/package.json` `test` is an `echo`/`exit 1` stub), and `jshint` cannot run without `node_modules` (absent) — syntax was checked with `node --check` instead. Those are the only automated-check gaps.

Completeness score: 8/10. Spec axis outcome: **pass**.

## Plan coverage

| sha | subject | task # | verdict |
|---|---|---|---|
| 5b4d426 | fix: read window scroll position for sticky sidebar and progress bar - docs/plans/20261218-html-app-fix-c4.md | 1, 2 | clean |
| 9ace353 | Merge remote-tracking branch 'origin/master' into html-app-fix-c4 | — (base merge) | clean |

Task 1 (`5.2/src/z52.js`) and Task 2 (`5.2/dist/z52.js`) both map to 5b4d426, every touched file is inside a task's `**Files:**` scope, and the subject carries the resolved plan token. The merge commit touches no plan-task file in the reviewed range diff. No task is unexecuted.

## HIGH

None.

## MEDIUM

None.

## LOW

**[L1 · conf:high] The plan's verification commands use absolute main-checkout paths, so they report the pre-state under worktree isolation.**
Plan lines 40-41 and 58-61 hardcode `C:\Users\Ryan\Documents\dev\html\html_app\5.2\…`. Under worktree isolation the main checkout holds the unfixed code, so the commands print the documented pre-state. Remedy: use repo-relative `5.2/…` paths (as the plan's Global Constraints already do).
- Verify: body-scoped `scrollTop` count on `5.2/src/z52.js` → main checkout `2`, worktree `0`.
- Disposition: surfaced, not applied. The parent session pre-declared this LOW non-blocking; it is a docs-only ergonomics issue in an already-executed plan that the bookkeeping close is about to archive, and the code fix itself is correct.

## Section 9 — Fixes

1. **Point the plan's verification commands at the active working tree.** Replace the absolute `C:\Users\Ryan\Documents\dev\html\html_app\5.2\…` paths in Task 1 and Task 2 `**Verification:**` blocks with repo-relative `5.2/…` paths.
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c4.md`
   - Not applied: see L1 disposition (non-blocking per parent, plan pending archive).

## Residuals

| Residual | Decision | Evidence / reason |
|---|---|---|
| `5.2/dist/z52.min.js` still holds the broken minified code | **Acceptable** | Outside C4's owned files, documented as a Re-cluster request in the plan; no demo page references it. Rebuild is a separate task. |
| Acceptance is static-only | **Acceptable** | No browser automation exists in the repo; the plan discloses this. Static proof (site counts, mirror hash, syntax) plus standard jQuery `$(window).scrollTop()` semantics is adequate for a two-line element swap. |

## Verification

- Findings file: `docs/reviews/20261219-html-app-fix-c4-code-review-2.md` (collision suffix `-2`; slug via documented algorithm, `skills.py` absent so `review-path` CLI not citable).
- Header contract: `# Code Review — …`, `**Target:**`, `**Source:** session`, `**Diff source:** range 76fd894..HEAD`, `**Review status:** complete`.
- Plan coverage: one row per commit in the range (2 rows), no `pending` verdicts.
- Spec axis: pass. Axes accounted for on the `**Axes recorded:**` line.
- Automated checks: `node --check` pass on both files; no test suite configured; `jshint` not runnable (no `node_modules`).
