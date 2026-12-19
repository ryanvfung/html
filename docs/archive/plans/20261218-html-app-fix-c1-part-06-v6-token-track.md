# C1 fix plan — Part 06: v6 Tailwind token track

**Set:** `docs/plans/20261218-html-app-fix-c1-index.md`
**Part:** 06 of 6
**Tasks:** 20

**File scope:** `v6/src/tokens/_tailwind-theme.css`, `v6/scripts/check-tailwind.mjs`. Findings covered: architecture-F7. `v6/dist/*` is never edited here.

### Task 20: Complete the `@theme` mapping and extend the probe

**Files:** Modify `v6/src/tokens/_tailwind-theme.css`, `v6/scripts/check-tailwind.mjs`.
**Interfaces:** Produces: `@theme` maps every `--text-{xs,sm,base,lg,xl,2xl,3xl,4xl}`, `--font-*`, `--radius-*` and `--space-N` declared in `_tokens.scss`.
**Delegable:** yes
**Acceptance:**
- [ ] full parity: this one-liner prints `30 30 missing: 0 []`:
  `python -c "import re;t=open('v6/src/tokens/_tokens.scss',encoding='utf-8').read();h=open('v6/src/tokens/_tailwind-theme.css',encoding='utf-8').read();n=set(re.findall(r'(--text-(?:xs|sm|base|lg|xl|2xl|3xl|4xl)|--font-[a-z]+|--radius-[a-z]+|--space-[0-9]+):',t));m=set(re.findall(r'(--text-[a-z0-9]+|--font-[a-z]+|--radius-[a-z]+|--spacing-[0-9]+):',h));miss=sorted(x for x in n if x.replace('--space-','--spacing-') not in m);print(len(n),len(m),'missing:',len(miss),miss)"`
  (pre-state: `30 4 missing: 26 [...]` at 567f4d9 on 2026-12-19)
- [ ] probe asserts the type track: `git grep -c -F "'.text-sm'" -- v6/scripts/check-tailwind.mjs` = 1. (pre-state: 0 at 567f4d9 on 2026-12-19)
- [ ] probe asserts the font track: `git grep -c -F "'.font-display'" -- v6/scripts/check-tailwind.mjs` = 1. (pre-state: 0 at 567f4d9 on 2026-12-19)
- [ ] script parses: `node --check v6/scripts/check-tailwind.mjs; $LASTEXITCODE` = 0 (preservation).
**Verification:** the parity one-liner, the two probe counts and `node --check` → Expected: `30 30 missing: 0 []`, `1`, `1`, `0`. Color roles stay in the `--color-*` namespace (`--text-primary` is a color, not a size); the runtime `npm run check:tailwind` cannot run without `v6/node_modules` and is deferred to the next `npm install` session.
