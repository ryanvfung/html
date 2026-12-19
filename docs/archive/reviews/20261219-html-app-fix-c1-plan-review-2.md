# Plan Review — docs/plans/20261218-html-app-fix-c1-index.md

**Target:** docs/plans/20261218-html-app-fix-c1-index.md
**Parts:** docs/plans/20261218-html-app-fix-c1-part-01-legacy-pages.md, docs/plans/20261218-html-app-fix-c1-part-02-single-source.md, docs/plans/20261218-html-app-fix-c1-part-03-harness-5-3.md, docs/plans/20261218-html-app-fix-c1-part-04-version-inventory.md, docs/plans/20261218-html-app-fix-c1-part-05-docs-housekeeping.md, docs/plans/20261218-html-app-fix-c1-part-06-v6-token-track.md
**Source:** subagent
**Apply mode:** apply
**Reviewer round:** 2 of 2
**Slug note:** `skills.py` is not installed on this machine (`C:\Users\Ryan\.config\opencode\skills\review-plan\bin\skills.py` = False) → slug `html-app-fix-c1` derived from the documented grammar (`--plan-set`: strip date and trailing `-index`, lowercase, non-alphanumerics to `-`). The round-1 artifact already occupies the base name, so this is the collision `-2`.
**Commit note:** no git commit was run. The plan's own Assumptions (index line 16) leave the set's commit to the orchestrator, and the repo is shared with parallel C3/C4 runs; the three applied fixes are on disk. Pre-edit copies of the edited files: `C:\Users\Ryan\AppData\Local\Temp\opencode\c1-review-bak-20261219-121630\`.

## Scope and evidence

- Plan read: the index plus all six parts named in its `## Parts` table. The round-1 artifact was read and then judged independently.
- Repo state: branch `master`, HEAD `af524b5` — **moved since round 1** (`567f4d9`). `git diff --stat 567f4d9..af524b5` = `.hooks/propose-guard.js`, `docs/archive/plans/20261218-html-app-fix-c2.md`, three C2 review files under `docs/archive/reviews/`, `todo-completed.md` (docs-only for every plan-relevant path). Dirty tree = untracked `docs/audits/`, the six C1 plan files, C3/C4 plans and review artifacts.
- Coverage ledger: the two index commands are arithmetically correct — 57 matches over 57 unique ids (I summed the per-task lines: 6+4+5+1+1+4+2+1+3+3+5+3+3+7+1+2+1+1+1+3 = 57), and no range notation is used. Provenance (`fix_clusters.py` C1 `finding_ids`) cannot be re-derived from this repo: the script is not tracked and `findings.json` stores no cluster membership. The ledger counts and the Goal's 57 agree.
- Read-only spot checks against HEAD (no mutation, no network): Task 3's remote-script pre-state is 3 (`5.1/z51.html:12-14`); `target='_blank'` in `archive/index.html` = 13; `Latest Version:  4.0` = 1 in both `archive/README.md` and `archive/index.html`, `6.0` = 0 in both; root `README.md:17` = `[5.2](/5.2)` (1); `v5.2/` in the v6 design = 4; tracked `docs/reviews` = 4; tracked `docs/archive/reviews` = **10** (not 7); `docs/plans/*.bak.*` = 3; `5.2/dist` = 8; `5.3` = 1; `jade1` = 2; `z51-jade` = 1 (`5.1/package.json`); `file:///C:` in `5.2/dist/z52local.html`, `5.2/src/z52.jade` and `archive/5.2/z52-bs3.html`; `5.1/z51.css`'s first rule is `*::selection` after a comment; `5.2/src/z52.js:2` is a bare `$(function(){`.
- Round-1 Section 9 fixes are present in the current text: split `Test-Path` in Tasks 9 and 19, `--untracked-files=no` in Task 1, the standalone transition check and the standalone exemption in Tasks 3/4, `jade1` pre-state 2, the Task 11 interface wording, the single `@charset` bullet, and the Task 14 `6.0` bullet.

