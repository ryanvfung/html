# Plan Review — docs/plans/20261218-html-app-fix-c3.md

**Target:** docs/plans/20261218-html-app-fix-c3.md
**Parts:** docs/plans/20261218-html-app-fix-c3.md
**Source:** subagent
**Apply mode:** apply
**Round:** 1 of 2
**Reviewed at:** master@567f4d9 on 2026-12-19 (dirty tree: plan is untracked)
**Slug note:** `skills.py slugify` was not found under the skill directory, so the slug (`html-app-fix-c3`) was derived by the documented algorithm and cross-checked against the sibling `20261219-html-app-fix-c2-plan-review.md`; the CLI could not be cited.

## Summary

The plan is sound and well-scoped: one task, one file (`.githooks/pre-commit:11`), matching `ai-generated-F5`'s `smallest_fix` exactly (`cookies?\.txt|\.envrc|credentials\.json|secrets\.json|id_(rsa|ed25519)` while keeping the documented-template allowlist). Requirement coverage is complete — all seven names in the Goal are blocked by the new alternation, and the 5→12 delta in acceptance 1 is exactly those seven. I re-ran every acceptance claim against the tree and they hold:

- new guard blocks 12 / old guard blocks 5 (delta = the 7 Goal names)
- subdirectory paths: `True,True,True,True,False,False` (old guard: all `False`)
- `git ls-files` against the new guard: `count=0`

Completeness score: 8/10. The one medium issue is that the acceptance snippets are not self-contained; the low items are harness-fidelity nits.

## HIGH

None.

## MEDIUM

**[M1 · conf:high] Acceptance snippets share `$guard`, so criterion 2 is wrong when run standalone.**
`$allow`/`$guard` are defined only inside criterion 1's fenced block; criterion 2's snippet references `$guard` with no definition. In a fresh PowerShell session `$_ -match $null` matches every path, so criterion 2 prints the full tracked-file count (measured: `186`) instead of the expected `0`. An implementer running the bullets independently gets a red result for a non-defect. Applied: a preamble under `**Acceptance:**` now states the snippets must run in one session.

## LOW

**[L1 · conf:high] PowerShell `-match` is case-insensitive; `grep -E` is case-sensitive.**
The reproduction therefore is not exact parity with the `sh` pipeline. For the current all-lowercase inputs the results agree, but an uppercase variant (e.g. `COOKIES.TXT`) would pass the PowerShell test while `grep` would not block it. Recommendation: use `-cmatch`/`-cnotmatch`, or add a one-line note that the harness is case-insensitive by default.

**[L3 · conf:high] Benign set omits `.env.sample`.**
The allowlist is `\.env\.(example|sample|template)$` and the Global Constraints call out all three, but criterion 1's inputs test only `.env.example` and `.env.template`. Adding `.env.sample` to the input array costs nothing (still unblocked, still 12 blocked) and closes the allowlist coverage.

## Pending (batched — severity:LOW, confidence:low)

**[M2 · conf:low] Criterion 2 reads as vacuous (`0 = 0`).**
The pre-state is `tracked-hits=0` and the Expected is `0`. Read literally that certifies nothing. The criterion is actually meaningful *because* the guard changed (the 7 added patterns must add zero tracked matches), but the annotation does not say so and does not say which guard the pre-state was measured with (criterion 3 does say "old guard"). Recommendation: annotate as "old guard: 0; broadened guard must remain 0" so it reads as a delta, not a tautology.

**[L2 · conf:low] Criterion 3 has no runnable command.**
It states expected booleans in prose with a pre-state, but no snippet to execute. A verified one-liner exists: `$paths = 'config/credentials.json','keys/id_rsa','deploy/.envrc','sub/cookies.txt','sub/id_rsa.pub','src/env.js'; ($paths | ForEach-Object { [string]($_ -match $guard) }) -join ','` → `True,True,True,True,False,False`. Recommendation: inline that snippet (after `$guard` is in scope).

## Section 9 — Fixes

1. **Make the acceptance snippets' `$guard` scope explicit.** Criterion 2 uses `$guard` without defining it; a fresh session matches every file.
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c3.md`
   - Section: `## Task 1 … **Acceptance:**` (before the first bullet)
   - Change: insert `Run the three snippets below in one PowerShell session: they share `$allow`/`$guard`, and in a fresh session `$_ -match $null` matches every path (criterion 2 would print the full tracked-file count, not `0`).`
   - Verify: `Select-String -Path docs/plans/20261218-html-app-fix-c3.md -Pattern 'one PowerShell session'`

## Fix review

| id | disposition | evidence |
|---|---|---|
| M1 | applied | read-back of plan lines 37-41 shows the preamble is present under `**Acceptance:**`; the snippet scoping is now explicit |

Re-review of the fix delta: the edit adds one prose line and changes no code block, regex, pre-state, or expected value, so the acceptance semantics are unchanged. Remaining findings (M2, L1, L2, L3) are surfaced for round 2.

_Fix commit skipped: this review subagent is constrained to not run git commit._
