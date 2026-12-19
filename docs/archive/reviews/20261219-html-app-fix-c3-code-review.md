# Code Review — .githooks/pre-commit (branch html-app-fix-c3-credential-guard)

**Target:** branch `html-app-fix-c3-credential-guard` (repo `C:\Users\Ryan\Documents\dev\html\html_app`, worktree `.worktrees/html-app-fix-c3-credential-guard`, head `0376773`)
**Source:** subagent
**Diff source:** range 567f4d9..0376773
**Review status:** complete
**Plan:** docs/plans/20261218-html-app-fix-c3.md
**Slug note:** `skills.py` is not installed on this machine (the skill directory holds only `SKILL.md` and `src/`, no `bin/`), so the slug `html-app-fix-c3` is derived from the documented grammar (plan basename → strip date → lowercase → non-alphanumerics to `-`) and cross-checked against the sibling `20261219-html-app-fix-c3-plan-review*.md` artifacts.
**Location note:** the artifact is written to the main checkout's `docs/reviews/` because the worktree carries no `docs/reviews/` directory and is clean; writing here keeps the reviewed worktree untouched.
**Axes recorded:** correctness, edge cases, style, security, performance, tests, spec fidelity (pass), verification scope, text integrity, plan coverage
**Completeness score:** 9/10

## Plan coverage

| sha | subject | task # | verdict |
|---|---|---|---|
| 0376773 | fix: broaden pre-commit credential guard - docs/plans/20261218-html-app-fix-c3.md | 1 | clean |

The single commit touches only `.githooks/pre-commit`, which is Task 1's `**Files:**` line → in scope. The subject names the resolved plan path. No plan task is unexecuted.

## Diff shape

- `git diff --numstat master...HEAD` → `1  1  .githooks/pre-commit` — exactly one line changed (1 insertion, 1 deletion), no other file.
- The changed line is identical to the line the plan specifies under "Target line 11 (exact replacement)" (string-compared after trimming: `equal=True`).
- Mode unchanged (`100644` on both master and HEAD); `git diff --check master...HEAD` → exit 0 (no whitespace errors).

## Automated checks

- No shell linter is configured in the repo (no `shellcheck` invocation or hook-test harness; the plan records `Test: none`). The hook itself was executed by `sh` in the harness below, which proves the script parses and runs.
- Independent acceptance harness rebuilt in throwaway scratch repos under `%TEMP%`, running the **actual committed hook** (`core.hooksPath=.githooks`, real Git-for-Windows `sh` + `grep`), never the implementer's pasted output:

| probe | input | result |
|---|---|---|
| T1 | the plan's 17 names | exit 1, blocked = exactly the 12 expected (`cookie.txt`, `cookies.txt`, `cookie_export.txt`, `.env`, `.env.local`, `.envrc`, `mytoken.json`, `token.json`, `credentials.json`, `secrets.json`, `id_rsa`, `id_ed25519`) |
| T2 | the 5 benign names | commit succeeds (exit 0), 0 blocked |
| T3 | anchor set | blocked = `config/credentials.json`, `keys/id_rsa`, `deploy/.envrc`, `sub/cookies.txt`; allowed = `sub/id_rsa.pub`, `src/env.js` |
| T6b | all 177 materializable tracked names | commit succeeds (exit 0), 0 blocked |

- Pre-state reproduced independently: the master guard blocks 5 of the 17 names (`cookie_export.txt`, `.env`, `.env.local`, `mytoken.json`, `token.json`) → delta `5 → 12`, exactly the seven names in the plan Goal.
- Tracked-file cross-check over all 186 `git ls-files` entries (`-cmatch`, case-sensitive): new-guard hits `0`, old-guard hits `0`.
- T6b materializes every tracked path except `.githooks/*` (the hook itself) and `.root/*` (a scratch `.root/` trips the unrelated layer-3 shadow audit); the excluded names are still covered by the 186-name regex cross-check above (0 hits).

## HIGH

None.

## MEDIUM

None.

## LOW

None.

## Residual risks (pre-existing, not findings for this diff)

**[R1 · conf:low] The guard is case-sensitive on a case-insensitive OS (round-2 L4).**
Verified end-to-end: `Cookies.txt`, `ID_RSA`, `Credentials.json`, `.ENV.LOCAL` are all committed unblocked by the **new** guard (T4) and by the **master** guard (T5) alike. It is therefore pre-existing, not introduced or worsened by this diff, and the plan Goal enumerates lowercase names only. If escalated under the containment rule (a hook gate that can be bypassed) it would be HIGH, not LOW; I am not counting it as a finding against this diff because it is not a regression and the remedy changes the plan's scope. Recommendation if the user wants to harden: make both greps case-insensitive together (`grep -viE` on the allowlist too, or `.ENV.EXAMPLE` becomes a false positive).

**[R2 · conf:high] `git diff --cached --name-only` quotes non-ASCII paths, defeating the `$` anchor.**
Verified end-to-end: a staged `sécr/cookies.txt` and `sécr/credentials.json` are printed by git as `"s\303\251cr/cookies.txt"` (leading/trailing quotes), so the anchored patterns never match and both are committed unblocked (T7). Same `$`-anchored structure on master → pre-existing. Recommendation: `git -c core.quotePath=false diff --cached --name-only` (or `-z` paired with `grep -zE`) so paths reach the regex unquoted.

**[R3 · conf:high] No permanent regression test.**
The repo ships no hook test harness, so the guard's behavior is verified only by ad-hoc probes like the ones above. Accepted in the plan (`Test: none`); a future shell-based fixture would make R1/R2 cheap to close.

## Spec axis outcome

**Spec:** pass — the Goal's seven names are all blocked, the documented-template allowlist still lets `.env.example`/`.env.sample`/`.env.template` through, the hook stays POSIX `sh`, `.githooks/post-commit` is untouched, and no out-of-scope file changed.

## Fixes

No fixes applied (read-only verification run). R1–R3 are surfaced, not applied.
