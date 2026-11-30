# TD-04 owner rulings

The written record of the owner rulings on the four TD-04 questions. The
questions were asked in draft PR #600 (which changed no files); the answers
are recorded here so the repo holds them, not just chat and memory.

Every live number below was measured on main `42c013bd` (2026-11-30, CST).
PR and commit references were checked against `git log` on that commit.

## The four questions

| # | Question | Ruling | Date | PR |
|---|----------|--------|------|----|
| 1 | Treat non-code assets (CSS, webp, json, `src/assets`) as the bottom layer. | **Yes.** Assets are the bottom layer; the lint config treats them that way. | 2026-11-28 | #639 (merged, `2133b661`) |
| 2 | Give the map crash marker (`src/lib/observability.ts` importing `../map/capability.ts`) a domain home that takes the storage as a parameter. | **Done.** #639 moved the crash marker down to `src/lib/map-crash-marker.ts`; the storage is injected by the caller as a required parameter. | 2026-11-28 | #639 (merged) |
| 3 | Leave atlas-map's 9 map-engine rows for Phase 4. | **Done.** #610 moved atlas-map into `src/map`; no atlas row remains in the baseline. | 2026-11-28 | #610 (merged, `15b9c469`) |
| 4 | Where does the shared runtime kit (shared React pieces) live? | **Yes — done.** The shared subject pieces moved down: the subject toolkit (answers, clue types, registry types) and the celebration copy sit at layer 1 in `src/subjects/kit/` and `src/components/ui/` (#640, `359e71ba`); shared game pieces such as `LoopMap` sit in `src/components/ui/` (#641, `647beb3f`); ClueCard and the shared settings pieces sit in `src/components/ui/` (#642, `0b7fddef`). | 2026-11-28 | #640, #641, #642 (merged) |

Notes on the PR column: every ruling above now has a merged pull request,
so no row is "not open yet". TD-04.2 landed as #639 (the branch was deleted
after the merge). TD-04.3 landed as #640.

## The 30 Nov 2026 ruling: `shell-notices` is a helper-file entry

**Owner ruling, 30 Nov 2026 (CST).** The existing `shell-notices` row in
`HEADER_BASELINE` (`src/components/ui/shell-registry.ts`) is approved as a
**helper-file entry**, not a new screen. `shell-notices` is the one module
that holds the home notices and toasts, moved out of the composer in
#649 (merged as `42c013bd`; the module is `src/routes/-game-app/-shell-notices.tsx`).

**No other `HEADER_BASELINE` or `HEADER_EXCEPTIONS` growth is authorized.**
This ruling records what is already on main. It adds no row, and it does
not change `shell-registry.ts`.

Current frozen lists, as measured on main: `HEADER_BASELINE` has 5 rows
(`challenge-menu`, `region-loading`, `root-layout`, `session-loading`,
`shell-notices`); `HEADER_EXCEPTIONS` has 1 (`in-run-hud`).

## Earlier rulings this record builds on

- **2026-11-27/28, PR #637 (merged as `37533e95`):** the router renders
  the single shell `<main>`; imports point down only; a re-export ban
  under TD-06.4. The composer moved from `src/components/game-app.tsx`
  to `src/routes/-game-app.tsx` (the `-` prefix keeps it out of the
  TanStack route tree).
- **2026-11-28, PR #636 (merged):** the composer ceiling went `2,250 → 2,277`
  (approved, the TD-06.16 fix round). The router move in #637 then set it
  to `2,259`, the real count at the move.
- **2026-11-30, PR #649 (merged as `42c013bd`):** the shell-notices extraction
  (TD-06.19b) took the composer ceiling to `1,670`, the real count on main.
- **2026-11-28 (TD-07):** failing detective tests block merges.
- **Owner intent:** fix the tech debt permanently — upward imports to 0,
  composer to 800 lines or fewer — before the animated Holmes and Watson
  character work.

## Path to zero

Upward imports are **0** on main (`42c013bd`). Both baseline lists in
`eslint/layer-baseline.json` are empty, and `scripts/layer-baseline.test.mjs`
fails if either grows. The count reached zero in #642 (`0b7fddef`,
2026-11-29). Earlier, the count was 154 before upward imports A (#573), per
the board gauge's `startRef`, and 92 at main `37533e95` (2026-11-28).

The planned PRs, in order, and where each one stands:

1. **TD-04.2 assets** — done (#639, merged): the asset rows and the crash
   marker left the baseline.
2. **TD-04.3 toolkit** — done (#640, merged): the shared subject toolkit
   moved down to `src/subjects/kit/`.
3. **TD-04 leftovers to zero** — done (#641 and #642, merged): upward
   imports are 0.
4. **TD-06 composer split** — in progress. The composer is at 1,670 lines
   against a target of 800. Merged so far: #637, #645 (plug-in contracts),
   #647 and #648 (run storage, story rewrite and start-notice helpers),
   #649 (shell notices).
5. **TD-04.4d guards** — stale resolve-hook stub checker, the zero lock on
   `noUpwardImport`, the `owns`-path check on the board, and the
   composer-lines gauge on the board.

## Live numbers (main `42c013bd`, measured 2026-11-30)

| Measure | Value |
|---------|-------|
| `noUpwardImport` | 0 |
| `noRawIo` | 0 |
| shell-ban total | 1 (`pageLocalMain`: `src/routes/-game-app.tsx`) |
| `GAME_APP_SIZE_CEILING` | 1,670 |
| composer (`src/routes/-game-app.tsx`) | 1,670 lines (target 800) |
| atlas rows in the baseline | 0 |
| `HEADER_BASELINE` / `HEADER_EXCEPTIONS` rows | 5 / 1 |
| entry gzip, measured locally with `npm run build:pages` + `npm run check:entry-size` | 321,235 B (cap 323,865 B) |

Commands that reproduce them (from the repo root):

```sh
node -e "console.log(require('./eslint/layer-baseline.json').noUpwardImport.length)"
# 0
node -e "console.log(require('./eslint/layer-baseline.json').noRawIo.length)"
# 0
node -e "const b=require('./eslint/shell-ban-baseline.json'); let t=0; for (const k of Object.keys(b)) if (Array.isArray(b[k])) t+=b[k].length; console.log(t)"
# 1
rg atlas eslint/layer-baseline.json
# no matches
grep "GAME_APP_SIZE_CEILING =" scripts/check-game-app-size.mjs
# export const GAME_APP_SIZE_CEILING = 1670;
wc -l src/routes/-game-app.tsx
# 1670
```

## Board ledger: rows re-checked against main

The ledger in `src/build-board/kanban.json` is locked and was not edited.
Where the live board check can override a row's `col`, it does. The rows
below are stale in the ledger text and columns. Fixing the ledger itself
needs an owner unlock of `kanban.json`.

- **TD-06.2** — the ledger says the game file is 8,894 lines and `col` is
  Blocked. On main it is 1,670 lines.
- **TD-06.4** — the ledger says Blocked, "Not started". The composer already
  lives under `src/routes/` (#637, `37533e95`).
- **TD-02.5** — the ledger says In review and "tip noRawIo 13". On main
  `noRawIo` is 0. The PR's own state was not re-checked here.
- **TD-04.2** — the ledger says Blocked, "branch not on origin". Merged as #639
  (`2133b661`).
- **TD-04.3** — the ledger says Blocked, "no arch branch yet". Merged as #640
  (`359e71ba`).
- **TD-07.2** — the ledger says Blocked, "today 45, 129, 14". On main the three
  counts are `noUpwardImport` 0, `noRawIo` 0, shell-ban 1.
