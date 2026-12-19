# C2 propose-guard hardening Implementation Plan

**Goal:** Close the propose-only guard's enforcement gaps in `.hooks/propose-guard.js` (cluster C2 of `docs/audits/20261218-html-app-audit.md`, max severity MEDIUM): whole-word exec-verb matching so prose substrings cannot unlock mutation (ai-generated-F2 / security-F5), and a normalized read-only allow-list so real harness mutators are actually blocked (ai-generated-F1 / security-F5).

**Architecture:** One module, two localized changes. `classify()` swaps substring `p.includes(v)` for precompiled whole-word regexes; `onPreToolUse()` swaps the `["Edit","Write","Bash"]` deny-list for a lowercase-normalized `READ_ONLY_TOOLS` allow-list (fail-closed on unknown tools). The registration `.root/.opencode/opencode.json` needs no edit: it already wires this module to both `UserPromptSubmit` and `PreToolUse`.

**Spec:** prompt-only (audit-derived) — no design doc covers this fix. Seed: `docs/audits/20261218-html-app-audit.md` § Fix-plan orchestration (C2 row) and `docs/audits/20261218-html-app-audit-run/findings.json` (`ai-generated-F1`, `ai-generated-F2`, `security-F5`).

**Assumptions:**
- The harness emits lowercase tool names (`edit`, `write`, `shell`); the allow-list lowercases anyway, so `Edit` and `edit` behave identically.
- `execute` (code mode) and `task` (subagent spawn) can mutate indirectly → treated as mutators (fail-closed), per security-F5's "read-only allow-list" recommendation.
- The conservative allow-list may block incidental tools in propose-only mode (e.g. `todowrite`); this is intended fail-closed behavior, and the block reason tells the agent to include an execution verb or ask for confirmation.
- Inflected exec verbs ("running", "fixed") do not match the whole-word patterns, so propose-only stays on; that is the safe direction (over-block, never bypass), and the user can rephrase.
- `.root/.opencode/opencode.json` is in the C2-owned set but already correct (both hook events point at the module) → no edit, so no `copy-to-root.ps1` sync is needed.
- No test file is added: the repo root has no test runner, and a new file under `.hooks/` is outside the C2-owned set. Verification uses inline `node -e` probes.
- Conventions: none needed — no new terminology, and no ADR (local, easily reversible hook policy; conditions not met).

**Global Constraints:**
- All commands run from the repo root: `C:\Users\Ryan\Documents\dev\html\html_app`.
- PowerShell-native commands only; node probes are written `node -e '<js>'` (single-quoted) so the inner JS uses double quotes only.
- The hook stays dependency-free CommonJS; no new export (module keeps `classify`, `onUserPromptSubmit`, `onPreToolUse`), no new dependency.
- `EXEC_VERBS` membership is unchanged; only how it is matched changes.
- Never edit `.root/.opencode/opencode.json` in this plan: no finding implicates the registration.
- Commit format (the orchestrator commits; this run does not): `fix: harden propose-guard tool and verb matching - docs/plans/20261218-html-app-fix-c2.md`.
- Pre-state values are anchored at 567f4d9 on 2026-12-19; a moved tree invalidates them.

**Size check:** ~2 tasks / ~1 file → single plan

**Review Focus:**
- Both tasks edit the same file: apply in task order and re-read before the second edit.
- Allow-list, not deny-list: the acceptance checks an unknown tool is blocked, not merely that `edit` is.
- Keep the read-only allow-list permissive enough not to block the agent's own inspection (`read`, `grep`, `glob` must stay allowed).
- Acceptance values are vacuity-tested: every Expected differs from its recorded pre-state except the labeled invariants (`implement=true`, `do=true`, `read=true`, `Read=true`, `Edit=false`, `inactive=true`).

### Task 1: Whole-word exec-verb matching in `classify()`

**Files:** Modify `.hooks/propose-guard.js`

