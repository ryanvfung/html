# C1 fix plan — Part 01: Legacy page hardening

**Set:** `docs/plans/20261218-html-app-fix-c1-index.md`
**Part:** 01 of 6
**Tasks:** 1–7

**File scope:** the 5.1 page family (`5.1/z51.html`, `5.1/z51-jade.jade`, `5.1/z51-standalone.html`, `5.1/z51.css`, `5.1/z51.js`), the 5.2 page (`5.2/src/z52.jade`, `5.2/dist/z52.html`, `5.2/src/z52.js`, `5.2/dist/z52.js`), and the archive pages (`archive/index.html`, `archive/5.2/z52-bs3.html`, `archive/4.1/z41.html`, `archive/5.0/z50.html`). Findings covered (non-authoritative; the index coverage ledger is authoritative): architecture-F1, architecture-F5, docs-F11, perceived-quality-F1, perceived-quality-F5, perceived-quality-F9, perceived-quality-F10, perceived-quality-F12, performance-F1..F8, quality-F1, quality-F10, security-F1, security-F2, security-F4.

### Task 1: Validate the four needs_validation findings (validate-first gate)

**Files:** none — read-only; the decision record lives in this block.
**Interfaces:** Produces: decisions `D1`..`D4` consumed by Tasks 2, 3, 4, 5, 10.
**Delegable:** no
**Acceptance:**
- [ ] D1 (performance-F4) confirmed: `git grep -c -F '* { transition: ease .3s all; }' -- 5.1/z51.css` = 1 and `git grep -c -F "body').scrollTop()" -- 5.1/z51.js` = 1 → decision: FIX (static evidence is sufficient; frame magnitude is measured later in a browser, not a blocker). (pre-state: 1,1 at 567f4d9 on 2026-12-19)
- [ ] D2 (performance-F5) confirmed: `git grep -c -F 'transition: right' -- 5.2/src/z52.scss` = 1 and `git grep -c -F 'css("right"' -- 5.2/src/z52.js` = 1 → decision: FIX the JS half in-cluster; the SCSS transition goes to C4 as a Re-cluster request. (pre-state: 1,1 at 567f4d9 on 2026-12-19)
- [ ] D3 (security-F3) triaged: `git grep -c -F 'jquery/1.11.2' -- 5.1/z51.html` = 1 and `git grep -c -F 'jquery/3.0.0' -- 5.2/src/z52.jade` = 1; both demo pages render no untrusted data (static demo markup only) → decision: DOCUMENT pinned versions (the README lines are owned by Task 15) + defer the jQuery upgrade (needs a browser regression pass). (pre-state: 1,1 at 567f4d9 on 2026-12-19)
- [ ] D4 (security-F6) confirmed: `git grep -c -F 'file:///C:' -- 5.2/dist/z52local.html` = 4 → decision: FIX by deleting the local variant (Task 10) and the local branch in the source (Task 2). (pre-state: 4 at 567f4d9 on 2026-12-19)
- [ ] no tracked file changed: `git status --short --untracked-files=no` prints nothing (untracked plan/audit artifacts from parallel runs are ignored).
**Verification:** the four commands above → Expected: each prints its recorded pre-state pair; Decisions D1=FIX, D2=FIX-JS/re-cluster-CSS, D3=DOCUMENT, D4=FIX-BY-DELETION are the only outcomes.

### Task 2: 5.2 page and primary dist HTML — portable assets, deferred scripts, real IE tags

