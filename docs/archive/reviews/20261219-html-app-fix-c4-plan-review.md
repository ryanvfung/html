# Plan Review — docs/plans/20261218-html-app-fix-c4.md

**Target:** docs/plans/20261218-html-app-fix-c4.md
**Parts:** docs/plans/20261218-html-app-fix-c4.md
**Source:** subagent
**Apply mode:** apply
**Round:** 1 of 2
**Reviewed at:** master@567f4d9 on 2026-12-19 (dirty tree: the plan and earlier plans/reviews are untracked)
**Slug note:** `skills.py slugify` is not present at the skill directory (`C:\Users\Ryan\.config\opencode\skills\review-plan\bin\skills.py` does not exist), so the slug `html-app-fix-c4` was derived by the documented algorithm (basename → strip date → lowercase → non-alphanumerics to `-`) and cross-checked against the sibling `20261219-html-app-fix-c3-plan-review.md`; the CLI could not be cited.

## Summary

The plan is well-scoped and the core fix is right: convert the two body-scoped `scrollTop` reads to window reads in `5.2/src/z52.js`, then re-sync the byte-identical `dist` mirror and hash-guard it. Every pre-state claim I probed holds at `567f4d9`:

- `5.2/src/z52.js` has 2 `scrollTop` lines (9, 19), both body-scoped; 0 window-scoped.
- `(Get-FileHash 5.2/src/z52.js).Hash -eq (Get-FileHash 5.2/dist/z52.js).Hash` → `True`; `dist` has the same two body-scoped lines.
- `5.2/dist/z52local.html:20` loads `z52.js`; `5.2/dist/z52.html:20` loads `http://ryanvfung.github.io/projects/html/5.2/z52.js` (no page references `z52.min.js`).
- `5.2/src/z52.scss` has `&.sticky` at 317 and `#scroll-progress-bar { … right: 100% … }` at 390-403, so "styles exist, JS never fires" is the right diagnosis.

One HIGH: the proving command for the body-scroll count **cannot return `0` after the planned edit**, because line 19 keeps `$("body").height()` on the same line as the new `$(window).scrollTop()`. The plan's own filter (`scrollTop` lines where the line matches `body`) therefore returns 1, and both tasks' acceptance would stall or push the implementer into an unplanned denominator edit. Two MEDIUM items are open questions rather than defects (cluster coverage, static-only acceptance); they are surfaced for round 2.

Completeness score: 7/10. The fix, mirror discipline and pre-states are solid; the proving commands and the C4-scope evidence are the weak points.

## HIGH

**[H1 · conf:high] The body-scroll count command cannot reach `0` after the planned fix.**
The filter is `(Select-String … -Pattern 'scrollTop').Line | Where-Object { $_ -match 'body' }`. After the edit, line 19 is `100 * (1 - $(window).scrollTop() / ($("body").height() - window.innerHeight)) + "%"` — it still matches `scrollTop` **and** `body` (the `height()` denominator the plan explicitly leaves unchanged). Simulated on the fixed content: the flawed filter returns `1`, not the expected `0`. Affects Task 1 acceptance bullet 1 and its verification line, and Task 2 acceptance bullet 1 and its verification line. Applied: the filter is now `Where-Object { $_ -match '\$\([''"]body[''"]\)\.scrollTop' }` (regex tested: original line 9 → True, fixed line 19 → False).

## MEDIUM

**[M1 · conf:low] C4 cluster coverage is asserted, not evidenced.**
The plan fixes one finding (`perceived-quality-F3`), but `docs/audits/20261218-html-app-audit.md` § Fix-plan orchestration reports C4 as max-severity MEDIUM with 3 files and classes `performance, quality`. The plan's three files match, but if C4 also owns e.g. `performance-F5` (5.2 scroll-handler thrash, same `dist/z52.js`) or `quality-F3` (dist duplicates src), those findings are neither fixed nor deferred in `**Assumptions:**`. I could not resolve membership: `fix_clusters.py` is not in the repo. Recommendation: confirm C4's `finding_ids`/`refactor_ids` from the audit run before implementing; add each unaddressed finding to `**Assumptions:**` with a reason or own it with a task. Needs a decision (no question channel available in this subagent).

**[M2 · conf:low] Acceptance is static-only; nothing checks that the features actually move.**
String counts prove the reads changed, not that the handlers fire: a wrong element choice (e.g. `document.body.scrollTop` left elsewhere) or a bad progress-bar denominator would pass. A human smoke check is not automation and costs one line. Recommendation: add to Task 2 Verification e.g. "Manual (human): open `5.2/dist/z52local.html`, scroll → sidebar gains `.sticky`, `#scroll-progress-bar` inline `right` moves from `100%` toward `0%`", or state in Assumptions that the behavioral claim rests only on jQuery semantics. Confidence is low because the remedy is a format judgment (manual step vs. note).

