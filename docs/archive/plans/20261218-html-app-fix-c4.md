# 5.2 Scroll Features Fix Implementation Plan

**Goal:** Make the 5.2 sticky sidebar and page scroll progress bar respond to real scrolling in both the source and the shipped JS.
**Architecture:** `5.2/src/z52.js` is the source; `5.2/dist/z52.js` is a byte-identical copy produced by the `postmake` script (`cp src/z52.js dist/z52.js`). Every edit lands in the source first, then the mirror is re-synced and hash-checked. The scss already styles both features (`.c-sidebar .navbar.sticky`, `#scroll-progress-bar`), so no style change is needed.
**Spec:** prompt-only (seeded by audit finding `perceived-quality-F3` in `docs/audits/20261218-html-app-audit.md`)
**Size check:** ~2 tasks / ~2 files → single plan

**Assumptions:**
- `5.2/dist/z52.js` is a verbatim copy of `5.2/src/z52.js` — checkable: `(Get-FileHash src).Hash -eq (Get-FileHash dist).Hash` returns `True` at `567f4d9`.
- The demo pages load the non-minified file: `5.2/dist/z52.html:20` and `5.2/dist/z52local.html:20` reference `z52.js`, not `z52.min.js`.
- No scss change is required: `#scroll-progress-bar` moves from `right:100%` (offscreen) to `right:0%` as the page scrolls, and `.c-sidebar .navbar.sticky` is a pure class toggle. The cited scss lines (`5.2/src/z52.scss:317,390-403`) are evidence the features are intended, not a defect site.
- Line 4's `$('body').scrollspy({...})` is left unchanged: Bootstrap 4.0.0-alpha.4's scrollspy (the version `5.2/dist/z52.html:19` loads) special-cases `document.body` to scroll on `$(window)`, so it is unaffected by the body-scroll bug (checkable claim; out of the finding's fingerprint).
- No browser automation is available in this repo, so acceptance is proven statically (site counts + mirror hash), not by a rendered scroll test.

**Global Constraints:**
- Only files owned by cluster C4 may be edited: `5.2/src/z52.js`, `5.2/dist/z52.js`, `5.2/src/z52.scss` (scss: no change planned).
- `5.2/dist/z52.js` must be byte-identical to `5.2/src/z52.js` after every change.
- PowerShell-native / git-builtin commands only.
- Commit format: `fix: <summary> - docs/plans/20261218-html-app-fix-c4.md`.

---

### Task 1: Read the scrolling element in the 5.2 source JS

**Files:** Modify `5.2/src/z52.js`
**Interfaces:** Consumes jQuery `$(window).scrollTop() -> Number`; Produces no API (same DOM side effects: toggles `.sticky` on `.c-sidebar .navbar`, sets `#scroll-progress-bar` inline `right`).
**Delegable:** yes

Change the two scroll-position reads:
- line 9: `$('body').scrollTop()` → `$(window).scrollTop()`
- line 19: `$("body").scrollTop()` → `$(window).scrollTop()`

Leave every other expression on those lines unchanged (the offset math at line 9 and the `$("body").height() - window.innerHeight` denominator at line 19).

**Acceptance:**
- [ ] No body-scroll reads remain in the file — proving command returns `0` (`pre-state: 2 at 567f4d9 on 2026-12-19`)
- [ ] Two window-scroll reads exist — proving command returns `2` (`pre-state: 0 at 567f4d9 on 2026-12-19`)

**Verification:**
- `(Select-String -Path C:\Users\Ryan\Documents\dev\html\html_app\5.2\src\z52.js -Pattern 'scrollTop').Line | Where-Object { $_ -match '\$\([''"]body[''"]\)\.scrollTop' } | Measure-Object | ForEach-Object Count` → Expected: `0` (pre-state: `2` at 567f4d9 on 2026-12-19)
- `(Select-String -Path C:\Users\Ryan\Documents\dev\html\html_app\5.2\src\z52.js -SimpleMatch -Pattern '$(window).scrollTop').Count` → Expected: `2` (pre-state: `0` at 567f4d9 on 2026-12-19)

---

### Task 2: Re-sync the dist mirror and verify both features statically

**Files:** Modify `5.2/dist/z52.js`
**Interfaces:** Consumes the finished `5.2/src/z52.js` from Task 1; Produces the shipped `z52.js` mirror; `5.2/dist/z52local.html:20` loads it locally, while `5.2/dist/z52.html:20` loads the remote `http://ryanvfung.github.io/projects/html/5.2/z52.js` copy.
**Delegable:** yes

Run `Copy-Item C:\Users\Ryan\Documents\dev\html\html_app\5.2\src\z52.js C:\Users\Ryan\Documents\dev\html\html_app\5.2\dist\z52.js` (the same copy `postmake` performs). Do not run `npm run minify` here: it would rewrite `z52.min.js`, which is outside C4's owned files (see Re-cluster request).

**Acceptance:**
- [ ] dist carries the fixed reads: body-scroll sites `0` (`pre-state: 2 at 567f4d9 on 2026-12-19`), window-scroll sites `2` (`pre-state: 0 at 567f4d9 on 2026-12-19`)
- [ ] dist changed by exactly two replaced lines and nothing else: `git diff --numstat -- 5.2/dist/z52.js` prints `2	2	5.2/dist/z52.js` (`pre-state: no diff output at 567f4d9`)

**Verification:**
- `(Select-String -Path C:\Users\Ryan\Documents\dev\html\html_app\5.2\dist\z52.js -Pattern 'scrollTop').Line | Where-Object { $_ -match '\$\([''"]body[''"]\)\.scrollTop' } | Measure-Object | ForEach-Object Count` → Expected: `0` (pre-state: `2`)
- `(Select-String -Path C:\Users\Ryan\Documents\dev\html\html_app\5.2\dist\z52.js -SimpleMatch -Pattern '$(window).scrollTop').Count` → Expected: `2` (pre-state: `0`)
- `git -C C:\Users\Ryan\Documents\dev\html\html_app diff --numstat -- 5.2/dist/z52.js` → Expected: `2	2	5.2/dist/z52.js` (pre-state: no output)
- Invariant guard (already green, must not regress): `(Get-FileHash C:\Users\Ryan\Documents\dev\html\html_app\5.2\src\z52.js).Hash -eq (Get-FileHash C:\Users\Ryan\Documents\dev\html\html_app\5.2\dist\z52.js).Hash` → `True` (pre-state: `True` at 567f4d9)

---

## Re-cluster request

| File | Why |
|---|---|
| `5.2/dist/z52.min.js` | Generated by `npm run minify:js` from `dist/z52.js`; at `567f4d9` it still contains the broken minified body-scroll code (confirmed by grep for `scrollTop`). It is outside C4's owned files, so this plan does not edit it. No demo page references it, so the visible fix is not blocked; it needs a rebuild once the source fix lands. |

## Requirement coverage

| Goal clause | Owning task | Metric moved |
|---|---|---|
| Sticky sidebar activates on scroll | Task 1 (line 9) + Task 2 (mirror) | body-scroll sites `2 → 0`, window-scroll sites `0 → 2` |
| Progress bar advances on scroll | Task 1 (line 19) + Task 2 (mirror) | same site counts, both reads converted |
| Shipped JS carries the fix | Task 2 | src/dist hash equality stays `True` |
