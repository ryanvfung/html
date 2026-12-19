# C1 fix plan (html_app audit 20261218) — Index

**Goal:** Resolve cluster C1 of `docs/audits/20261218-html-app-audit.md` (57 findings, 14 refactor candidates, max severity HIGH): make the legacy 5.1/5.2/archive pages load over HTTPS without dead or machine-local assets, stop the render-blocking head, collapse each template to one source of truth, repair the 5.2 harness, retire the phantom 5.3, correct the version inventory and READMEs, clean the docs tree, and complete the v6 Tailwind token track. Every finding is fixed, validated, or deferred with a stated reason.

**Architecture:** Six parts split on responsibility seams, executed in order: (01) legacy page hardening, (02) one source of truth per template, (03) harness + phantom version, (04) version inventory and READMEs, (05) docs housekeeping, (06) v6 token track. Parts 01–03 touch runtime artifacts; 04–06 are docs and token metadata. No task edits a file outside the C1-owned set (see Re-cluster requests).

**Spec:** audit-derived — no design doc covers this fix. Seed: `docs/audits/20261218-html-app-audit.md` § Fix-plan orchestration (C1 row) and `docs/audits/20261218-html-app-audit-run/findings.json` (finding_ids + refactor_ids listed by `fix_clusters.py`).

**Assumptions:**
- 5.3 is unreleased and superseded by v6 (evidence: `5.3/` holds only `package.json`; every script points at nonexistent `src/z53.*` / `dist/z53.*`) → deleting the manifest is safe and reversible through git history.
- No toolchain is installed: `Test-Path 5.2/node_modules` = False and `Test-Path v6/node_modules` = False at 567f4d9 → `5.2/dist/*` edits are hand-applied mirrors of `src/` and are gated by static agreement checks, not by `npm run make`.
- `archive/README.md` is listed by both C1 (docs-F4) and C5 (perceived-quality-F6) → the relative-link + version-log fix is one change; C5 must not re-apply it.
- Interpretation of "cluster-owned files": new files created under a directory the cluster already owns (`5.1/`, `5.2/dist/`, `5.2/tests/`, `docs/plans/`, `docs/reviews/`) are in-cluster; new files at the repo root or in a brand-new directory (`CHANGELOG.md`, `docs/adr/`) are Re-cluster requests.
- SRI hashes for the 2 remaining 5.1 CDN scripts (jQuery 1.11.2, jquery-scrollTo 1.4.14) require fetching the remote files (network) → deferred; metric: remote 5.1 scripts without `integrity=` (pre-state 3 → post-fix 2, asserted by Task 3). The Google Fonts stylesheet is excluded because its CSS varies by user agent, so no stable hash exists. Hashes are never invented.
- `5.1/z51.html` is declared canonical over the Jade port because no Jade toolchain exists and the shipped file is the drifted one.
- The plan itself is not committed by this run: six plan-writing runs execute in parallel and would race the git index; the orchestrator commits each plan.
- Deferred (file-based): docs-F9 (`docs/adr/`), the `CHANGELOG.md` variant of docs-F5/perceived-quality-F8, architecture-F6 (boilerplate pages), architecture-F9 (token consumption or `v6/dist` rebuild) — each needs a file outside C1, see Re-cluster requests.
- Deferred (refactor): architecture-R4 shared data-attribute init and performance-R3 workspace-level build config — legacy templates are frozen and no harness proves behaviour changes; justified by the duplicated nav/scroll code (2 copies in `5.1/z51.js`, 1 in `5.2/src/z52.js`) and 2 remaining `package.json` copies after 5.3 removal.

**Size check:** ~20 tasks / ~45 files → split into 6 parts (basis: responsibility-seam)

## Global Constraints
- Commit format: `<verb>: <summary> - docs/plans/20261218-html-app-fix-c1-index.md` (the index path is the plan-set token).
- PowerShell-native commands only; use `git grep` / `git ls-files` / `Test-Path` / `Get-Content` (no ripgrep, no bash-isms).
- Exception: read-only Python one-liners are allowed where PowerShell has no concise equivalent (the Task 20 parity check); they must never write files.
- All commands run from the repo root: `C:\Users\Ryan\Documents\dev\html\html_app`.
- Never hand-edit `v6/dist/*`; regenerate with `npm run build` (out of cluster — see Re-cluster requests).
- Deletions are `git rm` (tracked) and must be the task's own declared files only.
- No new external dependency is installed by any task; `npm install` is a prerequisite for any build step and is not run.
- Pre-state values are anchored at 567f4d9 on 2026-12-19; HEAD has since moved (af524b5 → bf8fcc3, docs/bookkeeping only for plan-relevant paths), so re-run a probe before trusting an annotation, and prefer criteria scoped to named files over whole-tree totals.

## Review Focus
- Every http:// invariant excludes `xmlns=` / DOCTYPE URLs — criteria grep the specific hosts, never bare `http://`.
- Hand-edited `dist/` mirrors must stay byte-identical to their `src/` counterpart where the pair exists (`5.2/src/z52.js` ↔ `5.2/dist/z52.js`).
- Several READMEs are edited by more than one task; apply them in task order and re-read before editing.
- Deletion tasks must not remove a file a later task reads: `5.2/dist/z52local.html` is only referenced by Tasks 1/2 before Task 10 deletes it.
- Acceptance values are vacuity-tested: each Expected differs from its recorded pre-state.
- Part-header "Findings covered" lines are non-authoritative; the Coverage ledger below is the source of truth for finding ownership.

