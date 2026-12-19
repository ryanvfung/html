# C3 Credential-Guard Hardening Implementation Plan

**Goal:** Broaden the layer-1 credential guard in `.githooks/pre-commit` so cookie exports and credential files named `cookies.txt`, `cookie.txt`, `.envrc`, `credentials.json`, `secrets.json`, `id_rsa` or `id_ed25519` are refused before `.githooks/post-commit` auto-pushes the commit.
**Architecture:** One regex alternation grows on line 11 of an existing POSIX shell hook; the guard's shape (template allowlist filter → blocklist match → stderr listing + `exit 1`) is unchanged, and no new files, layers, or dependencies are added.
**Spec:** prompt-only (seed: `ai-generated-F5` in `docs/audits/20261218-html-app-audit-run/findings.json`; cluster C3 owns `.githooks/post-commit` and `.githooks/pre-commit`)
**Assumptions:**
- `post-commit` needs no code change: it is the amplifier (auto-push), not the defect, and with the guard broadened it only publishes what the guard allowed. A push-side fail-safe is deferred as defense-in-depth beyond the finding's smallest fix.
- Content scanning of staged blobs for key-like material is out of scope: the finding's smallest fix is filename patterns, and the guard remains a filename layer.
- No tracked file in this repo matches the broadened pattern (`git ls-files` → 0 hits at `567f4d9`), so legitimate commits are not newly blocked.

**Global Constraints:**
- The hook stays POSIX `sh` (Git executes hooks with `sh` on Windows too); no bashisms.
- Keep the documented-template allowlist `\.env\.(example|sample|template)$` as the first filter, so `.env.example` / `.env.sample` / `.env.template` remain committable.
- `.githooks/post-commit` behavior is untouched: one push attempt, never forced, always `exit 0`.
- Verification runs as PowerShell in this workspace (`grep` is unavailable in the default shell); the `sh` pipeline is quoted only for parity.

**Size check:** ~1 task / ~1 file → single plan

### Task 1: Broaden the pre-commit credential guard

**Files:**
- Modify: `.githooks/pre-commit` (line 11, layer 1)
- Test: none (the repo ships no hook test harness; acceptance runs the guard expression directly)

**Interfaces:**
- Consumes: the staged path list from `git diff --cached --name-only`
- Produces: the unchanged guard contract — non-empty `BLOCKED` → stderr listing + `exit 1`; empty → fall through to layers 2–4

**Delegable:** yes

Target line 11 (exact replacement):

```sh
BLOCKED=$(git diff --cached --name-only | grep -vE '\.env\.(example|sample|template)$' | grep -E '(^|/)(cookies?\.txt|cookie_[^/]*\.txt|\.env(\.[^/]+)?|\.envrc|credentials\.json|secrets\.json|[A-Za-z0-9_.-]*token\.json|id_(rsa|ed25519))$')
```

**Acceptance:**

Run the three snippets below in one PowerShell session: they share `$allow`/`$guard`, and in a fresh session `$_ -cmatch $null` matches every path (criterion 2 would print the full tracked-file count, not `0`). PowerShell `-match` is case-insensitive while `grep -E` is not, so the harness uses `-cmatch`/`-cnotmatch` to reproduce the guard exactly.

- [ ] The guard expression blocks all 12 credential-like names and lets all 5 benign names through. Run:
  ```powershell
  $allow = '\.env\.' + '(example|sample|template)$'
  $guard = '(^|/)(cookies?\.txt|cookie_[^/]*\.txt|\.env(\.[^/]+)?|\.envrc|credentials\.json|secrets\.json|[A-Za-z0-9_.-]*token\.json|id_(rsa|ed25519))$'
  'cookie.txt','cookies.txt','cookie_export.txt','.env','.env.local','.envrc','mytoken.json','token.json','credentials.json','secrets.json','id_rsa','id_ed25519','.env.example','.env.sample','.env.template','README.md','id_rsa.pub' |
    Where-Object { $_ -cnotmatch $allow } | Where-Object { $_ -cmatch $guard }
  ```
  (`$allow` is assembled from two literals to avoid shell-level quoting of the `.env.` token; the `sh` pipeline on line 11 is the canonical form.)
  `pre-state: blocked = {cookie_export.txt, .env, .env.local, mytoken.json, token.json}; unblocked = {cookie.txt, cookies.txt, .envrc, credentials.json, secrets.json, id_rsa, id_ed25519, .env.example, .env.template, README.md, id_rsa.pub} at 567f4d9 on 2026-12-19`
- [ ] No tracked file is newly blocked: `$hits = @(git ls-files | Where-Object { $_ -cmatch $guard }); $hits.Count` prints `0`.
  `pre-state: tracked-hits=0 at 567f4d9 on 2026-12-19`
- [ ] Subdirectory paths are caught by the `(^|/)` anchor: `config/credentials.json`, `keys/id_rsa`, `deploy/.envrc`, `sub/cookies.txt` match; `sub/id_rsa.pub`, `src/env.js` do not.
  `pre-state: False,False,False,False,False,False for config/credentials.json, keys/id_rsa, deploy/.envrc, sub/cookies.txt, sub/id_rsa.pub, src/env.js at 567f4d9 on 2026-12-19 (old guard)`

**Verification:** the Acceptance commands above → Expected: exactly 12 blocked names (`cookie.txt`, `cookies.txt`, `cookie_export.txt`, `.env`, `.env.local`, `.envrc`, `mytoken.json`, `token.json`, `credentials.json`, `secrets.json`, `id_rsa`, `id_ed25519`), `tracked-hits=0`, and subdirectory booleans `False,False,False,False,False,False → True,True,True,True,False,False`. Delta vs pre-state: blocked `5 → 12`.