## Verdict

Shape is sound: validate-first covers exactly the four `needs_validation` findings, the parts split on responsibility seams, task numbering runs 1–20 continuously, every index `Interfaces out:` except one is consumed later, and the 57-id ledger is arithmetically clean. The remaining defects are mostly stale or self-defeating acceptance commands rather than design problems: one accepted-total went stale when HEAD moved, one grep counts the plan set itself, and one Verification line lists its expected values out of order. Three mechanical fixes were applied; the rest are recorded below, one HIGH needing a decision (archive machine-local assets).

Completeness score: 8/10.

## HIGH

**[H1 · conf:high] Task 18's archive total is stale after HEAD moved: pre-state is 10, not 7, and `= 11` is unsatisfiable.** (applied)

- `(git ls-files docs/archive/reviews).Count` = **10** at `af524b5` (verified). Commit `af524b5 chore: bookkeeping close - html-app-fix-c2` added three C2 review files to that folder. Moving the four 20261108 files makes it 14, so both the acceptance (`= 11`) and the Verification (`0`, `11`) fail however correct the task is.
- The index still anchors pre-states at `567f4d9`, and its own rule says a moved tree invalidates them.
- Applied: criterion now `= 14` with `(pre-state: 10 at af524b5 on 2026-12-19; 7 at the plan's 567f4d9 anchor)`, Verification now `0`, `14`.
- Residual risk: a further bookkeeping close before implementation moves both totals again. The sibling criterion `(git ls-files docs/reviews).Count = 0` has the same exposure if this review artifact (or another) is committed there; scoping both counts to the named files would make them robust.

**[H2 · conf:high] Task 8's "no dangling reference" grep matches the plan set itself once the plan is committed.** (applied)

- Pre-state is 1 (`5.1/package.json`), but the plan set names `z51-jade` on 8 lines across 5 files (index:75; part-01:7,38,43; part-02:7,11,15,17). The index Assumptions say the orchestrator commits each plan before implementation, so `git grep -c -F 'z51-jade' -- .` prints matches and the criterion fails no matter what the task does.
- Applied: the path is now `-- . ':(exclude)docs/plans' ':(exclude)docs/reviews'`; the scoped grep still prints `5.1/package.json:1` at HEAD, so the pre-state and the intent are preserved.

**[H3 · conf:low] The archive snapshot keeps machine-local `file:///C:` assets although the Goal says archive pages load without them.**

- `archive/5.2/z52-bs3.html:10,18,21` reference `file:///C:/!/lib/...` (Bootstrap CSS, jQuery, Bootstrap JS). Task 7 edits exactly this file but only greps `http://(fonts.googleapis|cdn.mathjax|www.mozilla)`; Task 1's D4 covers only `5.2/dist/z52local.html`; Task 10 deletes the local variant. No task, assumption or deferral covers the archive copy, so the Goal clause "make the legacy 5.1/5.2/archive pages load over HTTPS without dead or machine-local assets" is only partly met.
- Recommendation (needs a decision): either comment the dead tags out (preserve the snapshot) or point them at the CDN versions used elsewhere, then assert `git grep -c -F 'file:///C:' -- archive/` = no output (pre-state: 3). Do not invent replacement URLs. If the team decides archive snapshots are frozen, a one-line deferral in the index Assumptions closes it.

## MEDIUM

**[M1 · conf:high] Task 14's Verification expected sequence did not follow its bullets.** (applied)

- Bullet order is links (empty), `4.0` log (empty), `6.0` log (1), "present" (empty), `5.3` (≥1), migration (≥1); the line read `empty, empty, empty, 1, ≥1, ≥1`.
- Applied: now `empty, empty, 1, empty, ≥1, ≥1`, prefixed "in bullet order".

**[M2 · conf:low] Task 6's "order preserved" check is unsatisfiable against a comment-preserving concatenation.**

