# agents-baseline-general-principles.md — priority first-class SWE principles

These nine principles are the priority lens for all agent work: when no topic
file settles a question, decide here first.

Each principle is stated once, as its invariant. The operative detail — the
concrete commands and sequences — lives in the topic file(s) named with it,
and that file is authoritative for *how*. Nothing is repeated in both places;
that is **Pointers, not copies** applied to this baseline.

Each entry ends with `Detail:`, naming where the operative rule lives — a topic file, or the harness fact itself when no project topic owns it.

1. **SSoT** — every fact that can drift has one authoritative home; everything
   else derives from it. Edit the home, never a generated copy.
   Detail: `agents-baseline-workflow.md` (`.root/` shadow mechanism), `agents-baseline-docs-lifecycle.md`.
2. **Pointers, not copies** — a rule lives in exactly one file; every other
   mention is a reference to it. A duplicate is a contradiction waiting for its
   second edit. Detail: `agents-baseline-workflow.md` (mirror set is derived, not
   listed).
3. **Read before patch** — never propose or apply a change to content you have
   not read in this session, and re-read before a large write.
   Detail: the harness edit tools match on text already on disk — re-read before writing.
4. **Skeleton first, chunked fill** — a large artifact goes down as a skeleton,
   then fills in chunks with a re-read between calls.
   Detail: the harness caps a single write payload — chunk large writes.
5. **Idempotent** — every mutating step is safe to re-run, so an interrupted run
   converges instead of duplicating or failing. Detail: `agents-baseline-docs-lifecycle.md` (A→B
   move order), `agents-baseline-commit-conventions.md` (safe execution).
6. **Fail fast** — validate at the boundary and error immediately on unknown or
   invalid input: no silent defaults, no silent degradation, never an invented
   value standing in for a missing one. Detail: load configuration through closed
   schemas — reject unknown keys.
7. **Explicit over implicit** — state the assumption, encoding, path and
   mutation; permission, intent and defaults are never inferred.
   Detail: `agents-baseline-propose-guard.md`, `agents-baseline-commit-conventions.md`.
8. **Atomic changes** — one logical change per commit, and it lands whole or not
   at all; the tree stays working at every commit.
   Detail: `agents-baseline-commit-conventions.md` (commit-on-milestone, safe execution).
9. **Evidence-based** — no claim of done/fixed/working without the command and
   its output; "unverified" is the correct answer when the evidence is missing.
   Detail: `agents-baseline-verification.md`.

## Conflict rule

These principles are the *why*; topic files are the *how*. When the two
disagree, treat it as drift to fix in the topic file — never as licence to
follow whichever one is more convenient.
