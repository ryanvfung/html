# AGENTS.md Index Completeness Implementation Plan

**Goal:** Make the thin `AGENTS.md` index point at every standards topic file that exists in `docs/agentic-instructions/`, so an agent reading the index discovers the repo-layout, commit-message and branch-naming rules.
**Architecture:** Docs-only edit. Three one-line bullets are added to the existing Index sections of `AGENTS.md` (two under `Git workflow:`, one under `Structure & conventions:`), matching the surrounding `` - `path` — description `` style. The three topic files are read-only inputs and do not change.
**Spec:** prompt-only (audit finding `docs-F7` in `docs/audits/20261218-html-app-audit-run/findings.json`)
**Size check:** ~1 task / ~1 file → single plan
**Coverage:** branch-naming indexed → T1; commit-conventions indexed → T1; file-layout indexed → T1; topic files unchanged → T1.

**Assumptions:**
- `README.md` and `agents-project-placeholder.md` are intentionally unindexed (folder readme; template placeholder), so the completeness invariant excludes them.
- `agents-branch-naming.md` and `agents-commit-conventions.md` belong under `Git workflow:`; `agents-file-layout.md` belongs under `Structure & conventions:` (their content is git workflow and repo layout respectively).
- The repo-root `AGENTS.md` is the project index; the workspace-root `AGENTS.md` is generated separately from `.root/AGENTS.md` (contents differ, verified) and is out of scope.

**Global Constraints:**
- Edit exactly one file: `AGENTS.md`. The three topic files stay byte-identical.
- Index entries are one line each: `` - `docs/agentic-instructions/<file>` — <short description>. ``
- PowerShell-native commands only; no new headings or sections in `AGENTS.md`.
- Commit (by the orchestrator, not this run): `<verb>: <summary> - docs/plans/20261218-html-app-fix-c6.md`
- Conventions: glossary none needed (no new terms); ADR none (reversible doc edit, no trade-off).

### Task 1: Index the three unlisted topic files in AGENTS.md

**Files:**
- Modify: `AGENTS.md`
- Read-only inputs (cluster-owned, unchanged): `docs/agentic-instructions/agents-branch-naming.md`, `docs/agentic-instructions/agents-commit-conventions.md`, `docs/agentic-instructions/agents-file-layout.md`

**Interfaces:**
- Consumes: the existing `Git workflow:` and `Structure & conventions:` bullet lists in `AGENTS.md`.
- Produces: three index bullets (docs only; no code interface).

**Exact edit:**

Under `Git workflow:`, after the `agents-baseline-commit-conventions.md` bullet, append:

```
- `docs/agentic-instructions/agents-branch-naming.md` — branch naming: `<type>/YYYYMMDD-<slug>`, slug matches the plan.
- `docs/agentic-instructions/agents-commit-conventions.md` — commit msg format, commit-on-milestone, archive link, close sequence.
```

Under `Structure & conventions:`, as the first bullet, insert:

```
- `docs/agentic-instructions/agents-file-layout.md` — repo layout reference tree: `.root/` shadow sync, excluded files.
```

**Delegable:** yes

**Acceptance:**
- [ ] Each of the three topic files appears exactly once as an index bullet (`1 / 1 / 1`; `pre-state: 0 / 0 / 0 at bf8fcc3 on 2026-12-19`).
- [ ] No indexable topic file is left unlisted (`0`; `pre-state: 3 at bf8fcc3 on 2026-12-19`).
- [ ] Placement is correct: branch-naming and commit-conventions under `Git workflow:`, file-layout under `Structure & conventions:` (`True / True / True`; `pre-state: False / False / False at bf8fcc3 on 2026-12-19`).
- [ ] No edits outside `AGENTS.md` in the cluster's docs folder (`git status --short -- docs/agentic-instructions` empty; `pre-state: empty at bf8fcc3 on 2026-12-19`).
- [ ] `AGENTS.md` gained only the three index lines, nothing removed (`3 0 AGENTS.md` from the diff probe; `pre-state: no diff at bf8fcc3 on 2026-12-19`).

**Verification:** run this block from the repo root:

```powershell
$raw = Get-Content AGENTS.md -Raw
foreach ($n in 'agents-branch-naming.md','agents-commit-conventions.md','agents-file-layout.md') { "$n index entries: " + [regex]::Matches($raw, '(?m)^- `docs/agentic-instructions/' + [regex]::Escape($n) + '`').Count }
$gitBlock = [regex]::Match($raw, '(?m)^Git workflow:\r?\n(?<b>(?:- .*\r?\n)+)').Groups['b'].Value
$structBlock = [regex]::Match($raw, '(?m)^Structure & conventions:\r?\n(?<b>(?:- .*\r?\n)+)').Groups['b'].Value
"branch-naming under Git workflow: " + ($gitBlock -match 'agents-branch-naming\.md')
"commit-conventions under Git workflow: " + ($gitBlock -match 'agents-commit-conventions\.md')
"file-layout under Structure & conventions: " + ($structBlock -match 'agents-file-layout\.md')
$topic = Get-ChildItem docs\agentic-instructions\*.md -Name | Where-Object { $_ -notin @('README.md','agents-project-placeholder.md') }
"unindexed topic files: " + ($topic | Where-Object { $raw -notmatch [regex]::Escape($_) }).Count
"AGENTS.md diff lines: " + ((git diff --numstat HEAD -- AGENTS.md) -replace "`t", ' ')
git status --short -- docs/agentic-instructions
```

Expected after the edit:

```
agents-branch-naming.md index entries: 1
agents-commit-conventions.md index entries: 1
agents-file-layout.md index entries: 1
branch-naming under Git workflow: True
commit-conventions under Git workflow: True
file-layout under Structure & conventions: True
unindexed topic files: 0
AGENTS.md diff lines: 3 0 AGENTS.md
```

(`git status --short -- docs/agentic-instructions` prints nothing.)
