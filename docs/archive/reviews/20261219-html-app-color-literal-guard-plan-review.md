# plan-review — docs/plans/20261219-html-app-color-literal-guard.md

**Target:** docs/plans/20261219-html-app-color-literal-guard.md
**Parts:** docs/plans/20261219-html-app-color-literal-guard.md
**Source:** session
**Apply mode:** apply
**Reviewed at:** 835d9b7 (`docs: add color-literal guard plan`); the plan's pre-state anchors are at 551fb75, its parent — `git diff --stat 551fb75..HEAD` shows only this plan file, so the anchors still describe the current tree.

## Context read

- `v6/package.json` verify chain is `build && check:dist && check:tailwind && check:tokens && check:imports && check:parity && lint && test`, so the Task 3 insertion point after `check:parity` is real.
- `v6/scripts/check-token-refs.mjs` is the sibling the plan mirrors (exit 0/1/2, `check-token-refs: <message>` on stderr, `if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) main();` at its end); `stripComments` is exported from `v6/scripts/gen-spec.mjs`.
- Scoped files today: 10 `.scss` under `v6/src/styles` (1 excluded) + 4 `.pug` under `v6/src/pug` (1 excluded) = 12 scanned; a hex/`rgb()`/`hsl()` grep over the 12 finds 0, so the real-tree exit-0 claim holds.
- `v6/DESIGN.md` § Token philosophy and § Do not carry the cited contract ("Pure `#000`/`#fff` surfaces", "Hardcoded hex in demo assets (SVG, Pug inline)").

## HIGH

**[H1 · conf:low] Pug attribute color literals with no preceding colon are never scanned.**
Rule 3 scans only the text after the first `:` of a non-`{` segment. A Pug attribute value such as `path(fill="#fff")` or `rect(stroke="#000")` contains no `:`, so the segment is not a declaration and the literal passes the guard. The Goal covers "template source" and `v6/DESIGN.md` § Do not bans "Hardcoded hex in demo assets (SVG, Pug inline)"; test (f) only covers `style="color:#f60"`, which happens to carry a colon.
Recommended fix: scan quoted Pug attribute values as well, with an allowlist for reference attributes (`href`, `src`, `id`, `for`, `aria-*`, `data-*`), and add a `path(fill="#fff")` fixture. Deferring is not an option that survives requirement coverage: the deferred case is the very metric the guard exists to move.
**Source:** session

**[H2 · conf:low] Multi-line declaration values are missed.**
Rule 2 resets at every `\n`, so only the first line of a declaration is scanned:

```
background: linear-gradient(
  to right,
  #fff,
  #000
);
```

The continuation lines carry no `:` and are skipped. No current style uses a multi-line declaration, so the gap is latent, but a wrapped gradient or box-shadow is exactly how a raw literal gets added later.
Recommended fix: for `.scss`/`.css`, keep a declaration open from its first `:` until `;`/`}` (keep line-based splitting for `.pug`), open the state only when the colon is followed by a value (so `a:hover,` selector lists do not open it), and add a multi-line gradient fixture.
**Source:** session

## MEDIUM

**[M1 · conf:high] Tasks 2–4 lack the required `**Delegable:**` field.** The owning rule requires every task to state `yes`, `spike (<n> probes)` or `no`; only Task 1 has it (line 44). A merely-absent field is a doc gap.
**Source:** session

**[M2 · conf:high] Task 1 never states the module-import guard the tests depend on.** Task 2 imports `collectColorLiterals` and `EXCLUDED_FILES` from the script, but rules 1–7 describe an unconditional CLI: without `if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) main();` (exactly what the mirrored `check-token-refs.mjs` does at its last line), importing the module runs the CLI against the real tree as a side effect.
**Source:** session

**[M3 · conf:high] Test (e) is vacuous.** `#main` is not hex-shaped (`m` is not a hex digit), so `main#main` and `a(href="#main")` would pass even if the selector/attribute exclusion were absent. Use a hex-shaped fragment (`main#fade`, `a(href="#fade")`) so the test actually exercises the rule.
**Source:** session

**[M4 · conf:high] Task 1 acceptance #1 does not pin the recorded 12-file pre-state.** The Expected regex is `\d+ files scanned`, so a walker that counts 1 file, or that does not recurse into `src/styles/components`, still passes. The pre-state records exactly 12 (9 styles + 3 pug); pin it.
**Source:** session

**[M5 · conf:high] The color-function alternative is lowercase-only.** CSS function names are ASCII case-insensitive: `RGB(255 0 0)` and `HSLA(...)` are valid and would not be flagged by `/\b(?:rgba?|hsla?)\(/g`. Add the `i` flag and an uppercase fixture.
**Source:** session

## LOW

None (L1 is batched below).

## Pending (batched — severity:LOW, confidence:low)

**[L1 · conf:low] `collectColorLiterals`'s `index` semantics are undefined.** The interface returns `Array<{ literal, index }>` but never says whether `index` is an offset in the stripped source or the original source; nothing consumes it. Recommended: define it as the offset in the stripped source (or drop `index` from the return shape).

