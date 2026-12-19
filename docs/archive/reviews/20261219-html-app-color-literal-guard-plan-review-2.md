# plan-review — docs/plans/20261219-html-app-color-literal-guard.md

**Target:** docs/plans/20261219-html-app-color-literal-guard.md
**Parts:** docs/plans/20261219-html-app-color-literal-guard.md
**Source:** session
**Apply mode:** apply
**Reviewed at:** 20606a4 (`chore: apply plan review fixes - docs/plans/20261219-html-app-color-literal-guard.md`), round 2. The plan's pre-state anchors are at 551fb75 and `git diff --stat 551fb75..HEAD` shows only this plan file, so the anchors still describe the current tree.

## Context read

- Round-1 findings: docs/reviews/20261219-html-app-color-literal-guard-plan-review.md (H1, H2 surfaced conf:low; M1-M5 applied; L1 batched).
- `v6/package.json`: `verify` is `build && check:dist && check:tailwind && check:tokens && check:imports && check:parity && lint && test`, and `test:unit` is a `test/unit/*.test.mjs` glob, so Task 2's new test file is picked up without a package.json edit.
- `v6/README.md` Commands list: `check:parity` is the last check bullet (line 20) before the `verify` bullet, so Task 4's insertion point is real.
- Scanned set today: 10 `.scss` under `v6/src/styles` (1 excluded) + 4 `.pug` under `v6/src/pug` (1 excluded) = 12; the authored styles contain no hex/`rgb()`/`hsl()` and the authored Pug carries only `href="#main"`-style fragments.
- Read-only probe (`C:\Users\Ryan\AppData\Local\Temp\opencode\color-probe.mjs`, never committed) implemented the round-2 rules: real tree → `12 files scanned`, 0 violations; multi-line gradient → `#fff`, `#000`; `a:hover,\n.b:focus {` → none; `path(fill="#fff")` → `#fff`; `li: a(href="#fade")` and `div(data-color="#fff")` → none; `div(style="color:#f60")` → `#f60` once; `main#fade` → none.

## HIGH

**[H1 · conf:high] Pug attribute color literals with no preceding colon are never scanned (carried from round 1; user-delegated).**
Rule 3 scans only the text after the first `:` of a non-`{` segment, so `path(fill="#fff")` or `rect(stroke="#000")` passes the guard; the Goal covers template source and `v6/DESIGN.md` § Do not bans Pug inline hex. Round 1 filed this conf:low; the round-1 question was delegated and decided: extend the scan to quoted Pug attribute values with a reference-attribute allowlist (`href`, `src`, `id`, `for`, `aria-*`, `data-*`) and a `fill="#fff"` fixture. The remedy here also (a) blanks attribute values before rules 2–3 so an allowlisted `href` on a `li:` line (`li: a(href="#fade")`) cannot be re-flagged by the `li:` colon, (b) dedupes matches by `index`, and (c) updates the Assumptions false-positive sentence, whose `main#main` example is no longer hex-shaped.
**Source:** session

**[H2 · conf:high] Multi-line declaration values are missed (carried from round 1).**
Rule 2 resets at every `\n`, so a wrapped `background: linear-gradient(\n  to right,\n  #fff,\n  #000\n);` is never scanned past its first line. Round 1's recommendation: for `.scss`/`.css` keep a declaration open from its first `:` until `;`/`}`, keep line-based splitting for `.pug`, open only when the colon is followed by a value (so `a:hover,` selector lists do not open it), and add a multi-line gradient fixture. Re-adjudicated high: the remedy is exact and the probe above validated it on the real tree and on fixtures (`a:hover,\n.b:focus {` stays out because its segment ends at `{`).
**Source:** session

## MEDIUM

**[M1 · conf:high] `collectColorLiterals` cannot distinguish Pug from CSS once the rules are extension-dependent.**
The interface is `collectColorLiterals(source: string)`, but H2's segmentation differs by file kind and H1's attribute scan applies only to `.pug`; the CLI knows the kind from the extension, the exported scanner does not. Without the parameter the implementer must guess the rule selection, and the unit tests cannot exercise both branches.
**Source:** session

## LOW

None (L1 and L2 are batched below).

## Pending (batched — severity:LOW, confidence:low)

**[L1 · conf:low] `index` semantics (carried from round 1).** M1 now defines `index` as the offset in the stripped source (it is the dedupe key), but whether to keep `index` in the public return shape when nothing else consumes it is still open. Recommended: keep it (dedupe) or dedupe internally and drop it from the shape.

**[L2 · conf:low] Test (k)'s "empty root" contradicts the fixture helper.** `makeRoot` always creates `src/styles/` and `src/pug/`, so `makeRoot({})` scans 0 files and exits 0, not 2; the helper's parenthetical already says a missing dir is (k)'s case. Recommended: state that (k) uses a bare `mkdtempSync` root without the scanned dirs (or removes one dir after `makeRoot`).

## Section 9 — Fixes

