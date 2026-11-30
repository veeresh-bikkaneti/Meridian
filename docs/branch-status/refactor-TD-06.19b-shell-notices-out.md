# TD-06.19b — shell notices and toasts leave the composer

Branch: `refactor/TD-06.19b-shell-notices-out` · Base: `b7401dd1` (TD-06.18b merged, PR #648)

## Done

The notice construction block (composer :1145-1393 on base) and the two orphan
JSDoc blocks at the composer's tail moved verbatim into
`src/routes/-game-app/-shell-notices.tsx`:

- `buildPreBootNotices` builds `resetToastEl`, `idleToast`, `mapModeAnnouncer`
  before the composer's `if (!ready)` return, exactly where those three
  constructions stood (they are only placed after the return).
- `buildShellNotices` is called once, immediately after that return, and builds
  `runStartNotice`, `loadNotice`, `discardedNoticeEl`,
  `discardedNoticeAnnouncer`, `idleNotice`, `mapSwitchedNotice`,
  `autoScoutNotice`, `challengeBootNoticeEl`, `challengeWelcomeEl` and
  `firstVisitPrompts`. Both builders are pure (no hooks); the composer keeps
  all notice state and every placement site in the same position.
- The mc2 welcome JSDoc moved with `challengeWelcomeEl` into the module; the
  review-session JSDoc's unique sentences joined the module comment on
  `src/components/review-complete.tsx` and the orphan left the composer.
- The new file is registered in `src/components/ui/shell-registry.ts`
  (`shell-notices`, baseline with reason, following the `session-loading`
  precedent from TD-06.18b) so the registry stays true.

## Numbers (before → after)

| Measure | Base | Head |
| :--- | :--- | :--- |
| Composer lines / ceiling | 1,880 / 1880 | 1,670 / 1670 |
| noUpwardImport rows | 0 | 0 |
| noRawIo rows | 0 | 0 |
| Shell-ban rows | 1 | 1 |
| Entry gzip | 320,679 B (measured on this base) | 321,248 B (+569, limit 323,865) |
| `npm test` | 3,588 src + 1,325 scripts | 3,604 src (+16 new) + 1,325 scripts, 0 fail |

## Gates

- `npm run typecheck` clean; `npm test` green; `npm run lint:arch` and
  `npm run lint:nav` exit 0 (max-warnings 0).
- Script suites green: layer-rule, layer-baseline, test-regression-wave,
  check-game-app-size; `node scripts/check-game-app-size.mjs` at the ceiling;
  `node scripts/check-test-seams.mjs` PASS; `npm run check:provenance` PASSED.
- Build: `build:pages` green; `check:entry-size` 321,248 B ≤ 323,865 B;
  `check:seam-bundle` PASS; `git diff src/routeTree.gen.ts` empty.
- Source-pin repoints, each with a break-probe (scratch edit → FAIL → revert):
  `game-app-lazy-boundary.test.ts` F8 segment now reads the module (probe:
  removing "Try again" from the module's loadNotice segment fails F8);
  `first-visit-queue-wiring.test.ts` queue-order markers now read the module
  (probe: renaming the tour-invite id in the module fails the INV4 test).
  `challenge-menu.test.ts`'s `notice={challengeBootNoticeEl}` pin needed no
  repoint — the call site stays in the composer — and passes.
- Verbatim proof: the moved blocks and the mc2 JSDoc compare byte-identical
  to the base composer text.

## Planted failures (plant → exact result → revert → PASS)

- P1: append one line to `src/routes/-game-app.tsx` →
  `node scripts/check-game-app-size.mjs` FAIL: "game-app.tsx has 1,671 lines,
  1 over the 1,670 ceiling — shrink it, do not raise the ceiling". Revert → PASS.
- P2: `GAME_APP_SIZE_CEILING` 1670 → 1671 →
  FAIL: "ceiling 1,671 is higher than the real count 1,670 — lower the ceiling
  to the real count (no silent raising)". Revert → PASS.
- P3: drop `role="status"` from the idle toast in `-shell-notices.tsx` →
  `shell-notices.test.ts` FAIL: "idle toast: off renders nothing, on keeps role
  and the 2-minute copy". Revert → PASS (16/16).
- P4: add `import { GameApp } from "@/routes/-game-app";` to
  `-shell-notices.tsx` → `no-composer-import.test.ts` FAIL: "only
  src/routes/index.tsx imports the composer module". `npm run lint:arch`
  still exits 0 with the plant (expected; not the proof). Revert → PASS.
- P5: move `{mapModeAnnouncer}` below `{frame.before}` in the composer's
  final return → `shell-notices.test.ts` FAIL: "announcer order:
  {mapModeAnnouncer} is the first child of the composer's final return".
  Revert → PASS (16/16).

## Narrow e2e (base vs head; only differences count)

- `--project=discarded-notice --project=round-loop-a11y --project=tutorial
  --project=feature-flags` on head: 21 passed, then discarded-notice 1A
  failed (6.3m) before a VM service restart ended the run. Lone re-runs:
  head 1A fails (6.2m) and pristine-base 1A fails identically (6.2m) with
  `locator.click: Test timeout of 300000ms exceeded` during gameplay —
  this VM's blocked egress, not a regression. Round-loop-a11y results
  shown were all passes. CI carries the full comparison.
- `shared-shell-adoption.desktop.spec.ts` + `home-hero-trekker.desktop.spec.ts`
  on head: 8 passed, 0 failed.

## Notes

- Workers Builds does not run on PR heads.
- Deferred, named in the PR: TD-06.19c (screen-registry glob/fixtures nits);
  the chunk-reload toast and its hook stay in the composer until TD-06.20.
- Open questions: none. Next step: siloed review of the draft PR.