- `5.1/z51.css` is `@charset "utf-8";` then a comment block, then `*::selection` as its first rule. `-match '^@charset "utf-8";\s*\*::selection'` therefore fails while the comment is present, and the task never requires minification to strip comments.
- Recommendation: strip comments before matching (`$t = (Get-Content 5.1/z51.min.css -Raw) -replace '/\*[\s\S]*?\*/',''; $t -match '^@charset "utf-8";\s*\*::selection'`) or state that the minifier must drop comments.

**[M3 · conf:low] architecture-F5's 5.2 remainder is still neither fixed nor deferred.**

- The architecture audit's smallest fix says "wrap `z51.js` … and do the same for `z52.js`"; `5.2/src/z52.js:2` is a bare `$(function(){` with no IIFE. Task 4 covers 5.1 only, Task 5 covers rAF/metrics, the ledger assigns architecture-F5 to Task 4, and the index defers architecture-R4 but not this remainder. The Goal promises every finding is fixed, validated or deferred with a reason.
- Recommendation: add an IIFE criterion to Task 5 or record a deferral in the index.

**[M4 · conf:low] The pre-state anchor is stale (`567f4d9` vs HEAD `af524b5`).**

- The delta is docs-only for plan-relevant paths, so non-doc values are unchanged; the one affected value was Task 18 (H1). The index Global Constraints still claim `567f4d9`.
- Recommendation: after re-measuring, restate the anchor (or note that the move was docs-only) so implementers do not trust a stale anchor. Do not bulk-rewrite every annotation without re-running its probe.

**[M5 · conf:low] Part-header "Findings covered" lines disagree with the coverage ledger.**

- part-01:7 claims `performance-F1..F7` (F8 is Task 2) and `security-F1..F4` (F3 is Task 15 in part 04); part-02:7 claims `perceived-quality-F6 (via variant deletion)`, but PQ-F6 is the `archive/README.md` link finding (perceived-quality audit line 60) that the index says C5 shares and the ledger covers only through docs-F4/Task 14.
- Recommendation: reconcile the headers with the ledger (or mark them non-authoritative). The ledger itself is correct by count and uniqueness.

**[M6 · conf:low] Task 15 does not assert the shipped sets it is meant to document.**

- Task 10's interface says the tracked `5.2/dist` set (`z52.html, z52.css, z52.min.css, z52.js`) is handed to Task 15, but Task 15 only checks `src/`, `tests/`, `src/z52.jade`, versions and "generated". `5.2/README.md:50,52` currently list `z52.min.css` and `z52.min.js`; after Task 10 deletes `z52.min.js` the README can still list it and Task 15 passes.
- Recommendation: add checks that the READMEs list no deleted file (`z52local.html`, `z52.min.html`, `z52.min.js`, `z52.css.map`) and no Jade port.

## LOW

**[L1 · conf:high] Part 01's "same JS body" interface has no later consumer.**

- The index row and Task 4 produce the `5.1/z51.html` / `5.1/z51-standalone.html` JS-body agreement, but only Task 4 checks it; no later part consumes it. Recommendation: drop it from `Interfaces out:` or have Task 15 assert it in the README.

**[L2 · conf:high] `*.bak.*` is not gitignored in this repo, so a review backup would linger.**

- `git check-ignore docs/plans/<plan>.bak.<ts>` reports not ignored (`.gitignore` has `log`, `*.log`, `node_modules`, `tmp/`, `*.tmp`, … but no `*.bak.*`), although the review skill assumes it is. Task 17's "docs/plans holds only live plans" and its `git ls-files` count would not see an untracked backup. This run kept its backups in the approved temp dir instead.
- Recommendation: add `*.bak.*` to `.gitignore` (root file → Re-cluster) or have Task 17 also clear untracked backups.

## Pending (batched — severity:LOW, confidence:low)

**[L3 · conf:low] The kept `5.2/dist` set keeps `z52.min.css` while deleting `z52.min.js`.**

- Neither is referenced by `z52.html` after Task 2; Task 10's Verification says `z52.min.js` stays available on demand through `minify:js`, which applies equally to `minify:css`. Recommendation: pick one policy (keep both or delete both) and state it. 1 batched.

