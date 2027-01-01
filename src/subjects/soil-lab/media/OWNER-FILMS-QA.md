# Owner Soil films QA (2026-12-30, release soil-films-2026-12-30)
29 clips, all 8.04s 1280x720 audio present. Sampled frames 1s/4s/7s each: human faces, no ape/animal morph, no burned answer text seen. Identity/wardrobe varies across scenes (not locked Fern-style continuity) and ear/lip-sync exactness not machine-verified, so wired as labeled preview segments, manifest stays pending, dark.
| Topic | Clips | Mapped | Verdict |
|---|---:|---|---|
| formation-horizons | 10 | Scene 1-10 in order | preview 80s |
| structure-color-drainage | 10 | comparing, discussing_color, examining_e902, matching, reading_color, watering_soil, watering_plants, examining_3164, reading_soil, gardening | preview 80s, scene order visual-inferred |
| ph-nutrients-fertility | 9 | Scene 1-7,9,10 | preview 72s, Scene 8 missing and needed |
| texture-feel | 7 | Scene 1 + 5-10 (48s clip ASR-verified) | preview 58s, scenes 2-4 missing |
| erosion / land / survey | 1 each | Scene 1 | pending scenes 2-10 |
Rejected: none outright; none promoted ready. 1280x720 retained; re-encoded CRF27 maxrate 1400k (~10MB each, was 32-36MB stream-copy) after the oversized assets broke build:pages prerender of / (500) in CI at 12d573b2; guard test caps owner films at 16MB.

## Rock inline cure 2026-12-31 (discussion_r5109587239/43/49/51)
- Formation/structure/pH: original release clips (29, each 1280x720, <6MB) now served sequentially per scene with per-scene VTT; re-encoded owner concats + unused 854x480 flow-cut1 duplicates removed. Delivered resolution = source, guard-tested via tkhd.
- Texture: complete scenes 1-10 film wired (71s, transcript/captions/chapters/pauses updated); superseded 58s preview removed. Delivered 854x480; original HD source clips were NOT preserved on branch/release, so HD cannot be restored from received material — flagged, no owner re-ask.
- pH scene 8: bonus clip b1 was reported received 2026-12-31 12:21Z but no such file exists on branch, release, or workspace — Chrome no longer has it; pH stays 9 clips (1-7,9,10), scene 8 listed missing. Said plainly before any owner generation request.
- Erosion/land/survey scene 2: wired as lesson previews with VTT; supplied sources are 640x360, no HD original in release/branch — recorded + flagged, not upscaled, no replacements generated, no owner ask.
- Unfinished video never blocks TTS/read-along/play-pause/progress/practice/quiz/path: lesson completion is read/listen-based, film is preview-only.

## HD texture insert backup 2026-12-31 (discussion_r5110470747)
- Exact removed file `texture-feel-insert-cut2.mp4` recovered from commit `8508f27e` (git blob `7a66bec5d92d47cd34154cfd18f54aa5991eea37`) and saved outside the app as a `soil-films-2026-12-30` release asset: https://github.com/veeresh-bikkaneti/Meridian/releases/download/soil-films-2026-12-30/texture-feel-insert-cut2.mp4
- Verified exact copy: 2,740,151 bytes, 27.5s, H.264 1280x720 at 24fps, SHA-256 `1225d15a595ec7865fab2807f1c28e957d0163eac8484f0924eee8a76b5ad9fc` (release asset digest matches the recovered file). It is deliberately not re-added under `public/media/soil/` or wired into the lesson.

## Rock inline cure 2026-12-31 evening (discussion_r5113208804/06/09/14)
- pH scene 8 is included (15.1s); the only preserved copy is the branch file at 640x360 — no HD original exists in the `soil-films-2026-12-30` release, branch history, or workspace. Recorded per-clip in `clipSourceSizes` (scene 8 = 640x360, others 1280x720); learners see a per-scene quality note; guard test fails if any delivered clip differs from its recorded source resolution. Player timing now derives from per-clip durations, not index × uniform seconds.
- SUPERSEDED 2026-12-31 (owner: raise cap + split long films): erosion/land/survey/texture re-encoded per-scene from the owner originals preserved in the workspace upload library (ASR-mapped scene by scene), CRF21 at source resolution, <=6MB per lazy clip. Scene 2 of erosion/land/survey remains a 640x360 supplied source, recorded per-clip and named to learners; every other new clip is 1280x720. Structure scene 11 recap wired. Squeezed single-file cuts removed.
- Superseded scene-02-only mp4/vtt (erosion/land/survey) removed; guard test keeps them gone.

## Rock inline cure 2026-12-31 late (discussion_r5114561096)
- Declared preview seconds now equal the rounded ffprobe clip sums for all seven films (formation 81.0s, texture 77.5s→78, structure 87.0s, pH 88.0s, erosion 138.3s→138, land 110.2s→110, survey 89.0s→89); guard test fails if a declared duration drifts from its clip durations. Preview copy picks a/an from the spoken duration ("an 81-second cut", "a 78-second cut").
- Pending chapter seek now applies in `onLoadedMetadata` instead of synchronously after `load()`; playback of a seeked clip starts only after the seek lands.

## Rock inline cure 2026-12-31 night (discussion_r5114561083)
- The 29 owner originals (formation 10, structure 10, pH 9 excluding scene 8) were restored byte-identical from release `soil-films-2026-12-30`, replacing the CRF21 re-encodes in `public/media/soil/`. No re-encode: SHA-256 verified 29/29 against the release asset digests after copying into place. All 1280x720, 8.042667s each (ffprobe), largest 5.94MB. The texture insert asset stays excluded (backup only, above).
- Declared preview seconds follow the restored originals: formation 80, structure 86, pH 87 (scene 8 stays the preserved 640x360 15.1s copy; structure scene 11 recap stays 6.0s).
- Erosion, land, and survey previews now carry populated pause prompts (two per film) like the other topics.
