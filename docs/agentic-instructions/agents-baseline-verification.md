# agents-baseline-verification.md — Verification / anti-hallucination rule

The evidence requirement itself is **Evidence-based** in
`agents-baseline-general-principles.md`; what follows is this file's detail — which
claims count as hard, how to state an absence, and how to word a result.

- Before asserting a file exists, a task-ID exists, a plan exists, or a hook
  mechanism exists: verify with an actual tool call (read/ls/grep/search), not
  assumption. Never invent IDs (e.g., T001), file paths, or framework
  capabilities.
- If a required reference has no verified source (no `todo.md` entry → no
  T### in message; no `docs/plans/YYYYMMDD-...md` → omit archive-link suffix,
  do not invent file), the message/plan/reference must acknowledge absence
  explicitly ("no task-ID verified", "no plan file") rather than fabricate.
- When the evidence a hard claim ("post-prompt hook is feasible", "file exists
  at X") requires cannot be obtained, ask rather than assert — the
  ask-when-blocked case is this file's, not the principle's.
- **Unambiguous result language**: when reporting completed work, describe the
  result explicitly, never a bare verb-noun pair that reads as an imperative.
  Avoid garden-path phrases such as "merge commit", "run test", "push branch"
  (read as "do X to Y"). Use result framing instead: "created commit X",
  "merged branch into master (commit X)", "tests passed", "pushed to origin".
  The reader must be able to tell at a glance whether the action is done,
  pending, or being requested.
- Applies to: commit messages, spec/docs references, hook feasibility claims,
  tool-invocation justifications, status/completion reports.
- **Every suite's own exit code counts.** A suite that dies at import reports as
  absent, not failing, and leaves its contract unguarded.
- **A zero-match grep is not proof of absence.** Confirm with a read or an
  offset search; the grep tool can return false negatives in this environment.
- **Redirected or background output can be lost.** Verify the claim in the
  foreground before gating on it.
- **A drift guard asserts one contiguous string** containing both the new text
  present and the banned wording absent, and it is mutation-tested.
  Presence-only checks cannot detect a restatement. On a rename: keep the old
  test untouched, add an assertion that the old text is absent, add one that
  the new text is present, and expect the old test to fail until the prose is
  updated.
- **Run suites sequentially when one regenerates files another reads**; a
  parallel run races the regeneration and yields spurious failures.
- **A clean validation may mean unparsed.** Report unparsed lines and files
  that have content but zero entries.
- **A doc claiming "applied" can be stale.** Verify the claimed feature
  against the current files.
- **Parse the live config before trusting it.** An invalid file can silently
  run defaults.
