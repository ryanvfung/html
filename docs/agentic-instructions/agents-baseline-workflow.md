# Agents — Workflow
# Template boilerplate (portable; edit freely for the project). Covers the
# workspace shell: layout, shadow mechanism, hooks, worktrees, scratch space.
# The `.root/`, hook, and worktree-helper sections are an optional app-split
# extension — omit them in a repo with no app/ split.
# Shell command composition lives in `agents-baseline-shell-powershell.md`.

## Workspace Layout

- `<workspace root>` — generated shadow files only (AGENTS.md, CLAUDE.md,
  README.md, worktree helpers, `.opencode/` config). Not a git repo.
- `<REPO-ROOT>/` — the git repository (source, tests, `<REPO-ROOT>/docs/`, `<REPO-ROOT>/todo.md` SSoT). The repo dir name is derived dynamically at bootstrap (default `<workspace-folder>_app/`).
- `.worktrees/` — worktree checkouts, sibling to `<REPO-ROOT>/`. Create only via
  `worktree-add.ps1` (guards: never inside `<REPO-ROOT>/`, sparse cone by default).
- `tmp/`, `tmp_scripts/` — untracked scratch space; never inside `<REPO-ROOT>/`,
  never shadow-tracked, never committed.

Reference tree (paths are annotations; docs/ and todo files are covered in
`agents-baseline-docs-lifecycle.md`):

```
project-root/
  <REPO-ROOT>/           # git repo (name derived dynamically)
    .root/              # SSoT for root files -> workspace root (one-way)
      .opencode/        # opencode.json -> workspace-root .opencode/ (propose-guard registration)
    .hooks/             # propose-guard.js (framework hook, not a git hook)
    .githooks/          # pre-commit (shadow audit + credential guard) / post-commit (best-effort push)
    .gitignore
    AGENTS.md           # thin index into docs/agentic-instructions/
    CLAUDE.md           # pointer: AGENTS.md is the SSoT
    docs/agentic-instructions/  # agents-baseline-*.md topical standards (workflow, git, plans, todos, ...)
  .worktrees/           # sibling; primary worktree location; not tracked
  tmp/                  # untracked temp; never shadow-copied
  tmp_scripts/          # untracked scratch
```

## Workspace-Root Files Are NOT Directly Editable — the `<REPO-ROOT>/.root/` Shadow Mechanism

- The git dir is `<REPO-ROOT>` (derived dynamically at bootstrap; default
  `<workspace-folder>_app/`). Workspace-root files are shadow-tracked via
  `<REPO-ROOT>/.root/` — the **single source of truth** for them. Everything
  under it (except `copy-to-root.ps1` itself) mirrors to the workspace root —
  recursively (subdirs included), one-way. There is no reverse sync. Never edit
  the workspace-root copy directly.
- **Track a new workspace-root file**: create it under `<REPO-ROOT>/.root/` at the
  same relative path, run `<REPO-ROOT>/.root/copy-to-root.ps1`, commit inside `<REPO-ROOT>/`.
- **Edit a tracked file**: edit the `<REPO-ROOT>/.root/` version, re-run the sync,
  commit. Editing the workspace-root copy directly creates drift, which
  `<REPO-ROOT>/.githooks/pre-commit` blocks.
- **Mirror set is derived** — every file under `.root/` except the sync
  script; no hardcoded list to maintain.
- **Never** place secrets under `.root/` or the workspace root: `.env`,
  `cookie_*.txt`, `*_token.json` are excluded by the sync script (skips +
  warns) and blocked from committing by the pre-commit credential guard.
  `tmp/`, `tmp_scripts/` are never tracked.
- **Excluded set** (sync skips, pre-commit blocks): secrets (`.env`,
  `cookie_*.txt`, `*_token.json` except `.example`/`.sample`), temp (`tmp/`,
  `*.tmp`, `tmp_*`), build artifacts.
- **Removal lifecycle**: the sync never prunes — deleting a file from
  `.root/` also requires deleting its workspace-root copy.
- **EOL note**: after changing git eol settings (`core.autocrlf`), re-run
  the sync to avoid mass false drift (the audit compares content after
  `{{REPO_DIR}}` expansion).
