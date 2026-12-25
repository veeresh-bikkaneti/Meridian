# chrome/envirothon-integration — prompt 07 light phase

Base: main 983e8bef. Dark, no flip, no merge (owner word only).
Done: schema v1 freeze (`kit/lesson-schema.ts`), coverage validator +
sabotage tests (`kit/coverage-validator.ts`), optional coverage fields
on SubjectItem, lesson-film player spec + mockup captures (390/768/1280
+ 320/1920, owner approval pending — no player code), educator packet
template, merge-train/educator-gate doc, board FW-11 seat cards 01-07.
Pending: third-party review + blackbox/visual on exact head; station
PRs 01-06 land dark; educator packets; flip ONE station on owner word.
Cure round (rock review): live gate is fail-closed `released !== false`
(absent = dealt) for puzzle AND lesson verdicts; taughtConcepts use
ConceptIdSchema; vocabulary 1-3; film captions/transcript same-origin
relative paths only; SubjectItem + nested schemas `.strict()` and the
coverage validator rejects unknown record fields. Sabotage tests for
each. Still dark, no flip, no merge.
Cure round 2 (rock nit 2026-12-24): FW-11.7 board card now links
PR #964 (role ref) and branch chrome/envirothon-integration (work).
Slice A (2026-12-24): gap matrix + educator queue index
(`docs/envirothon/gap-matrix-educator-queue.md`), SHA-stamped
df96d082 (Water #970 merged). Docs only, dark,
UNVERIFIED, no flip. Slice B progression deferred pending fence
amendment; circuit after mockup.
Cure round (opera REQUEST CHANGES 2026-12-24): synced main df96d082
merge-in; Water educator packet cells corrected to present/cut,
UNVERIFIED, sign-off owed (packet landed in #970); FW-11.7 board
card links #972. Still draft/dark, no flip, no merge.
Cure round (rock REQUIRED FIXES 2026-12-24, head 1ab2d014): gap
matrix restamped e716594b (#971 noted, Forest still 14/dark);
FW-11.7 evidence stamp matched; Soil + Water Films cells note
unverified external WVCA video (coursework.ts educatorVerify);
Water packet cell reads cut for 56 of 70. Draft/dark, no merge.

Sync (2026-12-24): merged main 311d942b (#960 plates) merge-in;
gap matrix + FW-11.7 evidence restamped 311d942b, counts unchanged.
Draft/dark, no flip, no merge.
