# fix/pt-2-section-back-and-end — PT-2 section back button and end screens

Story PT-2, kanban card FW-09.4. Base: main `19f99419`, merged
main `a27271e9` (PT-1 #731) in the extra fix round; merged to main as #733 (`79a499c5`).

## What changed

- One shared `SectionBackLink` ("← <Section>") in the header back slot:
  GeoDetective and Cold Trail and `/flags` link to Map Games; the
  subject picker and puzzle screens link to All subjects. Hash
  links are built from the build base, so they stay inside the
  Pages subpath, and work from a direct link and inside the shell.
  The section hashes come from `hashForScreen()` in
  `src/lib/screen-hash.ts` (exported as `MAP_GAMES_HASH` /
  `SUBJECTS_HASH`), never literals at call sites.
- Cold Trail gains an End game button in its header, with the same
  confirm dialog mechanics as GeoDetective (end outright, pause, or
  keep playing; a revealed case confirms and leaves). Both new
  alertdialogs (Cold Trail end game, picker age prompt) trap Tab
  inside the dialog, matching `aria-modal`
  (`src/components/ui/alert-dialog-keys.ts`).
- One shared `SetEndScreen`: finishing the `/flags` set or the last
  puzzle of a subject band shows the result with Play again and a
  back choice, instead of silently wrapping to the first item. A
  stored finished flag set resumes on the end screen. Replaying an
  already-complete band advances as before.
- First visit: tapping a subject with no age picked opens a visible
  age prompt hosting the band control; the pick continues straight
  into the tapped subject. Cancel/Escape write nothing. Ask-first is
  unchanged — no case starts while unset, no silent default.
- Internal "Fit:" reviewer notes removed from every player-visible
  lead (19 records across chemistry, physics, math, mental-math,
  general-knowledge, plus the scaling source JSON), and each subject
  validator now rejects a lead carrying one. The four frozen
  projection fixtures were regenerated under the owner's Dec 15
  decision; each diff is only the removed `Fit:` text (12 notes).
- Game headers fit 320px: under 360px the back link is icon-only
  and End game shortens to "End" (the Join pill's pattern;
  accessible names unchanged, 44px targets kept). Before this,
  GeoDetective measured 349px scrollWidth at 320 and Cold Trail's
  End game clipped at ~331. The layout-overflow spec covers both
  screens at 320 and asserts header tap targets never intersect
  at 320/360/390.

## Open

- New kid-facing copy proposed, awaiting the owner's word: "You
  finished the set!", "You found all N flags in this set.", "You
  solved all N <subject> puzzles!", "Play again", "Back to Map
  Games", "Back to subjects", "Pick your age first", "Then
  <subject> starts right away.", "Not now", and the Cold Trail
  end-game dialog lines adapted from GeoDetective's.
- The progress dashboard sub-screen keeps its in-content back
  control and got no header link.
- Tech-debt fix round (owner review, Dec 15): main merged in;
  one shared ConfirmDialog (src/components/ui/confirm-dialog.tsx)
  behind Cold Trail End game and the age prompt; the two
  exhaustive-deps disables and the import.meta.env cast removed;
  section hashes read from screen-hash.ts with no repeated
  fallbacks; the subject no-wrap rule is a pure helper
  (src/subjects/shared/next-case.ts) with a unit test that fails
  if the end branch is removed; the flags e2e reads its set size
  from the flag data. Still open: the duplicated Fit: validator
  check across the five subject validators — its one clean home
  is src/subjects/kit/validate-helpers.ts, outside this branch's
  file fence, so it needs a fence exception or a follow-up.
- The layout-overflow spec's Home nav ladder test A fails in this
  VM's font environment on main and branch alike (CI green on
  main); the touched screens' tests pass locally.