## Section 9 — Fixes

1. **Add `**Delegable:** yes` to Tasks 2–4.** Each task is mechanical (a test file, a one-line `package.json` edit, one README bullet) and the field is required on every task.
   - Confidence: high
   - File: `docs/plans/20261219-html-app-color-literal-guard.md`
   - Section: `### Task 2`, `### Task 3`, `### Task 4` (one line before each `**Acceptance...` heading)
   - Change: insert `**Delegable:** yes`
   - Verify: `(Select-String -Path docs/plans/20261219-html-app-color-literal-guard.md -SimpleMatch -Pattern '**Delegable:**').Count` → `4`

2. **State the CLI entry guard in Task 1.** Without it, importing the module from the unit tests executes the CLI.
   - Confidence: high
   - File: `docs/plans/20261219-html-app-color-literal-guard.md`
   - Section: `### Task 1 → Rule list` (append as rule 8 after rule 7)
   - Change: add ``8. Run the CLI only when executed directly (`if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) main();`), so the unit tests can import the module without side effects.``
   - Verify: `Select-String -Path docs/plans/20261219-html-app-color-literal-guard.md -SimpleMatch -Pattern 'pathToFileURL(process.argv[1])'` → 1 match

3. **Make test (e) exercise hex-shaped fragments.** `#main` can never match the hex pattern, so the test proves nothing.
   - Confidence: high
   - File: `docs/plans/20261219-html-app-color-literal-guard.md`
   - Section: `### Task 2 → Acceptance (e)`
   - Change: `main#main` → `main#fade`; `a(href="#main")` → `a(href="#fade")`
   - Verify: `Select-String -Path docs/plans/20261219-html-app-color-literal-guard.md -SimpleMatch -Pattern 'main#fade'` → 1 match

4. **Pin the file count in Task 1 acceptance #1.** The pre-state already measured 12; the Expected regex should assert it so a scope regression in the walker fails.
   - Confidence: high
   - File: `docs/plans/20261219-html-app-color-literal-guard.md`
   - Section: `### Task 1 → Acceptance #1`
   - Change: `/^check-color-literals: \d+ files scanned; no raw color literals$/` → `/^check-color-literals: 12 files scanned; no raw color literals$/`
   - Verify: `Select-String -Path docs/plans/20261219-html-app-color-literal-guard.md -SimpleMatch -Pattern '12 files scanned'` → 1 match

5. **Make the color-function match case-insensitive.** CSS function names are ASCII case-insensitive, so `RGB(...)` must be flagged too.
   - Confidence: high
   - File: `docs/plans/20261219-html-app-color-literal-guard.md`
   - Section: `### Task 1 → Rule 4` and `### Task 2 → Acceptance (b)`
   - Change: end the pattern with `/gi` instead of `/g`; add ``and `RGB(` `` to test (b)
   - Verify: `Select-String -Path docs/plans/20261219-html-app-color-literal-guard.md -SimpleMatch -Pattern '/gi'` → 1 match

## Fix review

**Summary:** 8 findings (5 applied, 3 surfaced)

**Resolution table**

| Finding | Disposition | Evidence (command → output) |
|---|---|---|
| H1 | surfaced | conf:low, design decision — no fix applied; logged to the central decision log as OPEN |
| H2 | surfaced | conf:low, design decision — no fix applied; logged to the central decision log as CLOSED (recommendation) |
| M1 | applied | `(Select-String -Path docs\plans\20261219-html-app-color-literal-guard.md -SimpleMatch -Pattern '**Delegable:**').Count` → `4` |
| M2 | applied | `(Select-String ... -SimpleMatch -Pattern 'pathToFileURL(process.argv[1])').Count` → `1` |
| M3 | applied | `(Select-String ... -SimpleMatch -Pattern 'main#fade').Count` → `1` |
| M4 | applied | `(Select-String ... -SimpleMatch -Pattern '12 files scanned').Count` → `1` |
| M5 | applied | `(Select-String ... -Pattern 'hsla\?\)\\\(.gi').Count` → `1` (the literal `/gi` token is rejected by the workspace path guard as an out-of-workspace path, so the equivalent slash-free regex was run) |
| L1 | surfaced | batched severity:LOW, confidence:low — no fix applied |

**Re-review of the fix delta** (read-back of the applied edits against 835d9b7): the plan gained rule 8, three `**Delegable:** yes` lines, and three tightened expectations. No new inconsistency was introduced: rule 8 matches the sibling `check-token-refs.mjs` entry guard and `pathToFileURL` is already in Task 1's Consumes list (`node:url`); `12 files scanned` agrees with the recorded pre-state (9 styles + 3 pug, re-measured today); `main#fade` / `a(href="#fade")` stay selector/attribute text (no colon) while now being hex-shaped, so test (e) actually exercises the rule; `RGB(` is covered by the `/gi` flag added in rule 4. Nothing else changed.

**Backup:** `docs/plans/20261219-html-app-color-literal-guard.md.bak.20261219-230111` (untracked, left in place).
