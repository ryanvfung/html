# Archive Duplicate Cleanup Implementation Plan

**Goal:** Remove the byte-identical duplicate blobs kept in `archive/` (audit finding quality-F9 / refactor candidate quality-R6): delete the redundant `.dwt.html` copies that shadow their `.html` siblings, and collapse the `z33.css` / `z34p.css` duplicate to a single CSS source, without breaking any archive link.
**Architecture:** Archive-only, no code paths. Every duplicate is a second name for an artifact that is already referenced under its first name: the `.dwt.html` copies are Dreamweaver-template copies of pages that `archive/README.md` and `archive/index.html` link as `.html`, so their deletion changes no reference. For the CSS pair, `z33.css` serves the two distinct pages (`z33.html`, `z33.dwt.html`) while `z34p.css` serves the identical `z34p` pair (one of which is deleted here); `z34p.css` becomes a one-line `@import url("z33.css");` alias so both `<link>` targets stay valid while only one rule body remains.
**Spec:** prompt-only (audit cluster C7 from `docs/audits/20261218-html-app-audit-run/findings.json`: finding quality-F9, refactor quality-R6)
**Assumptions:**
- `.dwt.html` files are Dreamweaver template copies; the `.html` siblings are the referenced artifacts (verified: no tracked file outside `archive/` references a `.dwt.html`, and `archive/README.md` + `archive/index.html` link only `.html`).
- `z33.css` is the canonical CSS: it is linked by two pages with distinct content, whereas `z34p.css` is linked by the identical `z34p` pair.
- `archive/1.0/z10-simple.dwt.html` is the same byte-identical duplication but is not in C7's owned files → listed under "Re-cluster requests", not edited here.
- The `archive/3.3/z33.dwt.html` copy is **not** a duplicate (38 insertions / 31 deletions vs `z33.html` — Dreamweaver template markup) and is kept.
**Size check:** ~2 tasks / ~9 files → single plan (noise floor: ≤ 3 tasks; 8 deletions + 1 CSS alias)

**Global Constraints:**
- Historical archive: no content rewrites. Only whole-file deletions and the one-line CSS alias are in scope.
- Touch only C7-owned files: the 8 `.dwt.html` deletions and `archive/3.3/z34p.css`. Anything else → "Re-cluster requests".
- Commit format (orchestrator commits): `<verb>: <summary> - docs/plans/20261218-html-app-fix-c7.md`.

---

### Task 1: Delete the duplicate `.dwt.html` archive copies

**Files:**
- Delete: `archive/1.0/z10.dwt.html`
- Delete: `archive/2.0/z20.dwt.html`
- Delete: `archive/2.1/z21.dwt.html`
- Delete: `archive/3.0/z30.dwt.html`
- Delete: `archive/3.1/z31-pyro.dwt.html`
- Delete: `archive/3.3/z33s.dwt.html`
- Delete: `archive/3.3/z34p.dwt.html`
- Delete: `archive/3.3/z34ps.dwt.html`

**Interfaces:** Consumes: none. Produces: none (the `.html` siblings and their links are unchanged).
**Delegable:** yes

