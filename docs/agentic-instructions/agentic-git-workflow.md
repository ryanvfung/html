# Agentic Git Workflow — SSoT

Generalized workflow for agent-driven git work. Overrides below make it flexible; default is cautious (worktree isolation, hold for merge, no force-push). Case-specific exceptions (e.g., particular branch names, temporary exception branches) are added locally or via prompt override. The general principles in `agents-baseline-general-principles.md` are the *why*; this file is the git-specific *how*.

## 1. Default (cautious)

- **Work in a worktree** (isolated), never directly on the shared branch (master/main) unless overridden. Worktree location, creation, sparse cone and cleanup are owned by `agents-baseline-workflow.md` § Worktrees.
- **Commit after each task**: stage relevant files, descriptive message, run tests (e.g. `pytest`) before commit if applicable.
- **Hold for merge**: after commit, do **not** merge or push to shared branch automatically. Hold. User / integration process merges when ready.
- **No destructive operations without confirmation** (`rm -rf`, force-push, etc.). Route through `careful` / confirmation.
- **Treat every commit as published.** The post-commit hook auto-pushes the CURRENT branch to its upstream, so never rely on amend or force-push staying local; verify remote state with `git ls-remote` before rewriting history. Be on the base branch before making post-merge commits.
- **Auto-push mechanics** (best-effort, one attempt, never blocks, `GIT_AUTOPUSH=0`, logs) are owned by `agents-baseline-workflow.md` § Git Hooks; this file only depends on them.

## 2. Override clauses (prompt-sensitive; err cautious)

If the prompt / instruction / env indicates any of the following, override the default. Use judgment; when in doubt, ask rather than assume: prefer confirming with user over silently overriding.

| Signal / phrase (examples; not exhaustive) | Override effect |
|---|---|
| `direct`, `work directly in master/main`, `skip worktree` | Allow working directly in the shared branch instead of a worktree. Still commit per task. |
| `merge when done`, `merge immediately`, `merge after task`, `land it` | After implementation + tests, allow merge (and push if appropriate) instead of holding. Confirm merge target (master/main?). |
| `merge now`, `fast merge allowed` | Allow direct merge of current task branch; still prefer descriptive commit. |
| `override worktree`, `use main workspace` | Skip worktree creation for this task. |
| `force push ok`, `force-push allowed` (with context) | Allow force-push only when explicitly justified; else refuse. |

**Principle**: overrides are guiding, not absolute. If a prompt says "direct" but also involves destructive commands or untested code, prefer caution: confirm or apply only the non-destructive part (e.g., work directly in master but still hold for merge until confirmed).

**Config / env layer** (optional, for repeated patterns):
- `AGENT_GIT_DIRECT=1` → default direct (can be overridden back by prompt requiring worktree).
- `AGENT_GIT_MERGE_HOLD=0` → allow merge after commit by default.
- Prompt keywords always take precedence over env (more specific = wins).

## 3. Worktree rules

- Worktree location (`<workspace-root>/.worktrees/`), creation (`worktree-add.ps1`), the sparse cone and cleanup are owned by `agents-baseline-workflow.md` § Worktrees. Preserve existing parallel-session worktrees; do not move or delete them.

## 4. Commit / merge protocol (general)

```
work → test (if applicable) → commit (descriptive) → hold for merge
```
Override (`merge when done` / prompt):
```
work → test → commit → merge → push (if remote configured)
```

If worktree was used: commit in worktree; merge from worktree branch to target; do not commit directly to target unless `direct` override active.

**Review the merged state.** After every merge, before push, run the code review (`verify-code`) on the merged diff. It catches cross-branch seam damage a pre-merge review structurally cannot, and is not a substitute for that review.

## 5. What is deliberately excluded (case-specific; add locally)

These are omitted so the SSoT stays portable. Project should maintain a local supplement (e.g., `docs/project-git-rules.md`, or section in local `AGENTS.md`) rather than pollute this file:

