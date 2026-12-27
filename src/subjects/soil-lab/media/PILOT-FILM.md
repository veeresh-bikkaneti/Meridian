# Pilot lesson film — Soil formation & horizons (75-90s)

Status: **pilot segment shipped dark (hook+story, 24s); full 84s film pending demo+recap motion.**
Segment: `public/media/soil/formation-horizons-pilot-cut1.mp4` (1280x720, 24s, ~1.1MB, narration voiceover, mouths closed) + card loop `formation-horizons-card-loop-cut1.mp4` (4s muted, ~80KB) + `formation-horizons-pilot-cut1.vtt` (word-for-word test). Route: Muse image keyframe -> Muse video 3 chained true-motion clips -> ffmpeg compress. HF Wan 2.2 space authenticated and queued (event 51d69b14) but result stream unreadable via connector helper (SSE/binary); Kokoro af_heart voice not in local cache and HF resolve redirect host not allowlisted — narration recorded via Muse audio, Kokoro pending host approval. No music (none approved by name).
[measured] Muse video tool unavailable in this seat; Wan 2.2 free HF
space `mdtbmw/mdtbmw-wan22` upload succeeded, generate returned SSE
error immediately (anonymous quota exhausted, consistent with prior
lane). Per standing rule: one space, no domain-hopping approval
cards, never slideshow downgrade. Next: retry same space when quota
resets, or Muse video; chain last-frame clips to 84s.

Keyframe: `pilot-formation-horizons-keyframe.webp` (Pixar storybook,
child + soil scientist, Nebraska prairie pit, horizon bands readable,
no text, no human likeness). Viewed first-hand: approved as pilot
keyframe; educator to verify horizon colours/order.

## Script (84s, dialogue-led, max 3 terms: horizon, topsoil, bedrock)
- 0-7s Hook. CHILD: "Who stacked the stripes under the prairie?"
- 7-25s Story. EXPERT: "Time did, with help. Climate, living things,
  land shape, parent material, and time make soil, layer by layer.
  Each band is a horizon."
- 25-60s Demo (pause 1 predict-before-reveal at 35s). EXPERT points
  top to bottom: "Loose dark top. Dark topsoil where roots feed.
  Pale band, washed out. Browner band where bits gather. Broken
  rock. Then bedrock — solid rock, digging stops." CHILD tries:
  "So the pale one is where things washed away?" EXPERT: "Exactly."
- 60-84s Recap (pause 2 choose-next at 70s). CHILD: "Top to bottom:
  O, A, E, B, C, R — and not every soil has every layer." EXPERT:
  "Ready to read a pit yourself?"

Chapters: Wonder / Discover / Try It. Captions: WebVTT on by
default, speaker-labelled (`pilot-formation-horizons.vtt`).
Reduced motion: keyframe storyboard + transcript (this file).
Source: USDA NRCS New Hampshire Soils Handbook (see SOURCES.md).

