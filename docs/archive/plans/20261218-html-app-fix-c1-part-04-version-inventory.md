# C1 fix plan — Part 04: Version inventory, READMEs, migration notes

**Set:** `docs/plans/20261218-html-app-fix-c1-index.md`
**Part:** 04 of 6
**Tasks:** 13–16

**File scope:** `README.md`, `archive/README.md`, `5.1/README.md`, `5.2/README.md`, `docs/designs/20261101-pyrocarbon-v6-design.md`, `v6/README.md`. Findings covered: docs-F1..F6, docs-F10, architecture-F2, perceived-quality-F2, perceived-quality-F11, perceived-quality-F8 (mitigated), ai-generated-F6, quality-F11, architecture-R1. These tasks depend on the shipped sets settled by Parts 01–03.

### Task 13: Root README — turn the "latest version" claim into a version index

**Files:** Modify `README.md`.
**Interfaces:** Consumes the 5.2 shipped set (Task 10) and the 5.3 removal (Task 12). Produces: one authoritative pointer table.
**Delegable:** yes
**Acceptance:**
- [ ] stale latest claim gone: `git grep -c -F 'Latest Version' -- README.md` = no output and `git grep -c -F 'October 2015' -- README.md` = no output. (pre-state: 1 and 1 at 567f4d9 on 2026-12-19)
- [ ] v6 named current: `git grep -c -F 'v6' -- README.md` ≥ 1. (pre-state: 0 at 567f4d9 on 2026-12-19)
- [ ] 5.3 recorded as unreleased: `git grep -c -F '5.3' -- README.md` ≥ 1. (pre-state: 0 at 567f4d9 on 2026-12-19)
- [ ] relative links only: `git grep -n -E '\]\(/' -- README.md` = no output. (pre-state: 1 line, `[5.2](/5.2)`, at 567f4d9 on 2026-12-19)
**Verification:** the four commands → Expected: empty, empty, `≥1`, `≥1`, empty. Table: v6 (current) / 5.2 / 5.1 (legacy) / 5.3 (unreleased stub, no folder).

### Task 14: archive README and version log — relative links, current log, 5.3 stub, migration note

**Files:** Modify `archive/README.md`.
**Interfaces:** Consumes the `archive/index.html` log from Task 7 and the 5.3 removal (Task 12). Produces: the archive's version history is the single migration entry point for 5.x users.
**Delegable:** yes
**Acceptance:**
- [ ] links relative: `git grep -c -F '](archive/' -- archive/README.md` = no output. (pre-state: 9 at 567f4d9 on 2026-12-19)
- [ ] log current: `git grep -c -F 'Latest Version:  4.0' -- archive/README.md` = no output. (pre-state: 1 at 567f4d9 on 2026-12-19)
- [ ] log value current: `git grep -c -F 'Latest Version:  6.0' -- archive/README.md` = 1. (pre-state: 0 at 567f4d9 on 2026-12-19)
- [ ] "present" retired: `git grep -c -F 'April 2014 - present' -- archive/README.md` = no output. (pre-state: 1 at 567f4d9 on 2026-12-19)
- [ ] 5.3 stub recorded: `git grep -c -F '5.3' -- archive/README.md` ≥ 1. (pre-state: 0 at 567f4d9 on 2026-12-19)
- [ ] migration pointer: `git grep -c -F 'v6/README.md' -- archive/README.md` ≥ 1. (pre-state: 0 at 567f4d9 on 2026-12-19)
**Verification:** the six commands, in bullet order → Expected: empty, empty, 1, empty, `≥1`, `≥1`. The migration note summarizes: 5.x = jQuery/Bootstrap pages with a committed dist; v6 = token-driven, framework-free, `npm run build` from `v6/`. Note: `archive/README.md` is also listed under C5 (perceived-quality-F6) — apply this fix once.

### Task 15: 5.1 and 5.2 READMEs — list what actually ships

**Files:** Modify `5.1/README.md`, `5.2/README.md`.
**Interfaces:** Consumes the 5.1 shipped set (Tasks 3, 4, 6, 8, 9) and the 5.2 dist set (Task 10). Produces: both READMEs match `git ls-files`.
**Delegable:** yes
**Acceptance:**
- [ ] 5.1 lists the standalone build and the manifest: `git grep -c -F 'z51-standalone.html' -- 5.1/README.md` = 1 and `git grep -c -F 'package.json' -- 5.1/README.md` = 1. (pre-state: 0 and 0 at 567f4d9 on 2026-12-19)
- [ ] 5.2 tree shows the real layout: `git grep -c -F 'src/' -- 5.2/README.md` ≥ 1, `git grep -c -F 'tests/' -- 5.2/README.md` ≥ 1 and `git grep -c -F 'src/z52.jade' -- 5.2/README.md` = 1. (pre-state: 0, 0 and 0 at 567f4d9 on 2026-12-19)
- [ ] Bootstrap pinned: `git grep -c -F '4.0.0-alpha.4' -- 5.2/README.md` = 1. (pre-state: 0 at 567f4d9 on 2026-12-19)
- [ ] 5.1 pins jQuery (D3): `git grep -c -F 'jQuery 1.11.2' -- 5.1/README.md` = 1. (pre-state: 0 at 567f4d9 on 2026-12-19)
- [ ] 5.2 pins jQuery (D3): `git grep -c -F 'jQuery 3.0.0' -- 5.2/README.md` = 1. (pre-state: 0 at 567f4d9 on 2026-12-19)
- [ ] 5.2 marks dist generated: `git grep -c -F 'generated' -- 5.2/README.md` ≥ 1. (pre-state: 0 at 567f4d9 on 2026-12-19)
- [ ] 5.2 lists no deleted artifact: `git grep -c -F 'z52.min.js' -- 5.2/README.md` = no output and `git grep -c -F 'z52.min.html' -- 5.2/README.md` = no output (the kept tracked set is `z52.html, z52.css, z52.min.css, z52.js`). (pre-state: 1 and 1 at 567f4d9 on 2026-12-19)
**Verification:** the seven command groups → Expected: `1/1`, `≥1/≥1/1`, `1`, `1`, `1`, `≥1`, `empty/empty`.

### Task 16: `/v5.2/` naming drift in the v6 design record

**Files:** Modify `docs/designs/20261101-pyrocarbon-v6-design.md`, `v6/README.md`.
**Interfaces:** Produces: one naming scheme (`5.2/`) across the v6 docs.
**Delegable:** yes
**Acceptance:**
- [ ] design doc standardised: `git grep -c -F 'v5.2/' -- docs/designs/20261101-pyrocarbon-v6-design.md` = no output. (pre-state: 4 at 567f4d9 on 2026-12-19)
- [ ] v6 README standardised: `git grep -n -F 'previous majors are never touched' -- v6/README.md` prints one line reading "(`5.2/` retained)" with no leading slash before `5.2/`. (pre-state: the line reads "(`/5.2/` retained)" at 567f4d9 on 2026-12-19)
**Verification:** the two commands → Expected: empty output twice (`5.2/` is the folder that exists).
