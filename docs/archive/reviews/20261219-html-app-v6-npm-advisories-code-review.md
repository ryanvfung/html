# Code Review — fix/20261219-html-app-v6-npm-advisories

**Target:** fix/20261219-html-app-v6-npm-advisories @ a211e66 (base: master @ 262d24c)
**Source:** subagent
**Diff source:** range master..HEAD
**Plan:** docs/plans/20261219-html-app-v6-npm-advisories.md
**Repo root:** C:\Users\Ryan\Documents\dev\html\html_app (review run in worktree .worktrees\fix\20261219-html-app-v6-npm-advisories)
**Review status:** complete
**Axes recorded:** correctness, edge cases, style/consistency, security, performance, tests, verification scope, text integrity, plan coverage, spec fidelity

> Declared gap: the `skills.py` CLI referenced by the verify-code skill (`<skill_dir>/bin/skills.py`) is not installed, so `slugify` / `review-path` could not be executed. The output path grammar was applied by hand: plan basename `20261219-html-app-v6-npm-advisories.md` → slug `html-app-v6-npm-advisories` (26 chars, no truncation) → `docs/reviews/20261219-html-app-v6-npm-advisories-code-review.md`. No collision: the two existing artifacts are `-plan-review.md` and `-plan-review-2.md`.

## Summary

Completeness: 9/10. The branch is exactly what the plan describes: one commit, two files, a devDependency-only bump. Every acceptance criterion in the plan was independently re-run and reproduces. The implementer's dist-drift claim is accurate and is a pre-existing staleness, not a vite 8.4.4 effect.

## Scope check (branch diff vs master)

`git diff --name-status master...HEAD`:

| File | Status |
|---|---|
| v6/package.json | M (only line 36: `"vite": "8.3.6"` → `"8.4.4"`) |
| v6/package-lock.json | M |

Nothing else. No `dist/`, no source, no config, no script change. Exactly the plan's owned file set.

