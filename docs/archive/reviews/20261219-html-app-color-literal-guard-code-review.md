# Code Review — docs/plans/20261219-html-app-color-literal-guard.md

**Target:** feat/20261219-html-app-color-literal-guard
**Source:** session
**Diff source:** range f7d4d705886d1f56771f736451bf8f13c25f1ba8..HEAD
**Plan:** docs/plans/20261219-html-app-color-literal-guard.md
**Review status:** complete
**Axes recorded:** correctness, edge cases, style, security, performance, tests, spec fidelity, verification scope, text integrity, plan coverage
**Completeness score:** 9/10
**Spec axis:** pass

## Summary

One commit (`976d65e`) implements the color-literal guard plan: `v6/scripts/check-color-literals.mjs` (scanner + CLI), 12 unit tests, the `check:literals` npm script wired into `verify`, one README bullet, and the plan's acceptance boxes ticked. The implementation follows the plan's rules 1–9 and the sibling `check-token-refs.mjs` style; every plan acceptance item was re-run and matched. The guard is clean on the real tree (12 files scanned: 9 styles + 3 pug), the 12 new tests pass, and the full unit suite passes (72/72). No HIGH or MEDIUM findings. Three LOW observations are batched below.

## HIGH

None.

## MEDIUM

None.

## LOW

**[L1 · conf:low] Named color keywords bypass the guard.**
`colorPattern` detects only hex, `rgb()`/`rgba()` and `hsl()`/`hsla()`, but the plan's Goal says "so a color can never bypass the three-tier token system". `color: white;` (or `red`, `black`, …) passes unflagged. This is a plan-scope limitation (rule 4 defines the exact pattern), not an implementation error; whether to add a named-color list is a design decision, hence low confidence on the remedy.
Evidence: `collectColorLiterals('color: white;', 'css')` → `[]` while `collectColorLiterals('color: #fff;', 'css')` → `['#fff']`.
Disposition: pending (batched).

**[L2 · conf:low] False-positive classes wider than the one documented in the header.**
The header documents only `url(#fff)`. Quoted strings in declaration values and prose in non-reference Pug attributes are also reported: `content: "#fff";` → `#fff`; `a(href="#fade", title="Go to #fade section")` → `#fade`; `img(src="x.png", alt="logo #fff")` → `#fff`. Per plan rule 9 these attributes are intentionally scanned, so this is a documentation/scope question (document the classes, or exempt `title`/`alt`/quoted strings) rather than a clear defect.
Evidence: probe output `".a { content: \"#fff\"; }" => ["#fff"]`, `"a(href=\"#fade\", title=\"Go to #fade section\")" => ["#fade"]`, `"img(src=\"x.png\", alt=\"logo #fff\")" => ["#fff"]`.
Disposition: pending (batched).

**[L3 · conf:low] Two behaviours have no pinning test.**
The comment in `pugAttributeLiterals` motivates the blanking step with `li: a(href="#fade")`, and the header documents `url(#fff)` as a known false positive; neither is covered by a test (tests (a)–(l) match the plan's matrix exactly). A regression in blanking or in the documented behaviour would not be caught. Which extra case to add is a judgment call, hence low confidence.
Evidence: `Test-Path`/grep of `v6/test/unit/check-color-literals.test.mjs` shows no `li:` or `url(` case; probe `"li: a(href=\"#fade\")" => []` and `".a { background: url(#fff); }" => ["#fff"]` confirm current behaviour.
Disposition: pending (batched).

## Pending (batched — severity:LOW, confidence:low)

- [L1 · conf:low] Named color keywords bypass the guard (`color: white;` unflagged).
- [L2 · conf:low] Undocumented false positives: quoted strings in declaration values, prose in `title`/`alt` attributes (only `url()` is documented).
- [L3 · conf:low] No test pins the attribute-blanking case `li: a(href="#fade")` nor the documented `url(#fff)` false positive.

3 batched.

## Section 9 — Fixes

No fixes applied: no finding carries `confidence:high` (the three LOW findings are batched as `confidence:low`, and only LOW severity may be deferred). No resolution table or delta re-review is required for this run.

## Plan coverage

| sha | subject | task # | verdict |
|---|---|---|---|
| 976d65e | feat: add color-literal guard - docs/plans/20261219-html-app-color-literal-guard.md | 1–4 | clean |

Task map: Task 1 → `v6/scripts/check-color-literals.mjs`; Task 2 → `v6/test/unit/check-color-literals.test.mjs`; Task 3 → `v6/package.json`; Task 4 → `v6/README.md`; the plan file itself is the resolved-plan bookkeeping path. All four tasks have commits, all touched files are in scope, and the subject names the resolved plan.

## Checks

- `node scripts/check-color-literals.mjs` (cwd `v6/`) → `check-color-literals: 12 files scanned; no raw color literals`, exit 0.
- `node --test test/unit/check-color-literals.test.mjs` → `tests 12 / pass 12 / fail 0`, exit 0.
- `node --test "test/unit/*.test.mjs"` → `tests 72 / pass 72 / fail 0`, exit 0.
- `npm run check:literals` → summary line, exit 0; `Select-String v6/package.json 'check:literals'` → 2 matches; `Select-String v6/README.md 'check:literals'` → 1 match.
- Fixture CLI: `src/styles/bad.scss: #fff`, exit 1; bare root → `check-color-literals: ENOENT: no such file or directory, scandir '…\.tmp-review-bare\src\styles'`, exit 2.
- `git diff --check master..HEAD` → clean (no whitespace errors).
- Text integrity: no control characters in the five changed files; the only non-ASCII bytes are em dashes in prose (README, plan), consistent with the existing style.
- Lint/typecheck: **not run** — `node_modules` is absent from this checkout (and from the main checkout), so `stylelint`, `tsc`, `html-validate` and `pug-lint` are unavailable. The plan's acceptance list does not include lint, and the guard/tests use Node built-ins only.
