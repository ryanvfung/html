# C1 fix plan — Part 05: Docs housekeeping

**Set:** `docs/plans/20261218-html-app-fix-c1-index.md`
**Part:** 05 of 6
**Tasks:** 17–19

**File scope:** `docs/plans/*.bak.*`, `docs/reviews/20261108-*`, `docs/archive/reviews/`, `.csscomb.json`, `5.2/src/.scss-lint.yml`. Findings covered: docs-F8, docs-F12, quality-F7, quality-F8, quality-R7.

### Task 17: Remove the superseded plan checkpoint chain

**Files:** Delete `docs/plans/20261108-pyrocarbon-v6-plan.md.bak.20261112-230716`, `docs/plans/20261108-pyrocarbon-v6-plan.md.bak.20261112-233331-checkpoint2`, `docs/plans/20261108-pyrocarbon-v6-plan.md.bak.20261112-234304-checkpoint3`.
**Interfaces:** Produces: `docs/plans/` holds only live plans.
**Delegable:** yes
**Acceptance:**
- [ ] backups gone: `(git ls-files 'docs/plans/*.bak.*').Count` = 0. (pre-state: 3 at 567f4d9 on 2026-12-19)
- [ ] archived plan preserved: `Test-Path docs/archive/plans/20261108-pyrocarbon-v6-plan.md` = True (preservation). (pre-state: True at 567f4d9 on 2026-12-19)
**Verification:** the two commands → Expected: `0`, `True`. Git history keeps every intermediate state.

### Task 18: File the completed plan's reviews with the rest of its review trail

**Files:** Move `docs/reviews/20261108-cross-A-on-B.md`, `docs/reviews/20261108-cross-B-on-A.md`, `docs/reviews/20261108-plan-review-A.md`, `docs/reviews/20261108-plan-review-B.md` → `docs/archive/reviews/` (same names).
**Interfaces:** Produces: one review folder for the completed plan.
**Delegable:** yes
**Acceptance:**
- [ ] active folder emptied: `(git ls-files docs/reviews).Count` = 0. (pre-state: 4 at 567f4d9 on 2026-12-19)
- [ ] the four files landed in the archive: `(git ls-files 'docs/archive/reviews/20261108-*').Count` = 4. (pre-state: 0 at 567f4d9 on 2026-12-19; scoped to the named files, because the unscoped folder total was 13 at bf8fcc3 and moves with every bookkeeping close)
**Verification:** the two commands → Expected: `0`, `4`. Use `git mv` so history follows the files. If any untracked `docs/plans/*.bak.*` exist, delete them too (`.bak.*` is not gitignored — see the index Re-cluster request).

### Task 19: Delete the dead tool configs

**Files:** Delete `.csscomb.json`, `5.2/src/.scss-lint.yml`.
**Interfaces:** Produces: no lint config without a runner.
**Delegable:** yes
**Acceptance:**
- [ ] configs gone: `Test-Path .csscomb.json; Test-Path 5.2/src/.scss-lint.yml` = False, False. (pre-state: True, True at 567f4d9 on 2026-12-19)
- [ ] no script consumed them: `git grep -c -F 'csscomb' -- 5.2/package.json v6/package.json` = no output. (pre-state: 0 at 567f4d9 on 2026-12-19)
**Verification:** the two commands → Expected: `False False`, empty. If a consumer is ever added, restore the config from git history instead of keeping an unused one.
