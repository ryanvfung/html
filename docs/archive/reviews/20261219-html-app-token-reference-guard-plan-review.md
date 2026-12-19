# Plan Review — docs/plans/20261219-html-app-token-reference-guard.md

**Target:** docs/plans/20261219-html-app-token-reference-guard.md
**Source:** session
**Apply mode:** apply

**Plan:** docs/plans/20261219-html-app-token-reference-guard.md
**Date:** 2026-12-19
**Reviewer:** SubQ Savant 1.4 — in-session light review (round 1)
**Completeness score:** 8/10

## Summary

The plan is well-scoped and the core premise checks out against the current tree: replaying its
stated semantics (token names + `--name:` declarations as definitions, every `var(--name` as a
reference) over the 12 scanned files yields 82 unique references and **0 undefined** references, so
the "clean tree exits 0" acceptance is realistic, and the second acceptance bullet (`R > 0`,
`F >= 4`; measured `F = 12`) blocks a do-nothing stub from passing vacuously. All four Goal clauses
own a task. Pre-state claims cite `0762180` while HEAD is `f39eb02`; each was re-checked against the
current tree (script and test absent, README count 0, `package.json` prints `undefined false`) and
still holds.

Ten findings, no HIGH. The recurring theme is the CLI contract: the plan pins the pure functions
but leaves the failure path (exit 1 + `<path>: <--name>` lines) untested and underspecified, and the
reference charset can silently skip non-lowercase identifiers.

## HIGH

None.

## MEDIUM

**[M1 · conf:low] The reference charset can silently skip non-lowercase identifiers.**
The Goal says "flags *any* `var(--…)` reference", but the Interfaces only say `--name`, and
`parseTokens` itself matches `--[a-z0-9-]+`. A hand-rolled `[a-z0-9-]` reference pattern silently
drops `var(--Foo)`, `var(--my_token)` or escaped names, so the CLI can print
"no undefined references" while an undefined reference exists. No such name is in today's tree
(probe: 0 non-lowercase references), so it is latent, not live. Recommendation: pin one charset and
make anything outside it report as undefined rather than vanish; add a fixture for an
uppercase/underscore name.

**[M2 · conf:low] The CLI failure contract has no test.**
Task 2 covers the pure functions plus a CLI *success* run; nothing asserts the Global Constraint's
failure shape (exit 1, one `<relative-path>: <--name>` line per undefined reference). Because the
CLI resolves its root from `import.meta.dirname`, exercising the failure path needs an injectable
root or a temp fixture tree. Recommendation: export a `run(root)`/line formatter and test it, or
spawn the CLI against a temp fixture directory; assert exit code 1 and the exact lines.

**[M3 · conf:low] Violation-line data flow is underspecified.**
`collectVarReferences(css)` returns a flat sorted-unique name list, but the CLI must print
`<relative-path>: <--name>`. The plan never states how the file association is kept, the line order
(path then name?), or the dedupe policy (same name in three files → three lines or one?).
Recommendation: specify "walk files sorted; per file call `collectVarReferences`; report each
undefined name once per file, sorted by path then name".

**[M4 · conf:low] Error paths are unmapped.**
The CLI contract defines only exit 0 (clean) and exit 1 (violations). An unreadable file, a missing
styles directory, or `parseTokens` throwing (it throws on a malformed `--surface-overlay`) has no
defined behaviour or message. Recommendation: define a distinct non-zero exit (e.g. 2) with a
`check-token-refs: <message>` line and state it is not the violation exit.

## LOW

No unbatched LOW findings: L1 has an auto-applied fix in Section 9; L2–L6 are batched below.

## Pending (batched — severity:LOW, confidence:low)

- **[L2 · conf:low] Test-count floors under-specify the fixture list.** `pass >= 5` and combined
  `PASS: >= 9` while Task 2 enumerates six fixture groups (a)–(f): one fixture could vanish and the
  count still passes. Recommendation: floor at the enumerated count (`>= 6`, combined `>= 10`).
- **[L3 · conf:low] Two reference shapes are not enumerated.** `var( --x )` (whitespace tolerance) and
  the negative fallback case `var(--missing, red)` have no fixture, and the reference pattern's
  whitespace tolerance is unspecified. Recommendation: add both fixtures.
- **[L4 · conf:low] The summary metric `R references` is ambiguous.** Unique names vs total
  occurrences is undefined (probe today: 82 unique). Recommendation: define `R` and `F` in the
  Interfaces line.
- **[L5 · conf:low] README's `verify` description goes stale.** `v6/README.md:18` describes verify as
  "build + artifact checks + lint + unit + Playwright"; Task 4 only adds a Commands bullet after
  verify gains `check:tokens`. Recommendation: touch that line too, or accept it as a summary.
- **[L6 · conf:low] The "declared anywhere counts as defined" assumption is scope-blind.** A
  declaration inside one selector is not visible to a sibling selector, so some out-of-scope
  references pass; it is a global-token heuristic, not exact cascade reality. The assumption is
  explicit. Recommendation: reword it as a heuristic so a later reader does not over-trust it.

## Section 9 — Fixes

1. **Reuse `stripComments` for comment stripping.** `stripComments` is already exported by
   `gen-spec.mjs` and is what `parseTokens` uses; hand-rolling a second stripper in
   `collectCustomProperties`/`collectVarReferences` risks diverging comment semantics, and the
   Global Constraint already says not to duplicate the token module's parsing.
   - Confidence: high
   - File: `docs/plans/20261219-html-app-token-reference-guard.md`
   - Section: Architecture (line 4), Task 1 Interfaces (lines 41–42), Global Constraints (line 15)
   - Change: Architecture: `reuses parseTokens from v6/scripts/gen-spec.mjs` → `reuses parseTokens and stripComments from v6/scripts/gen-spec.mjs`; both Interfaces lines: `comments stripped` → `comments stripped via stripComments`; Global Constraints: `Reuse parseTokens from v6/scripts/gen-spec.mjs; do not duplicate token parsing` → `Reuse parseTokens and stripComments from v6/scripts/gen-spec.mjs; do not duplicate token parsing or comment stripping`
   - Verify: `(Select-String -Path docs/plans/20261219-html-app-token-reference-guard.md -Pattern 'stripComments' | Measure-Object).Count` → `4` (lines 4, 15, 41, 42)

## Fix review

Round 1, apply mode. One Section 9 entry, `Confidence: high`, applied and read back. The plan was
clean before the edit; backup `docs/plans/20261219-html-app-token-reference-guard.md.bak.20261219-183824`
(gitignored) is the rollback source and was not needed.

| id | disposition | evidence |
|---|---|---|
| L1 | applied | `(Select-String -Path docs/plans/20261219-html-app-token-reference-guard.md -Pattern 'stripComments' \| Measure-Object).Count` → `4`; matches at lines 4 (Architecture), 15 (Global Constraints), 41 and 42 (Task 1 Interfaces) |

Re-review scoped to the fix delta: the change only names an existing export as the comment
stripper; it adds no behaviour, narrows no scope, and introduces no new ambiguity. The entry's
originally written expected count was `3` (a miscount on my side); the measured `4` matches the four
intended locations exactly, so the fix is complete and the expectation is corrected here rather
than silently accepted. M1–M4 remain pending in the MEDIUM section and are logged centrally;
L2–L6 remain batched.
