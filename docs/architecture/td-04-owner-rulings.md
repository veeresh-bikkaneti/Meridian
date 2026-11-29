# TD-04 owner rulings

The written record of the owner rulings on the four TD-04 questions. The
questions were asked in draft PR #600 (which changed no files); the answers
are recorded here so the repo holds them, not just chat and memory.

## The four questions

| # | Question | Ruling | Date | PR |
|---|----------|--------|------|----|
| 1 | Treat non-code assets (CSS, webp, json, `src/assets`) as the bottom layer. | **Yes.** Assets are the bottom layer; the lint config treats them that way. | 2026-11-28 | #639 (merged) |
| 2 | Give the map crash marker (`src/lib/observability.ts` importing `../map/capability.ts`) a domain home that takes the storage as a parameter. | **Done.** #639 moved the crash marker down to `src/lib/map-crash-marker.ts`; the storage is injected by the caller as a required parameter. | 2026-11-28 | #639 (merged) |
| 3 | Leave atlas-map's 9 map-engine rows for Phase 4. | **Done.** #610 moved atlas-map into `src/map`; no atlas row remains in the baseline. | 2026-11-28 | #610 (merged) |
| 4 | Where does the shared runtime kit (shared React pieces) live? | **Yes — move the shared subject pieces down to a lower shared folder** (answers, clue types, registry types, celebration text). The kit sits at layer 1 in `src/subjects/kit/` (the builder default), plus celebration copy in `src/components/ui/`. | 2026-11-28 | not open yet |

Notes on the PR column: "not open yet" means no pull request is open for
that change at the time of writing. TD-04.2 is done (#639, merged; the
branch was deleted after the merge). The TD-04.3 work has no branch yet.
Fill in the PR numbers when the PRs open.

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

Upward imports now: **80** (main `2133b661`). Snapshot at main `37533e95`
(2026-11-28): 92. The planned PRs, in order:

1. **TD-04.2 assets** — done (#639, merged): 12 baseline rows removed
   (11 asset rows + the crash marker).
2. **TD-04.3 toolkit** — the shared runtime kit moves down to layer 1
   (`src/subjects/kit/`, the builder default).
3. **TD-04 leftovers to zero** — the remaining upward imports are removed.
4. **TD-06 composer split** — the composer shrinks to 800 lines or fewer.

## Live numbers (main `2133b661`, measured before writing)

| Measure | Value |
|---------|-------|
| `noUpwardImport` | 80 |
| `noRawIo` | 0 |
| shell-ban total | 1 (`pageLocalMain`: `src/routes/-game-app.tsx`) |
| `GAME_APP_SIZE_CEILING` | 2,259 |
| composer (`src/routes/-game-app.tsx`) | 2,259 lines |
| atlas rows in the baseline | 0 |
| entry gzip (CI) | 320,745 B (cap 323,865 B) |

Commands that reproduce them (from the repo root):

```sh
node -e "console.log(require('./eslint/layer-baseline.json').noUpwardImport.length)"
# 80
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
