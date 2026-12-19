# C1 fix plan — Part 02: One source of truth per template

**Set:** `docs/plans/20261218-html-app-fix-c1-index.md`
**Part:** 02 of 6
**Tasks:** 8–10

**File scope:** `5.1/z51-jade.jade`, `5.1/package.json`, `5.1/README.md`, `5.1/menu.svg`, `5.1/menu.min.svg`, `5.2/dist/*`, `5.2/package.json`. Findings covered (non-authoritative; the index coverage ledger is authoritative): architecture-F4, quality-F2, quality-F3, quality-F6, quality-F12, security-F6. Refactor candidates touched: architecture-R2, performance-R1, quality-R3, quality-R4. Consumes the finished `5.1/*` pages from Part 01.

### Task 8: 5.1 — declare `z51.html` canonical and retire the Jade port

**Files:** Delete `5.1/z51-jade.jade`; Modify `5.1/package.json`.
**Interfaces:** Consumes the synchronized `5.1/z51.html` from Task 3. Produces: `5.1/` has no Jade source → Task 15 lists the shipped set.
**Delegable:** yes
**Acceptance:**
- [ ] Jade port gone: `Test-Path 5.1/z51-jade.jade` = False. (pre-state: True at 567f4d9 on 2026-12-19)
- [ ] no Jade script left: `git grep -c -F 'jade' -- 5.1/package.json` = no output. (pre-state: 2 at 567f4d9 on 2026-12-19)
- [ ] no dangling reference: `git grep -c -F 'z51-jade' -- . ':(exclude)docs/plans' ':(exclude)docs/reviews'` = no output. (pre-state: 1 at 567f4d9 on 2026-12-19, in `5.1/package.json`; the plan set and review artifacts are excluded because they name the file)
**Verification:** the three commands above → Expected: `False` and empty output twice. `z51.html` remains the only 5.1 page source; `z51-standalone.html` stays as the documented manual variant (Task 15).

### Task 9: 5.1 menu icon — one copy (the CSS data URI)

**Files:** Delete `5.1/menu.svg`, `5.1/menu.min.svg`; Modify `5.1/README.md`.
**Interfaces:** Produces: 5.1 README lists no SVG files → consumed by Task 15.
**Delegable:** yes
**Acceptance:**
- [ ] SVGs gone: `Test-Path 5.1/menu.svg; Test-Path 5.1/menu.min.svg` = False, False. (pre-state: True, True at 567f4d9 on 2026-12-19)
- [ ] icon preserved: `git grep -c -F 'data:image/svg+xml;base64' -- 5.1/z51.css` = 1 (preservation invariant). (pre-state: 1 at 567f4d9 on 2026-12-19)
- [ ] README no longer lists them: `git grep -c -F 'menu' -- 5.1/README.md` = no output. (pre-state: 2 at 567f4d9 on 2026-12-19)
**Verification:** the three commands → Expected: `False False`, `1`, empty. Rationale recorded in the README: the base64 data URI at `5.1/z51.css:169` is the only copy the page consumes.

### Task 10: 5.2 dist variants and build scripts — keep only what the page needs

**Files:** Delete `5.2/dist/z52local.html`, `5.2/dist/z52.min.html`, `5.2/dist/z52.min.js`, `5.2/dist/z52.css.map`; Modify `5.2/package.json`.
**Interfaces:** Consumes D4 and the local-branch removal (Task 2). Produces: tracked `5.2/dist` set = `z52.html, z52.css, z52.min.css, z52.js` → Task 15 documents that set.
**Delegable:** yes
**Acceptance:**
- [ ] tracked dist set: `(git ls-files 5.2/dist).Count` = 4. (pre-state: 8 at 567f4d9 on 2026-12-19)
- [ ] local variant not built: `git grep -c -F 'jade1' -- 5.2/package.json` = no output. (pre-state: 2 at 567f4d9 on 2026-12-19)
- [ ] source map not committed: `git grep -c -e '--source-map' -- 5.2/package.json` = no output. (pre-state: 1 at 567f4d9 on 2026-12-19)
- [ ] portable copy step: `git grep -c -F 'cp src/z52.js' -- 5.2/package.json` = no output and `git grep -c -F 'copyFileSync' -- 5.2/package.json` = 1. (pre-state: 1 and 0 at 567f4d9 on 2026-12-19)
**Verification:** the four commands → Expected: `4`, then empty, empty, and `empty / 1`. `z52.js` stays in `dist/` because `dist/z52.html` references it relatively. Policy: `z52.min.css` stays tracked (the large CSS payload consumers serve); `z52.min.html` and `z52.min.js` are dropped because they are small and regenerable on demand through the untouched `minify:*` scripts.
