# Code Review — docs/plans/20261219-html-app-color-literal-guard.md

**Target:** feat/20261219-html-app-color-literal-guard (merged state, worktree)
**Source:** session
**Diff source:** range f7d4d70..HEAD
**Plan:** docs/plans/20261219-html-app-color-literal-guard.md
**Review status:** complete
**Axes recorded:** correctness, edge cases, style, security, performance, tests, spec fidelity, verification scope, text integrity, plan coverage
**Completeness score:** 9/10
**Spec axis:** pass

## Summary

One commit (`976d65e`) implements the color-literal guard plan: `v6/scripts/check-color-literals.mjs` (pure scanner + CLI), 12 unit tests, the `check:literals` npm script wired into `verify`, one README bullet, and the plan's acceptance boxes ticked. The implementation follows the plan's rules 1-9 and the sibling `check-token-refs.mjs` style. On the merged state the guard is clean on the real tree (12 files scanned: 9 styles + 3 pug), the 12 new tests pass, and the full unit suite passes (72/72). No HIGH or MEDIUM findings. Three LOW observations are batched below.

## HIGH

None.

## MEDIUM

None.

## LOW

**[L1 · conf:low] Named color keywords bypass the guard.**
`colorPattern` detects only hex, `rgb()`/`rgba()` and `hsl()`/`hsla()`, but the plan's Goal says "so a color can never bypass the three-tier token system". `color: white;` (or `red`, `black`, …) passes unflagged. This is a plan-scope limitation (rule 4 defines the exact pattern), not an implementation error; whether to add a named-color list is a design decision, hence low confidence on the remedy.
Evidence: probe `collectColorLiterals('color: white;', 'css')` => `[]`, `collectColorLiterals('color: black;', 'css')` => `[]`, while `collectColorLiterals('color: #fff;', 'css')` => `['#fff']`.
Disposition: pending (batched).

**[L2 · conf:low] False-positive classes wider than the one documented in the header.**
The header documents only `url(#fff)`. Quoted strings in declaration values and prose in non-reference Pug attributes are also reported: `content: "#fff";` => `#fff`; `a(href="#fade", title="Go to #fade section")` => `#fade`. Per plan rule 9 these attributes are intentionally scanned, so this is a documentation/scope question (document the classes, or exempt `title`/`alt`/quoted strings) rather than a clear defect.
Evidence: probe `".a { content: \"#fff\"; }" => ["#fff"]`, `"a(href=\"#fade\", title=\"Go to #fade section\")" => ["#fade"]`. The documented case holds: `".a { background: url(#fff); }" => ["#fff"]`.
Disposition: pending (batched).

**[L3 · conf:low] Two behaviours have no pinning test.**
The comment in `pugAttributeLiterals` motivates the blanking step with `li: a(href="#fade")`, and the header documents `url(#fff)` as a known false positive; neither is covered by a test (tests (a)-(l) match the plan's matrix exactly). A regression in blanking or in the documented behaviour would not be caught. Which extra case to add is a judgment call, hence low confidence.
Evidence: `v6/test/unit/check-color-literals.test.mjs` has no `li:` or `url(` case; probe `"li: a(href=\"#fade\")" => []` (correct) and `".a { background: url(#fff); }" => ["#fff"]` (documented) confirm current behaviour.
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
| 976d65e | feat: add color-literal guard - docs/plans/20261219-html-app-color-literal-guard.md | 1-4 | clean |

Task map: Task 1 => `v6/scripts/check-color-literals.mjs`; Task 2 => `v6/test/unit/check-color-literals.test.mjs`; Task 3 => `v6/package.json`; Task 4 => `v6/README.md`; the plan file itself is the resolved-plan bookkeeping path. All four tasks have commits, all touched files are in scope, and the subject names the resolved plan.

## Checks

- `node --test "test/unit/*.test.mjs"` => `tests 72 / pass 72 / fail 0`, exit 0.
- `node --test test/unit/check-color-literals.test.mjs` => `tests 12 / pass 12 / fail 0`, exit 0 (subset of the suite above).
- `node scripts/check-color-literals.mjs` (cwd `v6/`) => `check-color-literals: 12 files scanned; no raw color literals`, exit 0.
- `node scripts/check-token-refs.mjs` => `82 references across 12 files; no undefined references`, exit 0.
- `node scripts/check-import-case.mjs` => `20 imports across 32 files; no case mismatches`, exit 0.
- `node scripts/check-token-parity.mjs` => `30 theme tokens x 2 themes, 8 density tokens x 3 densities; no gaps`, exit 0.
- `node scripts/check-dist.mjs` => `dist and generated artifacts are current`, exit 0.
- `git diff --check f7d4d70..HEAD` => clean (no whitespace errors).
- Lint/typecheck: **not run** — `node_modules` is absent from this checkout, so `stylelint`, `tsc`, `html-validate`, `pug-lint` and the Tailwind CLI are unavailable (`check-tailwind` fails with `MODULE_NOT_FOUND` for `@tailwindcss/cli`, an environment gap, not a code defect). The plan's acceptance list does not include lint, and the guard/tests use Node built-ins only.