## LOW

**[L1 · conf:high] The scrollspy claim is attributed to Bootstrap 3; the demo loads Bootstrap 4.0.0-alpha.4.**
`5.2/dist/z52.html:19` and `z52local.html:19` load `bootstrap-4.0.0-alpha.4` JS (and `:11` its CSS). The conclusion (body → window) still holds for BS4's `_scrollElement = this._element.tagName === 'BODY' ? window : this._element`, but the version named is wrong. Applied: the plan now says `Bootstrap 4.0.0-alpha.4's scrollspy (the version 5.2/dist/z52.html:19 loads)`.

**[L2 · conf:high] Task 2's Interfaces claim overstates which page loads the local dist file.**
`5.2/dist/z52local.html:20` loads local `z52.js`; `5.2/dist/z52.html:20` loads the remote `http://ryanvfung.github.io/projects/html/5.2/z52.js`, so the dist edit is not what `z52.html` serves locally. Applied: the Interfaces line now names each reference explicitly.

## Pending (batched — severity:LOW, confidence:low)

**[L3 · conf:low] The hash-equality guard is already `True` in its pre-state.**
As an acceptance criterion it would be vacuous, but the plan labels it "Invariant guard (already green, must not regress)" and it does fail if the copy is stale or wrong, so it is a legitimate regression guard rather than a defect. No action recommended beyond keeping the guard label; noted so round 2 does not read it as a delta that certifies the fix.

## Section 9 — Fixes

1. **Make the body-scroll count filter match only body-scoped `scrollTop` reads.** The current filter counts line 19 after the fix because the `$("body").height()` denominator stays on that line.
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c4.md`
   - Section: `### Task 1 … **Verification:**` (line 40) and `### Task 2 … **Verification:**` (line 58)
   - Change: replace `Where-Object { $_ -match 'body' }` with `Where-Object { $_ -match '\$\([''"]body[''"]\)\.scrollTop' }` in both commands.
   - Verify: `(Select-String -Path docs/plans/20261218-html-app-fix-c4.md -SimpleMatch -Pattern 'Where-Object { $_ -match ''body'' }').Count` → Expected `0`; the regex returns `True` on the original line 9 and `False` on the fixed line 19.

2. **Correct the Bootstrap version in the scrollspy assumption.**
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c4.md`
   - Section: `**Assumptions:**` (line 12)
   - Change: `Bootstrap 3's scrollspy special-cases` → `Bootstrap 4.0.0-alpha.4's scrollspy (the version `5.2/dist/z52.html:19` loads) special-cases`
   - Verify: `Select-String -Path docs/plans/20261218-html-app-fix-c4.md -SimpleMatch -Pattern 'Bootstrap 4.0.0-alpha.4'` → 1 match; `-Pattern 'Bootstrap 3'` → 0.

3. **Name each z52.js reference in Task 2's Interfaces line.**
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c4.md`
   - Section: `### Task 2: Re-sync the dist mirror and verify both features statically` → `**Interfaces:**`
   - Change: `Produces the shipped `z52.js` that `5.2/dist/z52.html` / `z52local.html` load.` → `Produces the shipped `z52.js` mirror; `5.2/dist/z52local.html:20` loads it locally, while `5.2/dist/z52.html:20` loads the remote `http://ryanvfung.github.io/projects/html/5.2/z52.js` copy.`
   - Verify: `Select-String -Path docs/plans/20261218-html-app-fix-c4.md -SimpleMatch -Pattern 'z52local.html:20'` → line 48.

## Fix review

| id | disposition | evidence |
|---|---|---|
| H1 | applied | read-back of plan lines 40 and 58 shows `Where-Object { $_ -match '\$\([''"]body[''"]\)\.scrollTop' }`; old-filter occurrences = 0; regex tested True on the original line 9 and False on the fixed line 19 |
| L1 | applied | read-back of line 12 shows `Bootstrap 4.0.0-alpha.4's scrollspy (the version 5.2/dist/z52.html:19 loads)`; `5.2/dist/z52.html:19` loads `bootstrap/4.0.0-alpha.4/js/bootstrap.min.js` |
| L2 | applied | read-back of line 48; `z52local.html:20` → `z52.js`, `z52.html:20` → `http://ryanvfung.github.io/projects/html/5.2/z52.js` |

Re-review of the fix delta: the three edits change one PowerShell filter in two commands and two prose lines. No task count, file set, pre-state anchor, expected count (other than the corrected filter's), or scope changed, so the plan's acceptance semantics are unchanged apart from H1 now being satisfiable.

Remaining findings (M1, M2, L3) are surfaced for round 2. M1 and M2 are `confidence:low` MEDIUMs and need a decision from the main session; L3 is batched.

Applied-fix commit skipped: the spawning task forbids `git commit`, and only the plan file and this artifact were written (no `.bak` file, since the tree may only change in those two paths).
