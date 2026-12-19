# Code Review — .hooks/propose-guard.js (branch html-app-fix-c2-propose-guard-hardening)

**Target:** branch `html-app-fix-c2-propose-guard-hardening` (repo `C:\Users\Ryan\Documents\dev\html\html_app`, worktree `.worktrees/html-app-fix-c2-propose-guard-hardening`, head `f4121e7`)
**Source:** subagent
**Diff source:** range 567f4d9..f4121e7
**Review status:** complete
**Plan:** docs/plans/20261218-html-app-fix-c2.md
**Slug note:** `skills.py` is not installed on this machine, so the slug `html-app-fix-c2` is derived from the documented grammar (plan basename → strip date → lowercase → non-alphanumerics to `-`).
**Location note:** the artifact is written to the main checkout's `docs/reviews/` because the worktree carries neither `docs/reviews/` nor the (untracked) plan, and writing here keeps the reviewed worktree clean.
**Axes recorded:** correctness, edge cases, style, security, performance, tests, spec fidelity (pass), verification scope, text integrity, plan coverage
**Completeness score:** 9/10

## Plan coverage

| sha | subject | task # | verdict |
|---|---|---|---|
| f4121e7 | fix: harden propose-guard tool and verb matching - docs/plans/20261218-html-app-fix-c2.md | 1, 2 | clean |

The single commit touches only `.hooks/propose-guard.js`, which is the `**Files:**` line of both Task 1 and Task 2 → in scope. The subject names the resolved plan path. No task is unexecuted.

## Automated checks

- No linter or typecheck is configured at the repo root (no `package.json`, eslint config, `pyproject.toml` or `ruff.toml`) → recorded as "no linter configured", review continued.
- `node --check .hooks/propose-guard.js` → exit 0.
- Plan probes re-run independently on the branch (not the implementer's pasted output):
  - Task 1: `document=false todo=false implement=true do=true phrase=true`
  - Task 1b: `mutationAllowed=false proposeOnly=true`
  - Task 2: `edit=false Edit=false shell=false execute=false task=false read=true Read=true unknown=false missing=false`
  - Task 2b: `inactive=true`
- Pre-state at 567f4d9 independently reproduces the plan's recorded values exactly (expectations are non-vacuous): `document=true todo=true implement=true do=true phrase=false`; `mutationAllowed=true proposeOnly=false`; `edit=true Edit=false shell=true execute=true task=true read=true Read=true unknown=true missing=true`; `inactive=true`.

## HIGH

None.

## MEDIUM

None.

## LOW

**[L1 · conf:low] Negated or idiomatic exec verbs still unlock mutation (pre-existing heuristic limit, carried from plan-review M1).**

- Verified on the branch: `propose a design and do not implement it` → `true`, `propose a design, never run it` → `true`, `propose a design, make it clear` → `true`, `propose a design, start with context` → `true`, `propose a design, dont fix anything` → `true`. Whole-word matching does not distinguish negation/idiom: `\bdo\b`, `\bstart\b`, `\bmake\s+it\b`, `\bfix\b`, `\brun\b` match ordinary prose.
- Not introduced by this diff: identical behavior at 567f4d9 (substring matching). The diff's scope is deliberately narrow (remove substring false positives, normalize the allow-list), and `EXEC_VERBS` membership is unchanged per the plan.
- Why LOW, not HIGH: the guard is a workflow nudge over the agent's own prompt, not a boundary against untrusted input, and there is no containment escape in the allow-list sense. Plan reviews round 1 and 2 rated the same item MEDIUM and left it unactioned (remedy needs a design decision).
- Recommendation (design decision, not auto-applied): strip negated clauses (`do not`, `never`, `don't`, `dont`) before matching, or record the limitation in the plan's `**Assumptions:**` so the plan does not read as closing the whole bypass class.

## Pending (batched — severity:LOW, confidence:low)

**[L1 · conf:low] Negated / idiomatic exec verbs still unlock mutation.** 1 batched.

## Residual risks (accepted, not findings)

- Inflected verbs (`running`, `implementation`) no longer match → propose-only stays on. Intended over-block, documented in the plan's Assumptions.
- The conservative allow-list blocks MCP-namespaced read-only tools and `todowrite` under propose-only. Intended fail-closed behavior per the plan's Assumptions.
- No permanent regression test: verification is inline `node -e` probes only. Justified by the absence of a test runner and the C2 file set; the four acceptance probes do exercise every changed branch (substring, phrase `\s+`, allow-list lowercase, unknown/missing fail-closed, inactive mode).

## Spec axis outcome

**Spec:** pass — both Goal clauses (whole-word verb matching; normalized fail-closed read-only allow-list) are implemented as the plan specifies, no out-of-scope edits, no edits to `.root/.opencode/opencode.json`, no new export or dependency.

## Fixes

No fixes applied (read-only verification run). L1 is surfaced, not applied.
