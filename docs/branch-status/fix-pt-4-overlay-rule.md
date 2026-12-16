# fix/pt-4-overlay-rule — PT-4 overlay rule (FW-09.6)

One welcome prompt at a time, pop-ups and figures off headings and
controls, and the grown-ups age panel as a dialog.

## What was wrong (measured on main after PT-3)

- The Scout Map notice and tour invite rendered as a fixed overlay
  below the header and covered the hero control row (sound, contrast,
  map mode) at 375px.
- PT-3 moved the storyteller to the Map Games shelf without the
  first-visit hold, so opening the shelf before answering the Home
  prompts showed the greeting ahead of the queue.
- A friend-challenge welcome card could stack over the first-visit
  queue.
- The celebration figure floated at the top of the screen, over the
  puzzle title.
- "Who plays most?" was a full-screen sheet with no close control,
  no Escape path, and no focus trap or initial focus.

## What changed

- Non-modal first-visit prompts reserve flow space below the header
  (`placement="flow"`, slot moved below `SiteHeader` in Choose); the
  header does not move and nothing is covered. The read-aloud
  arrival modal is unchanged.
- The shelf storyteller greeting is held while the first-visit queue
  still has a prompt (`storytellerGreetingHeld` → `greetingHeld`);
  a figure tap does not release it.
- The queue waits behind a friend-challenge welcome card.
- The celebration figure renders inside the celebration card, above
  its title; the overlay is fixed to the viewport.
- `AgePicker` (and its confirm steps) open as a centred dialog over
  a backdrop with a visible close control, Escape to close, focus
  trapped inside, and focus returned to the opener.

## Tests

- `src/components/first-visit-queue-wiring.test.ts` — queue order,
  one-at-a-time render, flow placement, shelf greeting hold.
- `src/routes/-game-app/shell-notices.test.ts` — queue order and the
  challenge-welcome deferral.
- `src/components/age-profile/age-picker-dialog.test.ts` — dialog
  role, close control, Escape, focus trap/return, centred CSS.
- `src/components/celebration-overlay.test.ts` — figure inside card.
- Browser screenshots per acceptance criterion at 375px and 1280px
  are attached to the PR build comment.

- Conflict cure 2026-12-16: merged origin/main (2571f824, #735; includes #733) in, no rebase. Board files conflicted; curation keeps PT-4 record 734 in-progress AND FW-09.7 tidy-up story; pr-number-map keeps rows 733+734; FW-09 stored rollup corrected Backlog→In progress (FW-09.6 in progress, 3 of 7 done); generated board files regenerated (record-states 39, status 53 stories 35/10/8); check-board-fresh OK, kanban-data tests pass, provenance PASSED. Still draft, merge on owner word.