1. **Scan quoted Pug attribute values with a reference-attribute allowlist.**
   - Confidence: high
   - File: `docs/plans/20261219-html-app-color-literal-guard.md`
   - Section: `### Task 1 → Rule list (append rule 9)`, `### Task 2 → Acceptance (e)` and `(f)`, `**Assumptions:**` bullet 2 (false-positive sentence)
   - Change: append `9. In `.pug` files, additionally scan every quoted attribute value `name="value"` / `name='value'`: skip the reference attributes `href`, `src`, `id`, `for` and any `aria-*` / `data-*` name, scan the rest with the rule-4 pattern, blank the attribute values (same length) before rules 2–3 apply, and dedupe matches by `index` so one literal is reported once.`; `(e) ignores Pug `main#fade` and `a(href="#fade")`.` → `(e) ignores Pug `main#fade`, `a(href="#fade")` and `div(data-color="#fff")`.`; `(f) flags Pug `div(style="color:#f60")`.` → `(f) flags Pug `div(style="color:#f60")` and `path(fill="#fff")`.`; `This keeps Pug ids (`main#main`), href fragments (`href="#main"`) and hex-shaped id selectors (`#fade {`) out; a hex-shaped fragment inside `url()` or a Pug attribute value is a known false positive, documented in the script header.` → `This keeps Pug ids (`main#fade`), href fragments (`href="#fade"`) and hex-shaped id selectors (`#fade {`) out; a hex-shaped fragment inside `url()` is a known false positive, documented in the script header, and quoted Pug attribute values are scanned except the reference attributes of rule 9.` (the second sentence of bullet 2 only — H2 edits the first sentence)
   - Verify: `(Select-String -Path docs/plans/20261219-html-app-color-literal-guard.md -SimpleMatch -Pattern 'path(fill="#fff")').Count` → `1`; `... -Pattern 'div(data-color="#fff")').Count` → `1`; `... -Pattern 'rule 9' | Measure-Object).Count` → `≥ 2`

2. **Carry declarations across newlines for CSS-family files.**
   - Confidence: high
   - File: `docs/plans/20261219-html-app-color-literal-guard.md`
   - Section: `### Task 1 → Rules 2–3`, `### Task 2 → Acceptance (append (l))` and `Verification`, `**Assumptions:**` bullet 2 (segmentation sentence)
   - Change: rule 2 `split into segments at `{`, `}`, `;` and `\n`` → `split into segments at `{`, `}` and `;` (for `.pug`, also at `\n`, after rule 9 blanks the attribute values)`; rule 3 `A segment is a declaration when its terminator is not `{` and it contains `:`;` → `A segment is a declaration when its terminator is not `{`, it contains `:`, and the text after its first `:` has a non-whitespace character;`; after `(k)` append `- [ ] (l) flags every literal in a multi-line declaration value: `background: linear-gradient(\n  to right,\n  #fff,\n  #000\n);` yields `#fff` and `#000`.`; `# pass ≥ 11` → `# pass ≥ 12`; `text after the first `:` of a segment ending at `;`, `}`, or a newline (a segment ending at `{` is a selector)` → `text after the first `:` of a segment ending at `;` or `}` (or at a newline in `.pug`; a segment ending at `{` is a selector)`
   - Verify: `(Select-String -Path docs/plans/20261219-html-app-color-literal-guard.md -SimpleMatch -Pattern 'linear-gradient').Count` → `1`; `... -Pattern '# pass ≥ 12').Count` → `1`

3. **Make the scanner's file kind explicit.**
   - Confidence: high
   - File: `docs/plans/20261219-html-app-color-literal-guard.md`
   - Section: `### Task 1 → Interfaces → Produces`
   - Change: `collectColorLiterals(source: string): Array<{ literal: string, index: number }>` → `collectColorLiterals(source: string, kind: 'css' | 'pug'): Array<{ literal: string, index: number }>` (`kind` selects rules 2–3 for `css` vs line-based + rule 9 for `pug`; `index` is the offset in the stripped source and the dedupe key)
   - Verify: `(Select-String -Path docs/plans/20261219-html-app-color-literal-guard.md -SimpleMatch -Pattern "kind: 'css' | 'pug'").Count` → `1`

## Fix review

**Summary:** 5 findings (3 applied, 2 surfaced)

**Resolution table**

| Finding | Disposition | Evidence (command → output) |
|---|---|---|
| H1 | applied | `(Select-String ... -SimpleMatch -Pattern 'path(fill="#fff")').Count` → `1`; `... 'div(data-color="#fff")'` → `1`; `... 'rule 9'` → `3` |
| H2 | applied | `(Select-String ... -SimpleMatch -Pattern 'linear-gradient').Count` → `1`; `... '# pass ≥ 12'` → `1` |
| M1 | applied | `(Select-String ... -SimpleMatch -Pattern "kind: 'css' | 'pug'").Count` → `1` |
| L1 | surfaced | batched severity:LOW, confidence:low — no fix applied |
| L2 | surfaced | batched severity:LOW, confidence:low — no fix applied |

**Re-review of the fix delta** (read-back of the applied edits against 20606a4): rule 9 now names rules 2–4, the allowlist, the same-length blanking and the index dedupe; rule 2 applies rule 9's blanking before Pug segmentation and keeps `\n` as a Pug-only terminator, so the CSS-family declaration carry and the Pug line rules do not collide; rule 3's non-whitespace check keeps bare `when 'a':`-style Pug lines inert; the interface carries `kind` so the CLI (extension) and the tests can select both branches; (e)/(f)/(l) exercise the allowlist, the attribute hit and the multi-line carry; `≥ 12` matches the 12 acceptance letters; both Assumptions sentences now agree with the rules (`url()` remains the only documented false positive; reference attributes are exempt). The read-only probe over the real tree still reports 12 files / 0 violations with these rules. Nothing else changed.

**Backup:** `docs/plans/20261219-html-app-color-literal-guard.md.bak.20261219-231055` (untracked, left in place).
