# Color-Literal Guard Implementation Plan

**Goal:** Fail the v6 check pipeline when an authored style or template source contains a raw color literal (hex, `rgb()`/`rgba()`, `hsl()`/`hsla()`) instead of a token reference, so a color can never bypass the three-tier token system.

**Architecture:** Zero-dependency Node guard in `v6/scripts/`, mirroring `check-token-refs.mjs`: one exported pure scanner (`collectColorLiterals`) plus a CLI walker over `src/styles` and `src/pug`, reusing `stripComments` from `gen-spec.mjs`; unit-tested with `node --test`, wired as `check:literals` into `verify`, documented in `v6/README.md`. Motivating contract: `v6/DESIGN.md` § Token philosophy and § Do not ("Hardcoded hex in demo assets (SVG, Pug inline)", "Pure `#000`/`#fff` surfaces").

**Spec:** prompt-only (orchestration brief; no design doc for this feature)

**Assumptions:**
- Authored scope is `src/styles/**/*.{scss,css}` and `src/pug/**/*.pug`, excluding the two generated files (`src/styles/_spec-generated.scss`, `src/pug/_generated.pug`) that must display raw token values; `src/tokens/_tokens.scss` is the value truth and stays out of scope.
- A literal is reported only inside a declaration segment: text after the first `:` of a segment ending at `;` or `}` (or at a newline in `.pug`; a segment ending at `{` is a selector). This keeps Pug ids (`main#fade`), href fragments (`href="#fade"`) and hex-shaped id selectors (`#fade {`) out; a hex-shaped fragment inside `url()` is a known false positive, documented in the script header, and quoted Pug attribute values are scanned except the reference attributes of rule 9.
- `stripComments` from `gen-spec.mjs` is reused for comment removal (Pug `//-` lines strip to empty as a side effect).
- No `node_modules` is required: the guard and its tests use Node built-ins only, so acceptance runs with `node` / `npm run` directly.

**Global Constraints:**
- Zero dependencies: Node built-ins only; reuse `stripComments` from `./gen-spec.mjs`; no new package.
- Exit codes match the sibling guards: 0 clean, 1 violations (stdout), 2 operational error (stderr, `check-color-literals: <message>`).
- Violation shape: `<root-relative posix path>: <literal>`; summary shape: `check-color-literals: <N> files scanned; no raw color literals`.
- Commit format: `<verb>: <summary> - docs/plans/20261219-html-app-color-literal-guard.md`.
- PowerShell-native / git-builtin commands only; `npm` commands run from `v6/`.

**Size check:** ~4 tasks / ~4 files → single plan

**Requirement coverage:** detect + report → Task 1; prove every rule and the 0/1/2 exits → Task 2; run in the pipeline → Task 3; document → Task 4.

### Task 1: Scanner core and CLI

**Files:**
- Create `v6/scripts/check-color-literals.mjs`

**Interfaces:**
- Consumes: `stripComments(source: string): string` from `./gen-spec.mjs`; `node:fs`, `node:path`, `node:url`.
- Produces: `EXCLUDED_FILES: Set<string>` = {`src/styles/_spec-generated.scss`, `src/pug/_generated.pug`}; `collectColorLiterals(source: string, kind: 'css' | 'pug'): Array<{ literal: string, index: number }>` (`kind` selects rules 2–3 for `css` vs line-based + rule 9 for `pug`; `index` is the offset in the stripped source and the dedupe key); CLI `node scripts/check-color-literals.mjs [root]` (root defaults to `import.meta.dirname/..`) with exits 0/1/2.

**Rule (no placeholders):**
1. Walk `src/styles` and `src/pug` under the root, sorted, keeping `.scss`, `.css`, `.pug`; skip `EXCLUDED_FILES`.
2. `stripped = stripComments(source)`; split into segments at `{`, `}` and `;` (for `.pug`, also at `\n`, after rule 9 blanks the attribute values), remembering each segment's terminator.
3. A segment is a declaration when its terminator is not `{`, it contains `:`, and the text after its first `:` has a non-whitespace character; scan only the text after that first `:`.
4. Color pattern (fresh regex per call, or `lastIndex = 0`): `/#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})(?![0-9a-zA-Z_-])|\b(?:rgba?|hsla?)\(/gi`.
5. Print one `<relative posix path>: <literal>` line per match (file order, then source order); any violation sets exit 1.
6. Clean: `check-color-literals: <N> files scanned; no raw color literals`.
7. Any thrown error (unreadable root, missing scanned dir): `check-color-literals: <message>` on stderr, exit 2.
8. Run the CLI only when executed directly (`if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) main();`), so the unit tests can import the module without side effects.
9. In `.pug` files, additionally scan every quoted attribute value `name="value"` / `name='value'`: skip the reference attributes `href`, `src`, `id`, `for` and any `aria-*` / `data-*` name, scan the rest with the rule-4 pattern, blank the attribute values (same length) before rules 2–3 apply, and dedupe matches by `index` so one literal is reported once.

