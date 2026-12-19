# Plan Review — docs/plans/20261218-html-app-fix-c5.md

**Target:** docs/plans/20261218-html-app-fix-c5.md
**Parts:** docs/plans/20261218-html-app-fix-c5.md
**Source:** subagent
**Apply mode:** apply
**Round:** 2 of 2
**Reviewed at:** master@af524b5 on 2026-12-19 (dirty tree: plan and several docs are untracked)
**Slug note:** `skills.py` is absent from this install (`review-plan/bin/` does not exist), so `slugify` could not be cited. The slug `html-app-fix-c5` was derived with the documented algorithm; `(20261219, html-app-fix-c5, plan-review)` already exists on disk (round 1), so the `-2` collision suffix applies.

## Summary

The current plan text was re-checked independently against the tree at `af524b5` with read-only probes; every checkable claim still holds:

- pre-state re-measured: `TOTALLINKS: 16`, `PREFIXED: 9`, `MISSING: 9` — exactly the recorded annotations
- the nine `archive/`-prefixed targets are exactly the lines named in **Files:** (72, 76, 83, 88, 101, 113, 118, 128, 130)
- all nine corrected targets exist: `3.3/z34ps.html`, `3.3/z33.html`, `3.2/ze32.html`, `3.1/z31-pyro.html`, `3.0/z30.html`, `2.1/z21.html`, `2.0/z20.html`, `1.0/z10-simple.html`, `1.0/z10.html` → `Test-Path` all `True`
- simulated post-fix (in-memory rewrite of the targets): `TOTALLINKS: 16`, `PREFIXED: 0`, `MISSING: 0` — the Expected is satisfiable, not never-green
- the cited finding exists and matches: `docs/audits/20261218-html-app-audit-run/findings.json:928` (`perceived-quality-F6`, `archive/README.md:72-130`, recommendation to drop the leading `archive/`)
- the round-1 prose fixes are present: line 4 reads `... matching the already-correct 5.0/4.x links ... (note v5.1/v5.2 use the parent-relative ../ form instead)` and line 46 reads `Task 1 — PREFIXED 9 → 0 and MISSING 9 → 0`

Round-1 item adjudication:

| id | round-1 label | round-2 verdict |
|---|---|---|
| L1 | LOW · conf:high | **resolved** — the Architecture sentence now names only 5.0/4.x as sibling-relative and flags v5.1/v5.2 as parent-relative; re-read at line 4 |
| M1 | MEDIUM · conf:low | **rejected with reason** — criterion 3 is an explicit invariant guard (`Total link count unchanged at 16 (no link removed or added)`) carrying an anchored pre-state, and it discriminates against a real bad edit (deleting a working link) that the `PREFIXED`/`MISSING` criteria cannot catch. It is an invariant assertion, not a tautology, and re-anchoring it would require inventing a replacement constant the plan does not supply. No change recommended. |
| L2 | LOW · conf:low (batched) | **still open** — carried below; the probe is correct for today's file but brittle for future non-http schemes |

Completeness score: 9/10. No blocking defect: the plan is implementable as written and its acceptance is measurable.

## HIGH

None.

## MEDIUM

None.

## LOW

None.

## Pending (batched — severity:LOW, confidence:low)

**[L2 · conf:low] The `MISSING` probe excludes only `https?:` and `#`.**
`Where-Object { $_ -notmatch '^(https?:|#)' }` would treat any other scheme (`mailto:`, `ftp:`, `data:`) as a filesystem path and count it missing. Today the target list is exactly two `http` URLs, five relative paths and nine `archive/`-prefixed paths, so the probe is correct now; a future edit adding another scheme turns the check red for a non-defect. Recommendation: exclude any URI scheme (`-notmatch '^[a-z][a-z0-9+.-]*:'`) or add a one-line note that only `http(s)` and anchors are expected. Re-checked against the Containment rule: the remedy touches no gate, allowlist or hook, so it stays LOW.

## Section 9 — Fixes

No entries. This round produced no confidence:high finding, so the apply gate is empty and the plan file is unchanged (no backup, no edit, no commit).

## Residual risks (non-blocking)

- **Counts, not the target set, are pinned.** A botched edit that replaces a target with an anchor (`#x`) or another existing path keeps `TOTALLINKS: 16` and `MISSING: 0`. The diff is nine single-line edits; reviewing the diff closes this.
- **The Verification script assumes the repo root as CWD** (`Get-Content archive\README.md`, `Join-Path 'archive' ...`). Run from elsewhere it produces false `MISSING` values; the plan does not state the CWD.
- **L2** above: the scheme filter in the `MISSING` probe.
- Line numbers in **Files:** stay valid because the edit removes text without changing the line count; they go stale only if the implementer reorders the file.

`1 finding (1 surfaced)` — 1 batched.
