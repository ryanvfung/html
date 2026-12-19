# archive/README.md Link Repair Implementation Plan

**Goal:** Make every relative link in `archive/README.md` resolve from its own location by dropping the redundant leading `archive/` from the nine v1–v3 links.
**Architecture:** Docs-only edit. `archive/README.md` sits inside `archive/`, so a target written `archive/3.3/z33.html` resolves to `archive/archive/3.3/z33.html` (nonexistent). The fix rewrites each of the nine targets to the sibling-relative form (`3.3/z33.html`), matching the already-correct 5.0/4.x links (`4.1/z41.html`, `5.0/z50.html`; note v5.1/v5.2 use the parent-relative `../` form instead).
**Spec:** prompt-only (audit finding `perceived-quality-F6` from `docs/audits/20261218-html-app-audit-run/findings.json`)
**Size check:** ~1 task / ~1 file → single plan

**Assumptions:**
- The nine flagged lines (72, 76, 83, 88, 101, 113, 118, 128, 130) are the only broken links: all other internal targets were spot-checked with `Test-Path` and resolve at `af524b5`.
- Every corrected target already exists on disk under `archive/` (verified for all nine), so the fix is link text only — no files are moved or created.

**Global Constraints:**
- Only `archive/README.md` is modified; no source code, no file moves.
- Commit format: `docs: <summary> - docs/plans/20261218-html-app-fix-c5.md`.
- PowerShell-native commands only (Windows host).

### Task 1: Drop the redundant `archive/` prefix from the nine v1–v3 links

**Files:**
- Modify: `archive/README.md` (lines 72, 76, 83, 88, 101, 113, 118, 128, 130)

**Interfaces:** Consumes: none / Produces: none (documentation only)

**Delegable:** yes

**Acceptance:**
- [ ] Link targets written with a leading `archive/` prefix: 9 → 0 (`pre-state: PREFIXED: 9 at af524b5 on 2026-12-19`)
- [ ] Internal link targets that fail `Test-Path` from `archive/`: 9 → 0 (`pre-state: MISSING: 9 at af524b5 on 2026-12-19`)
- [ ] Total link count unchanged at 16 (no link removed or added) (`pre-state: TOTALLINKS: 16 at af524b5 on 2026-12-19`)

**Verification:**
```powershell
$raw = Get-Content archive\README.md -Raw
$parts = $raw.Split('](') | Select-Object -Skip 1
$targets = $parts | ForEach-Object { $_.Split(')')[0] }
"TOTALLINKS: " + $targets.Count
"PREFIXED: " + ($targets | Where-Object { $_ -like 'archive/*' }).Count
"MISSING: " + (($targets | Where-Object { $_ -notmatch '^(https?:|#)' } | Where-Object { -not (Test-Path (Join-Path 'archive' $_)) }).Count)
```
→ Expected: `TOTALLINKS: 16`, `PREFIXED: 0`, `MISSING: 0` (pre-state `16 / 9 / 9` at `af524b5`).

## Requirement coverage

| Objective clause | Owner |
|---|---|
| v1–v3 links stop 404ing (drop leading `archive/`) | Task 1 — PREFIXED 9 → 0 and MISSING 9 → 0 |

## Re-cluster requests

None — the fix is confined to the cluster's owned file `archive/README.md`.
