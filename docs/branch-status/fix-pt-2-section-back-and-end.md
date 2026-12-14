# fix/pt-2-section-back-and-end — PT-2 section back button and end screens

Story PT-2, kanban card FW-09.4. Base: main `19f99419`.

## What changed

- One shared `SectionBackLink` ("← <Section>") in the header back slot:
  GeoDetective and Cold Trail and `/flags` link to Map Games; the
  subject picker links back to Home; puzzle screens link to All
  subjects. Hash links work from a direct link and inside the shell.
- Cold Trail gains an End game button in its header, with the same
  confirm dialog mechanics as GeoDetective (end outright, pause, or
  keep playing; a revealed case confirms and leaves).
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
  validator now rejects a lead carrying one.

## Open

- AC-6 needs a frozen-fixture update by the owner: the four
  projection tests compare against frozen main fixtures that still
  carry the removed notes (chemistry `main-189c021b.json`, physics
  `main-64071587.json`, math `main-7bc4d8f2.json`,
  general-knowledge `main-7c04e3a7.json`). The fixture and its test
  were not edited or loosened here.
- New kid-facing copy proposed, awaiting the owner's word: "You
  finished the set!", "You found all N flags in this set.", "You
  solved all N <subject> puzzles!", "Play again", "Back to Map
  Games", "Back to subjects", "Pick your age first", "Then
  <subject> starts right away.", "Not now", and the Cold Trail
  end-game dialog lines adapted from GeoDetective's.
- The picker header back link is labelled "Home" because the picker
  is the Why Do We Learn This? section itself; the progress dashboard
  sub-screen keeps its in-content back control and got no header link.
