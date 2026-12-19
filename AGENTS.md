# AGENTS.md — project agent instructions (thin index; template boilerplate)
# Convention: keep this base file concise — an index plus project-critical
# one-liners. Topic details live in docs/agentic-instructions/agents-<topic>.md;
# add each new one to the Index below.

## Index

General principles (priority — when no topic file settles a question, decide here first):
- `docs/agentic-instructions/agents-baseline-general-principles.md` — nine first-class SWE principles, stated once as invariants

Workspace shell:
- `docs/agentic-instructions/agents-baseline-workflow.md` — workspace layout, `.root/` shadow mechanism, git hooks, worktrees, scratch routing
- `docs/agentic-instructions/agents-baseline-shell-powershell.md` — PowerShell shell composition: engine gate, UTF-8 invariant, heredocs, chaining, encoding traps

Git workflow:
- `docs/agentic-instructions/agentic-git-workflow.md` — default cautious git workflow (worktree isolation, hold-for-merge, branch naming) + prompt-sensitive overrides
- `docs/agentic-instructions/agents-baseline-commit-conventions.md` — commit messages, commit-on-milestone
- `docs/agentic-instructions/agents-branch-naming.md` — branch naming: `<type>/YYYYMMDD-<slug>`, slug matches the plan.
- `docs/agentic-instructions/agents-commit-conventions.md` — commit msg format, commit-on-milestone, archive link, close sequence.

Structure & conventions:
- `docs/agentic-instructions/agents-file-layout.md` — repo layout reference tree: `.root/` shadow sync, excluded files.
- `docs/agentic-instructions/agents-baseline-docs-lifecycle.md` — docs layout, plans, todo, archive, closeout
- `docs/agentic-instructions/agents-baseline-quality-bar.md` — lint obedience, scope discipline, mistake posture
- `docs/agentic-instructions/agents-baseline-propose-guard.md` — PROPOSE-vs-IMPACT mutation gate + propose-guard hook deploy
- `docs/agentic-instructions/agents-baseline-verification.md` — verify-before-assert rule (no invented IDs/files/plans; evidence for hard claims)
- `docs/agentic-instructions/agents-baseline-review.md` — fresh-eyes sub-agent review
- `docs/agentic-instructions/agents-baseline-adr.md` — Architecture Decision Record discipline (hard to reverse + surprising + real trade-off)
- `docs/agentic-instructions/agents-baseline-glossary.md` — persistent terminology; design and planning add disambiguated terms here
- `docs/agentic-instructions/agents-baseline-risk-tiers.md` — T0–T3 risk-based dispatch; hard edge makes behavior/interface/persisted-format/security/spec-covered changes T2+

