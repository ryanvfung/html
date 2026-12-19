# Code Review — docs/plans/20261218-html-app-fix-c1-index.md

**Target:** docs/plans/20261218-html-app-fix-c1-index.md (plan set, 6 parts)
**Source:** subagent
**Diff source:** range bf8fcc3..HEAD (merge-base of `master` and `html-app-fix-c1`; HEAD 7d46c67, worktree `.worktrees/html-app-fix-c1`)
**Plan:** docs/plans/20261218-html-app-fix-c1-index.md
**Slug note:** `bin/skills.py` is not installed on this machine, so `slugify`/`review-path` could not run; the slug `html-app-fix-c1` follows the documented grammar (plan set: strip the date and the trailing `-index`).
**Review status:** complete
**Axes recorded:** correctness, edge cases, style, security, performance, tests, spec fidelity, plan coverage, verification scope, text integrity
**Spec axis outcome:** findings (plan resolved; deviations below)
**Completeness score:** 8/10

## Scope and evidence

- Range: `bf8fcc3..7d46c67`, 6 commits, 42 files (+369 / −5674, mostly deletions of retired files). The earlier `277b6f8` anchor is **not** the merge-base: `git merge-base master HEAD` = `bf8fcc3`.
- Every task's acceptance probe was re-run independently against a clean `git archive HEAD` export (plus `git grep`/`git ls-files` on the branch) — the implementer's pasted output was not trusted. All probes matched the plan's Expected values except the two listed under LOW.
- Coverage ledger re-counted on the index: 57 matches / 57 unique ids (the index's own two commands).
- Task 1's validate-first pre-states reproduce at `bf8fcc3`: D1 `1,1`; D2 `1,1`; D3 `1,1`; D4 `4`. Each decision was carried out (D1→Task 4; D2→Task 5 JS half; D3→Task 15 jQuery pins; D4→Task 10 deletion).
- Plan-review residuals that were "surfaced" are now addressed by the plan text and the work: archive `file:///C:` (H3), comment-stripped order check (M2), 5.2 IIFE (M3/M10), D3 documentation (M8), single `@charset` (M5).

### Automated checks

| check | result |
|---|---|
| `node --check` 5.1/z51.js | 0 (pass) |
| `node --check` 5.2/src/z52.js, 5.2/dist/z52.js | 0, 0 (pass) |
| `node --check` 5.2/tests/html5-lint.js, 5.2/tests/check-dist.js | 0, 0 (pass) |
| `node --check` v6/scripts/check-tailwind.mjs | 0 (pass) |
| `node --check` extracted 5.1/z51-standalone.html inline script | 0 (pass) |
| `node 5.2/tests/check-dist.js` | 0 — `check-dist: 5.2 dist mirrors src` |
| Task 20 parity one-liner | `30 30 missing: 0 []` |
| lint (jshint/csslint) | **not runnable** — declared in `devDependencies`, no `node_modules`, install out of scope |
| `npm test` (5.2), `npm run check:tailwind` (v6) | **not runnable** — no `node_modules` in either package (verified) |

## MEDIUM

**[M1 · conf:high] The branch predates master's 5.2 scroll fix and merging it conflicts on the exact lines that carry the fix.**

- Real merge-base is `bf8fcc3`; master has since landed `5b4d426` (c4: "read window scroll position for sticky sidebar and progress bar") which changed `5.2/src/z52.js` + `5.2/dist/z52.js` from `$('body').scrollTop()` to `$(window).scrollTop()`.
- This branch still reads `$('body').scrollTop()` in both handlers (`5.2/src/z52.js`, sticky check and progress bar), and it rewrote the same lines for the rAF/metric caching. 5.1 got the `body`→`window` fix in Task 4, 5.2 did not.
- `git merge-tree --write-tree master HEAD` exits 1: `CONFLICT (content): Merge conflict in 5.2/dist/z52.js` and `5.2/src/z52.js` (archive/README.md auto-merges cleanly and was re-checked: `](archive/` = 0, `Latest Version:  6.0` = 1).
- Fix: merge/rebase master and resolve both files to `$(window).scrollTop()` while keeping the new `mainTop`/`headerHeight` caching and rAF coalescing. Never resolve to `body`.

**[M2 · conf:high] archive/index.html's new 5.2 entry is a dead link.**

- `archive/index.html:217` is `<a href='5.2/dist/z52.html'>5.2</a>`; relative to `archive/` that is `archive/5.2/dist/z52.html`, which does not exist (`git ls-files archive/5.2` = only `z52-bs3.css`, `z52-bs3.html`, `z52-bs3.js`). The real file is `5.2/dist/z52.html` at the repo root.
- Task 7's criterion `git grep -c -F '5.2/dist/z52.html' -- archive/index.html` = 1 passes vacuously on the wrong relative path.
- Fix: `../5.2/dist/z52.html` (matching the neighbouring `../5.1/z51.html`).

## LOW

**[L1 · conf:high] Task 15's `src/z52.jade` criterion is unmet: 0, expected 1.**

- `git grep -c -F 'src/z52.jade' -- 5.2/README.md` = 0. The README tree is correct but splits the path over lines (`├── src/` … `│   ├── z52.jade`), so the literal contiguous string can never appear in a tree listing.
- Not declared in the implement report. Fix: name `src/z52.jade` in prose (or relax the criterion); the documented layout is already accurate.

**[L2 · conf:high] 5.1/README.md does not list `z51.min.css`, the stylesheet `5.1/z51.html` now loads.**

- Task 6 created `5.1/z51.min.css` and switched the page to it; Task 15 exists to make the README "list what actually ships", but the README lists only `z51.css`, `z51.js`, the two optional CSS files, `z51-standalone.html` and `package.json`.
- No acceptance criterion covers it. Fix: add the concatenated/minified bundle to the contents list.

**[L3 · conf:high] Sibling archive pages still carry plaintext `http://` refs and the retired MathJax CDN.**

- Remaining remote `http://` refs (excluding `xmlns`/DOCTYPE): `archive/4.1/z41s.html:140,141,326`; `archive/5.0/z50s.html:3,4`; `archive/5.0/z50s.min.html:2,3`; `archive/4.1/z41.dwt.html:2,3,18`.
- Task 7 fixed only the four files it names, and on those it kept `https://cdn.mathjax.org/...` (retired in 2017), so the index Goal's "without dead … assets" is only partly met for the archive. Either extend the same swap or record an explicit "archive snapshots are frozen" deferral in the index Assumptions.

## Pending (batched — severity:LOW, confidence:low)

**[L4 · conf:low] `@theme` aliases for `--font-*`, `--text-*` and `--radius-*` are self-referential.**

- `v6/src/tokens/_tailwind-theme.css` now declares `--text-sm: var(--text-sm)`, `--font-display: var(--font-display)`, `--radius-sm: var(--radius-sm)` (same for every member of those three tracks). A custom property that references itself is a CSS cycle when it is the winning declaration.
- With `_tokens.scss` loaded it works only because the `tokens` layer wins the cascade over Tailwind's `theme` layer on `:root`; without the token CSS the utilities resolve to nothing instead of Tailwind's defaults (the file comment now documents that). `@theme inline` would drop the self-referential `:root` block and keep the defaults as a fallback.
- The parity probe checks names only, so it cannot catch this. Needs a design decision → confidence low. 1 batched.

## Declared partials (judged)

- **Task 11: `html5-lint` count is 2, criterion says 1.** Reproduced: `5.2/package.json` has the devDependency plus `"test:html": "node tests/html5-lint.js"`, and the sibling criterion counts the same substring. The pair (`html5-lint` = 1 **and** `node tests/html5-lint.js` = 1) is self-contradictory. Implementation is right (both declared, `if ( err )` = 3, `mkdir` = 1, log written inside the callback); the plan criterion is the defect. **Accepted as justified.**
- **Task 6: order fixed by moving a rule.** The universal transition was removed and the scoped rule placed after `*::selection`; `((min.css) -replace comments) -match '^@charset "utf-8";\s*\*::selection'` = True, braces 100 = 100, `@charset` = 1. **Accepted.**
- **npm suites not runnable.** Verified: no `node_modules` in `5.2/` or `v6/` (worktree and main checkout), and `npm install` is explicitly out of scope. Runnable substitutes all pass (`node --check`, `node 5.2/tests/check-dist.js`, parity one-liner). **Accepted**, with the residual that `npm test` and the compiled Tailwind probe were never executed.

## Plan coverage

| commit | subject | task # | verdict |
|---|---|---|---|
| 24addb8 | fix: harden legacy 5.1/5.2/archive pages | 1–7 | criteria pass; finding M2 (dead 5.2 link), L3 (archive leftovers) |
| 15db789 | refactor: single source per template, trim 5.2 dist | 8–10 | clean |
| 458263c | test: repair 5.2 harness, drop phantom 5.3 | 11–12 | clean (T11 partial declared, judged justified) |
| 9c3bdcf | docs: version inventory and README accuracy | 13–16 | finding L1 (T15 `src/z52.jade`), L2 (5.1 min.css unlisted) |
| b37bdd1 | chore: file stale plans/reviews and drop dead lint configs | 17–19 | clean |
| 7d46c67 | feat: complete v6 Tailwind token mapping and probe | 20 | criteria pass; batched note L4 |

Every commit subject names the resolved plan index; every file in every commit is inside its part's task `**Files:**` scope (checked against `bf8fcc3..HEAD`); no task is unmapped. Task 1 (read-only gate) is evidenced by the decisions carried out in commits 1–3.

## Per-task probe results (independently re-run)

| task | result |
|---|---|
| 1 | D1–D4 pre-states reproduce at bf8fcc3; decisions all carried out |
| 2 | remote self-refs 0; local branch 0; html5shiv 1; defer 4/4; dist relative assets 1/1 |
| 3 | http remote refs 0; MathJax 0; defer 3; remaining remote scripts 2 |
| 4 | universal transition 0; scoped 1/1; body scrollTop 0; one `window` scrollTop per file; `var i` 1/1; rAF 1/1; IIFE 1/1; `window.onload` 0; `node --check` 0 |
| 5 | rAF 2/2; cached `position().top` 1; IIFE 1/1; src ≡ dist |
| 6 | links 1; braces 100 = 100; `@charset` 1; order True |
| 7 | http remote refs 0; archive `file:///C:` 0; noopener 13/13; awkward link fixed; log 6.0; 5.2 listed; "present" retired |
| 8 | jade absent; jade script 0; dangling ref 0 |
| 9 | SVGs absent; data URI 1; README menu 0 |
| 10 | tracked dist 4; jade1 0; source-map 0; `copyFileSync` 1 |
| 11 | log-in-callback 1; `if ( err )` 3; mkdir 1; html5-lint 2 (declared); script 1; check-dist 0; parses 0 |
| 12 | 5.3 manifest absent; tracked 5.3 = 0 |
| 13 | Latest Version 0; October 2015 0; v6 ≥1; 5.3 ≥1; absolute links 0 |
| 14 | `](archive/` 0; 4.0 0; 6.0 1; "present" 0; 5.3 ≥1; v6 pointer ≥1 |
| 15 | 1/1; src/ ≥1; tests/ ≥1; **src/z52.jade 0 (L1)**; Bootstrap pin 1; jQuery pins 1/1; generated ≥1; deleted artifacts 0/0 |
| 16 | `v5.2/` 0; line reads `5.2/` retained |
| 17 | `.bak.*` 0; archived plan present |
| 18 | tracked reviews 0; archived 20261108 = 4 |
| 19 | both configs absent; no csscomb consumer |
| 20 | parity `30 30 missing: 0 []`; `.text-sm` 1; `.font-display` 1; `node --check` 0 |

## Dispositions

Read-only run: no fix was applied, committed, merged or pushed. Every finding above is surfaced for the parent session to act on. The two MEDIUM items (M1 merge resolution, M2 broken link) should be fixed before the branch is merged.
