# Code Review — html-app-fix-c4

**Target:** html-app-fix-c4 (branch, head 5b4d426; base master bf8fcc3)
**Source:** subagent
**Diff source:** range bf8fcc3..HEAD
**Plan:** docs/plans/20261218-html-app-fix-c4.md
**Review status:** complete
**Axes recorded:** correctness, edge cases, style/consistency, security, performance, tests, spec fidelity, verification scope, text integrity, plan coverage
**Slug note:** `skills.py` is absent from `C:\Users\Ryan\.config\opencode\skills\verify-code` (and the sibling skills), so the slug `html-app-fix-c4` was derived by the documented algorithm (basename → strip date → lowercase → non-alphanumerics to `-`) and cross-checked against the sibling `20261219-html-app-fix-c4-plan-review*.md`; the CLI could not be cited.

## Summary

The branch is a clean, minimal fix: exactly two files changed, two lines each, converting the two body-scoped `scrollTop` reads to window-scoped reads in `5.2/src/z52.js` and its byte-identical `5.2/dist/z52.js` mirror. Everything the plan deliberately leaves alone is untouched (the `$('body').scrollspy` call on line 4, the offset math on line 9, the `$("body").height() - window.innerHeight` denominator on line 19, and `5.2/src/z52.scss`). Independent re-run of the static acceptance (not the implementer's paste):

- `git diff --numstat bf8fcc3..HEAD` → `2 2 5.2/dist/z52.js` and `2 2 5.2/src/z52.js` (2 files, 4 insertions, 4 deletions total).
- `Select-String … -Pattern scrollTop` → lines 9 and 19 in both files, each now `$(window).scrollTop()`.
- body-scoped `scrollTop` reads (regex `body['"]\)\.scrollTop`) → `0` in `src` and `0` in `dist`.
- window-scoped reads (`$(window).scrollTop`) → `2` in `src` and `2` in `dist`.
- `(Get-FileHash src).Hash -eq (Get-FileHash dist).Hash` → `True` (both `651A038ABD6913DC79A19560EB25031C76B4B35A67CB6FF765CD7EFC51385C25`).
- `node --check` on both files → syntax OK.

`jshint` is configured in `5.2/package.json` but `node_modules` is absent, so no linter could be run without installing dependencies (which this read-only review does not do); syntax was checked with `node --check` instead. That is the only automated-check gap.

Completeness score: 8/10. Spec axis outcome: **pass** (the diff implements both plan tasks faithfully and does nothing out of scope).

## Plan coverage

| sha | subject | task # | verdict |
|---|---|---|---|
| 5b4d426 | fix: read window scroll position for sticky sidebar and progress bar - docs/plans/20261218-html-app-fix-c4.md | 1, 2 | clean |

Task 1 (`5.2/src/z52.js`) and Task 2 (`5.2/dist/z52.js`) both map to the single commit, every touched file is inside a task's `**Files:**` scope, and the subject carries the resolved plan token. No task is unexecuted.

## HIGH

None.

## MEDIUM

None.

## LOW

**[L1 · conf:high] The plan's verification commands use absolute main-checkout paths, so they report the pre-state under worktree isolation.**
Plan lines 40-41 and 58-61 hardcode `C:\Users\Ryan\Documents\dev\html\html_app\5.2\…`. The main checkout is `master@bf8fcc3` and still holds the unfixed code (body-scoped `scrollTop` reads → `2`, window → `0`), while the fix lives only in `.worktrees\html-app-fix-c4`. Re-run verbatim, those commands print exactly the documented pre-state, which can read as a regression (or tempt an edit of the wrong checkout). The implement run clearly used the worktree paths (its pasted counts are post-state, and I reproduced them there). Remedy: use repo-relative paths (as the plan's Global Constraints already do) so the commands follow the active working tree.
- Verify: body-scoped `scrollTop` count (regex `body['"]\)\.scrollTop`) on `5.2/src/z52.js` → main checkout `2`, worktree `0`.

## Section 9 — Fixes

1. **Point the verification commands at the active working tree.** Replace the absolute `C:\Users\Ryan\Documents\dev\html\html_app\5.2\…` paths in the plan's Verification blocks with repo-relative `5.2/…` paths.
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c4.md`
   - Section: Task 1 `**Verification:**` (lines 40-41), Task 2 `**Verification:**` (lines 58-61)
   - Not applied: this review is read-only (report findings only).

## Residuals

| Residual | Decision | Evidence / reason |
|---|---|---|
| `5.2/dist/z52.min.js` still holds the broken minified code | **Acceptable** | Verified: the one-line minified file still contains `$("body").scrollTop()` twice. It is outside C4's owned files, documented as a Re-cluster request, and no demo page references it (only `5.2/README.md`'s tree and the `minify:js` script). The source fix has now landed, so the rebuild is unblocked but is a separate task. |
| M1 — C4 cluster membership asserted, not evidenced | **Acceptable** | No cluster→finding map exists in the repo (`findings.json`, `run-metadata.json`, `manifest.json` carry none). Independent inference: C4 reports 3 files; `perceived-quality-F3`'s trace is exactly `5.2/src/z52.js`, `5.2/dist/z52.js`, `5.2/src/z52.scss` (3 files); `performance-F5` cites `5.2/dist/z52.css` and `quality-F3` cites `dist/z52local.html`, `src/z52.jade`, `v6/scripts/check-dist.mjs`, which are not in that set, and cluster file sets are pairwise disjoint. So C4 is almost certainly just `perceived-quality-F3`. Membership is still unconfirmed by an artifact, but the plan's own fix is sound either way. |
| M2 — acceptance is static-only | **Acceptable** | No browser automation exists in the repo and the plan discloses this (Assumptions line 13). The static proof (site counts + mirror hash + syntax) plus standard jQuery `$(window).scrollTop()` semantics is adequate for a two-line element swap. A one-line human smoke check would close the rest but is a plan-format judgment. |

## Verification

- Findings file: `docs/reviews/20261219-html-app-fix-c4-code-review.md` (slug via documented algorithm; `skills.py` absent).
- Header contract: `# Code Review — …`, `**Target:**`, `**Source:** subagent`, `**Diff source:** range bf8fcc3..HEAD`, `**Review status:** complete`.
- Plan coverage: one commit row, verdict `clean`; all `pending` placeholders resolved.
- Spec axis: pass. Axes accounted for on the `**Axes recorded:**` line.
- Automated checks: `node --check` pass on both files; `jshint` not runnable (no `node_modules`) — gap noted, not silently skipped.
