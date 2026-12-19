# Code Review — branch html-app-fix-c5-archive-readme-links (archive/README.md)

**Target:** branch `html-app-fix-c5-archive-readme-links` (head `108f0d7`)
**Source:** subagent
**Diff source:** range bf8fcc3..108f0d7 (master)
**Review status:** complete
**Plan:** docs/plans/20261218-html-app-fix-c5.md
**Axes recorded:** correctness, edge cases, style, security, performance (N/A — docs-only), tests (N/A — docs-only, no test suite), spec fidelity, verification scope, text integrity, plan coverage

**Base note:** master currently resolves to `bf8fcc3` (the merge-base with `108f0d7`); the caller-supplied `695b3e3` is an ancestor of it. `git log bf8fcc3..108f0d7` contains exactly one commit (`108f0d7`), so the range diff is exactly the branch change, not extra master drift.

**Slug note:** `skills.py` is absent from this install (`verify-code/bin/` does not exist under the skills root), so `slugify` / `review-path` could not be cited as the CLI. The slug `html-app-fix-c5` follows the documented algorithm from the plan basename and matches the sibling `20261219-html-app-fix-c5-plan-review*.md` files; the path `docs/reviews/20261219-html-app-fix-c5-code-review.md` follows `YYYYMMDD-<slug>-code-review.md` and collides with nothing on disk.

## Summary

Docs-only change: nine single-line link-target edits in `archive/README.md`, dropping a redundant leading `archive/` from v1–v3 links so they resolve from inside `archive/`. Verified independently in the branch worktree:

- `git diff bf8fcc3..108f0d7 --stat` → `archive/README.md | 18 +++++++++---------` (1 file, 9 insertions, 9 deletions); `--numstat` → `9 9 archive/README.md`. No other file changed, worktree clean.
- The nine changed lines are exactly the nine targets named in the plan **Files:** (lines 72, 76, 83, 88, 101, 113, 118, 128, 130), and on each line only the target inside `(...)` changed — link text and surrounding prose are identical.
- Re-ran the plan's verification script from the repo root myself (not the implementer's paste): `TOTALLINKS: 16`, `PREFIXED: 0`, `MISSING: 0`.
- Probed all 16 targets individually: 2 external `http` URLs (skipped), 14 relative paths all `Test-Path` `True`. All nine corrected targets (`3.3/z34ps.html`, `3.3/z33.html`, `3.2/ze32.html`, `3.1/z31-pyro.html`, `3.0/z30.html`, `2.1/z21.html`, `2.0/z20.html`, `1.0/z10-simple.html`, `1.0/z10.html`) exist on disk.
- `git diff --check` clean; no tabs or non-ASCII bytes in the diff.

Spec fidelity: the diff implements Task 1 exactly and nothing out of scope. The plan's three acceptance criteria all hold (PREFIXED 9 → 0, MISSING 9 → 0, TOTALLINKS unchanged at 16).

Completeness score: 9/10. Every changeable line and every link target was checked; the missing point is that the `skills.py` path-validation CLI is unavailable in this install, so path grammar was checked by hand against the documented grammar.

## Plan coverage

| sha | subject | task # | verdict |
|---|---|---|---|
| 108f0d7 | docs: drop redundant archive/ prefix from nine v1-v3 links in archive/README.md - docs/plans/20261218-html-app-fix-c5.md | Task 1 | clean |

Task 1's `**Files:**` scope is `archive/README.md`; the commit touches only that file. The subject names the resolved plan path. No plan task is unexecuted.

## HIGH

None.

## MEDIUM

None.

## LOW

None.

## Pending (batched — severity:LOW, confidence:low)

**[L1 · conf:low] The `MISSING` probe excludes only `https?:` and `#`.**
`Where-Object { $_ -notmatch '^(https?:|#)' }` would treat any other URI scheme (`mailto:`, `ftp:`, `data:`) as a filesystem path and count it missing. Checked against the actual file: it holds exactly 16 `](` links — 2 `http` URLs and 14 relative paths, no other scheme and no reference-style definitions (grep for `mailto:|ftp:|data:|javascript:` and `[id]:` found nothing), so the probe is correct and complete today. The note is inherited from both plan reviews (still open), concerns the verification snippet in the plan rather than this branch diff, and cannot be fixed inside this diff; the remedy is a plan-side one-liner (`-notmatch '^[a-z][a-z0-9+.-]*:'`) or a note that only `http(s)` and anchors are expected. It is recorded here so it is not silently dropped, and it does not gate this change.

## Section 9 — Fixes

No entries. The only finding is `severity:LOW, confidence:low`, batched above; no confidence:high fix was available.

## Verification gate

- Automated checks: no linter/typecheck/test suite applies to a docs-only change (markdown); `git diff --check` clean.
- Independent re-run of the plan script: `TOTALLINKS: 16`, `PREFIXED: 0`, `MISSING: 0`.
- Spec axis outcome: **pass**.
