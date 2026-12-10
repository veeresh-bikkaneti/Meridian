# Scene-coverage guard — skip dark (unreleased) subjects

- **Branch:** `fix/scene-guard-skip-dark-subjects`
- **Base:** `main` @ `b1fdb74f2e21ce393f7139a91295effaed87346d`
- **Goal:** Teach `scripts/check-scene-coverage.mjs` (landed in #694)
  to skip a subject shipped dark (`released: false` in its
  `index.ts` default export). A dark subject cannot be played, so it
  cannot break the every-question-carries-an-animation promise
  (#692). Without this, PR #679's mental-math subject — dark, no
  scenes yet — fails the guard with 9 unbaselined gaps the moment it
  syncs with main, and the guard's own rule forbids baselining them.

## Owner ruling applied (2026-12-10)

Skip dark subjects in the guard rather than building Mental Math's
scenes first. The day a subject flips to `released: true`, the guard
counts it again and prebuild fails until its scenes exist — that
flip-time failure is the point.

## Done

- The guard reads `released` from the same default export the
  registry reads (`src/subjects/<id>/index.ts`). That file imports
  only its `items.ts` — already loaded by the guard — and a type;
  the case flow stays behind its lazy `load()`, so plain Node can
  import it without dragging in React or case-config.
- A dark subject is skipped and the skip is printed on every run
  (`SKIP DARK src/subjects/<id> ...`), and the summary line gains
  `dark=<ids|none>`, so the skip is visible in every prebuild log.
- A subject whose released value cannot be determined (no
  `index.ts`, the import throws, or `released` is not a boolean)
  fails the check loudly, naming the subject — never silently
  skipped, never silently counted.
- The baseline is untouched: exactly 17 entries before and after,
  and `check:scenes` on main still passes with gaps=17 known=17
  (journals still enumerates all-gap against its 16 entries; it is
  a live subject).
- Self-test grows 3 → 6 cases: the existing three unchanged (their
  fixture subjects now carry a released `index.ts`), plus dark-skip
  passes with the skip printed, the same subject flipped to
  released fails with its gaps named, and a subject with no
  `index.ts` fails loudly.

## Plants (scratch tree, never pushed)

- Fake dark subject (items, no scenes): guard passes, skip printed,
  gaps stay 17. Flipped to released: guard fails naming both gaps.
- One math scene description deleted: guard still fails naming the
  item (live-subject protection not weakened). Reverted: passes.

## Open

- Mental Math's scenes remain owed before its release flip; the
  guard now enforces that at flip time instead of at merge time.
