# agents-baseline-glossary.md — persistent terminology

- Purpose: a shared vocabulary so design, planning, and review stay consistent across sessions. Design and planning work must add new terms here when they coin or disambiguate one.
- Format: each entry is `<term>` — one-line definition. Keep it small; the glossary is a reference, not a spec.
- When to update: whenever a design or plan introduces a term that could be read two ways, or renames an existing concept. Dedupe against existing entries before adding.
- Out of scope: don't list project-specific API names, class names, or variable names unless they carry a non-obvious meaning that affects design decisions.

- `severity` — a finding's impact and blast radius (`HIGH` | `MEDIUM` | `LOW`); decides whether it may be deferred — only `LOW` may.
- `confidence` — how sure the reviewer is, and how unambiguous the remedy is (`high` | `low`); decides *how* a finding is fixed, never *whether* it is surfaced.
- `fix review` — reviewing the fixes an earlier review produced: a resolution table with an evidence command, a re-review scoped to the fix delta, and an exercised (not impossible) case. Owned by `verify-code § Fix review`; every skill that applies fixes cites it.
