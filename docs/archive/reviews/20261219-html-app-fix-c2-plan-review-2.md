# Plan Review — docs/plans/20261218-html-app-fix-c2.md

**Target:** docs/plans/20261218-html-app-fix-c2.md
**Parts:** docs/plans/20261218-html-app-fix-c2.md
**Source:** subagent
**Apply mode:** apply
**Reviewer round:** 2 of 2 (final)
**Slug note:** `skills.py slugify` is not installed on this machine (`C:\Users\Ryan\.config\opencode\skills\review-plan\bin\skills.py` absent) → slug `html-app-fix-c2` derived from the documented grammar (strip date, lowercase, non-alphanumerics to `-`).
**Commit note:** the plan is untracked and the orchestrator owns commits (plan Global Constraints: "the orchestrator commits; this run does not"), so the applied fixes stay uncommitted on disk, as in round 1.

## Scope and evidence

- Plan read: `docs/plans/20261218-html-app-fix-c2.md` (degenerate plan set of one file).
- Repo state: branch `master`, HEAD `567f4d9` (matches the plan's pre-state anchor); dirty tree = untracked `docs/audits/`, the C1 plan set, this plan, and the round-1 review.
- Target verified: `.hooks/propose-guard.js` (34 lines) matches the pre-state the plan claims; `.root/.opencode/opencode.json` wires the module to both `UserPromptSubmit` and `PreToolUse` (no registration edit needed, as the plan says).
- Requirement coverage: exactly three findings fingerprint these two files in `docs/audits/20261218-html-app-audit-run/findings.json` — `ai-generated-F1` (MEDIUM), `ai-generated-F2` (MEDIUM), `security-F5` (LOW) — and the plan's two tasks move all three (allow-list + normalization for F1/F5, whole-word matching for F2/F5).
- Cheap probes run against HEAD (`567f4d9`, read-only, node):
  - Task 1 probe prints `document=true todo=true implement=true do=true phrase=false` (matches the plan's recorded pre-state).
  - Task 2 probe prints `edit=true Edit=false shell=true execute=true task=true read=true Read=true unknown=true missing=true` (matches the plan's recorded pre-state, with `missing` added this round).
  - `onUserPromptSubmit("propose a design document")` → `mutationAllowed=true proposeOnly=false`; `inactive=true`.
- Planned-regex simulation (whole-word, phrases as `\s+`): `document=false todo=false implement=true do=true phrase=true`; negation/idiom probes: `do-not-implement=true`, `never-run=true`, `make-it-clear=true`, `start-prose=true`.
- Planned allow-list simulation (`String(toolName ?? "").toLowerCase()`): `edit=false Edit=false shell=false execute=false task=false read=true Read=true unknown=false missing=false`, `inactive=true`; a bare `toolName.toLowerCase()` on `undefined` throws `TypeError`.

## Round-1 adjudication

| Round-1 id | Item | Round-2 status |
|---|---|---|
| M1 | Negation/idiomatic prose still unlocks mutation | **Still open** — verified against the planned regex; real residual, not a blocker |
| M2 | Multi-word phrase path not exercised | Resolved — `phrase=` probe present in Task 1 |
| M3 | Missing `.toLowerCase()` cannot be detected | Resolved — `Read=` probe present in Task 2 |
| L1 | Stale comment at line 26 | Resolved — Task 2 Interfaces names line 26 |
| L2 | `toolName.toLowerCase()` on undefined | **Still open** — re-adjudicated to `conf:high` and applied (see below) |

## Verdict

Task soundness, requirement coverage, vacuity, pre-state accuracy, file-set correctness, no-placeholder rule and size check all pass. Every Expected differs from its recorded pre-state except the labelled invariants, and the recorded pre-states reproduce exactly at HEAD. The one MEDIUM item left open is a pre-existing heuristic limit of the guard (negation/idiom), not a defect introduced by this plan; it is recorded with a recommendation rather than blocking implementation. Two LOW fixes were applied in place.

## HIGH

None.

## MEDIUM

**[M1 · conf:low] Whole-word matching still unlocks mutation on negated or idiomatic exec verbs.**

- Verified against the planned regex, not just at HEAD: `"propose a design and do not implement it"` → `true`, `"propose a design, never run it"` → `true`, `"propose a design, make it clear"` → `true`, `"propose a design, start with context"` → `true`. `\bdo\b` matches "do not", `\bstart\b` matches ordinary prose.
- Why not HIGH: the hook is a workflow nudge over the agent's own prompt, not a boundary against untrusted input, and the plan does not introduce the behavior (it exists at HEAD). There is no containment escape in the allow-list sense. I record this reasoning rather than escalate the Containment rule mechanically.
- Recommendation (a design decision, so not auto-applied): either strip negated clauses (`do not`, `never`, `don't`) before matching, or add an `**Assumptions:**` line stating that negation/idiomatic usage still unlocks mutation, so the plan does not read as closing the whole bypass class.

## LOW

**[L2 · conf:high] A missing tool name throws instead of failing closed.** *(applied)*

- `t(undefined)` is `true` at HEAD, and a bare `toolName.toLowerCase()` on `undefined` throws `TypeError: Cannot read properties of undefined (reading 'toLowerCase')`. The plan's Goal says fail-closed on unknown tools; `String(toolName ?? "")` normalizes to `""`, lands on the unknown branch and blocks.
- Re-adjudicated from round 1's `conf:low`: the remedy is a one-line normalization with no design choice, so certainty × remedy clarity is high.
- Applied: Task 2 Interfaces requires the normalization, the acceptance probe gains `missing=` (expected `false`, pre-state `true`), and the Verification line gains `missing=false`.

**[L3 · conf:high] Review Focus's invariant list omits `Read=true`.** *(applied)*

- Task 2's acceptance bullet labels `Read=true` an invariant (pre-state true, expected true), but the Review Focus vacuity list named only `read=true`. An unlabelled invariant is exactly what a vacuity self-check is meant to catch, so the list now names `Read=true` too.

## Section 9 — Fixes

1. **Treat a missing tool name as unknown (fail closed).**
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c2.md`
   - Section: `### Task 2` → Interfaces, Acceptance bullet 1, Verification
   - Change: Interfaces appends `; normalize with String(toolName ?? "").toLowerCase() so a missing tool name is treated as unknown and blocked`; the probe appends `,"missing="+t(undefined)`; the expected output gains `missing=false` and the recorded pre-state gains `missing=true`, in both the bullet and the Verification line.
   - Verify: `Select-String -Path docs/plans/20261218-html-app-fix-c2.md -Pattern 'missing=false'` returns the Task 2 bullet and the Verification line.

2. **Label `Read=true` as an invariant in Review Focus.**
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c2.md`
   - Section: `**Review Focus:**` (line 33)
   - Change: replace ``read=true`, `Edit=false`` with ``read=true`, `Read=true`, `Edit=false``.
   - Verify: `Select-String -Path docs/plans/20261218-html-app-fix-c2.md -Pattern 'labeled invariants.*Read=true'` returns the Review Focus line.

## Fix review

| id | disposition | evidence |
|---|---|---|
| L2 | applied | `Select-String -Path docs/plans/20261218-html-app-fix-c2.md -Pattern 'missing=false'` → line 58 (Task 2 bullet), line 61 (Verification) |
| L3 | applied | `Select-String -Path docs/plans/20261218-html-app-fix-c2.md -Pattern 'labeled invariants.*Read=true'` → line 33 |
| M1 | surfaced | no Section 9 entry (remedy needs a design decision); recommendation above |

Re-review of the fix delta: lines 33, 53, 58 and 61 were read back after the edits; the extended Task 2 probe was run against HEAD and prints exactly the recorded pre-state (`… unknown=true missing=true`), so the new `missing=false` expectation is anchored and non-vacuous.

## Residual risks

1. Negation/idiomatic wording still unlocks mutation (M1) — heuristic limit, pre-existing.
2. The conservative allow-list can over-block incidental read-only tools (MCP-namespaced tools, `todowrite`) in propose-only mode; intended fail-closed behavior per the plan's Assumptions.
3. `_`-joined verb forms (`do_it`) do not match `\bdo\b` → over-block, the safe direction.
4. The guard is a heuristic nudge, not a security boundary against untrusted input.
5. No permanent regression test; verification is inline `node -e` probes only (justified: no test runner at the repo root, and a new file under `.hooks/` is outside the C2-owned set).

## Findings summary

3 findings (2 applied, 1 surfaced)