Lockfile delta, package-by-package (29 version entries changed, all in vite's subtree): `vite 8.3.6→8.4.4`, `rolldown 1.2.19→1.5.1` + all `@rolldown/binding-* 1.2.19→1.5.1`, `@rolldown/pluginutils 1.1.1→1.1.2`, `@oxc-project/types 0.156.0→0.163.0`, `postcss 8.5.32→8.5.35`, `source-map-js 1.2.2→1.3.0`, `napi-windows-process-start-time` added, and removal of the old rolox wasm-runtime transitives (`@emnapi/*`, `@napi-rs/wasm-runtime`, `@tybys/wasm-util`, `tslib`). No unrelated package moved. `npm ls vite` → `vite@8.4.4`, exit 0; `npm ls --depth=0` reports no invalid/unmet entry.

## Independently re-run acceptance evidence

All commands run from `v6/` in the worktree on Node v24.15.0 / npm 11.12.1.

| Check | Command | Expected (plan) | Observed | Verdict |
|---|---|---|---|---|
| Pin | `node -p "require('./package.json').devDependencies.vite"` | 8.4.4 | 8.4.4 | pass |
| Lockfile | `node -p "JSON.parse(fs.readFileSync('package-lock.json','utf8')).packages['node_modules/vite'].version"` | 8.4.4 | 8.4.4 | pass |
| Installed | `node -p "require('./node_modules/vite/package.json').version"` | 8.4.4 | 8.4.4 | pass |
| Audit | `npm audit --json` → `metadata.vulnerabilities` | `{"info":0,"low":0,"moderate":2,"high":0,"critical":0,"total":2}` | identical; remaining advisories are only `glob` (GHSA-c6wh-w8c3-cv3g) via `pug-lint` | pass |
| Unit | `node --test test/unit/gen-spec.test.mjs` | pass 4 / fail 0 | pass 4 / fail 0 | pass |
| Build | `npm run build` (= prebuild + `vite build` + postbuild) | exit 0 | exit 0 | pass |
| Lint | `npm run lint` (ts, css, html, pug) | clean | exit 0 | pass |

The critical vite advisory is gone from the audit report (critical 1→0, total 3→2); the pre-state `critical:1` is taken from the plan reviews' probes at 262d24c (I did not reinstall vite 8.3.6 to reproduce it).

## Dist drift judgment (independent)

Ran the full `npm run build` in the worktree, then diffed `v6/dist` against HEAD:

- Only `v6/dist/pyrocarbon.css` differs (`M`); `pyrocarbon.js`, `boilerplate.html`, `showcase.html`, `spec.html` are byte-identical.
- The CSS delta is exactly 5 insertions of the prefix `:where(body:has(.combo)) `. Stripping that prefix from the rebuilt file yields a string byte-identical to `git show HEAD:v6/dist/pyrocarbon.css` (`prefix occurrences: 5`, `stripped equals HEAD: true`).
- The prefix originates in source: `v6/src/styles/spec.scss` line 2 nests rules under `:where(body:has(.combo))`. It is a Sass/PostCSS output, not a vite-version behavior.
- The staleness predates this branch: `f78850c` (2026-12-19) added that scoping to spec.scss, while `dist/pyrocarbon.css` was last built in `4138cf1` (2026-11-13); `4138cf1` is an ancestor of `f78850c`, which is on master. At master the tracked dist already contains 0 occurrences of the prefix.

Conclusion: the implementer's claim is correct. The drift is pre-existing stale tracked output, not caused by vite 8.4.4. Dist was restored with `git checkout -- v6/dist`; the worktree ends clean (`git status --porcelain` → 0 lines).

## HIGH

None.

## MEDIUM

None.

## LOW

**[L1 · conf:high] Task 2's build gate is `npx vite build`, a strict subset of the project's `npm run build`, and dist is restored only on success.**
`npx vite build` skips prebuild/postbuild, and with `emptyOutDir: true` it deletes the three tracked HTML pages that postbuild generates. Reproduced: vite-only build → `D boilerplate.html`, `D showcase.html`, `D spec.html`, `M pyrocarbon.css`; full `npm run build` → only `M pyrocarbon.css`. The plan's paired `git checkout -- dist` repairs it, but if the build fails the restore never runs. The implementer's "vite build 0" is accurate for the narrower command; this is a verification-scope gap in the plan (carried forward from plan-review L2), not a defect in the change.
Verify: `cd v6; npx vite build; git status --short -- dist` (shows the three deletions) vs `npm run build; git status --short -- dist` (shows only the CSS modification).

## Pending (batched — severity:LOW, confidence:low)

None (the one LOW finding is confidence:high and is surfaced above).

## Plan coverage

| sha | subject | task # | verdict |
|---|---|---|---|
| a211e66 | fix: bump vite to 8.4.4 for GHSA-p4f5-76q4-ffq7 - docs/plans/20261219-html-app-v6-npm-advisories.md | Task 1 | clean |

Task mapping:

- **Task 1** (bump pin + regenerate lockfile) → a211e66; the commit touches exactly Task 1's `**Files:**` (`v6/package.json`, `v6/package-lock.json`) and nothing outside it. Clean.
- **Task 2** (verification only; `Files: Test: none`) → verification-only by design, so no commit is expected. Executed evidence re-produced independently: unit 4/4 pass, build exit 0, dist restored clean. Verified (no code scope).

No plan task is `not executed`; no commit is `plan mismatch` or `out of scope`.

## Spec fidelity

Pass. The diff implements exactly Task 1 and does nothing out of scope: exact pin `8.4.4` (no `^`/`~`), lockfile regenerated rather than hand-edited, `npm audit fix` not used, no source/config/script change.

## Pre-existing observations (not findings against this branch)

- `v6/dist/pyrocarbon.css` is stale relative to the source at master (see Dist drift judgment). Because `verify` = `build && check:dist && …`, a build dirties dist and `check:dist` then fails; this state exists on master independent of this branch, and regenerating dist is outside this plan's owned file set. Recorded as residual, deferred by scope. `npm run check:dist` on the restored tree passes (`dist and generated artifacts are current`).
- The pug-lint/glob moderate advisory remains, with the plan's recorded deferral rationale (no upstream fix; impact is dev-only local linting).

## Verdict

Pass with one LOW finding (verification-gate breadth). No HIGH/MEDIUM finding; the acceptance evidence reproduces in full and the dist-drift claim is accurate and pre-existing.
