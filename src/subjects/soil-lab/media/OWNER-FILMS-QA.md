# Owner Soil films QA (2026-12-30, release soil-films-2026-12-30)
29 clips, all 8.04s 1280x720 audio present. Sampled frames 1s/4s/7s each: human faces, no ape/animal morph, no burned answer text seen. Identity/wardrobe varies across scenes (not locked Fern-style continuity) and ear/lip-sync exactness not machine-verified, so wired as labelled preview segments, manifest stays pending, dark.
| Topic | Clips | Mapped | Verdict |
|---|---:|---|---|
| formation-horizons | 10 | Scene 1-10 in order | preview 80s |
| structure-color-drainage | 10 | comparing, discussing_color, examining_e902, matching, reading_color, watering_soil, watering_plants, examining_3164, reading_soil, gardening | preview 80s, scene order visual-inferred |
| ph-nutrients-fertility | 9 | Scene 1-7,9,10 | preview 72s, Scene 8 missing and needed |
| texture-feel | 7 | Scene 1 + 5-10 (48s clip ASR-verified) | preview 58s, scenes 2-4 missing |
| erosion / land / survey | 1 each | Scene 1 | pending scenes 2-10 |
Rejected: none outright; none promoted ready. 1280x720 retained; re-encoded CRF27 maxrate 1400k (~10MB each, was 32-36MB stream-copy) after the oversized assets broke build:pages prerender of / (500) in CI at 12d573b2; guard test caps owner films at 16MB.