**Files:** Modify `5.2/src/z52.jade`, `5.2/dist/z52.html` (hand-mirror of the same edit; no toolchain).
**Interfaces:** Consumes D2, D4. Produces: `5.2/dist/z52.html` with zero remote self-references → consumed by Task 10 (variant cleanup).
**Delegable:** yes
**Acceptance:**
- [ ] no remote self-reference: `git grep -c -F 'http://ryanvfung.github.io' -- 5.2/src/z52.jade 5.2/dist/z52.html` prints only `0` lines (grep omission = 0). (pre-state: 2,2 at 567f4d9 on 2026-12-19)
- [ ] machine-local branch removed: `git grep -c -F 'if local == true' -- 5.2/src/z52.jade` = no output; `git grep -c -F 'file:///C:' -- 5.2/src/z52.jade` = no output. (pre-state: 2 and 4 at 567f4d9 on 2026-12-19)
- [ ] real IE tags: `git grep -c -F '|   script(' -- 5.2/src/z52.jade` = no output and `git grep -c -F '<script src="https://oss.maxcdn.com/html5shiv' -- 5.2/src/z52.jade` = 1. (pre-state: 2 and 0 at 567f4d9 on 2026-12-19)
- [ ] scripts deferred: `git grep -c -F 'defer' -- 5.2/src/z52.jade` ≥ 4. (pre-state: 0 at 567f4d9 on 2026-12-19)
- [ ] project assets relative: `git grep -c -F 'href="z52.css"' -- 5.2/dist/z52.html` = 1 and `git grep -c -F 'src="z52.js"' -- 5.2/dist/z52.html` = 1. (pre-state: 0,0 at 567f4d9 on 2026-12-19)
- [ ] dist mirror agrees: `git grep -c -F 'defer' -- 5.2/src/z52.jade 5.2/dist/z52.html` = 4,4 and `git grep -c -F '<script src="https://oss.maxcdn.com/html5shiv' -- 5.2/src/z52.jade 5.2/dist/z52.html` = 1,1. (pre-state: 0,0 and 0,0 at 567f4d9 on 2026-12-19)
**Verification:** the six commands above → Expected: the printed counts exactly as annotated; `git diff --stat 5.2/` shows only the two declared files.

### Task 3: 5.1 page family — HTTPS-only remote refs, dead MathJax removed, deferred scripts

**Files:** Modify `5.1/z51.html`, `5.1/z51-jade.jade`, `5.1/z51-standalone.html`.
**Interfaces:** Consumes D3 (the README documentation of pinned versions is owned by Task 15). Produces: `5.1/z51.html` and `5.1/z51-standalone.html` carry identical HTTPS-only remote refs → consumed by Task 8 (canonical-source decision).
**Delegable:** yes
**Acceptance:**
- [ ] remote refs HTTPS: `git grep -n -E "http://(ajax\.googleapis|cdnjs\.cloudflare|cdn\.mathjax|fonts\.googleapis)" -- 5.1/z51.html 5.1/z51-standalone.html` prints no lines. (pre-state: 4 lines each at 567f4d9 on 2026-12-19)
- [ ] dead MathJax gone: `git grep -c -F 'cdn.mathjax.org' -- 5.1/z51.html 5.1/z51-jade.jade 5.1/z51-standalone.html` prints no lines. (pre-state: 1,1,1 at 567f4d9 on 2026-12-19)
- [ ] scripts deferred: `git grep -c -F 'defer' -- 5.1/z51.html` ≥ 3. (pre-state: 0 at 567f4d9 on 2026-12-19)
- [ ] SRI deferral metric: `git grep -c -E "src='https?://" -- 5.1/z51.html` = 2 (only jQuery 1.11.2 and jquery-scrollTo 1.4.14 remain; the Google Fonts stylesheet is excluded because its CSS varies by user agent, so no stable hash exists). (pre-state: 3 at 567f4d9 on 2026-12-19)
**Verification:** the four commands above → Expected: empty output for the first two, `3` or more for defer, `2` for the script count. Standalone exemption: `z51-standalone.html` is the inlined single-file variant whose inline script runs at parse time and depends on the jQuery tags above it, so `defer` would break it; it still receives the HTTPS and MathJax-removal fixes, and the render-blocking-head clause is gated on the linked page `5.1/z51.html`.

### Task 4: 5.1 CSS/JS — scope the universal transition, cheapen the scroll handler, drop the implicit global

