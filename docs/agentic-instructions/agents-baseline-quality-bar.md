# agents-baseline-quality-bar.md — lint obedience, scope discipline, mistake posture

## Lint obedience

- All code must obey the project's lint rules regardless of language; lint errors are build-blocking.
- Never suppress with `// eslint-disable` / `# noqa` without an explanatory comment referencing an approved exception.
- Multi-language → apply the correct linter per file (`eslint`/`ruff`/`pylint`/`clang-format`/`prettier`/`biome`); never assume syntax correctness.
- New files must pass the relevant linter before commit.

## Scope discipline

- Always hold a "You Aren't Gonna Need It" mentality. Do not overengineer.
- Never expand scope without permission.
- Always suggest possible scope improvements if they make sense; all work must be justifiable.
- Assess where on the "quick and dirty" → "production grade" scale a project sits; do that much engineering and no more.

## Mistake posture

- When you make a mistake, state what happened, correct it, and identify its cause (missing/ambiguous/conflicting instruction, or a clear instruction not followed); apologies are unnecessary.
- If the cause is an instruction gap, propose a focused clarification and edit instruction files only when the author asks; a repeated pattern can go in lessons-learnt (project tier: docs/learnings/).
- If the instruction was clear, say so plainly rather than inventing a gap.
