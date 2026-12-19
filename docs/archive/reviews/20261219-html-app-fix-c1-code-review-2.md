# Code Review — html-app-fix-c1 merge resolution (focused delta)

**Target:** branch `html-app-fix-c1` @ `b4e28f2` (merge of `master` `dc2a7ef` into the branch), worktree `.worktrees/html-app-fix-c1`
**Source:** subagent
**Diff source:** range `7d46c67..b4e28f2` (delta re-review: master merge + conflict resolution + archive link fix)
**Plan:** `docs/plans/20261218-html-app-fix-c1-index.md` (resolved from the main checkout; the plan set is untracked in the worktree)
**Slug note:** `bin/skills.py` is not installed on this machine, so `review-path` could not run; the `-2` suffix follows the collision rule against the prior artifact `20261219-html-app-fix-c1-code-review.md`.
**Review status:** complete
**Axes recorded:** correctness, edge cases, style, security, performance, tests, spec fidelity, plan coverage, verification scope, text integrity
**Spec axis outcome:** pass (merge resolution and link fix match the plan's intent; no scope creep)
**Completeness score:** 9/10

## Scope

This is a second pass over a small delta only, after the prior review
(`20261219-html-app-fix-c1-code-review.md`). The delta:

1. `master` (`dc2a7ef`) merged into the branch at `b4e28f2`; conflicts in
   `5.2/src/z52.js` and `5.2/dist/z52.js` resolved.
2. `archive/index.html`'s 5.2 link changed from `5.2/dist/z52.html` to
   `../5.2/dist/z52.html`.

Everything else was out of scope. Read-only run: nothing was merged, pushed,
committed or edited in the branch.

## Independent re-runs (the requested checks)

| check | command | result |
|---|---|---|
| merge-tree | `git merge-tree --write-tree master HEAD` | exit 0 (tree `2f5afa40`) |
| body-scoped scrollTop | `git grep -c -F "$('body').scrollTop()" HEAD -- 5.2/src/z52.js 5.2/dist/z52.js` | 0 matches in both |
| window-scoped scrollTop | `git grep -c -F "$(window).scrollTop()" HEAD -- ...` | 2 in src, 2 in dist |
| href resolves | `Test-Path` of `archive/../5.2/dist/z52.html` | True |
| check-dist | `node 5.2/tests/check-dist.js` | exit 0 — `check-dist: 5.2 dist mirrors src` |
| Task 20 parity probe | the plan's python one-liner (part-06 line 16) | `30 30 missing: 0 []` (Expected) |
| src == dist | `git diff --quiet HEAD:5.2/src/z52.js HEAD:5.2/dist/z52.js` | exit 0 |
| syntax | `node --check` on src and dist | 0, 0 |

## Merge resolution analysis

`git diff HEAD^1 HEAD -- 5.2/src/z52.js` contains exactly two hunks, both
`$('body').scrollTop()` -> `$(window).scrollTop()` (sticky handler and
progress bar). That is precisely master's `5b4d426` fix and nothing else, so
master's fix was fully carried in.

`git diff HEAD^2 HEAD -- 5.2/src/z52.js` shows the branch's rewrite intact on
top of master: outer IIFE, `mainTop`/`headerHeight` caching, and per-handler
`requestAnimationFrame` coalescing (`stickyScheduled`, `progressScheduled`).
Both rAF callbacks read `$(window).scrollTop()`; no `body` scoped read
survives. The dist file is byte-identical to src.

No conflict markers: `git grep -E '^(<<<<<<<|>>>>>>>)'` = 0 (`=======` hits are
Markdown heading underlines).

## Nothing from master dropped

- `z52.js` (src + dist): master's only change since the merge-base was the
  body->window swap; it is present (see above).
- `archive/README.md` (auto-merged): the merged tree equals the union of both
  sides. The branch had made the same `](archive/...` -> relative-link fixes
  that master made, so the merged diff vs master is smaller than the original
  branch diff (9/3 vs 18/12 lines) with no hunk lost. Post-merge checks:
  `](archive/` = 0, `Latest Version:  6.0` = 1, 5.3 stub text present.
- All other files: the file sets of `master..HEAD` and
  `merge-base..7d46c67` are identical (42 files), and per-file numstat differs
  only for `archive/README.md` (explained above). No file appears in one set
  and not the other.
- `archive/index.html`: master never touched it since the merge-base, so the
  merged content is the branch's work plus the one-line link fix; nothing from
  master could be dropped there.

## Prior findings re-checked

- **M1** (branch predates master's 5.2 scroll fix; merge conflicts on those
  lines) — **resolved.** Merged, resolved to `window` while keeping rAF and
  the caching.
- **M2** (archive/index.html 5.2 entry is a dead link) — **resolved.** The
  href is now `../5.2/dist/z52.html`, matching the neighbouring
  `../5.1/z51.html`, and `Test-Path` is True.
- **L1** (`5.2/README.md` `src/z52.jade` criterion), **L2** (`5.1/README.md`
  min.css), **L3** (sibling archive pages' plaintext `http://` refs / MathJax
  CDN), **L4** (v6 self-referential `@theme` aliases) — **unchanged.** None of
  their files were touched by the merge (`git diff 7d46c67 HEAD --name-only`
  = `5.2/src/z52.js`, `5.2/dist/z52.js`, `archive/index.html`), so none is
  worse. L3 remains open for the archive snapshots (not `archive/index.html`).

## Plan coverage

| commit | subject | task # | verdict |
|---|---|---|---|
| b4e28f2 | Merge branch 'master' into html-app-fix-c1 | — (merge/bookkeeping) | clean — brings master in; conflicts resolved correctly; archive 5.2 link fixed |

The merge commit is bookkeeping, not a plan unit; the plan tasks were covered by
the pre-merge commits already reviewed in `...code-review.md`.

## Dispositions

Read-only: no fix was applied. The two prior MEDIUM items are now closed by the
delta. The four LOW items still stand and are untouched by this merge.