**Files:** Modify `5.1/z51.css`, `5.1/z51.js`, `5.1/z51-standalone.html` (inline CSS/JS copies kept in agreement).
**Interfaces:** Consumes D1. Produces: `5.1/z51.js` body and the standalone inline script differ only in quote style.
**Delegable:** yes
**Acceptance:**
- [ ] universal transition removed: `git grep -c -F '* { transition: ease .3s all; }' -- 5.1/z51.css 5.1/z51-standalone.html` prints no lines; `git grep -c -F 'transition: background-color' -- 5.1/z51.css 5.1/z51-standalone.html` prints two lines, each ≥ 1. (pre-state: 1,1 and 0,0 at 567f4d9 on 2026-12-19)
- [ ] obscured state can toggle: `git grep -c -F "body').scrollTop()" -- 5.1/z51.js 5.1/z51-standalone.html` prints no lines and `git grep -n -F 'scrollTop' -- 5.1/z51.js 5.1/z51-standalone.html` shows exactly one line per file, each containing `window` (not `body`). (pre-state: 1,1 and 1 line each reading `$('body').scrollTop()` at 567f4d9 on 2026-12-19)
- [ ] no implicit global: `git grep -c -F 'for ( i = 0' -- 5.1/z51.js 5.1/z51-standalone.html` prints no lines; `git grep -c -F 'for (var i = 0' -- 5.1/z51.js 5.1/z51-standalone.html` = 1,1. (pre-state: 1,1 and 0,0 at 567f4d9 on 2026-12-19)
- [ ] coalesced scroll: `git grep -c -F 'requestAnimationFrame' -- 5.1/z51.js 5.1/z51-standalone.html` = 1,1. (pre-state: 0,0 at 567f4d9 on 2026-12-19)
- [ ] no global leakage: `git grep -c -F '(function () {' -- 5.1/z51.js 5.1/z51-standalone.html` = 1,1. (pre-state: 0,0 at 567f4d9 on 2026-12-19)
- [ ] single ready handler: `git grep -c -F 'window.onload' -- 5.1/z51.js 5.1/z51-standalone.html` prints no lines (replaced by one `$(function () {`). (pre-state: 1,1 at 567f4d9 on 2026-12-19)
**Verification:** `node --check 5.1/z51.js` exits 0 (it parses browser globals fine) plus the six command pairs above → Expected: as annotated.

### Task 5: 5.2 scroll handlers — cache metrics, coalesce with rAF

**Files:** Modify `5.2/src/z52.js`, `5.2/dist/z52.js`.
**Interfaces:** Consumes D2. Produces: `5.2/src/z52.js` byte-identical to `5.2/dist/z52.js`.
**Delegable:** yes
**Acceptance:**
- [ ] coalesced: `git grep -c -F 'requestAnimationFrame' -- 5.2/src/z52.js 5.2/dist/z52.js` = 2,2 (both handlers). (pre-state: 0,0 at 567f4d9 on 2026-12-19)
- [ ] metrics cached once: `git grep -c -F 'position().top' -- 5.2/src/z52.js` = 1. (pre-state: 2 at 567f4d9 on 2026-12-19)
- [ ] module boundary: `git grep -c -F '(function () {' -- 5.2/src/z52.js 5.2/dist/z52.js` = 1,1. (pre-state: 0,0 at 567f4d9 on 2026-12-19)
**Verification:** `git diff --no-index --quiet 5.2/src/z52.js 5.2/dist/z52.js; $LASTEXITCODE` = 0 (preservation) plus the three counts above → Expected: `0` exit and `2,2` / `1` / `1,1`.

### Task 6: 5.1 CSS delivery — concatenate and minify the trio into one request

**Files:** Create `5.1/z51.min.css`; Modify `5.1/z51.html`.
**Interfaces:** Consumes the final `5.1/z51.css` from Task 4. Produces: one stylesheet link in `5.1/z51.html`.
**Delegable:** yes
**Acceptance:**
- [ ] one project stylesheet link: `git grep -c -E "href='z51" -- 5.1/z51.html` = 1. (pre-state: 3 at 567f4d9 on 2026-12-19)
- [ ] no rule lost: the `{` count of `5.1/z51.min.css` equals the sum over `z51.css`, `z51-forms.css`, `z51-html-ext.css`:
  `$s = 'z51.css','z51-forms.css','z51-html-ext.css' | ForEach-Object { (Get-Content "5.1/$_" -Raw | Select-String -Pattern '\{' -AllMatches).Matches.Count } | Measure-Object -Sum; (Get-Content 5.1/z51.min.css -Raw | Select-String -Pattern '\{' -AllMatches).Matches.Count; $s.Sum`
  (pre-state: `Test-Path 5.1/z51.min.css` = False at 567f4d9 on 2026-12-19)