**Delegable:** yes

**Acceptance:**
- [x] CLI on the real tree exits 0 and prints the summary shape (`pre-state: 12 files scanned (9 styles + 3 pug), 0 literals at 551fb75 on 2026-12-19`): `node v6/scripts/check-color-literals.mjs` → `/^check-color-literals: 12 files scanned; no raw color literals$/`.
- [x] A fixture root with `src/styles/bad.scss` containing `color: #fff;` and an empty `src/pug/` (so the walk completes) exits 1 and prints `src/styles/bad.scss: #fff` (`pre-state: no CLI exists; 0 violation lines`).
- [x] A root without the scanned dirs exits 2 with `check-color-literals: ` on stderr (`pre-state: no CLI exists; 0 stderr lines`).

**Verification:** `node v6/scripts/check-color-literals.mjs` → Expected: exit 0 and the summary line; `node v6/scripts/check-color-literals.mjs <temp-fixture>` → Expected: exit 1 with exactly `src/styles/bad.scss: #fff`.

### Task 2: Unit tests

**Files:**
- Create `v6/test/unit/check-color-literals.test.mjs`

**Interfaces:**
- Consumes: `collectColorLiterals`, `EXCLUDED_FILES` from `../../scripts/check-color-literals.mjs`; `spawnSync` from `node:child_process`; `mkdtempSync`, `mkdirSync`, `writeFileSync`, `rmSync` from `node:fs`.
- Produces: none (test file).

**Fixture helper:** `makeRoot(files)` creates a temp root with both `src/styles/` and `src/pug/` present (a missing dir is the exit-2 case, covered by (k)) and writes the given relative files; every test removes the root in `t.after`.

**Delegable:** yes

**Acceptance (one test each):**
- [x] (a) flags `#fff`, `#f60`, `#331800` and `#11223344` in declaration values.
- [x] (b) flags `rgb(`, `rgba(`, `hsl(`, `hsla(` and `RGB(`.
- [x] (c) ignores literals in `/* block */` and `// line` comments.
- [x] (d) ignores hex-shaped id selectors (`#abc {`, `#fade {`).
- [x] (e) ignores Pug `main#fade`, `a(href="#fade")` and `div(data-color="#fff")`.
- [x] (f) flags Pug `div(style="color:#f60")` and `path(fill="#fff")`.
- [x] (g) flags both declarations in `.a { color: #111; background: #222; }`.
- [x] (h) excludes the generated files: `EXCLUDED_FILES.has('src/pug/_generated.pug')`, and a fixture whose only hex lives in `src/styles/_spec-generated.scss` reports no violation.
- [x] (i) CLI on the real tree exits 0 with the summary and empty stderr.
- [x] (j) CLI on a temp fixture exits 1 with exactly `src/styles/bad.scss: #fff`.
- [x] (k) CLI on an empty root exits 2 with `^check-color-literals: ` on stderr and empty stdout.
- [x] (l) flags every literal in a multi-line declaration value: `background: linear-gradient(\n  to right,\n  #fff,\n  #000\n);` yields `#fff` and `#000`.

**Verification:** `node --test v6/test/unit/check-color-literals.test.mjs` → Expected: `# fail 0` and `# pass ≥ 12` (`pre-state: test file absent, 0 tests at 551fb75 on 2026-12-19`).

### Task 3: Wire `check:literals` into scripts and `verify`

**Files:**
- Modify `v6/package.json`

**Interfaces:**
- Produces: npm script `check:literals`; `verify` includes it.

**Delegable:** yes

**Acceptance:**
- [x] `scripts` gains `"check:literals": "node scripts/check-color-literals.mjs"` (`pre-state: 0 matches for check:literals at 551fb75 on 2026-12-19`).
- [x] `verify` reads `... && npm run check:parity && npm run check:literals && npm run lint && ...` (`pre-state: 0 matches for 'check:parity && npm run check:literals'`).
- [x] `npm run check:literals` exits 0 with the summary line.

**Verification:** `npm run check:literals` → Expected: summary line, exit 0; `Select-String -Path v6/package.json -Pattern 'check:literals'` → Expected: 2 matches (script + verify).

### Task 4: Document the guard in the README

**Files:**
- Modify `v6/README.md` (Commands section, after the `check:parity` bullet)

**Interfaces:**
- Produces: none.

**Delegable:** yes

**Acceptance:**
- [x] The Commands list carries exactly one new bullet: ``- `npm run check:literals` — fails when authored CSS or Pug contains a raw color literal instead of a token reference`` (`pre-state: 0 check:literals matches in v6/README.md at 551fb75 on 2026-12-19`).

**Verification:** `Select-String -Path v6/README.md -Pattern 'check:literals'` → Expected: 1 match.
