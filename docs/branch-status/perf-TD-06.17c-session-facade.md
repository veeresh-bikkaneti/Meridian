# TD-06.17c — session module leaves the first-load set (#621, Slice B)

- **Issue:** #621 — the last of the three named items. The journal
  dataset left in #623; the territory loader left in TD-06.17b (#657).
  The session module remains: on current main it no longer ships as its
  own chunk — it is folded into the `routes` chunk (141,921 B gzip of
  the 321,097 B entry) because the shell imports it statically.
  Owner's word, 2026-12-01: lazy-load it anyway.
- **Change (as designed from the measured shell surface):**
  1. New leaf `src/game/session-constants.ts` — `IDLE_TIMEOUT_MS`,
     `DIFFICULTY_LABELS`, `EDITION_LABELS` move here (pure data plus the two dependency-free idle helpers);
     `session.ts` imports + re-exports them (the scoring-version.ts
     pattern from TD-06.17b). Shell files and `question-label.ts` /
     `share-action.ts` read the labels from the leaf.
  2. New facade `src/game/session-facade.ts` — cached dynamic import of
     `session.ts` (failed import evicts + resolves, never rejects;
     test seam `setSessionModuleImporter`). `preloadSession()` is
     awaited in the shell's boot chain BEFORE the first restore read,
     behind the existing splash gate. Every other shell call delegates
     to the landed module; a call made before it lands fails closed to
     the "no session" answer for its type (readers → null, checks →
     false, transforms → input unchanged, `startSession` /
     `summarizeSession` → null) and kicks the import. All real call
     sites run post-boot (restore reads sit inside the async boot;
     session state initializes null, never a render-time read).
  3. The three shell files (`routes/-game-app.tsx`,
     `use-shell-router.ts`, `use-shell-session.ts`) import functions
     from the facade and constants from the leaf; types still come from
     `session.ts` (erased). Lazy importers were expected to keep
     importing the real module from their own chunks — SUPERSEDED by
     the build: Play is composed into the shell bundle, so they were
     rewired to the facade/leaf (see "Scope as built").
- **Acceptance:** a `session-*.js` chunk exists in the build output and
  is absent from `dist/client/_shell.html` modulepreloads;
  `check:entry-size` passes with the spare grown; no behavior change
  (saved session restore, idle expiry kill, challenge boot, discarded
  notice, banking — all cross the same functions, one module later).
- **Tests:** facade unit tests (never-rejects + eviction, delegation,
  fail-closed answers, kick-on-call); boundary pins (shell files import
  session functions only via the facade/leaf; boot awaits
  `preloadSession()` before the restore `readSession()`); existing
  session/reset-history/challenge suites run through production wiring.
## Scope as built (wider than the capsule — two creep edges, measured from the built preload list)

The first build split off only a 356 B stub chunk: the session body
stayed in `routes` because the shell is not the module's only
entry-graph importer.