## Section 9 — Fixes

1. **Scope Task 8's dangling-reference grep away from the plan set.** The criterion counts the plan set itself once committed.
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c1-part-02-single-source.md`
   - Section: `### Task 8` → Acceptance bullet 3
   - Change: replace `git grep -c -F 'z51-jade' -- .` with `git grep -c -F 'z51-jade' -- . ':(exclude)docs/plans' ':(exclude)docs/reviews'`
   - Verify: `Select-String -Path docs/plans/20261218-html-app-fix-c1-part-02-single-source.md -Pattern 'exclude'`
2. **Re-measure Task 18's archive total at the current HEAD.** The pre-state is 10 and the post-move total is 14, not 11.
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c1-part-05-docs-housekeeping.md`
   - Section: `### Task 18` → Acceptance bullet 2 and Verification
   - Change: `= 11` → `= 14` with `(pre-state: 10 at af524b5 on 2026-12-19; 7 at the plan's 567f4d9 anchor)`, and `Expected: `0`, `11`` → `Expected: `0`, `14``
   - Verify: `Select-String -Path docs/plans/20261218-html-app-fix-c1-part-05-docs-housekeeping.md -Pattern '= 14'`
3. **Align Task 14's Verification expected values with its bullet order.**
   - Confidence: high
   - File: `docs/plans/20261218-html-app-fix-c1-part-04-version-inventory.md`
   - Section: `### Task 14` → Verification
   - Change: `Expected: empty, empty, empty, 1, ≥1, ≥1` → `Expected: empty, empty, 1, empty, ≥1, ≥1` ("in bullet order")
   - Verify: `Select-String -Path docs/plans/20261218-html-app-fix-c1-part-04-version-inventory.md -Pattern 'in bullet order'`

## Fix review

Resolution table (all findings; evidence is the entry's Verify command plus the semantic probe):

| id | disposition | evidence |
|---|---|---|
| H1 | applied | `(git ls-files docs/archive/reviews).Count` = 10 at af524b5; artifact now reads `= 14` / `0, 14` |
| H2 | applied | `git grep -c -F 'z51-jade' -- . ':(exclude)docs/plans' ':(exclude)docs/reviews'` → `5.1/package.json:1`; artifact line carries both exclusions |
| H3 | surfaced | needs a decision (comment out vs CDN); no edit |
| M1 | applied | `Select-String ... part-04 ... -Pattern 'in bullet order'` → `Expected: empty, empty, 1, empty, ≥1, ≥1` |
| M2 | surfaced | recommendation inline |
| M3 | surfaced | recommendation inline |
| M4 | surfaced | recommendation inline (H1 carries the one affected value) |
| M5 | surfaced | recommendation inline |
| M6 | surfaced | recommendation inline |
| L1 | surfaced | recommendation inline |
| L2 | surfaced | recommendation inline |
| L3 | surfaced (batched) | recommendation inline |

Read-back evidence (paste):
- part-02:17: `no dangling reference: git grep -c -F 'z51-jade' -- . ':(exclude)docs/plans' ':(exclude)docs/reviews' = no output. (pre-state: 1 at 567f4d9 on 2026-12-19, in 5.1/package.json; the plan set and review artifacts are excluded because they name the file)`
- part-05:26-27: `archive grows by exactly four: (git ls-files docs/archive/reviews).Count = 14. (pre-state: 10 at af524b5 on 2026-12-19; 7 at the plan's 567f4d9 anchor)` / `Verification: the two commands → Expected: 0, 14.`
- part-04:33: `Verification: the six commands, in bullet order → Expected: empty, empty, 1, empty, ≥1, ≥1.`

Re-review of the fix delta: the three edits change only an expected total, an expected sequence and a pathspec; no task order, file ownership or interface is affected, and the scoped grep preserves the pre-state. No new issues introduced.

12 findings (3 applied, 9 surfaced)
