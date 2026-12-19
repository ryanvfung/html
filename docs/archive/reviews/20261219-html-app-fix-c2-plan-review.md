# Plan Review — docs/plans/20261218-html-app-fix-c2.md

**Target:** docs/plans/20261218-html-app-fix-c2.md
**Source:** subagent
**Apply mode:** apply
**Reviewer round:** 1 of 2
**Slug note:** `skills.py slugify` is not installed on this machine (`C:\Users\Ryan\.config\opencode\skills\review-plan\bin\skills.py` absent) → slug `html-app-fix-c2` derived from the documented grammar (strip date, lowercase, non-alphanumerics to `-`).
**Commit note:** apply was performed without git commit per the subagent instruction for this run; the plan is untracked and stays untracked.

## Scope and evidence

- Plan read: `docs/plans/20261218-html-app-fix-c2.md` (degenerate plan set of one file).
- Repo state: branch `master`, HEAD `567f4d9` (matches the plan's pre-state anchor), dirty tree = untracked `docs/audits/` and the C1/C2 plan files only.
- Target verified: `.hooks/propose-guard.js` (34 lines) matches the pre-state the plan claims; `.root/.opencode/opencode.json` wires the module to both `UserPromptSubmit` and `PreToolUse` (no registration edit needed, as the plan says).
- Findings sourced: `docs/audits/20261218-html-app-audit-run/findings.json` `ai-generated-F1`, `ai-generated-F2`, `security-F5`; audit table C2 = rank 2, max severity MEDIUM, 2 files.
- Cheap probes run against HEAD (read-only, node only):
  - `document=true todo=true implement=true do=true`
  - `mutationAllowed=true proposeOnly=false` for "propose a design document"
  - `edit=true Edit=false shell=true execute=true task=true read=true unknown=true inactive=true`
  - extra discriminating probes: `phrase_multispace=false`, `negation=true`, `make_it_prose=true`
  - planned-regex simulation: `"propose then go   ahead" -> true`, `"propose a design and do not implement it" -> true`

## Verdict

Task soundness, requirement coverage, file-set correctness, no-placeholder rule and size check all pass. Both Goal clauses are covered by a task whose acceptance moves that clause's metric. All recorded pre-states are accurate at HEAD. Remaining issues are acceptance-test discrimination gaps (fixed in place) and two residual-risk items left for the next round.

## HIGH

None.

## MEDIUM

**[M1 · conf:low] Whole-word matching still unlocks mutation on negated or idiomatic exec verbs.**

- The fix removes *substring* false positives (`document`, `todo`), but `\bdo\b` still matches "do not", `\bmake\s+it\b` matches "make it clear", and `\brun\b`/`\bfix\b`/`\bstart\b` match ordinary prose. Confirmed at HEAD: `classify("propose a design and do not implement it").mutationAllowed === true`, and the planned regex keeps it `true`.
- Why not HIGH: the guard is a workflow nudge over the agent's own prompt, not a boundary against untrusted input, and the audit itself rated this class LOW–MEDIUM. It is a residual heuristic limitation, not an allow-list escape introduced by this plan.
- Recommendation (needs a design decision, so not auto-applied): either strip negated clauses (`do not`, `never`, `don't`) before matching, or record the limitation explicitly in `**Assumptions:**` so the plan does not read as closing the whole bypass class. Keeping `EXEC_VERBS` membership unchanged is a deliberate scope choice and is fine, but the residual should be stated.

**[M2 · conf:high] The multi-word phrase path (`\s+`) is never exercised by Task 1's acceptance.** *(applied)*

- Task 1 changes phrase verbs ("go ahead", "make it", "carry out") from substring to `\b...\b` with spaces as `\s+`, but every probe uses single-word verbs. A regression in the phrase branch would pass.
- Discriminating probe (verified): `classify("propose then go   ahead").mutationAllowed` is `false` at HEAD (substring "go ahead" does not match three spaces) and becomes `true` with the planned regex. That is a non-vacuous delta that proves `\s+` works.

**[M3 · conf:high] Task 2's acceptance cannot detect a missing `.toLowerCase()`.** *(applied)*

- `Edit=false` passes both with and without normalization (an un-normalized allow-list also rejects `Edit`), so the "normalized" half of the Goal is untested. `t("Read")` is the discriminating probe: `true` at HEAD, `true` with a lowercasing allow-list, `false` if the implementer forgets to normalize.

## LOW

**[L1 · conf:high] Stale comment at line 26 is not updated.** *(applied)*

- Task 2 updates the header comment at line 4 but leaves `// PreToolUse hook: enforce block before edit/write/bash.` (line 26) describing the removed deny-list.

## Pending (batched — severity:LOW, confidence:low)

**[L2 · conf:low] `toolName.toLowerCase()` throws on an undefined tool name instead of failing closed.**

- The new allow-list code must lowercase `toolName`; if the harness ever omits it, the hook throws rather than returning `{ allowed: false }`. Speculative (the interface says `toolName` is provided), hence low confidence. Recommendation: `String(toolName ?? "").toLowerCase()` so an absent name lands on the unknown-tool branch and is blocked. 1 batched.

## Section 9 — Fixes

1. **Add a multi-space phrase probe to Task 1.**
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c2.md`
   - Section: `### Task 1` → Acceptance bullet 1 and Verification
   - Change: append `,"phrase="+c("propose then go   ahead")` to the probe's `console.log`; change the printed expectation `document=false todo=false implement=true do=true` to `document=false todo=false implement=true do=true phrase=true` in both the bullet and the Verification line; change the recorded pre-state to `document=true todo=true implement=true do=true phrase=false` and note that `phrase` proves the `\s+` path.
   - Verify: `Select-String -Path docs/plans/20261218-html-app-fix-c2.md -Pattern 'phrase=true'` returns the Task 1 bullet and the Verification line.

2. **Add a normalization probe to Task 2.**
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c2.md`
   - Section: `### Task 2` → Acceptance bullet 1 and Verification
   - Change: append `,"Read="+t("Read")` to the probe's `console.log`; change the printed expectation to `edit=false Edit=false shell=false execute=false task=false read=true Read=true unknown=false` in both the bullet and the Verification line; change the recorded pre-state to `edit=true Edit=false shell=true execute=true task=true read=true Read=true unknown=true` and note that `Read=true` is what proves lowercasing.
   - Verify: `Select-String -Path docs/plans/20261218-html-app-fix-c2.md -Pattern 'Read=true'` returns the Task 2 bullet and the Verification line.

3. **Update the second stale comment.**
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c2.md`
   - Section: `### Task 2` → Interfaces
   - Change: replace `Also update the header comment at line 4 to describe the allow-list instead of `(edit/write/bash)`.` with `Also update the header comment at line 4 (and the PreToolUse comment at line 26) to describe the allow-list instead of `(edit/write/bash)`.`
   - Verify: `Select-String -Path docs/plans/20261218-html-app-fix-c2.md -Pattern 'line 26'` returns the Task 2 Interfaces line.

## Findings summary

5 findings (3 applied, 2 surfaced)