1. **Play is composed into the shell bundle** (the TD-06.17b lesson):
   `play.tsx` and `play-loaded.tsx` imported the same wide session
   surface statically, and `run-summary.tsx` /
   `summary-detective-celebration.tsx` rode along. All four now import
   functions from the facade and labels from the leaf (two
   `summarizeSession` render reads in play-loaded gained `?? []`
   guards for the facade's nullable summary).
2. **reset-history.ts** (Start-over surgery, composed in through Play)
   imported `clearSession` / `clearDiscardedShadowFrom` / `SESSION_KEY`
   from session.ts for its injected-storage clears. Those clears are
   storage-only, so they moved — with `SESSION_KEY`,
   `DISCARDED_NOTICE_KEY`, and the `SessionStorageLike` type — to a
   second leaf, `src/game/session-storage.ts`; session.ts imports and
   re-exports them, and reset-history imports the leaf directly.
   `frame-sessions.tsx`'s ctx type now records that the composer's
   `startSession` may return null (facade contract; replaceSession
   already accepts null).

## Numbers (measured on the built tip)

| Measure | Base `2ed57ed0` | This branch |
| :--- | :--- | :--- |
| Entry JS gzip | 321,097 B | **320,880 B** |
| Spare under the 323,865 B cap | 2,768 B | **2,985 B** |
| `session-*.js` chunk | folded into routes | **≈2.07 KB gzip, lazy** |

The net is −217 B, not the chunk's full ≈2.07 KB: chunk re-factoring
re-homes shared helpers as modules move (the same effect as
TD-06.17b). What the issue asked for is the structural fact: the
session module is no longer first-load; it loads on demand behind the
boot's splash gate. The two leaves that stay in the entry graph
(session-constants 229 B gzip, session-storage inside the preloaded
storage chunk family) are the deliberate price.

## Gates (local, narrow per repo rule; CI carries the full suite)

- `tsc --noEmit` clean; `lint:arch` exit 0; `lint-cards` GATE PASSED.
- Touched-area unit tests: 180 pass, 0 fail. The exact file set
  (14 files): session, session-facade, session-lazy-boundary,
  reset-history, share-action, challenge, challenge-mc3, run,
  loop/day, use-run-controller, game-app-lazy-boundary,
  home-journal-lazy-boundary, territory-lazy-boundary,
  territory-preload.
- Sabotage checks: reverting play-loaded's or use-shell-router's
  facade import to `@/game/session` fails the boundary pin; restored
  green.
- Executed wiring: share-action's cumulative-breakdown suite preloads
  the facade (as boot does) and formats real rates through it.

## Panel (2026-12-01, on 135b3293)

Six clean-context seats, zero BLOCKs: Architect, Senior Developer,
Frontend Developer, UX Researcher, Game Designer and DevEx all
APPROVE-WITH-NITS. (The DevEx persona file does not exist in the
persona pack; that seat proceeded as a records reviewer and
disclosed it.) Convergent cures landed in one round (a2fb8c4d):

- preloadSession is timeout-bounded (SESSION_PRELOAD_TIMEOUT_MS =
  10,000, #209's territory bound): a hung chunk fetch fails closed
  into a session-less boot instead of holding the splash; the hung
  attempt is evicted and a late landing still heals the cache. An
  executed test covers it (Senior Developer + UX Researcher).
- The boot effect kicks preloadSession() at its top, so the exits
  that set ready without entering bootSavedRunBody (unclean-shutdown,
  challenge resumes) still warm the module before the first
  ensureSession (UX Researcher; boundary-pinned).
- play.tsx's dead session imports dropped (9 names, zero uses —
  pre-existing on main; Senior Developer).
- Facade clearSession documents the injected-storage split
  (Architect); the fire-and-forget boot tail call carries its
  never-rejects rationale (Frontend).
- Records: capsule items 1 and 3 corrected; the narrow test set is
  enumerated above; the session chunk size is stated as about
  2.07 KB (gzip method noise of a few bytes between builds) (DevEx).

Scoped re-votes on the cured tip: all four APPROVE (Senior
Developer, UX Researcher, Architect, DevEx). Game Player on the
cured build: APPROVE-WITH-NITS — all legs passed, session restore
across reload verified in play (same case, guess history intact);
its three nits are pre-existing case-screen behaviours outside this
PR's surface.

CI cure (first CI run on 3fb50852): build (22.x) failed on two
registry gates the local narrow set had not covered. (1)
check-test-seams flagged two seam-shaped comments: the facade's
importer-swap doc and the constants leaf's harness note — both
reworded to the territory starter's phrasing (the regime is
shrink-only: BASELINE stays empty; wording, not registration, is
the cure). (2) check-game-app-size: the composer grew +9/-3 lines
(the second import block and the fail-closed guards), so the
ceiling moves 1,550 -> 1,556 with the TD-06.16-style history note,
panel-reviewed as part of this PR. After the cure the FULL unit
suite passes locally (4,985 tests, 0 fail) and both script gates
pass standalone.

## Next

- CI on the PR, panel on the tip, merge on the owner's word. This PR
  completes issue #621 (journal #623, territory TD-06.17b, session
  here) and carries its closing keyword.

## Graph

- Add node: module `src/game/session-facade.ts` (entry-graph facade
  for the session lazy boundary), edge: session-facade `depends-on`
  session (dynamic import).
- Add node: module `src/game/session-constants.ts` (session constants
  + idle helpers leaf), edge: session `depends-on` session-constants.
- Add node: module `src/game/session-storage.ts` (session storage keys
  + clear operations leaf), edges: session `depends-on`
  session-storage; reset-history `depends-on` session-storage.
  Integrator folds all in at merge.
