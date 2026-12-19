# Plan Review — docs/plans/20261219-html-app-token-parity-guard.md

**Target:** docs/plans/20261219-html-app-token-parity-guard.md
**Parts:** docs/plans/20261219-html-app-token-parity-guard.md
**Source:** session
**Apply mode:** apply
**Round:** 1 (light, in-session review)
**Base:** master @ 921cc8b (plan committed and clean at review time)
**Completeness:** 7/10

Reviewed against the real tree: `v6/src/tokens/_tokens.scss`, `v6/DESIGN.md` (§ Token philosophy, § Matrix),
`v6/scripts/gen-spec.mjs` (`stripComments` is exported and import-safe), `v6/scripts/check-token-refs.mjs`
(the permissive-charset precedent), `v6/package.json`, `v6/README.md`, `docs/designs/20261101-pyrocarbon-v6-design.md`.
The plan's pre-state was re-measured: `node --test test/unit/*.test.mjs` on this checkout gives
`pass 36 / fail 0` at node v24.15.0, `v6/node_modules` is absent, and nothing under review changed since
77e4d19 (the anchor is accurate).

## HIGH

### [H1 · conf:high] A documented variant that disappears is never a violation

`findUnknownVariants` rejects values outside `KNOWN_VARIANTS`, but nothing rejects a documented value that
has no block. If the `[data-theme="dark"]` block is deleted (or its selector stops matching), the theme map
holds one variant, `findParityGaps` has no sibling to compare, the CLI prints
`... x 1 themes ...; no gaps` and exits 0. Same for a density. `npm run check:parity` is wired into `verify`
as a gate, so the gate can be green while the documented matrix lost a variant. Task 2 (k) asserts
`themes === 2` on the real tree, which masks this today, but the guard's own exit code stays 0 and the rule
itself is unpinned.

## MEDIUM

### [M1 · conf:high] Density parity has no test item although the coverage table assigns it to Task 2

The Requirement coverage table gives "density parity" to Task 1 (rule) + Task 2 (fixtures), but the named
coverage list (a)–(n) has no density-parity fixture: (f)/(g) exercise `findParityGaps` with the theme label
only. The rule is label-generic, so a label-dependent bug (e.g. printing the theme attribute for density)
would pass every test.

### [M2 · conf:high] The normalized selector in the message grammar is never defined

The grammar's examples always show `[data-theme="dark"]`, but the light block is written
`:root, [data-theme="light"]` and the default-density block `:root, [data-density="default"]`. The plan never
says what a message prints for those variants (the `(g)` symmetry case must print something for light; a
duplicate inside light/default needs a subject too). Two implementers will print different strings, and (g)
cannot assert an exact line.

### [M3 · conf:high] A malformed token source has no defined path to exit 2

The exit contract names an "operational error", but the only error tested is a missing root (n). Nothing says
what happens on an unterminated block (`@layer tokens { :root { --x: 1;` with no closing braces): a parser
that silently stops would report "no gaps" for a broken source. `check-token-refs` already sets the
precedent of a caught failure mapped to exit 2.

### [M4 · conf:low] The selector-list / `mixed` group model is undefined