- **Sync**: `powershell -ExecutionPolicy Bypass -File <REPO-ROOT>/.root/copy-to-root.ps1`
  (self-locating; derives the repo dir from its own path; no args; refuses to run
  where there is no repo dir; PowerShell-only). Substitutes `{{REPO_DIR}}` with the
  repo-dir basename in synced text files that contain it (`AGENTS.md`,
  `CLAUDE.md`, `README.md`, `.opencode/opencode.json`); the pre-commit audit
  expands the same token before comparing, so a transformed mirror is not drift.

## Git Hooks (`<REPO-ROOT>/.githooks/`, activated via `git config core.hooksPath .githooks`)

- `pre-commit` — three layers: (1) credential guard (blocks staging `.env`,
  `cookie_*.txt`, `*token.json` — post-commit would auto-push them within
  seconds; `.env.example`/`.sample`/`.template` allowlisted); (2)
  NUL-delimited renormalize (space-safe); (3) shadow-drift audit — walks
  every file under the running checkout's own `<REPO-ROOT>/.root/`, blocks on
  content drift *or* a missing workspace-root mirror; fails open when the
  workspace root can't be resolved. The hook locates the workspace root
  dynamically by finding a child with a real `.git` directory (the repo dir),
  so any repo-dir name works, and it expands each synced file's `{{REPO_DIR}}`
  token before comparing. On macOS/Linux `chmod +x` the hooks (Git skips
  non-executable hooks silently). Project lint/test checks live in marked
  slots at the bottom of the hook — enable per project.
- `post-commit` — best-effort auto-push, one attempt, never forced, never
  blocks a commit (POSIX `sh`). Skip: `GIT_AUTOPUSH=0`. Logs:
  `<git-common-dir>/push-log.txt` (human), `<git-common-dir>/~pushlog.jsonl`
  (agent).

## Framework hooks (OpenCode — not git)

- `.opencode/opencode.json` at the workspace root (synced from
  `<REPO-ROOT>/.root/.opencode/`) registers `<REPO-ROOT>/.hooks/propose-guard.js` — the
  propose-only mutation gate (see `agents-baseline-propose-guard.md`). The static
  rule applies by instruction regardless of whether the hook loads.

## Worktrees

- Worktrees live at `project-root/.worktrees/` (sibling to `<REPO-ROOT>`, never
  inside it); `.worktrees/` is not git-tracked (add a `.gitignore` entry inside
  `<REPO-ROOT>/`). One subfolder per worktree, named by purpose/branch
  (`.worktrees/implement-T099/`).
- Create only via `worktree-add.ps1` (synced to the workspace root; `.bat`
  shim for cmd; self-locating, derives the repo dir dynamically and refuses
  inside it whatever it is named). It enforces `.worktrees/` at the workspace
  root — guards run on the final target, so `GIT_WORKTREE_ROOT` relocation
  cannot bypass them — creates cone-mode sparse checkouts by default (edit its
  `$SparseDirs` default to match the project layout), and honors
  `GIT_WORKTREE_ROOT` for secondary-disk relocation with fallback.
- The sparse cone **always** includes `.githooks` and `.root` (post-verified
  after creation) — without them the pre-commit guards are silently skipped
  in the worktree. Never remove them from the cone.
- Review/merge work uses `git diff` only — never a second full checkout.
- **Never delete a directory in a worktree assuming it is empty or yours.**
  Check `git -C <wt> status --porcelain` and `git ls-files <dir>` first.
  Tracked deletions recover with `git checkout -- <path>`; untracked files are
  gone for good.
- **A fresh worktree carries none of the repo's ignored data** (`build/`,
  `vendor/`, local data). `worktree-add.ps1` prints the missing ignored paths
  right after creation; link or copy what you need before builds (never
  secrets). A missing-file error in a new worktree is usually this, not a code
  bug.
- Cleanup after merge: park (reset to base, preserve the sparse cone) by
  default; delete/archive only when corrupt or idle. Don't accumulate stale
  worktrees.

## Scratch Routing

- `tmp/` — temporary artifacts (`*.txt`, scan dumps, working state). Never
  committed, never shadow-tracked.
- `tmp_scripts/` — one-off scratch scripts (`.py`, `.ps1`, `.sh`, `.bat`).
  Never at repo root, never inside `<REPO-ROOT>/` tracking.