- [ ] single `@charset`: `(Select-String -Path 5.1/z51.min.css -Pattern '@charset' -AllMatches).Matches.Count` = 1 (drop the duplicate `@charset "utf-8";` lines of `z51-forms.css` and `z51-html-ext.css` when concatenating). (pre-state: 3 source lines, `5.1/z51.css:1`, `5.1/z51-forms.css:1`, `5.1/z51-html-ext.css:1`, at 567f4d9 on 2026-12-19)
- [ ] order preserved: `((Get-Content 5.1/z51.min.css -Raw) -replace '/\*[\s\S]*?\*/','') -match '^@charset "utf-8";\s*\*::selection'` = True (the minifier strips comments; z51.css's first rule leads the bundle).
**Verification:** the commands above → Expected: the two `{` counts are equal and greater than 0; link count `1`. Minifier rule: strip `/* */` comments, collapse whitespace, and remove spaces around `{`, `}`, `;` and `,` only (never around `:`).

### Task 7: Archive snapshots and index — live HTTPS refs, fixed links, current log, noopener

**Files:** Modify `archive/index.html`, `archive/5.2/z52-bs3.html`, `archive/4.1/z41.html`, `archive/5.0/z50.html`.
**Interfaces:** Produces: `archive/index.html` log line `Latest Version:  6.0` → consumed by Task 14.
**Delegable:** yes
**Acceptance:**
- [ ] no plaintext/dead remote refs: `git grep -n -E "http://(fonts\.googleapis|cdn\.mathjax|www\.mozilla)" -- archive/index.html archive/5.2/z52-bs3.html archive/4.1/z41.html archive/5.0/z50.html` prints no lines. (pre-state: 1, 2, 3, 2 lines at 567f4d9 on 2026-12-19)
- [ ] no machine-local assets in the archive: `git grep -c -F 'file:///C:' -- archive/` = no output. In `archive/5.2/z52-bs3.html` swap lines 10, 18, 21 for the CDN twins already commented beside them (Bootstrap 3.3.5 CSS/JS over https, jQuery 1.11.2 over https) and delete the dead commented script lines. (pre-state: 3 at 567f4d9 on 2026-12-19)
- [ ] noopener on every new-tab link: `git grep -c -F "rel='noopener'" -- archive/index.html` = 13 and `git grep -c -F "target='_blank'" -- archive/index.html` = 13. (pre-state: 0 and 13 at 567f4d9 on 2026-12-19)
- [ ] dangling link fixed: `git grep -c -F "href='z51'" -- archive/index.html` = no output and `git grep -c -F '5.1/z51.html' -- archive/index.html` = 2 (the existing h3 link plus the fixed line-212 link) with `Test-Path 5.1/z51.html` = True. (pre-state: 1 and 1 at 567f4d9 on 2026-12-19)
- [ ] log current: `git grep -c -F 'Latest Version:  4.0' -- archive/index.html` = no output and `git grep -c -F 'Latest Version:  6.0' -- archive/index.html` = 1. (pre-state: 1 and 0 at 567f4d9 on 2026-12-19)
- [ ] 5.2 listed: `git grep -c -F '5.2/dist/z52.html' -- archive/index.html` = 1. (pre-state: 0 at 567f4d9 on 2026-12-19)
- [ ] "present" retired: `git grep -c -F 'April 2014 - present' -- archive/index.html` = no output. (pre-state: 1 at 567f4d9 on 2026-12-19)
**Verification:** the seven command groups above → Expected: exactly as annotated.
