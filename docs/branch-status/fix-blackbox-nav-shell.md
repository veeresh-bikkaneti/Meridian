# fix/blackbox-nav-shell

FW-09.13: fixes for the five live findings reported on PR #739
(2026-12-17), owner order same day. Draft PR, no merge without
the owner's word.

- Age band: picker footer pill reads "Pick your age" while unset
  (never the silent full-access default); GeoDetective asks
  first for fresh deals too, not only resumes.
- Start over: difficulty, sound and read-aloud choices reset to
  first-run defaults; high contrast and map mode stay
  (accessibility / device capability), confirm copy says so.
- Update banner: in flow above the page (no overlap), "Later"
  dismissal kept for the session across routes and reloads.
- /kanban and /board: skeleton cards while loading.
- Polish: popover heading no longer duplicates the Scout Map
  pill; calm-switch knob fits its pill; contrast pill edge
  padding; answer line spacing ("8. 40 coins", never "8.40").

- Conflict cure ([opera] build, 2026-12-17): merged main
  a7ef4501 (#746) in; board union only — FW-09.7 Done/closes
  #746, FW-09.9 Done, FW-09.13 In progress linked #747.
  No product change beyond the merge.