## Coverage ledger (57 C1 finding ids)
Source: `fix_clusters.py` C1 `finding_ids` (57 ids). Each id appears exactly once below, with no ranges, so the count is machine-checkable: `(Get-Content docs/plans/20261218-html-app-fix-c1-index.md | Where-Object { $_ -match '^-( Task \d+| Deferred):' } | Select-String -Pattern '[a-z-]+-F[0-9]+' -AllMatches).Matches.Count` = 57 (pre-state: ledger absent → 0), and `(Get-Content docs/plans/20261218-html-app-fix-c1-index.md | Where-Object { $_ -match '^-( Task \d+| Deferred):' } | Select-String -Pattern '[a-z-]+-F[0-9]+' -AllMatches).Matches.Value | Sort-Object -Unique | Measure-Object | Select-Object -ExpandProperty Count` = 57 proves no duplicates.

- Task 2: architecture-F1, performance-F2, performance-F8, perceived-quality-F1, perceived-quality-F12, quality-F1
- Task 3: perceived-quality-F5, performance-F1, security-F1, security-F2
- Task 4: perceived-quality-F9, performance-F3, performance-F4, quality-F10
- Task 5: architecture-F5, performance-F5
- Task 6: performance-F6
- Task 7: docs-F11, perceived-quality-F10, performance-F7, security-F4
- Task 8: architecture-F4, quality-F2
- Task 9: quality-F6
- Task 10: quality-F3, quality-F12, security-F6
- Task 11: ai-generated-F3, architecture-F10, quality-F4
- Task 12: ai-generated-F4, architecture-F3, docs-F2, perceived-quality-F4, quality-F5
- Task 13: architecture-F2, docs-F1, perceived-quality-F2
- Task 14: docs-F4, docs-F5, perceived-quality-F8
- Task 15: ai-generated-F6, docs-F3, docs-F10, perceived-quality-F7, perceived-quality-F11, quality-F11, security-F3
- Task 16: docs-F6
- Task 17: docs-F8, quality-F8
- Task 18: docs-F12
- Task 19: quality-F7
- Task 20: architecture-F7
- Deferred: architecture-F6, architecture-F9, docs-F9

## Re-cluster requests (file outside C1's owned set)
- `docs/adr/` (new directory) — docs-F9 needs 2 ADR files for v6's token tiers and committed `dist/`; no ADR path exists in C1. Deferred; the rationale stays in `v6/DESIGN.md` + the archived plan until a cluster owns `docs/adr/`.
- `CHANGELOG.md` (repo root) — docs-F5 / perceived-quality-F8 recommend a changelog file; the root has only `README.md` in C1. Mitigated in-cluster by version-history + migration notes in `archive/README.md` (Task 14) and the migration pointer in `v6/README.md` (Task 16).
- `5.1/z51-boilerplate.html`, `5.2/src/z52-boilerplate.jade` (new files) — architecture-F6; deferred.
- `v6/dist/pyrocarbon.css`, `v6/dist/spec.html` (regenerated) or `v6/src/styles/*` (component consumption) — architecture-F9; any real fix must rebuild dist or consume the tokens in components, both outside C1. Deferred.
- `5.2/src/z52.scss:399` (`transition: right .3s ease`) — performance-F5's CSS half belongs to C4. Task 5 fixes the JS half only; the transform-based progress bar needs C4.
- `.gitignore` (repo root) — `*.bak.*` is not ignored, so a review backup can linger untracked in `docs/plans/`; adding the pattern is a root-file edit outside C1. Task 17 deletes any untracked backups in the meantime.

## Parts

| Part | File | Scope | Tasks | Interfaces out |
|---|---|---|---|---|
| 01 | `20261218-html-app-fix-c1-part-01-legacy-pages.md` | validate-first gate; 5.1/5.2/archive pages: HTTPS, portable paths, defer, IE tags, scroll handlers, CSS delivery | 1–7 | `5.1/z51.html` + `5.1/z51-standalone.html` carry the same HTTPS-only remote refs; `archive/index.html` log reads `Latest Version:  6.0` |
| 02 | `20261218-html-app-fix-c1-part-02-single-source.md` | 5.1 canonical HTML, menu SVG removal, 5.2 dist variants + scripts | 8–10 | tracked `5.2/dist` set = `z52.html, z52.css, z52.min.css, z52.js`; `5.1` shipped set excludes `z51-jade.jade`, `menu.svg`, `menu.min.svg` |
| 03 | `20261218-html-app-fix-c1-part-03-harness-5-3.md` | 5.2 HTML-lint test + dist guard, 5.3 phantom removal | 11–12 | `5.3/` absent from the tree |
| 04 | `20261218-html-app-fix-c1-part-04-version-inventory.md` | root README index, archive README log/links, 5.1/5.2 READMEs, `/v5.2/` naming | 13–16 | — |
| 05 | `20261218-html-app-fix-c1-part-05-docs-housekeeping.md` | plan `.bak` chain, stray reviews, dead tool configs | 17–19 | — |
| 06 | `20261218-html-app-fix-c1-part-06-v6-token-track.md` | Tailwind `@theme` parity + probe | 20 | — |