**Interfaces:** Consumes: `classify(prompt) -> { propose, action, mutationAllowed }` (existing export). Produces: the same signature; `action` is true only when an `EXEC_VERBS` entry matches as a whole word or whole phrase (`\b` boundaries, phrase spaces matched as `\s+`).

**Delegable:** yes

**Acceptance:**
- [ ] Prose substrings no longer count as execution verbs, while real ones still do: `node -e 'const g=require("./.hooks/propose-guard.js");const c=s=>g.classify(s).mutationAllowed;console.log("document="+c("propose a design document"),"todo="+c("propose a todo list"),"implement="+c("propose a design spec, then implement it"),"do="+c("propose the design and do the fix"),"phrase="+c("propose then go   ahead"))'` prints `document=false todo=false implement=true do=true phrase=true` (pre-state: `document=true todo=true implement=true do=true phrase=false` at 567f4d9 on 2026-12-19; `implement`/`do` are invariants; `phrase` proves the multi-word `\s+` path).
- [ ] `onUserPromptSubmit` now locks the session for the same prompt: `node -e 'const g=require("./.hooks/propose-guard.js");const s={};const r=g.onUserPromptSubmit({prompt:"propose a design document",session:s});console.log("mutationAllowed="+r.mutationAllowed,"proposeOnly="+s.proposeOnly)'` prints `mutationAllowed=false proposeOnly=true` (pre-state: `mutationAllowed=true proposeOnly=false` at 567f4d9 on 2026-12-19).

**Verification:** run both commands above → Expected: `document=false todo=false implement=true do=true phrase=true` and `mutationAllowed=false proposeOnly=true`.

### Task 2: Normalized read-only allow-list in `onPreToolUse()`

**Files:** Modify `.hooks/propose-guard.js`

**Interfaces:** Consumes: `onPreToolUse({ toolName, session }) -> { allowed, reason? }` (existing export). Produces: the same signature; when `session.proposeOnly` is true, `allowed` is false for every tool whose lowercased name is not in `READ_ONLY_TOOLS` (`read`, `glob`, `grep`, `list`, `ls`, `webfetch`, `websearch`, `todoread`, `question`, `skill`), true otherwise; normalize with `String(toolName ?? "").toLowerCase()` so a missing tool name is treated as unknown and blocked. Also update the header comment at line 4 (and the PreToolUse comment at line 26) to describe the allow-list instead of `(edit/write/bash)`.

**Delegable:** yes

**Acceptance:**
- [ ] Real mutators are blocked under propose-only, read-only tools stay allowed, and unknown tools fail closed: `node -e 'const g=require("./.hooks/propose-guard.js");const t=n=>g.onPreToolUse({toolName:n,session:{proposeOnly:true}}).allowed;console.log("edit="+t("edit"),"Edit="+t("Edit"),"shell="+t("shell"),"execute="+t("execute"),"task="+t("task"),"read="+t("read"),"Read="+t("Read"),"unknown="+t("unknown_tool"),"missing="+t(undefined))'` prints `edit=false Edit=false shell=false execute=false task=false read=true Read=true unknown=false missing=false` (pre-state: `edit=true Edit=false shell=true execute=true task=true read=true Read=true unknown=true missing=true` at 567f4d9 on 2026-12-19; `Edit=false`, `read=true` and `Read=true` are invariants; `Read=true` is what proves the allow-list lowercases).
- [ ] The guard stays inert outside propose-only mode: `node -e 'const g=require("./.hooks/propose-guard.js");console.log("inactive="+g.onPreToolUse({toolName:"edit",session:{proposeOnly:false}}).allowed)'` prints `inactive=true` (pre-state: `inactive=true` at 567f4d9 on 2026-12-19; regression invariant).

**Verification:** run both commands above → Expected: `edit=false Edit=false shell=false execute=false task=false read=true Read=true unknown=false missing=false` and `inactive=true`.