## Cure lane 2026-12-27 (rock required-fix 3, media)
[measured] True motion for 7 films still blocked in this seat: no
video-generation tool is exposed here, and the free Wan space above
returned quota-exhausted on generate. Seven 84s films also need
last-frame chaining + casting/ear QA per film, which cannot be done
honestly inside one cure window. No slideshow was shipped as a film.
Shipped instead: warm Pixar-style 3D storybook plates for formation,
structure/drainage, erosion, land capability and survey topics
(film/plates/*.webp, answer-blind, viewed first-hand), plate-map
wiring so all 70 records resolve to a plate in SoilFilm (previously
only 14 did; 56 fell back to the flat scene), and
lesson/SoilFilmPlayer.tsx — lazy player with chapters, pause
points, WebVTT captions, speeds and reduced-motion handling that
renders the honest pending state until a real film file lands.
Texture and pH topics still reuse field plates; Pixar replacements
for those two are the remaining plate debt.

## Chunk2 cure 2026-12-27 (reviewer REJECT items 1-4)

Item 1, 7 true-motion films: still blocked, honestly. [measured]
This seat exposes no video-generation tool, and the one free Wan
space already returned quota-exhausted on generate in the prior
lane (above); per standing rule there is no domain-hopping for a
new space and no slideshow shipped as a film. All 7 films stay
`pending` in the manifest until a real motion route (owner video
skill quota reset, or the same free space when its quota resets)
produces chained 75-90s clips with casting/ear QA.

Item 2, plates: done. Texture-feel and chemistry/pH photo plates
replaced with warm storybook plates (child explorer + soil
scientist, Nebraska prairie, no text/digits, answer-blind, viewed
first-hand); the pH/nutrients topic now carries its own bespoke
garden-beds plate (`ph-nutrients.webp`) instead of reusing the
test-strip plate. Erosion-conservation, structure-drainage and
land-capability plates recompressed; every plate in film/plates
now sits at 10-80KB, guarded by beta.test.ts AC-6.

Items 3-4: progression enforced in gameplay (locked tiers never
deal; miss/reveal resets the streak; 3 consecutive first-try
picks unlock) and a flipped-harness black-box spec plays the
lesson at 390/768/1280. The flip itself is never committed.

## Round-2 cure 2026-12-27 (rock required-fix 3, films)

Pilot preview wired: SoilFilmPlayer (now lazy-loaded by the lesson
panel) shows the 24s formation segment with WebVTT captions on by
default, labelled a preview, plus the muted card loop (never under
reduced motion). The manifest stays pending for all 7 — a preview
is not a film.

Full-film attempt, measured this round: the free Wan 2.2 space
(authenticated, the one registered space) now completes — one
texture-feel keyframe clip generated in ~40s: 832x480, 49 frames,
2.04s, true motion verified from extracted frames (hand/ribbon
move, characters consistent). At 2.04s per clip an 84s film needs
~42 chained clips; 7 films need ~294 clips plus narration,
captions, casting/ear QA per film, against an unknown ZeroGPU
quota. That is a production run, not a cure-window task, and no
slideshow/pan-zoom was shipped as a substitute. Films remain
pending honestly until that run is scheduled; the route is proven
and priced above.

## Cut 2 2026-12-27 (Liz continue)
52s preview shipped dark: hook+story (dead air trimmed: 4.1s lead-in
and 4.1s tail removed) + demo pointing segment + recap segment +
closing segment, chained Muse-video true motion, ffmpeg concat,
854x480, 948KB, faststart. Captions attached in player (track
default on + toggle), transcript exact spoken lines, word-for-word
test. Still NOT the 75-90s ready film: two more segments (rain/
roots story, water-travel demo) blocked in this seat by
scheduled-video restriction on the generation tool; 6 topic films
pending same route. Ear UNVERIFIED (human ear owed). No music.

## Cut 3 2026-12-27 (Liz generate-from-main)
79s full-length preview shipped dark: cut2 + rain/roots segment
(13s, narration muxed, clip sound ducked) inserted after story +
water-travel segment (13.4s, scientist+boy narration muxed)
inserted after demo pointing. 854x480, 1.14MB, faststart, captions
retimed word-for-word (test), chapters/pauses/speeds wired in
preview player. Still preview, manifest pending: panel + human ear
owed; boy water line transcribed by local vosk ("So the bands are a
story water wrote?") — ear must confirm exact words. No music.

## Cut 4 2026-12-27 (Liz: cut3 needs fixing, re-render defects first)
79s preview shipped dark: rain/roots segment (mouth open, giant
worm, melted faces) and water-travel segment (boy cropped, melted
close-up) replaced with re-rendered clean segments (mouths closed,
clean faces/fingers, small worm, both in frame); narration audio,
captions, transcript, chapters/pauses unchanged. 854x480, ~1.09MB,
faststart. Still preview, manifest pending panel + human ear. No music.

## Cut 5 2026-12-27 (Liz: raise cap + letter-band teaching)
89s preview shipped dark: rebuilt from raw 1280x720 segments (not
the smeared cut4 encode) at ~198kbps video under owner-raised
~3MB lazy tap-to-load cap (card loop unchanged); letter-band
teaching beat inserted before recap — expert narration names
O/A/E/B/C/R against each band with on-screen letters, parent
material explained ("what soil forms from"); captions phrase-split
word-for-word (test), chapters/pauses retimed. Horizon letter
order per USDA NRCS soil horizon designations (O/A/E/B/C/R).
Still preview, manifest pending panel + human ear. No music.
