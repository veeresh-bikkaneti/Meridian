# TD-04 owner rulings

The written record of the owner rulings on the four TD-04 questions. The
questions were asked in draft PR #600 (which changed no files); the answers
are recorded here so the repo holds them, not just chat and memory.

## The four questions

| # | Question | Ruling | Date | PR |
|---|----------|--------|------|----|
| 1 | Treat non-code assets (CSS, webp, json, `src/assets`) as the bottom layer. | **Yes.** Assets are the bottom layer; the lint config treats them that way. | 2026-11-28 | not open yet |
| 2 | Give the map crash marker (`src/lib/observability.ts` importing `../map/capability.ts`) a domain home that takes the storage as a parameter. | **Not asked separately.** The TD-04.2 change does it behaviour-neutrally, and the owner confirms it at review. | 2026-11-28 | not open yet |
| 3 | Leave atlas-map's 9 map-engine rows for Phase 4. | **Done.** #610 moved atlas-map into `src/map`; no atlas row remains in the baseline. | 2026-11-28 | #610 (merged) |
| 4 | Where does the shared runtime kit (shared React pieces) live? | **Yes — move the shared subject pieces down to a lower shared folder** (answers, clue types, registry types, celebration text). The kit sits at layer 1, plus celebration copy in `components/ui`. | 2026-11-28 | not open yet |

Notes on the PR column: "not open yet" means no pull request is open for
that change at the time of writing. The TD-04.2 work exists as branch
`refactor/TD-04.2-assets-css-lowest-layer` on origin (11 asset rows); the
TD-04.3 work has no branch yet. Fill in the PR numbers when the PRs open.

## Earlier rulings this record builds on

- **2026-11-27/28, PR #637 (merged as `37533e95`):** the router renders
  the single shell `<main>`; imports point down only; a re-export ban
  under TD-06.4. The composer moved from `src/components/game-app.tsx`
  to `src/routes/-game-app.tsx` (the `-` prefix keeps it out of the
  TanStack route tree).
- **2026-11-28:** the composer ceiling went `2,250 → 2,277` (approved).
  The router move then set it to `2,259`, the real count at the move.
- **2026-11-28 (TD-07):** failing detective tests block merges.
- **Owner intent:** fix the tech debt permanently — upward imports to 0,
  composer to 800 lines or fewer — before the animated Holmes and Watson
  character work.

## Path to zero

Upward imports now: **92**. The planned PRs, in order:

1. **TD-04.2 assets** — the 11 asset rows move to the bottom layer.
2. **TD-04.3 toolkit** — the shared runtime kit moves down to layer 1.
3. **TD-04 leftovers to zero** — the remaining upward imports are removed.
4. **TD-06 composer split** — the composer shrinks to 800 lines or fewer.

## Live numbers (main `37533e95`, measured before writing)

| Measure | Value |
|---------|-------|
| `noUpwardImport` | 92 |
| `noRawIo` | 0 |
| shell-ban total | 1 (`pageLocalMain`: `src/routes/-game-app.tsx`) |
| `GAME_APP_SIZE_CEILING` | 2,259 |
| composer (`src/routes/-game-app.tsx`) | 2,259 lines |
| atlas rows in the baseline | 0 |
| entry gzip cap | 323,865 B |

Commands that reproduce them (from the repo root):

```sh
node -e "console.log(require('./eslint/layer-baseline.json').noUpwardImport.length)"
# 92
node -e "console.log(require('./eslint/layer-baseline.json').noRawIo.length)"
# 0
node -e "const b=require('./eslint/shell-ban-baseline.json'); let t=0; for (const k of Object.keys(b)) if (Array.isArray(b[k])) t+=b[k].length; console.log(t)"
# 1
rg atlas eslint/layer-baseline.json
# no matches
grep GAME_APP_SIZE_CEILING scripts/check-game-app-size.mjs
# export const GAME_APP_SIZE_CEILING = 2259;
wc -l src/routes/-game-app.tsx
# 2259
```
