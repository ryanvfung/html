# AGENTS.md — project agent instructions (thin index; template boilerplate)
# Convention: keep this base file concise — an index plus project-critical
# one-liners. Topic details live in docs/agentic-instructions/agents-<topic>.md;
# add each new one to the Index below.

## Index

Workspace shell:
- `docs/agentic-instructions/agents-baseline-workflow.md` — workspace layout, `.root/` shadow mechanism + sync script, git hooks (pre/post-commit audit), worktrees (`.worktrees/` location, creation guards, cleanup), scratch routing, and repo layout (`<REPO_DIR>` derived dynamically at bootstrap, default `<workspace-folder>_app/`; `app/` is the legacy example; reference tree)

Git workflow:
- `docs/agentic-instructions/agentic-git-workflow.md` — default cautious git workflow (worktree isolation, hold-for-merge) + prompt-sensitive overrides; branch naming: `<type>/YYYYMMDD[-taskID]-slug`
- `docs/agentic-instructions/agents-baseline-commit-conventions.md` — commit messages, commit-on-milestone, closing sequence

Structure & conventions:
- `docs/agentic-instructions/agents-baseline-docs-lifecycle.md` — docs/plans format + archive mirroring, todo.md SSoT + format + A→B move order, archive rules + plan status values + review gate
- `docs/agentic-instructions/agents-baseline-quality-bar.md` — lint-obedience (lint = build-blocking), mistake posture / no-apology error handling, YAGNI / scope discipline / engineering grade
- `docs/agentic-instructions/agents-baseline-propose-guard.md` — PROPOSE-vs-IMPACT mutation gate + propose-guard hook deploy
- `docs/agentic-instructions/agents-baseline-verification.md` — verify-before-assert rule (no invented IDs/files/plans; evidence for hard claims)
- `docs/agentic-instructions/agents-baseline-review.md` — fresh-eyes sub-agent review
- `docs/agentic-instructions/agents-baseline-adr.md` — Architecture Decision Record discipline (hard to reverse + surprising + real trade-off).
- `docs/agentic-instructions/agents-baseline-glossary.md` — persistent terminology; design/plan-writing add disambiguated terms here.
- `docs/agentic-instructions/agents-baseline-risk-tiers.md` — T0–T3 risk-based dispatch; hard edge makes behavior/interface/persisted-format/security/spec-covered changes T2+.
- `docs/agentic-instructions/agents-standards-versioning.md` — standards versioning: date-integer `Baseline version: YYYYMMDD` README first line, baseline vs project-specific differentiation, per-project `STANDARDS_VERSION` conformance, drift audit via `z-install/check-standards-version.ps1`.
