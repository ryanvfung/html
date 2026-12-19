# Plan Review — docs/plans/20261218-html-app-fix-c3.md

**Target:** docs/plans/20261218-html-app-fix-c3.md
**Parts:** docs/plans/20261218-html-app-fix-c3.md
**Source:** subagent
**Apply mode:** apply
**Round:** 2 of 2 (final)
**Reviewed at:** master@567f4d9 on 2026-12-19 (dirty tree: plan and audit run untracked)

## Summary

Reviewed the current plan text independently, re-ran every acceptance claim against the tree, and adjudicated the four round-1 items. The plan is sound: one task, one file (`.githooks/pre-commit:11`), matching `ai-generated-F5`'s `smallest_fix`, and every acceptance claim reproduces (`12` blocked, `tracked-hits=0` over 186 tracked files, subdir booleans `True,True,True,True,False,False`). No HIGH or MEDIUM defect. Two round-1 LOW items were mechanical and are fixed in place; two remain as recommendations; one residual risk (guard case-sensitivity) is recorded below.

## Round-1 items

- **M1** (acceptance snippets share `$guard`) — **resolved**: the `**Acceptance:**` preamble at plan line 39 is present and the snippets now run in one session.
- **L1** (case-sensitivity parity) — **was open; fixed this round**: harness switched to `-cmatch`/`-cnotmatch` so it reproduces `grep -E` exactly (see LOW L1).
- **L3** (`.env.sample` coverage) — **was open; fixed this round**: `.env.sample` added to the benign inputs (see LOW L3).
- **M2** (criterion-2 vacuity framing) — **still open**: recommendation only (batched).
- **L2** (criterion-3 lacks a runnable command) — **still open**: recommendation only (batched).

## HIGH

None.

## MEDIUM

None.

## LOW

**[L1 · conf:high] Harness was case-insensitive while the guard is case-sensitive.**
PowerShell `-match`/`-notmatch` ignore case; `grep -E` does not. Measured: `COOKIES.TXT` → harness `blocked=True`, grep-style (case-sensitive) `blocked=False`. All current inputs are lowercase so the results agreed, but the reproduction did not model the guard. Applied: the three snippets now use `-cmatch`/`-cnotmatch`, and the preamble states why. Re-run with the case-sensitive operators: `12` blocked, `tracked_hits=0` (unchanged).

**[L3 · conf:high] Benign set omitted `.env.sample`.**
The allowlist is `\.env\.(example|sample|template)$` and the Global Constraints name all three, but criterion 1 tested only `.env.example` and `.env.template`. Applied: `.env.sample` added to the inputs (still unblocked) and the count corrected to "5 benign names". Re-run: `12` blocked (unchanged), benign set now covers the full allowlist.

**[L4 · conf:low] The guard itself is case-sensitive on a case-insensitive OS.**
This is the deeper cause of L1 and is pre-existing, not introduced by this plan. On Windows, a cookie export named `Cookies.txt` (or `ID_RSA`) is the same file as its lowercase form but `grep -E` does not match it, so it would be committed and auto-pushed. Out of this plan's stated scope (the Goal enumerates lowercase names and the audit's smallest fix is those patterns), so not blocking — but it is a real residual risk, and under the containment rule (a hook that can be bypassed) it could be argued MEDIUM/HIGH. Recommendation if the user wants to harden: make both greps case-insensitive together — allowlist `grep -viE '\.env\.(example|sample|template)$'` and blocklist `grep -iE '…'` (the allowlist must change too, or `.ENV.EXAMPLE` becomes a false positive). A value the plan never supplies is offered only as a starting point, not a decision.

## Pending (batched — severity:LOW, confidence:low)

**[M2 · conf:low] Criterion 2 reads as vacuous (`0 = 0`).**
Pre-state `tracked-hits=0` and Expected `0`. It is meaningful because the guard gained 7 patterns (they must add zero tracked matches), but the annotation doesn't say so or which guard the pre-state used. Recommendation: annotate "old guard: 0; broadened guard must remain 0" so it reads as a delta. (The pre-state is confirmed: 186 tracked files, 0 hits.)

**[L2 · conf:low] Criterion 3 has no runnable command.**
It states expected booleans and a pre-state in prose but no snippet. A verified one-liner (for `$guard` in scope): `$paths = 'config/credentials.json','keys/id_rsa','deploy/.envrc','sub/cookies.txt','sub/id_rsa.pub','src/env.js'; ($paths | ForEach-Object { [string]($_ -cmatch $guard) }) -join ','` → `True,True,True,True,False,False`. Recommendation: inline it.

## Section 9 — Fixes

1. **Make the acceptance harness case-sensitive like `grep -E`.**
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c3.md`
   - Section: `## Task 1 … **Acceptance:**` (preamble + criterion 1 snippet + criterion 2 snippet)
   - Change: replace `-match`/`-notmatch` with `-cmatch`/`-cnotmatch` in the three snippets; extend the preamble with "PowerShell `-match` is case-insensitive while `grep -E` is not, so the harness uses `-cmatch`/`-cnotmatch` to reproduce the guard exactly."
   - Verify: `Select-String -Path docs/plans/20261218-html-app-fix-c3.md -Pattern 'cmatch'`
2. **Cover the `.env.sample` allowlist branch.**
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c3.md`
   - Section: `## Task 1 … **Acceptance:**` criterion 1
   - Change: add `'.env.sample'` to the input array; change "lets all 4 benign names through" to "lets all 5 benign names through".
   - Verify: `Select-String -Path docs/plans/20261218-html-app-fix-c3.md -Pattern 'env.sample'`

## Fix review

| id | disposition | evidence |
|---|---|---|
| L1 | applied | plan lines 39/46/50 now read `-cmatch`/`-cnotmatch`; re-ran the harness: blocked=12, tracked_hits=0 |
| L3 | applied | `.env.sample` in the input array (line 45), "5 benign" (line 41); re-ran: blocked=12, tracked_hits=0 |
| L4 | surfaced | batched residual risk (guard case-sensitivity) — recommendation above |
| M2 | surfaced | batched — recommendation above |
| L2 | surfaced | batched — recommendation above |

Re-review of the fix delta: the edits are an operator swap, one added input, a `4 → 5` count, and one preamble sentence. No regex, pre-state value, or expected blocked set changed (`12` blocked and `tracked-hits=0` are identical before and after). Remaining recommendations (L4, M2, L2) do not block implementation.

Findings summary: 5 findings (2 applied, 3 surfaced).

_Fix commit skipped: this review subagent is constrained to not run `git commit`; the parent session commits the applied plan edits._