**Acceptance:**
- [x] All 8 duplicate paths are gone: `@('archive/1.0/z10.dwt.html','archive/2.0/z20.dwt.html','archive/2.1/z21.dwt.html','archive/3.0/z30.dwt.html','archive/3.1/z31-pyro.dwt.html','archive/3.3/z33s.dwt.html','archive/3.3/z34p.dwt.html','archive/3.3/z34ps.dwt.html') | Where-Object { Test-Path $_ } | Measure-Object` → `Count: 0` (pre-state: `Count: 8` at bf8fcc3 on 2026-12-19)
- [x] `archive/` holds 55 files: `(Get-ChildItem archive -Recurse -File | Measure-Object).Count` → `55` (pre-state: `63` at bf8fcc3 on 2026-12-19)
- [x] Remaining duplicate MD5 groups drop from 10 to 2 after this task (the `z10-simple` pair, deferred by re-cluster, and the `z33.css`/`z34p.css` pair Task 2 collapses; Task 2's Verification asserts the final `1`): `(Get-ChildItem archive -Recurse -File | Get-FileHash -Algorithm MD5 | Group-Object Hash | Where-Object Count -gt 1 | Measure-Object).Count` → `2` (pre-state: `10` at bf8fcc3 on 2026-12-19)
- [x] Regression guard — archive index links resolve exactly as before: 13 of 14 relative `href` targets exist (`z51` was already dangling): `$hrefs = [regex]::Matches((Get-Content archive\index.html -Raw), "href='([^']+)'") | ForEach-Object { $_.Groups[1].Value } | Where-Object { $_ -notmatch '^(https?:|#|mailto:)' }; "total=$($hrefs.Count) resolved=$(($hrefs | Where-Object { Test-Path (Join-Path 'archive' $_) }).Count)"` → `total=14 resolved=13` (pre-state: `total=14 resolved=13` at bf8fcc3 on 2026-12-19 — must stay green)

**Verification:** `git status --short -- archive` → Expected: exactly the 8 paths above shown as deleted (` D` after a plain remove; `D ` if `git rm` staged them), nothing else under `archive/`; and the Acceptance commands above print `0`, `55`, `2`, `total=14 resolved=13` (Task 2 then drops the MD5 group count to `1`).

---

### Task 2: Collapse the `z33.css` / `z34p.css` duplicate to one CSS source

**Files:**
- Modify: `archive/3.3/z34p.css` (replace the 5,937-byte rule body with the one line `@import url("z33.css");`)

**Interfaces:** Consumes: `archive/3.3/z33.css` (canonical rules, unchanged). Produces: `archive/3.3/z34p.css` remains a valid stylesheet target for `archive/3.3/z34p.html`'s `<link href="z34p.css">`.
**Delegable:** yes

**Acceptance:**
- [x] `z34p.css` is a one-line alias: `(Get-Item archive/3.3/z34p.css).Length` → `< 100` (pre-state: `5937` at bf8fcc3 on 2026-12-19)
- [x] The alias points at the canonical file: `(Select-String -Path archive/3.3/z34p.css -Pattern '@import url\("z33\.css"\);' | Measure-Object).Count` → `1` (pre-state: `0` at bf8fcc3 on 2026-12-19)
- [x] Regression guard — both link targets still exist: `Test-Path archive/3.3/z33.css, archive/3.3/z34p.css` → `True True` (pre-state: `True True` at bf8fcc3 on 2026-12-19 — must stay green)

**Verification:** `Get-Content archive/3.3/z34p.css` → Expected: exactly `@import url("z33.css");`; and `(Get-ChildItem archive -Recurse -File | Get-FileHash -Algorithm MD5 | Group-Object Hash | Where-Object Count -gt 1 | Measure-Object).Count` → Expected: `1` (only the deferred `z10-simple` pair).

---

## Re-cluster requests (outside C7's owned files — not edited by this plan)

| File | Why |
|---|---|
| `archive/1.0/z10-simple.dwt.html` | Byte-identical to `archive/1.0/z10-simple.html` (same duplication as Task 1) but not in C7's owned files. |
| `archive/README.md` | quality-F9's recommendation asks to record the `.dwt.html` → `.html` alias note there; this file is owned by cluster C5 (its lines 72–130). |
| `archive/3.3/z34p.html` | Only needed if a reviewer prefers deleting `z34p.css` outright over the `@import` alias: its 1-line `<link>` would then need repointing at `z33.css`. |

## Review Focus

- Task 2's alias choice: `@import` keeps every link valid with zero out-of-cluster edits; hard deletion would be simpler but needs `z34p.html` (re-cluster).
- Task 1 deletes only the 8 pairs inside C7; the remaining `z10-simple` pair keeps the duplicate-group count at 1 by design.
