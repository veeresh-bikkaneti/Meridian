# chrome/envirothon-progression

Integration Slice B (FW-11.7, owner chrome, In progress): one pure
Envirothon progression module at `src/game/envirothon/progression.ts`
(teach-first ladder, placement, journal stamp, spaced revisit on the
review-deck intervals), soil migrated onto it same PR (soil
`curriculum/progress.ts` deleted, `SoilTier` = canonical `LadderTier`,
quiz-map `field` → `field-ready`). Dark, no UI, no flip. Persistence
is a port + reserved key; adapter/reset land with first consumer.

Sync (2026-12-24): merged main 311d942b (#970/#971/#960) merge-in,
zero conflicts. Draft/dark, no flip, no merge.

Cure (2026-12-24): rock REQUIRED FIXES — Master 3-streak stamp recorded
append-only in earnedUnlocks (survives later miss/other tier, negative
test red→green); FW-11.7 board card links #973 + this branch, In progress.
