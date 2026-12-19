# Plan Review — docs/plans/20261218-html-app-fix-c4.md

**Target:** docs/plans/20261218-html-app-fix-c4.md
**Parts:** docs/plans/20261218-html-app-fix-c4.md
**Source:** subagent
**Apply mode:** apply
**Round:** 2 of 2 (final)
**Reviewed at:** master@af524b5 on 2026-12-19 (dirty tree: the plan, sibling plans/reviews and docs/audits are untracked)
**Slug note:** `skills.py` is still absent at the skill directory (`C:\Users\Ryan\.config\opencode\skills\review-plan\bin\skills.py` → `Test-Path` False), so the slug `html-app-fix-c4` was derived by the documented algorithm and cross-checked against the sibling `20261219-html-app-fix-c4-plan-review.md` / `…-c3-plan-review-2.md`; the CLI could not be cited.

## Summary

Round 2 re-reviewed the current plan independently of round 1. The three round-1 `confidence:high` fixes are present and correct, and every pre-state claim I re-probed still holds on today's HEAD.

Evidence gathered this round (all commands run in the repo):

- `git merge-base --is-ancestor 567f4d9 HEAD` → exit 0, and `git log 567f4d9..HEAD -- 5.2/ docs/plans/20261218-html-app-fix-c4.md` is empty, so HEAD moved (`567f4d9` → `af524b5`) without touching any file the plan's pre-states anchor on. The `567f4d9` anchors remain valid for `5.2/`.
- `5.2/src/z52.js` has exactly 2 `scrollTop` lines (9, 19), both body-scoped, 0 window-scoped (`body[''"]\)\.scrollTop` count → `2`).
- `(Get-FileHash 5.2/src/z52.js).Hash -eq (Get-FileHash 5.2/dist/z52.js).Hash` → `True`; `git diff --numstat -- 5.2/dist/z52.js` is empty at HEAD.
- No page references `z52.min.js` (only `5.2/README.md`'s tree and the `minify:js` script in `5.2/package.json`), so the Re-cluster request's "No demo page references it" holds.
- `5.2/dist/z52.html:19` loads `bootstrap/4.0.0-alpha.4/js/bootstrap.min.js`; `z52local.html:20` loads local `z52.js`; `z52.html:20` loads the remote `http://ryanvfung.github.io/projects/html/5.2/z52.js`.
- The corrected body-count filter returns `True` on the original line 19 and `False` on the fixed line 19 (`$("body").height()` stays on the line but is not a body-scoped `scrollTop` read), so H1's expected `0` is now reachable.

No HIGH findings this round. Two MEDIUM residuals (both `confidence:low`, carried from round 1) and one batched LOW note remain; none blocks implementation. Completeness score: 8/10.

## Round-1 items

| id | round-1 item | round-2 judgment |
|---|---|---|
| H1 | body-scroll count filter could not reach `0` | **Resolved.** Plan lines 40 and 58 use `Where-Object { $_ -match '\$\([''"]body[''"]\)\.scrollTop' }`; simulation returns `False` on the fixed line 19 and `True` on the original. |
| L1 | scrollspy attributed to Bootstrap 3 | **Resolved.** Line 12 names `Bootstrap 4.0.0-alpha.4's scrollspy (the version 5.2/dist/z52.html:19 loads)`; confirmed the page loads 4.0.0-alpha.4. |
| L2 | Task 2 Interfaces overstated which page loads dist | **Resolved.** Line 48 names `z52local.html:20` (local) and `z52.html:20` (remote), matching the files. |
| M1 | C4 cluster coverage asserted, not evidenced | **Still open (residual).** No cluster membership list exists in the repo; see M1 below. |
| M2 | Acceptance is static-only | **Still open (residual), partly mitigated.** Assumptions line 13 now states the static-only acceptance explicitly; no behavioral check exists. |
| L3 | hash-equality guard already `True` pre-state | **Re-checked — no defect.** The plan labels it "Invariant guard (already green, must not regress)", which is the correct framing; batched below with one reading note. |

## HIGH

None.

## MEDIUM

**[M1 · conf:low] C4 cluster coverage is still asserted, not evidenced.**
No artifact in the repo lists C4's member finding IDs (`fix_clusters.py` is absent; `findings.json`, `run-metadata.json` and the audit index carry no cluster→finding mapping). The audit index reports `C4 | 4 | MEDIUM | 3 | no | performance, quality`, and the plan owns exactly 3 files. Two readings remain: (a) the 3-file set matches `perceived-quality-F3`'s evidence trace exactly (`5.2/src/z52.js:9,19`, `5.2/dist/z52.js:9,19`, `5.2/src/z52.scss:317,390-403`) and no other finding is confined to exactly those 3 files (`performance-F5` also cites `z52.css`, `quality-F3` also cites `z52.jade`/`z52local.html`/v6) — so C4 is probably just this finding; (b) the `Classes` column says performance/quality, not perceived-quality, which could mean C4 also owns `performance-F5` (scroll-handler thrash) and/or `quality-F3` (dist duplicates src). Neither is fixed nor deferred in the plan's `**Assumptions:**`. Recommendation: confirm C4's `finding_ids` from the audit run before implementing, and if any other finding is a member, add it to `**Assumptions:**` with a reason or own it with a task. Not blocking: the plan's own fix is sound either way, and the 3-file match is positive evidence.

**[M2 · conf:low] Acceptance is static-only; nothing checks that the features actually move.**
String counts prove the reads changed, not that the handlers fire: a wrong denominator or a scroll event that never fires on the chosen element would still pass every check. Assumptions line 13 now discloses this ("acceptance is proven statically … not by a rendered scroll test"), which addresses half of the round-1 recommendation. A one-line human smoke check in Task 2 would close the rest (Section 9, confidence low). Confidence stays low because whether a manual step belongs in a plan's acceptance is a format judgment, and no browser automation exists in this repo.

## LOW

None as an unbatched LOW.

## Pending (batched — severity:LOW, confidence:low)

**[L3 · conf:low] The hash-equality guard is an invariant, not a delta.**
Re-checked: it is already `True` in its pre-state (`True` at `af524b5`, matching `567f4d9`), so as a standalone acceptance it certifies nothing; the plan correctly labels it a regression guard, and it would still fail on a stale or partial copy. One reading note only: the Requirement coverage row for "Shipped JS carries the fix" names "src/dist hash equality stays True" as the metric, but the actual delta metrics are the dist site counts (`body 2→0`, `window 0→2`) already in Task 2's acceptance. Read that row as a guard, not as the proof of the fix. No action recommended.

## Section 9 — Fixes

No `confidence:high` fixes this round. The three round-1 high fixes are already in the plan and were verified by read-back.

1. **Add a manual smoke check to Task 2's Verification.** Static counts cannot show the handlers fire; one human step closes the gap.
   - Confidence: low
   - File: `docs/plans/20261218-html-app-fix-c4.md`
   - Section: `### Task 2 … **Verification:**` (after the invariant guard, line 61)
   - Change: append `- Manual (human): open 5.2/dist/z52local.html, scroll → the sidebar gains .sticky and #scroll-progress-bar's inline right moves from 100% toward 0%`
   - Verify: `Select-String -Path docs/plans/20261218-html-app-fix-c4.md -SimpleMatch -Pattern 'Manual (human)'` → 1 match
   - Confidence is low because the plan already states static-only acceptance in Assumptions; whether a manual step belongs in acceptance is a judgment call for the main session.

M1 has no mechanical fix (membership needs a decision/lookup), so it is surfaced with a recommendation instead.

## Fix review

Nothing was applied this round, so no rollback or commit applies. Round-1 fixes carried into the plan, re-verified in this round:

| id | disposition | evidence |
|---|---|---|
| H1 | already applied (round 1) | plan lines 40, 58 read back with the body-scoped regex; regex on original line 19 → `True`, on fixed line 19 → `False`; current-file body-scoped count → `2` |
| L1 | already applied (round 1) | plan line 12 reads `Bootstrap 4.0.0-alpha.4's scrollspy (the version 5.2/dist/z52.html:19 loads)`; `z52.html:19` loads 4.0.0-alpha.4 |
| L2 | already applied (round 1) | plan line 48 names `z52local.html:20` (local) and `z52.html:20` (remote); both page lines confirmed |

## Findings summary

3 findings (3 surfaced) — M1, M2 surfaced; L3 surfaced (batched). 0 applied, 0 failed-rolled-back.

## Verification

- Findings file: `docs/reviews/20261219-html-app-fix-c4-plan-review-2.md` (this file; slug via documented algorithm, `skills.py` absent).
- Header contract: `# Plan Review — …`, `**Target:**`, `**Source:** subagent`, `**Apply mode:** apply`.
- Section 9 present; no high-confidence fix to apply, one low-confidence recommendation listed as pending.
- Residual risks: M1 (C4 membership unconfirmed), M2 (no behavioral check). Neither blocks implementation.
