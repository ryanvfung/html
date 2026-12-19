# Plan Review — docs/plans/20261218-html-app-fix-c1-index.md

**Target:** docs/plans/20261218-html-app-fix-c1-index.md
**Parts:** docs/plans/20261218-html-app-fix-c1-part-01-legacy-pages.md, docs/plans/20261218-html-app-fix-c1-part-02-single-source.md, docs/plans/20261218-html-app-fix-c1-part-03-harness-5-3.md, docs/plans/20261218-html-app-fix-c1-part-04-version-inventory.md, docs/plans/20261218-html-app-fix-c1-part-05-docs-housekeeping.md, docs/plans/20261218-html-app-fix-c1-part-06-v6-token-track.md
**Source:** subagent
**Apply mode:** report-only (the run was wrapped up before the apply step; no plan file was edited)
**Reviewer round:** 1 of 2
**Slug note:** `skills.py slugify` is not installed on this machine (`C:\Users\Ryan\.config\opencode\skills\review-plan\bin\skills.py` absent) → slug `html-app-fix-c1` derived from the documented grammar (`--plan-set`: strip date and trailing `-index`, lowercase, non-alphanumerics to `-`).
**Commit note:** no git commit was run; the plan set is untracked and stays untracked.

## Scope and evidence

- Plan read: the index plus all six parts named in its `## Parts` table.
- Repo state: branch `master`, HEAD `567f4d9` (matches the plan's pre-state anchor). Dirty tree = untracked `docs/audits/`, the six C1 plan files, `docs/plans/20261218-html-app-fix-c2.md` and `docs/reviews/20261219-html-app-fix-c2-plan-review.md`.
- Findings source: `docs/audits/20261218-html-app-audit-run/findings.json` (66 findings, 15 refactor candidates; the audit table assigns C1 = rank 1, HIGH, 64 files, validate-first). Cluster membership per id is not stored in the run artifacts, so C1's exact id list could not be reconstructed (see M11).
- Task numbering is continuous 1–20 across parts; part boundaries match responsibility seams; no task creates a root-level file or a brand-new directory that the index calls out-of-cluster.
- Read-only probes run against HEAD (single commands, no mutation, no network): documented pre-state counts for Tasks 1–20 spot-checked. They matched except the discrepancies recorded below (L1, M9). `Test-Path` probes confirmed: `5.2/node_modules` and `v6/node_modules` absent; `5.3/package.json`, `5.1/menu.svg`, `5.1/menu.min.svg`, `.csscomb.json`, `5.2/src/.scss-lint.yml`, `docs/archive/plans/20261108-pyrocarbon-v6-plan.md` present; `5.2/src/z52.js` byte-identical to `5.2/dist/z52.js`; Task 20's parity one-liner prints exactly `30 4 missing: 26 [...]`.
- File-set note: every path a task edits is declared in its own `**Files:**` line and is either a C1-scoped path per the index's "cluster-owned files" interpretation or a Re-cluster/deferred item; the plan does not touch `docs/adr/`, `CHANGELOG.md`, `v6/dist/*` or the boilerplate files it lists as out of cluster.

## Verdict

The plan is sound in shape: the validate-first gate covers exactly the four `needs_validation` findings (performance-F4/F5, security-F3/F6), tasks are ordered so later reads follow earlier writes, and most recorded pre-states reproduce at HEAD. The defects are concentrated in acceptance-criteria quality: one vacuous criterion carrying a placeholder metric (HIGH), several acceptance commands that do not run or cannot be reproduced as written, and a few audit findings whose fix is only partial or whose interface output is never asserted. The size check (~20 tasks / ~42 distinct files across 6 parts) is plausible.

## HIGH

**[H1 · conf:low] Task 3's SRI criterion is vacuous and its deferral metric is a `<n>` placeholder.**

- Task 3: `git grep -c -F 'integrity=' -- 5.1/z51.html` = 3, **or** the deferral is listed in the index Assumptions with its metric. The index (line 14) already contains that deferral, so the criterion passes before any work: it certifies nothing (the skill's vacuity rule → HIGH).
- The metric is the literal `<n>`, not a number. `5.1/z51.html` loads three remote scripts (jQuery 1.11.2, jQuery-scrollTo, MathJax at lines 12–14); MathJax is removed by this task, leaving **2** remote scripts (lines 12–13), while the recorded pre-state is "3 of 3" (measured before removal). The Google Fonts stylesheet (line 8) is not a script.
- The `= 3` branch is also questionable: a stable SRI hash for the Google Fonts CSS is not feasible (the CSS varies by user agent), and without network no CDN hash can be obtained anyway.
- Recommendation (needs a decision, hence conf:low): keep one branch only, fill the metric with the post-fix count (2), name the two scripts, and exclude the fonts stylesheet with a stated reason. Do not invent a hash.

## MEDIUM

**[M1 · conf:high] Task 9's `Test-Path` takes two paths in one call, which PowerShell rejects.**

- `Test-Path 5.1/menu.svg 5.1/menu.min.svg` fails with "A positional parameter cannot be found that accepts argument '5.1/menu.min.svg'" (reproduced). Both paths exist (`True`/`True` when queried separately), so the pre-state "True, True" is right but the command is not runnable.

**[M2 · conf:high] Same defect in Task 19.**

- `Test-Path .csscomb.json 5.2/src/.scss-lint.yml` fails the same way; both paths exist at HEAD (`True`/`True`).

**[M3 · conf:high] Task 1's `git status --short` acceptance asserts a dirty state the tree does not have.**

- The criterion expects only the untracked `docs/audits/` entry. At review time `git status --short` also lists the C1 plan set, the C2 plan and the C2 review artifact; even after the orchestrator commits this plan, untracked artifacts from parallel plan/review runs can remain. The task is read-only, so the right invariant is "no *tracked* file changed".

**[M4 · conf:high] Task 14 never asserts the `Latest Version:  6.0` value it consumes from Task 7.**

- Part 01's `Interfaces out:` says `archive/index.html` reads `Latest Version:  6.0` and Task 14 consumes it, but Task 14's acceptance only checks that `4.0` is gone. Deleting the old line without recording `6.0` passes. `archive/README.md:145` uses the same two-space format, so `git grep -c -F 'Latest Version:  6.0' -- archive/README.md` = 1 is checkable (pre-state 0).

**[M5 · conf:high] Task 6 concatenates three files that each start with `@charset "utf-8";`.**

- Verified: `5.1/z51.css:1`, `5.1/z51-forms.css:1` and `5.1/z51-html-ext.css:1` are all `@charset "utf-8";`. A naive concatenation emits three `@charset` rules; only the first is valid and the rest are illegal at-rule positions. The "order preserved" criterion (`Get-Content 5.1/z51.min.css -TotalCount 1`) is also ambiguous because `z51.css` line 2 is a comment, not a selector. The brace-count check cannot catch this.

**[M6 · conf:high] Task 11's interface claims `npm test` exits 0, but nothing can run it in this environment.**

- `5.2/node_modules` and `v6/node_modules` are absent (verified `False`), `npm install` is explicitly not run, and the task adds `html5-lint` as a devDependency that cannot resolve without install. No acceptance runs `npm test`; the runnable subset is `node --check` plus `node 5.2/tests/check-dist.js`. The interface should say so instead of asserting an untested exit 0.

**[M7 · conf:low] Task 2 hand-mirrors `5.2/src/z52.jade` into `5.2/dist/z52.html` with no drift check.**

- The defer, IE-tag and local-branch criteria are asserted on the jade source only; the dist HTML is checked only for relative assets and remote self-references. With no toolchain (index assumption), the mirror is manual, so the two can diverge silently. Recommendation: add a marker-parity check between the two files (same defer count, same conditional-comment block).

**[M8 · conf:low] Decision D3 ("DOCUMENT pinned versions") owns no task or acceptance.**

- Task 1 records D3 and Task 3 consumes it, but Task 3's acceptance has no documentation check, and no other task asserts the pinned jQuery versions (1.11.2 in 5.1, 3.0.0 in 5.2). A validate-first decision with no task moving it is not "fixed, validated, or deferred".

**[M9 · conf:low] Task 15's box-drawing grep is encoding-fragile and its two pre-states could not be reproduced reliably.**

- `git grep -c -F '├── z52.jade' -- 5.2/README.md` returned `1` in one invocation and no output in another; `Select-String` renders the tree characters as replacement characters, so the bytes do not round-trip through the PowerShell argument encoding. `src/` presently counts 0, matching its pre-state, but the pair is not reproducible as written.

**[M10 · conf:low] architecture-F5 is marked "partial" with no task or deferral for the remainder.**

- The audit's smallest fix names: wrap `5.1/z51.js` in an IIFE, replace `window.onload` with a single listener, and do the same for `5.2/src/z52.js`. Task 4 asserts the IIFE and `var i` in `5.1/z51.js` only; `5.1/z51.js:2` still assigns `window.onload`, and `5.2/src/z52.js:2` is a bare `$(function(){` with no IIFE. The Goal promises every finding is fixed, validated or deferred with a stated reason.

**[M11 · conf:low] C1 membership is not reproducible and the covered-id count is 56, not the Goal's 57.**

- Script-verified from the plan text: 53 distinct finding ids in the parts plus `docs-F9`, `architecture-F6`, `architecture-F9` from the index = 56. The index Goal says C1 has 57 findings. This may be a stale list-entry count (e.g. a multi-location finding listed twice) or one genuinely uncovered finding; the run artifacts do not store per-cluster membership, so it cannot be resolved here. Needs the `fix_clusters.py` C1 id list.

**[M12 · conf:low] Task 7's dangling-link criterion can be satisfied by deleting the link.**

- `git grep -c -F "href='z51'" -- archive/index.html` = no output is expected, but the replacement target is neither specified nor checked. The task should name the target (e.g. `../5.1/z51.html`) and assert it exists.

**[M13 · conf:low] Task 3 edits `5.1/z51-standalone.html` but the defer criterion covers only `5.1/z51.html`.**

- The standalone page is a full inlined build with its own script tags; the render-blocking-head clause of the Goal is not checked there. Either add the same defer check or record why the standalone variant is exempt.

## LOW

**[L1 · conf:high] Task 10's `jade1` pre-state is wrong: 2, not 1.**

- `git grep -c -F 'jade1' -- 5.2/package.json` = 2 at HEAD (verified). The expected "no output" is still non-vacuous.

**[L3 · conf:high] Task 4 checks the scoped `transition: background-color` only in `5.1/z51.css`.**

- The task's file contract says the standalone inline CSS/JS copies are kept in agreement, but only the universal-transition removal is checked in `5.1/z51-standalone.html`, not the replacement rule.

## Pending (batched — severity:LOW, confidence:low)

**[L2 · conf:low] Task 20's parity probe is a `python -c` one-liner while the Global Constraints say "PowerShell-native commands only".**

- The constraint's examples (`git grep`, `Test-Path`, `Get-Content`) do not include Python. Also, the expected `30 30` holds only while no `--text-primary`-style colour token is added to `@theme` (the `m` regex would count `--text-*`), which the task itself notes. Recommendation: a PowerShell equivalent, or an explicit exception in the Global Constraints. 1 batched.

## Section 9 — Fixes

1. **Split the multi-path `Test-Path` in Task 9.**
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c1-part-01-legacy-pages.md`
   - Section: `### Task 9` → Acceptance bullet 1
   - Change: replace ``Test-Path 5.1/menu.svg 5.1/menu.min.svg`` = False, False with ``Test-Path 5.1/menu.svg; Test-Path 5.1/menu.min.svg`` = False, False
   - Verify: `Select-String -Path docs/plans/20261218-html-app-fix-c1-part-01-legacy-pages.md -Pattern 'Test-Path 5.1/menu.svg;'`

2. **Split the multi-path `Test-Path` in Task 19.**
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c1-part-05-docs-housekeeping.md`
   - Section: `### Task 19` → Acceptance bullet 1
   - Change: replace ``Test-Path .csscomb.json 5.2/src/.scss-lint.yml`` = False, False with ``Test-Path .csscomb.json; Test-Path 5.2/src/.scss-lint.yml`` = False, False
   - Verify: `Select-String -Path docs/plans/20261218-html-app-fix-c1-part-05-docs-housekeeping.md -Pattern 'Test-Path .csscomb.json;'`

3. **Make Task 1's read-only check ignore untracked files.**
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c1-part-01-legacy-pages.md`
   - Section: `### Task 1` → Acceptance bullet 5
   - Change: replace ``git status --short`` lists only the untracked `docs/audits/` entry with ``git status --short --untracked-files=no`` prints nothing (no tracked file changed)
   - Verify: `Select-String -Path docs/plans/20261218-html-app-fix-c1-part-01-legacy-pages.md -Pattern 'untracked-files=no'`

4. **Assert the 6.0 log value Task 14 consumes.**
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c1-part-04-version-inventory.md`
   - Section: `### Task 14` → Acceptance (after the "log current" bullet) and Verification
   - Change: add `- [ ] log value current: git grep -c -F 'Latest Version:  6.0' -- archive/README.md = 1. (pre-state: 0 at 567f4d9 on 2026-12-19)` and extend Verification's Expected with `1`
   - Verify: `Select-String -Path docs/plans/20261218-html-app-fix-c1-part-04-version-inventory.md -Pattern "Latest Version:  6.0"`

5. **Keep exactly one `@charset` in the concatenated stylesheet.**
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c1-part-01-legacy-pages.md`
   - Section: `### Task 6` → Acceptance (after "order preserved")
   - Change: add `- [ ] single @charset: (Select-String -Path 5.1/z51.min.css -Pattern '@charset' -AllMatches).Matches.Count = 1` (strip the duplicate `@charset "utf-8";` lines of z51-forms.css and z51-html-ext.css when concatenating)
   - Verify: `Select-String -Path docs/plans/20261218-html-app-fix-c1-part-01-legacy-pages.md -Pattern 'single @charset'`

6. **Stop claiming `npm test` exits 0 when it cannot run.**
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c1-part-03-harness-5-3.md`
   - Section: `### Task 11` → Interfaces
   - Change: replace ``Produces: `npm test` exit 0 in `5.2/`.`` with ``Produces: `npm test` runs `test:html` + `check:dist` (execution requires `npm install`; no node_modules in this environment).``
   - Verify: `Select-String -Path docs/plans/20261218-html-app-fix-c1-part-03-harness-5-3.md -Pattern 'execution requires'`

7. **Correct the `jade1` pre-state.**
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c1-part-02-single-source.md`
   - Section: `### Task 10` → Acceptance bullet 2
   - Change: replace `(pre-state: 1 at 567f4d9 on 2026-12-19)` for the `jade1` bullet with `(pre-state: 2 at 567f4d9 on 2026-12-19)`
   - Verify: `Select-String -Path docs/plans/20261218-html-app-fix-c1-part-02-single-source.md -Pattern 'jade1' -Context 0,0` shows the bullet with pre-state 2

8. **Check the scoped transition in the standalone CSS too.**
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c1-part-01-legacy-pages.md`
   - Section: `### Task 4` → Acceptance bullet 1
   - Change: replace ``git grep -c -F 'transition: background-color' -- 5.1/z51.css`` ≥ 1 with ``git grep -c -F 'transition: background-color' -- 5.1/z51.css 5.1/z51-standalone.html`` prints two lines, each ≥ 1
   - Verify: `Select-String -Path docs/plans/20261218-html-app-fix-c1-part-01-legacy-pages.md -Pattern "transition: background-color' -- 5.1/z51.css 5.1/z51-standalone.html"`
