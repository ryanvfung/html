# C1 fix plan — Part 03: 5.2 harness and the phantom 5.3

**Set:** `docs/plans/20261218-html-app-fix-c1-index.md`
**Part:** 03 of 6
**Tasks:** 11–12

**File scope:** `5.2/tests/html5-lint.js`, `5.2/tests/check-dist.js` (new), `5.2/package.json`, `5.3/package.json`. Findings covered: ai-generated-F3, ai-generated-F4, architecture-F3, architecture-F10, docs-F2, quality-F4, quality-F5, perceived-quality-F4, architecture-R3, quality-R1, quality-R2. `package.json` line ownership: this part owns `devDependencies` + `test`/`test:html`/`check:dist`; Part 02 owns the dist/minify lines.

### Task 11: 5.2 harness — repair the HTML lint, wire it, add a dist drift guard

**Files:** Modify `5.2/tests/html5-lint.js`, `5.2/package.json`; Create `5.2/tests/check-dist.js`.
**Interfaces:** Consumes the final `5.2/src/z52.js` / `5.2/dist/z52.js` pair (Task 5). Produces: `npm test` runs `test:html` + `check:dist` (execution requires `npm install`; no node_modules in this environment).
**Delegable:** yes
**Acceptance:**
- [ ] log written inside the callback: `git grep -c -F '    fs.writeFile' -- 5.2/tests/html5-lint.js` = 1. (pre-state: 0 at 567f4d9 on 2026-12-19)
- [ ] callback error handled: `git grep -c -F 'if ( err )' -- 5.2/tests/html5-lint.js` = 3. (pre-state: 2 at 567f4d9 on 2026-12-19)
- [ ] log directory created first: `git grep -c -F 'mkdir' -- 5.2/tests/html5-lint.js` = 1. (pre-state: 0 at 567f4d9 on 2026-12-19)
- [ ] dependency + script declared: `git grep -c -F 'html5-lint' -- 5.2/package.json` = 1 and `git grep -c -F 'node tests/html5-lint.js' -- 5.2/package.json` = 1. (pre-state: 0 and 0 at 567f4d9 on 2026-12-19)
- [ ] dist guard passes: `node 5.2/tests/check-dist.js; $LASTEXITCODE` = 0. (pre-state: file absent → `node` exits 1 at 567f4d9 on 2026-12-19)
- [ ] both files parse: `node --check 5.2/tests/html5-lint.js; node --check 5.2/tests/check-dist.js; $LASTEXITCODE` = 0.
**Verification:** the six commands → Expected: `1, 3, 1, 1/1, 0, 0`. `check-dist.js` byte-compares `5.2/src/z52.js` with `5.2/dist/z52.js` (port of `v6/scripts/check-dist.mjs`) and exits 1 with the differing path on drift; it is wired as `check:dist` and run from `test`. The lint log goes to the gitignored repo `log/` (`.gitignore` line 1 = `log`), created with `fs.mkdirSync('../log', { recursive: true })`.

### Task 12: 5.3 — remove the manifest-only phantom version

**Files:** Delete `5.3/package.json`.
**Interfaces:** Produces: no `5.3/` path in the tree → Task 14 records 5.3 as an unreleased stub in the version history.
**Delegable:** yes
**Acceptance:**
- [ ] manifest gone: `Test-Path 5.3/package.json` = False. (pre-state: True at 567f4d9 on 2026-12-19)
- [ ] no tracked 5.3 file: `(git ls-files 5.3).Count` = 0. (pre-state: 1 at 567f4d9 on 2026-12-19)
**Verification:** the two commands → Expected: `False`, `0`. The empty directory disappears; git history keeps the manifest.