`classifySelector` returns a single `group`, but a selector list can name several groups:
`[data-theme="light"], [data-density="default"]` is two independent members, yet the stated rule ("`mixed`
when both a theme and a density value appear") labels it `mixed` — the message "selector mixes theme and
density" would be a false positive, since neither member mixes anything. The true mixed case is one member
carrying both (`[data-theme="dark"] [data-density="compact"]`). The plan also never says whether a `mixed`
block's declarations still count toward the theme/density variants, or which group a selector that names no
variant and is not `:root` (`.dark`, `[data-mode="dark"]`) gets. Recommendation: classify each
comma-separated member independently, count declarations under every variant named, report `mixed` only per
member, and report a non-`:root` member that names no variant as an unknown selector.

### [M5 · conf:high] The Spec line calls the design doc "an unrelated topic"

`docs/designs/20261101-pyrocarbon-v6-design.md` is not unrelated: § 4 Token architecture defines the three
tiers, the semantic sets and the density aliases, and § 6.1 explicitly delegates the persistent token
contract to `v6/DESIGN.md`. The plan may legitimately decide DESIGN.md is the contract, but the provenance
line should say the design was consulted and delegated, not that it was unrelated.

## LOW

### [L1 · conf:high] Item (n) does not assert that the exit-2 line goes to stderr

The exit contract says the `check-token-parity: <message>` line is on stderr; (n) only says "printing
`/check-token-parity: /`", so a CLI that prints the error to stdout would pass the test and violate the
contract.

## Pending (batched — severity:LOW, confidence:low)

### [L2 · conf:low] `findTierViolations` takes every group but speaks of "themed block"

Its signature is `findTierViolations(primitives, groups)` (theme and density maps) while the message says
"is a primitive redefined in a themed block" and the Goal only asks for themed blocks. Either pass the theme
group only and say so, or keep both groups and make the message variant-neutral.

## Section 9 — Fixes

1. **A documented variant that disappears is never a violation.** Make a missing documented variant a violation so the guard cannot be green while the matrix is incomplete.
   - Confidence: high
   - File: `docs/plans/20261219-html-app-token-parity-guard.md`
   - Section: `Task 1 > Interfaces > Produces (findUnknownVariants bullet, line 68)`
   - Change: after "every returned line follows the message grammar in Global Constraints." append: "`findUnknownVariants` also reports every `KNOWN_VARIANTS` value that has no token block as `[data-theme="dark"]: missing variant (no token block)` (density analogous), so a deleted or unrecognized variant cannot pass as \"no gaps\"." Then append to the Task 2 coverage list, before its pre-state parenthetical: "; (o) `findUnknownVariants` reports `[data-theme="dark"]: missing variant (no token block)` when the fixture omits the dark block".
   - Verify: `Select-String -Path docs/plans/20261219-html-app-token-parity-guard.md -Pattern 'missing variant'` → 2 matches (contract + test)

2. **Density parity has no test item.** Add the density analogue of the theme-parity fixture.
   - Confidence: high
   - File: `docs/plans/20261219-html-app-token-parity-guard.md`
   - Section: `Task 2 > Acceptance > coverage item (f) (line 91)`
   - Change: in (f), after "when dark drops a light token" insert ", and the density analogue `[data-density="comfortable"]: missing --control-height (declared in default)` when the fixture (default + comfortable only) drops a token that default alone declares".
   - Verify: `Select-String -Path docs/plans/20261219-html-app-token-parity-guard.md -Pattern 'missing --control-height'` → 1 match

3. **The normalized selector is undefined.** Define the printed selector for variant messages.
   - Confidence: high
   - File: `docs/plans/20261219-html-app-token-parity-guard.md`
   - Section: `Global Constraints > Message grammar (line 36)`
   - Change: append: "Variant messages print the canonical attribute selector for the variant (`[data-theme="<value>"]` / `[data-density="<value>"]`), never the raw selector list; the mixed line prints the offending selector with whitespace normalized."
   - Verify: `Select-String -Path docs/plans/20261219-html-app-token-parity-guard.md -Pattern 'canonical attribute selector'` → 1 match

4. **A malformed token source has no path to exit 2.** Map an unterminated block to the operational error.
   - Confidence: high
   - File: `docs/plans/20261219-html-app-token-parity-guard.md`
   - Section: `Global Constraints > Exit contract (line 35)`
   - Change: after "on stderr." append: "An unterminated token block (an opened `{` with no matching `}`) is an operational error (exit 2), never silently truncated."
   - Verify: `Select-String -Path docs/plans/20261219-html-app-token-parity-guard.md -Pattern 'unterminated token block'` → 1 match

5. **The Spec line misstates the design doc's relevance.** Correct the provenance statement.
   - Confidence: high
   - File: `docs/plans/20261219-html-app-token-parity-guard.md`
   - Section: `Spec line (line 21)`
   - Change: replace "docs/designs listed: only `20261101-pyrocarbon-v6-design.md`, an unrelated topic - not adopted" with "docs/designs: `20261101-pyrocarbon-v6-design.md` § 4 Token architecture consulted - it delegates the persistent token contract to `v6/DESIGN.md` § 6.1".
   - Verify: `Select-String -Path docs/plans/20261219-html-app-token-parity-guard.md -Pattern 'unrelated topic'` → no match

6. **Item (n) does not assert stderr.** Pin the stream the error line goes to.
   - Confidence: high
   - File: `docs/plans/20261219-html-app-token-parity-guard.md`
   - Section: `Task 2 > Acceptance > coverage item (n) (line 91)`
   - Change: replace "exits 2 printing `/check-token-parity: /`" with "exits 2 printing `/check-token-parity: /` on stderr".
   - Verify: `Select-String -Path docs/plans/20261219-html-app-token-parity-guard.md -Pattern 'check-token-parity: /` on stderr'` → 1 match

## Fix review (apply gate)

**Apply mode:** apply. The plan was committed and clean before the run (`git status --short -- <plan>` empty), so no pre-commit was needed. Backup: `docs/plans/20261219-html-app-token-parity-guard.md.bak.20261219-214343` (untracked; `.gitignore` has no `*.bak.*` rule in this repo, so it stays untracked and is never staged). No two entries edit the same anchor, so no eligible fix was excluded by conflict detection.

| id | disposition | evidence command → result |
|---|---|---|
| H1 | applied | `Select-String -Pattern 'missing variant'` → 2 matches (Task 1 contract, line 68; test (o), line 91) |
| M1 | applied | `Select-String -Pattern 'missing --control-height'` → 1 match (line 91) |
| M2 | applied | `Select-String -Pattern 'canonical attribute selector'` → 1 match (line 36) |
| M3 | applied | `Select-String -Pattern 'unterminated token block'` → 1 match (line 35) |
| M4 | surfaced | no Section 9 entry (confidence low) - logged centrally as CLOSED (recommendation applied) |
| M5 | applied | `Select-String -Pattern 'unrelated topic'` → 0 matches (line 21 rewritten) |
| L1 | applied | `Select-String -Pattern 'check-token-parity: /` on stderr'` → 1 match (line 91) |
| L2 | surfaced (batched) | no Section 9 entry (confidence low) - reported in the closing block |

**Re-review of the fix delta:** the plan was re-read in full after the edits. All six changes landed where Section 9 said, each is additive except the Spec-line replacement, and the plan stays self-consistent: (o) extends the same coverage list as (a)-(n); the missing-variant line reuses the canonical attribute-selector form that M2 defines; the unterminated-block sentence reuses the existing exit-2 contract; (n) now pins the stream the contract already named. No acceptance or interface contradicts another. One correction: M1's Verify pattern in the first draft dropped the `]` after `comfortable"`, so it matched 0 lines even though the edit was present - the pattern in the entry above is the corrected one and matches.

**Summary:** 8 findings (6 applied, 2 surfaced) - 1 batched.
