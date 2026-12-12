# agents-baseline-docs-lifecycle.md — docs layout, plans, todo, archive, closeout

## Docs layout

- All doc/planning artifacts live inside `<REPO-ROOT>/docs/`.
- Mirror: `<REPO-ROOT>/docs/archive/` mirrors `<REPO-ROOT>/docs/` subfolders (plans/, designs/, audits/, reviews/, specs/) — predictable lookup.
- Path rules: resolve output paths from the repo docs convention (`docs/plans/`, `docs/reviews/`), never from a tool default like `.opencode/`. `.opencode/plans/` is a detection path, not a storage path.
- Never put plans at repo root, in `todos/`, or in skill-default `docs/superpowers/plans/`.
- Reference tree fragment:

```
    docs/plans/         # YYYYMMDD-<slug>.md (active)
    docs/archive/plans/ # completed (git mv, preserve filename)
    todo.md             # open only
    todo-completed.md   # completed (verify B before delete A)
```

## Plans

- Active plans → `<REPO-ROOT>/docs/plans/YYYYMMDD-<slug>.md`; format YYYYMMDD (no separators); include task-ID (e.g., `T099`) if project convention uses it: `YYYYMMDD-T099-<slug>.md`; pure-date acceptable without task.
- Plan filename uniqueness: `YYYYMMDD-<slug>` no collision; same-day same-topic → `-v2`, `-v3`; keep slug readable.
- Completed → `git mv` to `<REPO-ROOT>/docs/archive/plans/`, preserve filename, do not rename.
- Plan archive status (loose): `completed` / `cancelled` (evidence required) / `obsolete` (evidence required).
- Archive README (`docs/archive/README.md`) listing moved items (optional but browsable).
- Hook behavior (shadow-drift audit, credential guard, auto-push) is owned by `agents-baseline-workflow.md` § Git Hooks; this file does not restate it.
- Archive link + review gate: a plan moves to `docs/archive/plans/` only as part of closing its `todo.md` task (same post-merge commit, paired by task-ID/filename); don't archive while the todo is still active. Review gate before archive: a brief review entry (`docs/archive/reviews/`) referencing the plan filename; mandatory for multi-step / cross-cutting work, optional for trivial work.
- Remediation plans: re-measuring the target corpus is step 1 of a remediation plan, not a note in it; snapshots go stale fast.
- Brief rot: before reusing a brief, re-verify its plan paths against BOTH `docs/plans/` and `docs/archive/plans/`, and re-total counts from disk.
- Acceptance criteria: `plan-writing` § Acceptance pre-state owns the rule (assert invariants, run on the current tree). This file does not restate it.

## Todo

- SSoT = `<REPO-ROOT>/todo.md`; completed move to `<REPO-ROOT>/todo-completed.md`.
- Format: concise one-line per task; task ID when the project uses them (`T###` is only an example shape — follow the project's existing format); reference plan filename (`docs/plans/YYYYMMDD-...`) once plan exists; shorten todo to reference after plan written.
- Task-numbering continuity: task IDs are global and never reused (format per project convention).
- **A→B move order** (named sub-invariant of Idempotent): append to `todo-completed.md` first (B), verify entry present/correct, then delete from `todo.md` (A). Never delete A before confirming B. `A→B` denotes content direction (A moves to B), not operation order. `todo.md` = only open/deferred/reference; zero completed allowed.
- Archive/consolidation tasks (archive plan, consolidate superseded audits): perform the actual file operation (`git mv`, create/delete, reference update) — recording text only = failure; verify after.
- Queue discipline: treat all work as a queue. When the user proposes tweaks/corrections, append them to the queue instead of breaking the queue to prioritize the correction. Only stop when 100% of the queue is truly clear.

## Closeout (closing sequence)

Closing = archive the plan, post-merge on master, never in a worktree:

1. B then A: append the completed todo row to `todo-completed.md` and verify it, then delete it from `todo.md` (the A→B sub-invariant above).
2. `git mv` the plan to `docs/archive/plans/` (same commit, filename preserved).
3. Push master.
4. Prune the worktree and delete the branch.
5. Report remaining open todos.
