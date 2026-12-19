# Code Review — html-app-fix-c7

**Target:** html-app-fix-c7 (branch, worktree `.worktrees/html-app-fix-c7`, head 57bc1d0)
**Source:** subagent
**Diff source:** range master..HEAD (master 277b6f8 → 57bc1d0)
**Review status:** complete
**Plan:** `docs/plans/20261218-html-app-fix-c7.md` (caller-supplied; the file exists only in the main working copy and is untracked on every branch, so it is read from disk, not from the range)
**Axes recorded:** correctness, edge cases, style/consistency, security, performance, tests (N/A — no test suite in a static archive, see L2), spec fidelity, verification scope, text integrity, plan coverage

## Plan coverage

| Commit | Subject | Task # | Verdict |
|---|---|---|---|
| 57bc1d0 | chore: remove duplicate archive blobs and alias z34p.css - docs/plans/20261218-html-app-fix-c7.md | Task 1, Task 2 | clean |

One commit carries both tasks. Its 9 files are exactly the plan's scope: the 8 `.dwt.html` deletions (Task 1) and `archive/3.3/z34p.css` (Task 2). No file outside any task's `**Files:**` list. The subject carries the resolved plan token. No task is unexecuted.

## Independent verification (re-run, not the implementer's paste)

Base tree for the duplicate check: `master` extracted with `git archive master -- <paths> | tar -x`, then `Get-FileHash -Algorithm MD5` per pair:

| Deleted `.dwt.html` | MD5 vs its `.html` sibling | Bytes | Match |
|---|---|---|---|
| archive/1.0/z10.dwt.html | 7BBD75C086EA795FCA6126DB00BCBF39 | 1466 / 1466 | yes |
| archive/2.0/z20.dwt.html | 6275FF2A116D24DCAEFC33DFD70072FD | 5917 / 5917 | yes |
| archive/2.1/z21.dwt.html | 25A79F8E1EBD2A9E37F923915DF13FAD | 5945 / 5945 | yes |
| archive/3.0/z30.dwt.html | DDB71C211FD26692DBFFD4BA2079D090 | 4434 / 4434 | yes |
| archive/3.1/z31-pyro.dwt.html | 2C0A6AF84796D4B9785D9E002F7FBC48 | 6213 / 6213 | yes |
| archive/3.3/z33s.dwt.html | 57DC4B14E7AAA9F0D1D025FBA1A009C8 | 7680 / 7680 | yes |
| archive/3.3/z34p.dwt.html | 3C2EEED9F5027DF9D2907A093E18ECE8 | 4278 / 4278 | yes |
| archive/3.3/z34ps.dwt.html | C6BB5C0EF94651C32A5E5DD0CB703C09 | 7735 / 7735 | yes |

Reference check: `git grep` for all 8 deleted names over the whole tree at `master` (excluding the files themselves) and again at `HEAD` → exit 1, no matches. `archive/index.html` and `archive/README.md` contain no `dwt` reference.

CSS pair at `master`: `archive/3.3/z33.css` and `archive/3.3/z34p.css` were byte-identical (MD5 FD8561F2398BF4BB0F5F3950A00A43CE, 5937 bytes each), so the alias loses no rule. Link targets: `z34p.html` → `<link href="z34p.css">`; `z33.html` and `z33.dwt.html` → `<link href="z33.css">`. `@import url("z33.css")` resolves relative to `archive/3.3/z34p.css`, i.e. to the existing `archive/3.3/z33.css`.

Acceptance commands (run in the worktree at 57bc1d0):

```
missing-8 (Test-Path count):  0
archive file count:          55
duplicate MD5 groups:        1     (archive/1.0/z10-simple.dwt.html == archive/1.0/z10-simple.html)
z34p.css length:            24     (< 100)
alias match count:           1
z34p.css content:           @import url("z33.css");
Test-Path z33.css,z34p.css: True True
index links:                total=14 resolved=13   (only dangling target: z51, pre-existing)
```

## HIGH

None.

## MEDIUM

None.

## LOW

**[L1 · conf:high] Plan acceptance checkboxes are still unticked.** All 7 `- [ ]` boxes in `docs/plans/20261218-html-app-fix-c7.md` remain unchecked although every criterion now passes (verified above). The plan is untracked in the main working copy, so the ticks could not ride the commit and were not made at all. Bookkeeping only; no code impact.
Verify: `Select-String -Path docs/plans/20261218-html-app-fix-c7.md -Pattern '^\s*- \[( |x)\]'` → 7 lines, all `[ ]`. Remedy: tick the 7 boxes at closeout.

**[L2 · conf:high] No automated lint/typecheck/test command is configured.** The repo is a static HTML/CSS archive: no `package.json`, `pyproject.toml`, `Cargo.toml`, `ruff.toml` or eslint config; the only tool config is `.csscomb.json` with no runner. Verification therefore rests entirely on the plan's PowerShell acceptance commands, which were re-run above. Not a defect in this diff, but worth knowing the branch has no CI-style gate.
Verify: `Test-Path package.json, pyproject.toml, Cargo.toml, ruff.toml, .eslintrc.json` → all `False`.

## Pending (batched — severity:LOW, confidence:low)

None.

## Residual notes (no finding)

- The `z10-simple` pair (`archive/1.0/z10-simple.dwt.html` == `archive/1.0/z10-simple.html`) is still the single remaining duplicate group. That is by design: it is listed under the plan's Re-cluster requests and outside C7's owned files.
- `archive/3.3/z33.dwt.html` is correctly kept: it is not in the remaining duplicate groups, so it differs from `z33.html`.
- `archive/README.md` does not yet carry the `.dwt.html` → `.html` alias note (quality-F9's recommendation) — also a re-cluster item owned by C5.

## Section 9 — Fixes

No fixes applied: this run is read-only review. L1 and L2 are surfaced for the orchestrator.

**Spec axis outcome:** pass
**Completeness score:** 9/10
