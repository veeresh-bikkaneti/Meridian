# TD-06.20d — leave only the shell and the entry point in the game screen file

Branch: `refactor/TD-06.20d-shell-main-zero` · Base: `c5a1b2d7` (origin/main; TD-06.20c landed, composer at 853)

## What moved

| Piece | From | To |
| :--- | :--- | :--- |
| The shell's single `<main>` element (rendered when `mainProps` is not null; children bare when it is) | `src/routes/-game-app.tsx` (the `inner` fragment) | `src/components/ui/shell-main.tsx` (`ShellMain`, new) |
| The `sessionCtx` literal (~90 fields) | `src/routes/-game-app.tsx` | `src/routes/-game-app/build-session-ctx.ts` (`buildSessionCtx`, new, hook-free) |

The composer's final return keeps its shape — announcer first,
`frame.before`, the inert wrapper, footer after the main,
`frame.after` — with the one line changed to
`<ShellMain mainProps={mainProps}>{frame.content}</ShellMain>`.
`shellMainPropsForScreen` still computes the props in the composer;
fragment screens (GeoDetective, Cold Trail) keep their 0-`<main>`
behaviour through the same `mainProps === null` signal, now inside
ShellMain. The ready signal (`__meridian_ready` write +
`readySignaledRef`) stays in the composer (check-test-seams pins
it there); the frame, the discovery state and the menu / Home
branches stay in the composer.

`buildSessionCtx` sits beside the composer, not beside
`fillSessionFrame`: it needs the return types of the hooks that
live beside the composer (use-home-actions, use-run-flow,
use-screen-discovery), and `frame-sessions.tsx` is components/root —
importing route-layer hook types there would point the wrong way.
It follows the `-shell-notices` precedent (pure builder beside the
composer, composer is the only consumer). It picks each field from
the hook returns the composer passes whole, and fills the cross-area
hosts and leaf helpers from its own imports (SatelliteMapHost,
SubjectsHost, SessionLoadingFallback, startSession, trailDate,
getAgeGroup, isLoopLocked, peekLoopProgress, globeTierSplitFor,
revealStory, clearDrop, poolForRunStart) — the same values the
literal carried, in the same order. The composer keeps the
destructures for the values it uses itself and drops the ones only
the ctx used.

## Shell-ban cure (same change, shrink only)

- `eslint/shell-ban-baseline.json` `pageLocalMain`: `["src/routes/-game-app.tsx"]` → `[]` — the list is empty, the shell-ban total is 0.
- `src/components/ui/shared-shell.test.ts` `FROZEN_BASELINE.pageLocalMain`: edited to `[]` in the same change, per the test's own rule.
- `scripts/test-regression-wave.mjs` `LIMITS.shellBan`: 1 → 0.
- `eslint/shell-ban-rule.mjs`: `MAIN_OWNERS` names exactly `src/components/ui/shell-main.tsx` as the `<main>` owner (one file, no pattern), passed to the pageLocalMain block like the other owner lists.
- `src/components/ui/shell-registry.ts`: one `shell-main` entry in the "not a screen" baseline style of `shell-notices` (the registry completeness check requires an entry for any file rendering a `<main>`), and `HEADER_BASELINE` gains `shell-main` in the same change.

## Numbers

| Measure | Base | Head |
| :--- | :--- | :--- |
| composer lines / ceiling | 853 / 853 | 781 / 781 |
| shell-ban total / LIMIT | 1 / 1 | 0 / 0 |
| noUpwardImport / noRawIo | 0 / 0 | 0 / 0 |
| entry JS gzip | 322,566 B | 322,742 B (+176 B; limit 323,865 B) |
| `npm test` | not re-run on base (CI carries it) | 3,753 pass, 0 fail (src) · scripts suite 1,344 tests, 0 fail |
| narrow e2e (home-layout, shared-shell-adoption, geodetective, coldtrail, ask-age-first) | 40 passed, 11 failed | 40 passed, 11 failed — identical failure set, zero differences |
| visual-baselines desktop spec | — | 5 skipped locally (environment-gated), exit 0 |

The 11 narrow-e2e failures are pre-existing local-environment
failures, byte-identical on the pristine base: home-layout
"one 44px Home" ×6 viewports, geodetective ×2, ask-age-first ×3.
Cold Trail and shared-shell-adoption pass in full on both.

## Gates (head)

- `npm run typecheck` clean · `npm run lint:arch` clean · `npm run lint:nav` clean (both max-warnings 0)
- `node scripts/check-game-app-size.mjs`: 781 lines, at the lowered 781 ceiling (was 853)
- `node scripts/check-test-seams.mjs`: PASS, list unedited
- `node scripts/check-stub-specifiers.mjs`: all resolve
- `npm run build:pages` green + `check:entry-size` 322,742 B · `check:seam-bundle` PASS · `check:syntax` clean
- `npm run check:provenance` on the reproduced range: PASSED (real local run)
- New tests: `build-session-ctx.test.ts` 2/2 — every ctx field lands on the field of the same name (unique sentinels), and the hosts/helpers arrive from the builder's own imports (stubbed at the exact specifiers)

## Repointed source tests

Each repointed at the moved code's new home, then break-probed
(scratch edit → FAIL → revert → PASS):

- `src/components/frame-home.test.ts` — "renders no main element" now counts `<main` in the composer (0) and in `shell-main.tsx` (1). Probe P2 below.
- `src/game/session-lazy-boundary.test.ts` — the facade-reach entry follows `startSession` to `build-session-ctx.ts`; the composer keeps a negative pin (no runtime names from `@/game/session`). Probe P4 below.
- `scripts/test-regression-wave.test.mjs` — the nav-verdict assertions follow the lowered LIMIT (0 passes, 1 fails, note "shell-ban 1 > 0"), and the four runProfile fixtures' stubbed shell-ban baseline now reads empty, matching the cured real baseline.

No resolve-hook stubs referenced the moved code by an old path
(the ctx literal was not a module; ShellMain is new).

## Planted failures

- P1 (+1 composer line): `check-game-app-size` FAIL — "782 lines, 1 over the 781 ceiling — shrink it, do not raise the ceiling" → PASS after revert (781, at ceiling).
- P2 (ShellMain's null branch renders a `<main>` anyway): frame-home.test FAIL — "renders no main element" → PASS after revert.
- P3 (`setLoopOpen: own.setColdTrailOpen` in buildSessionCtx): build-session-ctx.test FAIL — "lands every picked field on the ctx field of the same name" → PASS after revert.
- P4 (build-session-ctx imports `startSession` from `@/game/session` instead of the facade): session-lazy-boundary.test FAIL — "shell files import session runtime names only from the facade or the leaf" → PASS after revert.
- P5 (the old literal `<main>` restored in the composer): `lint:nav` FAIL — "Page-local <main> in a file with no shell-registry entry" (shell/no-page-local-main) → PASS after revert; the shell-ban 0 is guarded, not just recorded.

## Open

- Nothing. No ceiling, baseline or allowlist grew; the only cap
  changes are the game-app ceiling lowered 853 → 781 and the
  shell-ban LIMIT lowered 1 → 0, each in the same change that
  earned it. `src/build-board/kanban.json` untouched.

## Graph

- Adds two node candidates: `src/components/ui/shell-main.tsx`
  (shared-ui, presentational; composer is its only consumer) and
  `src/routes/-game-app/build-session-ctx.ts` (shell-layer ctx
  builder; composer is its only consumer) — for the integrator to
  fold in.

Workers Builds does not run on PR heads.
