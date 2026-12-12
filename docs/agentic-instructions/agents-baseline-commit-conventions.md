# agents-baseline-commit-conventions.md — commit messages, milestones, text markers, safe execution

- Commit message: `<verb>: <summary> - docs/plans/YYYYMMDD-...` (prepend todo ID if exists); enables `git log --grep=`.
- Session partition & disclosure: the project's commit step partitions dirty files (session / non-session / excluded-by-policy), commits session files only, and must enumerate excluded files with reasons in the summary — zero session files means report only, never sweep. A path the user names or explicitly approves is staged exactly and labelled `user-named` (see `agentic-git-workflow.md` §7); inclusion is never inferred.
- Commit-on-milestone: at plan written, milestone, task complete, or pre-merge — commit required; no uncommitted milestone; reference task/plan in message.
- Safe execution (copy/move): write to B first, verify, then delete A; for text edits: edit in place; shadow-copy: `.root/` first; archive: `git mv` preferred; manual only after `cp` verification — the operative form of Idempotent and Atomic changes in `agents-baseline-general-principles.md`. The todo/plan paired move and the closing sequence are owned by `agents-baseline-docs-lifecycle.md`.
- Rename hygiene: after `git mv`, stage the file and confirm `R ` in status — a pre-existing content edit stays unstaged (`RM`) and silently misses the commit. Never `git commit -- <newpath>` after a rename: it commits the destination add and leaves the source deletion staged.
- Line endings: write tools preserve the line endings they are supplied, not the repo convention. Verify the bytes before commit and normalize to the repo's convention.
- Shared checkout: if another session owns the checkout index or its branch has diverged, run closeout in a throwaway worktree off `origin/<base>` and push `HEAD:<base>`. Never stash or reset another session's uncommitted work.
- Text markers in todo: prefer text over symbols (`[in-progress]`, `[merged]`, `[blocked: reason]`).
- Hash in output: after committing, reference the commit briefly, e.g. `Implemented (commit 1234abcd)` — hash from `git log -1 --format="%h"`.
