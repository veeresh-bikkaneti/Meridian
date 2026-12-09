# Case header back control — status

Branch `feat/case-header-back`, based on main `aeb98fea95bc5c5294d8cc2e24e43ccb22b8eb9a` (re-measured after fetch, 2026-12-09).
Work: the owner-approved (2026-12-09) Variant B Why Learn case-header back control, staged first in `~/workspace/why-learn-back-button/report.md`.

## Goal

- Inside a Why Learn case, the header's reserved back slot carries an
  "All subjects" back control (lucide ArrowLeft + label,
  `.site-header-nav-link`, `data-testid="case-back-to-subjects"`),
  wired to the same picker-return handler the old button used:
  leave the case for the subject picker, progress kept.
- The Slice 3 "Save and exit" button leaves the header — the back
  control absorbs it (same action, same destination; keeping both
  was measured to overflow the phone header at 390px and 320px).
  The exit slot carries the band-scoped "Start over" alone.
- Every subject case screen gains it through the one shared
  `SubjectCase` (both the main case screen and the empty-band
  state); the picker and the dashboard are unchanged.

## Done

- `SubjectCase.tsx`: back control built from the `onSaveAndExit`
  prop and passed as `back={...}` to both `SiteHeader` renders;
  "Save and exit" removed from `headerControls`; the now-dead
  button element and its unused `Button` import removed (the exit
  slot's presence now derives from the band having items); the
  Slice 3 header comment block updated to the new composition.
- Test pins updated to the new observable behaviour (no assertion
  loosened, no skips): `case-navigation.test.ts` and
  `subject-progress.test.ts` (header composition + picker wiring),
  e2e `subject-case-navigation.spec.ts` (the back control lands on
  the picker). Two further e2e specs that clicked the removed
  `save-and-exit-button` test id to return to the picker
  (`subject-card-crud.desktop.spec.ts`,
  `subject-progress-dashboard.desktop.spec.ts`) now click the back
  control instead — same navigation, new control.

## Tests

- Unit (targeted): the two updated suites plus every neighbour
  suite that reads `SubjectCase.tsx` (fair-share lose path, living
  atlas, lose-path all items, lose-reveal a11y, subject host props,
  clue scene, end-of-flow home, shared shell): 214/214 pass.
- Plant proof: removing the `back` prop from the empty-band
  `SiteHeader` render made the updated case-navigation pin FAIL
  (17 pass / 1 fail, "both shells take the back slot, 1 !== 2");
  plant reverted, 18/18 pass in `case-navigation.test.ts`.
- E2E (hermetic, `npm ci` + `build:pages`, flock e2e lock,
  workers=1, pinned Chromium): `subject-case-navigation.spec.ts`
  3/4 — the updated back-control test passes. The remaining test
  ("Resume your case…") fails only on its console-error watch:
  two `ERR_TUNNEL_CONNECTION_FAILED` resource loads in the
  GeoDetective flow. Verified pre-existing: the same test run
  against unmodified main `aeb98fea` in the same environment
  fails identically (functional assertions pass in both runs).
- Captures (viewport, built branch): Math case at 390x844 and
  1280x800 — one header at the top, back control in the reserved
  slot left of the header (115×44 at 390, 102×44 at 1280), Start
  over present, no "Save and exit" text, no page overflow
  (document scroll width equals viewport width at both sizes).

## Gates

- typecheck PASS · lint:arch PASS · lint:nav PASS ·
  lint:subjects PASS (KNOWN warnings only) · check:provenance PASS
- check:entry-size PASS: 322,771 B gzip vs cap 323,865 B;
  main baseline 322,774 B → Δ −3 B (the case screen ships in the
  lazy subjects chunk, as expected).

## Pending

- Draft PR review (builder never reviews, marks ready, or merges).
- `docs/branch-status/feat-subjects-card-crud.md` still describes
  the Slice 3 header with "Save and exit"; it is a merged branch's
  historical status file and each branch edits only its own, so it
  is left untouched.
