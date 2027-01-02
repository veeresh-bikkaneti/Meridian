# Envirothon Water & Watershed station

Dark beta station, `released: false` on the subject, every record and
every lesson. Nothing here is reachable in production.
(source: src/subjects/water-watershed/index.ts)

## Topics and progression

Seven teach-first topics, lessons 1 to 7, each beginner to explorer to
field-ready to master: watersheds and the hydrologic cycle; streams,
wetlands and groundwater; water quality and chemistry;
macroinvertebrates and bioindicators; fish and aquatic habitat;
pollution, runoff and the Ogallala; monitoring, policy and
stewardship. Seventy records, each carrying topic, tier, lesson,
taught concepts, official source, educator verdict and content hash.
(source: src/subjects/water-watershed/lessons.ts;
source: src/subjects/water-watershed/EDUCATOR-PACKET.md)

Progression uses the shared Envirothon engine: lesson complete
unlocks Beginner, 80 percent or three correct in a row unlocks the
next tier, earned unlocks never re-lock, progress stays on device.
(source: src/game/envirothon/progression.ts)

## Components

Lesson-first flow with checklist, illustrated lesson (storybook
plate per lesson), guided practice, narration with sentence
highlighting, animated flow diagrams and quiz with clue scenes,
plates and the two-outlets height grid, built inside the Water
folder as a lazy component. Lessons unlock in order; skipping
previews practice without marking a lesson done; phase and tier
persist on device so a reload resumes. Film slots exist for all
seven lessons with scripts; narration audio (natural-tone US male
narrator voiceover, mouths closed), WebVTT captions, transcripts and
a word-timing manifest for synced highlighting are pushed under
public/assets/water/; one rendered true-motion film is wired
(kick-net-sampling, 15s + muted 4s loop) and the other 6 are still
owed (no slideshow stand-in), their slots falling back honestly to
the illustrated lesson.
(source: src/subjects/water-watershed/film/SCRIPTS.md)

## Verification and beta waiver

Educator verdict is UNVERIFIED everywhere. The owner waived real
human educator sign-off for the full beta on Dec 27, 2026, until a
real educator reviews; nothing is marked human-verified. The shared
live gate still requires VERIFIED, so a flip PR must encode the
waiver there. Background verification, confidence tags and source
links live only in the educator packet, never in player text.
(source: src/subjects/water-watershed/EDUCATOR-PACKET.md)

## Integrator dependencies

Shared lesson-first shell hook, storage key registration and any
speech-synthesis platform port are requested from the Chrome
integrator (FW-11.7) in the PR; Water does not cross its fence.
(source: src/subjects/kit/types.ts)
