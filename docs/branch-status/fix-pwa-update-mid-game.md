# PWA mid-game update deferral — status

Branch `fix/pwa-update-mid-game`, based on main `6a247de1`.

## The bug

Tapping "Update now" on the PWA toast mid-game posted SKIP_WAITING and
reloaded the page at once. After the reload the tap-in screens boot to
Home by design (the 368 rule), so a Why Learn player landed on Home
with the case exited and a GeoDetective player was bounced out of the
live case screen. Only map-quiz runs auto-resumed.

## The fix (deferral)

- New `src/lib/update-gate.ts`: in-memory, claim-based update block
  (`claimUpdateBlock` / `isUpdateBlocked` / `subscribeUpdateBlock`,
  transition-only notifications). No storage.
- Claims: shell run (`src/routes/-game-app/use-update-block.ts`,
  owner "run", wired from `-game-app.tsx` at the same 781-line
  ceiling), GeoDetective `LoopScreen` ("loop-case", while the current
  puzzle status is "playing"), Cold Trail `TrailScreen`
  ("coldtrail-case", while the open case is unrevealed), Why Learn
  `SubjectPicker` ("subject-case", while `opened !== null`).
- `src/lib/pwa.ts`: `applyUpdate()` returns false and arms a deferred
  update while blocked — no SKIP_WAITING is posted. The gate
  transition to unblocked fires it exactly once. "Later" after a
  deferral cancels it (`cancelDeferredUpdate`); `dispose()` clears it.
  The handle also exposes `isUpdateDeferred()` + `subscribe()` so the
  toast can re-render.
- Toast (`src/routes/__root.tsx`): while deferred, copy is "This
  update will install as soon as this game ends." and the Update
  button is a disabled "After this game" pill. Not deferred: copy and
  buttons unchanged.

## Tests

- Unit: `src/lib/update-gate.test.ts` (new) and the deferral suite in
  `src/lib/pwa.test.ts` — written first, red on the pre-fix code
  (gate module missing; deferral suite 7/7 failing), green after.
- E2E: two new tests in `tests/e2e/pwa.spec.ts` (GeoDetective mid-case,
  Why Learn mid-case). Red on the pre-fix build: after "Update now"
  both players landed on Home (case screens gone). Green after the
  fix: no reload mid-case, exactly one reload at the boundary, new
  worker in control, Why Learn progress intact on re-entry.
- The pre-existing run test ("an active game survives the update
  reload") was adapted to the new contract — its premise (a mid-run
  reload the run survives) is exactly what the run claim removes. It
  now asserts: mid-run tap defers with the score intact, and at the
  picker boundary (the in-play Home control, which clears the run
  state while keeping the session) the deferral is consumed and the
  session + mid-place run survive intact. A companion test pins the
  deferral holding through the End game summary. Known harness limit,
  documented in the spec: after a long heavy satellite-map session
  this VM's Chromium stalls waiting-worker activation unreliably
  (inert for minutes; CDP force-activation proved the worker was
  correctly waiting and armed), so the run leg pins deferral +
  boundary consumption + survival, while the post -> reload leg is
  pinned deterministically by the GeoDetective, Why Learn, and plain
  update tests through the same single post in `src/lib/pwa.ts`.

## Gates

- typecheck, lint:arch, lint:nav: pass.
- Targeted unit suites (update-gate, pwa, no-composer-import,
  trail-heading-focus, case-navigation, subject-progress,
  game-app-lazy-boundary, check-game-app-size): pass.
- check:entry-size: 323,259 B gzip (limit 323,865 B).
- check-game-app-size: 781 lines, at the ceiling (unchanged).
- Narrow e2e (`tests/e2e/pwa.spec.ts`, project pwa, workers=1): pass.

## Open

- DRAFT PR only — awaiting the clean-context player test and the
  owner's merge word.