- Per-session exception branches / temporary worktrees (e.g., `temp-T061-print-mutex`).
- Project-specific branch names beyond generic `master`/`main`.
- Project-specific test command beyond generic `pytest`; project may document its own.
- Local hook details beyond the shipped set (pre-commit shadow/credential audit, best-effort auto-push) — owned by `agents-baseline-workflow.md` § Git Hooks.

## 6. Reference / adoption

Use this as SSoT. For project-specific instantiation:

- Keep this file unchanged (portable).
- In project repo, either:
  (a) create local `docs/git-workflow-local.md` that references this file and adds local paths / exceptions, or
  (b) replace local `AGENTS.md` workflow section with a reference line (`"See agentic-git-workflow.md (SSoT) + local supplement docs/git-workflow-local.md"`) and move project-specific rules to the supplement.
- Do not duplicate the protocol in the project — see **Pointers, not copies** in `agents-baseline-general-principles.md`; the rule above is the operative one, and a project supplement adds local detail instead of copying it.

## 7. Session commitment rule (prevent sweeping / cross-session leaks)

Only commit files this session actually modified / created — plus any path the user explicitly names or approves (see the exception at the end of this section). Never include unrelated parallel work (other agents' branches, untracked artifacts from other sessions, unrelated source changes, temporary files, unrelated worktree contents). Verify with git status (or equivalent) and stage explicitly (`git add <file>`) rather than `git add .` or broad patterns. **A path-scoped `git add <file>` takes the WHOLE file**, including a parallel session's edits in a shared file: check `git status` immediately before commit, stage paths one by one, and verify the hunks in shared files. In worktrees: commit only within the worktree; do not stage files from the main repo or sibling worktrees. If a file was not touched by this session's task, do not include it — even if it is technically modified / untracked in the directory. Exception: a file the **user explicitly names** is staged exactly and labelled `user-named` in the summary. That explicit approval — naming the path, or approving it when asked — is the only way a non-session file enters a commit; an agent's own inference that a file is "probably wanted" never qualifies, and the file is otherwise excluded and reported.

## 8. Git safety rules (shared state)

- **Serialize git mutations.** Parallel mutating git calls race on `.git/index.lock`. Only read-only git calls are safe to run in parallel.
- **A branch belongs to one worktree.** Run `git worktree list` before `git switch`, `git stash apply` or `git branch -D`; each can act on the primary checkout instead of the session worktree.
- **Never trust grep inside a conflicted file.** `git grep` reads the union of both sides plus conflict markers; inspect the file itself.
- **cmd eats git ranges.** In cmd.exe the caret is an escape character, so `git log a^..b` silently returns empty with exit 0. Quote the range (`"a^..b"`) or use `a~1..b`, and check a single-commit range is non-empty before concluding anything.

## 9. Branch naming

- Format: `<type>/YYYYMMDD-<slug>` — date is the branch-creation date; slug is short, kebab-case, and matches the plan slug when a plan exists (plan-slug format is owned by `agents-baseline-docs-lifecycle.md`).
- Common types (extend per project):
  - `feat/` — new feature or behavior (`feat/20261018-add-login`)
  - `fix/` — bug fix (`fix/20261018-null-check-uploads`)
  - `chore/` — maintenance, dependencies, tooling, cleanup (`chore/20261018-bump-eslint`)
  - `docs/` — documentation only (`docs/20261018-agentic-instructions-review`)
  - `refactor/` — code change with no behavior change (`refactor/20261018-extract-auth-helper`)
  - `test/` — test-only changes (`test/20261018-cover-todo-move-order`)
  - `hotfix/` — urgent fix, branched from the deployed commit (`hotfix/20261018-session-leak`)
- If the project uses task IDs, insert the todo ID after the date — e.g. `feat/20261018-T099-add-login`. `T###` is only an example shape; use whatever ID format the project's `todo.md` already uses (e.g. `T99`, `TASK-12`).
- Branch name uses the plan slug so branch ↔ plan ↔ todo stay aligned.
- Mixed intents: pick the dominant type (a `fix` that also touches tests stays `fix/`); don't stack multiple areas into one slug.
