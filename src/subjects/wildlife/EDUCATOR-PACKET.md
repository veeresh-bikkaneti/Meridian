# Wildlife educator packet — FW-11.4 (beta)

## Packet header

- Station: Wildlife · Records: 70 · Lessons: 7 · Films: 7 labelled DARK PREVIEWS, not finished films (2026-12-29) — narration muxed INTO each MP4, true-motion opening scene (12–15 s) looping under the full Kokoro am_michael narration (39.8–68.5 s) + silent 4 s card loops, all ≤1.16 MB / loops ≤160 KB; habitat/id/populations restored to native 854×480 from pre-mux git sources and re-muxed (ffprobe + volumedetect ≈−21 dB + speech-envelope correlation ≥0.95 verified), other four native 640×360; no new scenes generated pending the owner's film decision, full 75–90 s multi-scene films still owed, AC-3 partial; no fake player or slideshow
- Packet content hash (sha256, records+lessons): `27d3b59c971bf738f5ad5acebba4c0bcd81588909a55d4a7fb5bbcde910bd182`
- Record contentHash: sha256 of canonical record JSON (sorted keys, no spaces), excluding the hash field itself.
- Reviewers: expert ____ · HS teacher ____ · Dates: ____ (signature fields blank — never forged)
- Human educator sign-off: **waived for beta by owner, 2026-12-27; future human review pending.**
- Background verification: every record/lesson below checked against the cited official primary source on 2026-12-27; result recorded per question as **beta fact-check passed under owner waiver**. `educatorVerdict` remains `UNVERIFIED` in code because no human educator has signed.
- Confidence: all topic claims Moderate [Moderate 1/1] or better per topic (single opened primary per claim; no claim reached High 3/3). Qualifications applied: edge habitat is species-dependent, not always most species-rich; pellet shape alone is weak evidence; claw marks vary with substrate; carrying capacity varies with resources/season; introduced is not automatically invasive; succession paths vary by region.
- Safe-observation note: keep-distance/no-approach verified [Moderate 1/1] (USDA Forest Service wildlife safety). "Do not handle scat" was not verified on an opened agency page: **Data not available.** Kept as a precautionary instruction, not an agency-cited claim.
- Narration: recorded 7 of 7 — natural-tone US male voiceover (Kokoro am_michael, en-US) for six topics; Migration re-recorded 2026-12-29 with natural US female voice (Kokoro af_heart) as casting match for the female avatar, mouths closed, superseding male narrator for this character rendered locally from the lesson prose, tap-to-play resumable player (labelled keyboard play/pause, on-device position per topic, read-from-any-paragraph, fast-forward, measured word highlighting — forced alignment of the approved audio, all 801 spoken words measured, 0 interpolated, em-dash tokens carry waveform-measured pause spans, audio not re-recorded), WebVTT captions + transcript (`public/assets/wildlife/`); one voice at a time (film preview and narration pause each other); device-voice narration remains the fallback if a recording cannot play, with the platform move blocked until #975 lands. Progress + listening position persist on-device under the reserved Envirothon progress key via the platform storage port; key registration + envelope ratification are integrator requests.
- Plates: tracks, skull-teeth and otter/kelp plates redrawn to show their diagnostic features (five long toes; flat ridged molars, no fangs; kelp in coastal water). The remaining plates are still flat, near-identical meadow scenes — distinct Pixar 3D-style plates for all 70 remain **owed**; AC-4 is not complete.
- Integrator note: the shared coverage validator requires `VERIFIED` verdicts on live records/lessons. The later flip PR must reconcile the beta waiver with that gate; this PR does not change the shared validator and releases nothing.

## ×2 reviewer subset (18 items)

Species/skull/track identification and measurement items — wildlife expert + high school teacher. Human reviews **waived for beta by owner, 2026-12-27; future human review pending**.

- `wildlife:signs:tracks` (beginner, 7-10)
- `wildlife:signs:scat-and-pellets` (beginner, 7-10)
- `wildlife:signs:rub-and-scrape` (explorer, 10-18)
- `wildlife:signs:feeding` (explorer, 10-18)
- `wildlife:signs:two-clues` (master, 10-18)
- `wildlife:signs:order` (field-ready, 10-18)
- `wildlife:id:beak` (beginner, 7-10)
- `wildlife:id:camouflage` (beginner, 7-10)
- `wildlife:id:webbed-feet` (beginner, 7-10)
- `wildlife:id:big-eyes` (explorer, 7-10)
- `wildlife:id:tracks-claws` (explorer, 10-18)
- `wildlife:id:skulls-teeth` (explorer, 10-18)
- `wildlife:id:eyes-forward` (field-ready, 10-18)
- `wildlife:id:key-step` (field-ready, 10-18)
- `wildlife:id:conflicting` (master, 10-18)
- `wildlife:id:key-work` (master, 18+)
- `wildlife:populations:mark-recapture` (field-ready, 10-18)
- `wildlife:populations:survey-limits` (master, 10-18)

## Topic: `wildlife:habitat` — Habitat: Food, Water, Shelter and Space

- Tier counts: beginner 3 · explorer 3 · field-ready 2 · master 2
- Lesson script: hook — Every wild animal carries a shopping list it can never put down. Story — Mina the field mouse wakes under a brush pile. Breakfast is seeds in the meadow. A drink waits at the creek. When a shadow passes overhead, the brush pile hides her. Her whole world — food, water, shelter and space close together — is her habitat. Demo — Walk a trail in your mind and check the four needs one by one. Where food, water, shelter and space sit close together, animals can live. Where one is missing, they must travel or leave. Recap — Habitat means food, water, shelter and space together. An edge is where two habitats meet. A home range is the area an animal travels; a territory is the part it defends.
- Guided practice: worked — Think of a pond frog. It eats insects (food), lives in and near pond water (water), hides among reeds (shelter), and needs room to hop and hunt (space). All four needs are met in one place: that is its habitat. Try — Picture a rabbit in a meadow with brush piles and a creek nearby. Name its food, water, shelter and space. Hint: grass is food; brush is shelter. Try before you peek at the choices in the puzzles.
- What this lesson covers: habitat-needs, food, water, shelter-cover, space, home-range, territory, edge, habitat-vs-home, arrangement
- Vocabulary: habitat — the place that gives an animal food, water, shelter and space; shelter (cover) — a safe place to hide, rest and raise young; edge — where two kinds of habitat meet, like field and forest
- Coverage map: wildlife:habitat:needs [habitat-needs, food, water, shelter-cover, space]; wildlife:habitat:edge [edge, food, shelter-cover]; wildlife:habitat:shelter [shelter-cover]; wildlife:habitat:water [water, habitat-needs]; wildlife:habitat:arrangement [arrangement, habitat-needs]; wildlife:habitat:home-range [home-range, space]; wildlife:habitat:territory [territory, home-range]; wildlife:habitat:missing-need [habitat-needs, water, arrangement]; wildlife:habitat:edge-tradeoff [edge, shelter-cover]; wildlife:habitat:plan-tradeoff [arrangement, edge, habitat-needs]
- Film: **dark preview (not a finished film)** — `public/assets/wildlife/wildlife-lesson-habitat.mp4` (51.97 s, 854×480, narration muxed in, opening scene loops) + `-card.mp4` loop; narration `.opus`, captions `.vtt`, transcript wired. Full 75–90 s multi-scene film still owed; AC-3 not complete.
- Lesson source: US Fish & Wildlife Service — What We Do — Stone Lakes National Wildlife Refuge (https://www.fws.gov/locations/stone-lakes-national-wildlife-refuge/what-we-do) [Moderate 1/1]

### `wildlife:habitat:needs` — beginner · 7-10

- Plate: `film/plates/needs-habitat.svg` · alt: "A pond beside a meadow with trees and tall grass in warm light" · 42878 bytes
- Question: Which set lists what every wild animal needs from the place it lives?
- Choices: Food and toys | Food, water, shelter and space | Only water
- Answer: Food, water, shelter and space — feedback: Habitat must supply food, water, shelter or cover, and enough space.
- Taught concepts: habitat-needs, food, water, shelter-cover, space
- Official source: US Fish & Wildlife Service — What We Do — Stone Lakes National Wildlife Refuge (https://www.fws.gov/locations/stone-lakes-national-wildlife-refuge/what-we-do) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `3e0440ddb293e570b59446fa459c197a120fbc95e31109fd47a13b56d7620b0d`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:habitat:edge` — beginner · 7-10

- Plate: `film/plates/edge-habitat.svg` · alt: "A sunny meadow meeting a green forest along a winding border" · 29984 bytes
- Question: Where are field and forest both close enough to use in one short trip?
- Choices: In the middle of a bare field | On a paved lot | Where field meets forest
- Answer: Where field meets forest — feedback: An edge puts open-ground food next to tree cover, so many species feed and hide there. Edges do not always hold the most species, but they are busy places.
- Taught concepts: edge, food, shelter-cover
- Official source: USDA Forest Service — 2.10 Edge Effects of Corridors (https://www.fs.usda.gov/nac/buffers/guidelines/2_biodiversity/10.html) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `a3a26e97516ed5ad7814baaa094138717be0d21adb4d78eb1b33d9b8f137b289`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:habitat:shelter` — beginner · 7-10

- Plate: `film/plates/shelter-habitat.svg` · alt: "A tangled brush pile in tall grass under a wide blue sky" · 39227 bytes
- Question: A mouse sees a hawk's shadow. Where is it safest?
- Choices: Under a brush pile | In the middle of short grass | On top of a fence post
- Answer: Under a brush pile — feedback: Brush piles are cover: they hide small animals from hunters and weather.
- Taught concepts: shelter-cover
- Official source: Missouri Department of Conservation — Raccoon (field guide) (https://mdc.mo.gov/discover-nature/field-guide/raccoon) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `7665d9d9f2340088a775eeb7b7d2f3ab3d7e603b1dcc4875a565479a0dc3f55d`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:habitat:water` — explorer · 7-10

- Plate: `film/plates/water-habitat.svg` · alt: "A small creek winding through grass with muddy banks" · 36228 bytes
- Question: In a dry month, why do so many animals visit the creek?
- Choices: They like wet feet | They need drinking water | Water makes them invisible
- Answer: They need drinking water — feedback: Every animal needs water, so in dry weather they travel to where water remains.
- Taught concepts: water, habitat-needs
- Official source: US Fish & Wildlife Service — What We Do — Stone Lakes National Wildlife Refuge (https://www.fws.gov/locations/stone-lakes-national-wildlife-refuge/what-we-do) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `fe5406400008d4cffa2035b74d20dbccf399827fcde39042ced55635567f68ad`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:habitat:arrangement` — explorer · 10-18

- Plate: `film/plates/arrangement-habitat.svg` · alt: "Two green meadows divided by a path, one with a pond and brush" · 43217 bytes
- Question: Meadow A has food, water, shelter and space side by side. Meadow B has the same four, miles apart. Which is better habitat for a rabbit?
- Choices: Meadow B, because rabbits like long trips | They are equal, because the list is the same | Neither, rabbits need no shelter | Meadow A, because the needs are close together
- Answer: Meadow A, because the needs are close together — feedback: Arrangement matters: needs close together mean less travel and less danger between them.
- Taught concepts: arrangement, habitat-needs
- Official source: USDA Forest Service — 2.10 Edge Effects of Corridors (https://www.fs.usda.gov/nac/buffers/guidelines/2_biodiversity/10.html) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `a03e00e0d9f5bdeb0749ed6ce77976f1770103d2311b71afe75aae35b197feac`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:habitat:home-range` — explorer · 10-18

- Plate: `film/plates/home-range-habitat.svg` · alt: "Rolling fields and woods with a winding animal path" · 31712 bytes
- Question: What is an animal's home range?
- Choices: The whole area it travels to live | The den where it sleeps | Only the part it defends | The place it was born
- Answer: The whole area it travels to live — feedback: A home range is the full area an animal uses for food, water, shelter and mates.
- Taught concepts: home-range, space
- Official source: Missouri Department of Conservation — Raccoon (field guide) (https://mdc.mo.gov/discover-nature/field-guide/raccoon) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `d3deb7ef6e92e7edfe1d91d19eadb44dcd383d88361b14f1f14c9f70d8ddcb92`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:habitat:territory` — field-ready · 10-18

- Plate: `film/plates/territory-habitat.svg` · alt: "A wooden fence across a meadow with trees behind it" · 37561 bytes
- Question: A bird chases rivals away from one corner of the area it travels. That defended corner is its…
- Choices: Home range | Territory | Habitat | Migration route
- Answer: Territory — feedback: A territory is the defended part of a home range; the home range is the whole travelled area.
- Taught concepts: territory, home-range
- Official source: US Fish & Wildlife Service — What We Do — Stone Lakes National Wildlife Refuge (https://www.fws.gov/locations/stone-lakes-national-wildlife-refuge/what-we-do) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `dcfa7f7beb60cf39b6efeab0026a9230ae2eedd1717ebb7bf31e67a09620111f`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:habitat:missing-need` — field-ready · 10-18

- Plate: `film/plates/missing-need-habitat.svg` · alt: "A dry golden field with brush piles and cracked earth" · 33859 bytes
- Question: A field has food, brush shelter and plenty of space, yet rabbits keep leaving in summer. What is most likely missing?
- Choices: More space | Taller grass | Water | More brush
- Answer: Water — feedback: Check the four needs: food, shelter and space are present, so water is the missing need.
- Taught concepts: habitat-needs, water, arrangement
- Official source: USDA Forest Service — 2.10 Edge Effects of Corridors (https://www.fs.usda.gov/nac/buffers/guidelines/2_biodiversity/10.html) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `0e028fb3c2cb0e4a65ce5f72f0ca96ca1951f55029db15b8909f683c1b6f1d92`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:habitat:edge-tradeoff` — master · 10-18

- Plate: `film/plates/edge-tradeoff-habitat.svg` · alt: "A sunlit path cutting through tall green forest" · 28266 bytes
- Question: Cutting a wide path through deep forest creates new edge. Who may lose out?
- Choices: Animals that feed along edges | Plants that like sunlight | No animal is affected | Animals that need deep, quiet forest interior
- Answer: Animals that need deep, quiet forest interior — feedback: Edge helps edge species but shrinks interior habitat; forest-interior animals can lose.
- Taught concepts: edge, shelter-cover
- Official source: Missouri Department of Conservation — Raccoon (field guide) (https://mdc.mo.gov/discover-nature/field-guide/raccoon) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `0161fd9f4754ddd57be876a8e20fd0fce4ddaa76ebbf90272630d157e5b79d48`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:habitat:plan-tradeoff` — master · 18+

- Plate: `film/plates/plan-tradeoff-habitat.svg` · alt: "A farm corner with a creek, grass and brush beside fields" · 42799 bytes
- Question: A landowner can restore one corner: a pond far from cover, or brush and grass beside the existing creek. Which better serves the most wildlife, and why?
- Choices: Brush and grass by the creek, because needs sit close together | The far pond, because water alone is enough | Either, arrangement does not matter | Neither, farms cannot help wildlife
- Answer: Brush and grass by the creek, because needs sit close together — feedback: Needs arranged close together serve more species; a lone pond far from cover leaves shelter and food distant.
- Taught concepts: arrangement, edge, habitat-needs
- Official source: US Fish & Wildlife Service — What We Do — Stone Lakes National Wildlife Refuge (https://www.fws.gov/locations/stone-lakes-national-wildlife-refuge/what-we-do) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `8aecc7879bfc5fc731259e6d07a710597f2504a11cdb3df506a64f59620a3e5a`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

## Topic: `wildlife:signs` — Reading Sign: Tracks, Scat and Marks

- Tier counts: beginner 3 · explorer 3 · field-ready 2 · master 2
- Lesson script: hook — Animals write their diary on the ground, if you know how to read it. Story — After rain, the trail is a storybook. Hand-like prints by the creek, pellets under the oak, a rubbed sapling at the bend. Nobody saw the animals, yet the whole night is written there. Demo — Good trackers check three things: shape, size and pattern. Then they look for a second clue nearby before naming the maker. Recap — Tracks, scat, pellets, rubs, scrapes, beds and feeding sign all tell who was here. Look with your eyes, keep your distance, and never handle scat.
- Guided practice: worked — Mud by a stream holds a print like a tiny hand with five long toes. Five toes plus a hand shape points to a raccoon. Notice we read the clue, not the animal itself — that is sign. Try — On a trail you see small round pellets and a sapling with bark rubbed off. Which animal left both? Hint: think of a deer standing, feeding and marking. Decide before the puzzles.
- What this lesson covers: tracks, scat-pellets, rubs-scrapes, feeding-sign, beds, safe-observing, sign-vs-sighting, trails
- Vocabulary: track — a footprint an animal leaves in mud, dust or snow; scat — animal droppings; pellets are small round droppings; rub and scrape — marks a deer makes by rubbing antlers and pawing earth
- Coverage map: wildlife:signs:tracks [tracks]; wildlife:signs:scat-and-pellets [scat-pellets]; wildlife:signs:bed [beds, sign-vs-sighting]; wildlife:signs:safe-look [safe-observing, scat-pellets]; wildlife:signs:rub-and-scrape [rubs-scrapes]; wildlife:signs:feeding [feeding-sign, tracks]; wildlife:signs:trail [trails, sign-vs-sighting]; wildlife:signs:two-clues [tracks, scat-pellets, sign-vs-sighting]; wildlife:signs:order [tracks, trails]; wildlife:signs:survey-plan [sign-vs-sighting, safe-observing, trails]
- Film: **dark preview (not a finished film)** — `public/assets/wildlife/wildlife-lesson-signs.mp4` (39.79 s, 640×360, narration muxed in, opening scene loops) + `-card.mp4` loop; narration `.opus`, captions `.vtt`, transcript wired. Full 75–90 s multi-scene film still owed; AC-3 not complete.
- Lesson source: Missouri Department of Conservation — Raccoon (field guide) (https://mdc.mo.gov/discover-nature/field-guide/raccoon) [Moderate 1/1]

### `wildlife:signs:tracks` — beginner · 7-10

- Plate: `film/plates/tracks-signs.svg` · alt: "A muddy hand-like print with five long toes beside a stream" · 34158 bytes
- Question: A muddy print looks like a tiny human hand with five long toes. Which animal left it?
- Choices: Deer | Rabbit | Raccoon
- Answer: Raccoon — feedback: Raccoons leave hand-like prints with five long toes on front and back feet.
- Taught concepts: tracks
- Official source: Missouri Department of Conservation — Raccoon (field guide) (https://mdc.mo.gov/discover-nature/field-guide/raccoon) [Moderate 1/1]
- ID/measurement (×2 reviewers): yes
- contentHash: `bd5a7871b9b27b4b02a8a28d3d08eddcabc67e8a0f727017d4784c1e08885cae`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:signs:scat-and-pellets` — beginner · 7-10

- Plate: `film/plates/scat-and-pellets-signs.svg` · alt: "Small round pellets scattered on a forest trail among leaves" · 34493 bytes
- Question: You find a scatter of small round pellets on a forest trail. Which animal most likely left them?
- Choices: Deer | Fox | Owl
- Answer: Deer — feedback: Deer often leave small round pellets in a loose scatter. Pellet shape alone is weak evidence, so trackers look for tracks or beds nearby too.
- Taught concepts: scat-pellets
- Official source: Indiana Department of Natural Resources — Deer Scouting Basics (https://www.in.gov/dnr/fish-and-wildlife/wildlife-resources/animals/white-tailed-deer/deer-scouting-basics) [Moderate 1/1]
- ID/measurement (×2 reviewers): yes
- contentHash: `d8227284f5d3f2fca660c5ac906a59379d1e071d5244fdf2c29d7689e88a40b1`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:signs:bed` — beginner · 7-10

- Plate: `film/plates/bed-signs.svg` · alt: "An oval of flattened grass in a green meadow" · 36734 bytes
- Question: An oval patch of grass is pressed flat where something rested. This is an example of…
- Choices: A nest of eggs | Animal sign | A burrow entrance
- Answer: Animal sign — feedback: Beds — flattened resting spots — are sign: evidence an animal was there.
- Taught concepts: beds, sign-vs-sighting
- Official source: USDA Forest Service — Intermountain Region Wildlife Safety (https://www.fs.usda.gov/r04/safety-ethics/wildlife-safety) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `b27ab447f6c7a71fc305af59cb46c5c36025df075f284501c1aca0bd87e5440d`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:signs:safe-look` — explorer · 7-10

- Plate: `film/plates/safe-look-signs.svg` · alt: "A forest trail with leaves and soft morning light" · 34144 bytes
- Question: You find droppings on a trail. What is the safe way to study them?
- Choices: Pick them up to check the shape | Carry them home in a pocket | Look closely without touching
- Answer: Look closely without touching — feedback: Scat can carry germs. Look, sketch or photograph, and leave it where it lies.
- Taught concepts: safe-observing, scat-pellets
- Official source: Missouri Department of Conservation — Raccoon (field guide) (https://mdc.mo.gov/discover-nature/field-guide/raccoon) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `9301398e949cecab02330a55bcc64d23251dd83012cc3976b9dcbd7a35d94e3c`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:signs:rub-and-scrape` — explorer · 10-18

- Plate: `film/plates/rub-and-scrape-signs.svg` · alt: "A young sapling with rubbed bark and bare earth beneath" · 28887 bytes
- Question: A sapling with bark rubbed off and bare earth pawed beneath it is sign of what?
- Choices: A beaver cutting wood | A buck deer marking the area | A bear climbing | A porcupine gnawing the bark
- Answer: A buck deer marking the area — feedback: Bucks rub antlers on saplings and paw scrapes to leave scent and sign.
- Taught concepts: rubs-scrapes
- Official source: Indiana Department of Natural Resources — Deer Scouting Basics (https://www.in.gov/dnr/fish-and-wildlife/wildlife-resources/animals/white-tailed-deer/deer-scouting-basics) [Moderate 1/1]
- ID/measurement (×2 reviewers): yes
- contentHash: `193d84abfe2749294e84ef25e9b45bf69c8097c10d1701ebfe72a761ac43010e`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:signs:feeding` — explorer · 10-18

- Plate: `film/plates/feeding-signs.svg` · alt: "Cut stems and muddy prints at the edge of a pond" · 33626 bytes
- Question: Stems are cut at an angle near a pond, with wide flat tracks in the mud. The best next step is…
- Choices: Name the animal from the stems alone | Ignore the tracks | Check both clues together before naming the animal | Wait to grab the animal
- Answer: Check both clues together before naming the animal — feedback: Two clues together — feeding sign plus tracks — name the maker more surely than either alone.
- Taught concepts: feeding-sign, tracks
- Official source: USDA Forest Service — Intermountain Region Wildlife Safety (https://www.fs.usda.gov/r04/safety-ethics/wildlife-safety) [Moderate 1/1]
- ID/measurement (×2 reviewers): yes
- contentHash: `f21bd11fee78fe45f3047a3c2128912daa2322d7b9c4f88861513d0455a037ac`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:signs:trail` — field-ready · 10-18

- Plate: `film/plates/trail-signs.svg` · alt: "A narrow worn path threading through green brush" · 44203 bytes
- Question: Why do many animals use the same narrow trail through brush?
- Choices: Trails are built by people for animals | Animals cannot make new paths | The trail hides their smell completely | It is the easiest, safest route between needs
- Answer: It is the easiest, safest route between needs — feedback: Trails link food, water and shelter by the easiest route, so many species share them.
- Taught concepts: trails, sign-vs-sighting
- Official source: Missouri Department of Conservation — Raccoon (field guide) (https://mdc.mo.gov/discover-nature/field-guide/raccoon) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `a4e6d08153b956d989425422f0a32c414cb087a2bd349867de4e3a8af3a80de3`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:signs:two-clues` — master · 10-18

- Plate: `film/plates/two-clues-signs.svg` · alt: "A hard dry trail with scattered pellets and stones" · 22021 bytes
- Question: Round pellets are the only sign, with no tracks nearby. How sure can you be a deer left them?
- Choices: Only fairly sure; pellet shape alone is weak evidence | Completely sure | Not at all; pellets mean nothing | Sure it was a rabbit
- Answer: Only fairly sure; pellet shape alone is weak evidence — feedback: Pellet shape alone is weak evidence. A second clue, like tracks or a bed, makes the call surer.
- Taught concepts: tracks, scat-pellets, sign-vs-sighting
- Official source: Indiana Department of Natural Resources — Deer Scouting Basics (https://www.in.gov/dnr/fish-and-wildlife/wildlife-resources/animals/white-tailed-deer/deer-scouting-basics) [Moderate 1/1]
- ID/measurement (×2 reviewers): yes
- contentHash: `1934320b49483dc187b92b04180042e19c72de66904e83a5922515e44572da9a`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:signs:order` — field-ready · 10-18

- Plate: `film/plates/order-signs.svg` · alt: "Two sets of animal prints crossing in wet mud" · 25956 bytes
- Question: Rabbit prints are pressed on top of fox prints in wet mud. Which animal passed later?
- Choices: The fox | The rabbit | Both at once | You can never tell
- Answer: The rabbit — feedback: The print on top was made last, so the rabbit crossed after the fox.
- Taught concepts: tracks, trails
- Official source: USDA Forest Service — Intermountain Region Wildlife Safety (https://www.fs.usda.gov/r04/safety-ethics/wildlife-safety) [Moderate 1/1]
- ID/measurement (×2 reviewers): yes
- contentHash: `d639f5c4da811e5629b142b7633db36e4fab8e27aa59df41faf7846305443950`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:signs:survey-plan` — master · 18+

- Plate: `film/plates/survey-plan-signs.svg` · alt: "A quiet woodland path with dappled sunlight" · 31855 bytes
- Question: Which plan best surveys wildlife sign without disturbing animals?
- Choices: Collect scat samples by hand | Bait trails with food to draw animals in | Walk set routes, record sign with photos, touch nothing | Follow fresh tracks until you find the animal
- Answer: Walk set routes, record sign with photos, touch nothing — feedback: Set routes, photo records and no handling give evidence while keeping animals and students safe.
- Taught concepts: sign-vs-sighting, safe-observing, trails
- Official source: Missouri Department of Conservation — Raccoon (field guide) (https://mdc.mo.gov/discover-nature/field-guide/raccoon) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `30b89e3d805241fa372339e751164849c0d366e5ca64475ad4e6380a1756b608`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

## Topic: `wildlife:id` — Naming Wildlife: Keys, Skulls and Adaptations

- Tier counts: beginner 3 · explorer 3 · field-ready 2 · master 2
- Lesson script: hook — Every animal carries its name tag in its teeth, toes and feathers. Story — On the nature shelf sit a skull, a feather and a plaster track. Each one is a name tag. Read the teeth, count the toes, note the marks — and the unknown animal steps forward. Demo — Identifiers list field marks first, then use a key: two opposite choices at each step, until one name remains. Recap — Field marks plus a dichotomous key name a species. Teeth reveal diet, tracks reveal family, and adaptations explain how an animal lives.
- Guided practice: worked — A skull with flat, ridged back teeth and no fangs ground up plants. Teeth are tools: flat molars crush, sharp fangs and shearing teeth slice meat. The skull tells the diet. Try — A four-toed print shows claw marks in dust. Dog family or cat family? Hint: one family walks with claws out. Choose, then check in the puzzles.
- What this lesson covers: field-marks, dichotomous-key, skull-teeth, adaptations, camouflage, nocturnal, track-families, beaks-feet
- Vocabulary: dichotomous key — a tool of paired choices that leads to a name; adaptation — a body feature or behaviour that helps survival; field marks — visible features used to identify a species
- Coverage map: wildlife:id:beak [beaks-feet, adaptations]; wildlife:id:camouflage [camouflage, adaptations]; wildlife:id:webbed-feet [beaks-feet, adaptations]; wildlife:id:big-eyes [nocturnal, adaptations]; wildlife:id:tracks-claws [track-families, field-marks]; wildlife:id:skulls-teeth [skull-teeth, adaptations]; wildlife:id:eyes-forward [adaptations, field-marks]; wildlife:id:key-step [dichotomous-key, field-marks]; wildlife:id:conflicting [track-families, field-marks]; wildlife:id:key-work [dichotomous-key]
- Film: **dark preview (not a finished film)** — `public/assets/wildlife/wildlife-lesson-id.mp4` (41.01 s, 854×480, narration muxed in, opening scene loops) + `-card.mp4` loop; narration `.opus`, captions `.vtt`, transcript wired. Full 75–90 s multi-scene film still owed; AC-3 not complete.
- Lesson source: Missouri Department of Conservation — Mountain Lion Signs (https://mdc.mo.gov/wildlife/report-wildlife-sightings/mountain-lion-reports/mountain-lion-signs) [Moderate 1/1]

### `wildlife:id:beak` — beginner · 7-10

- Plate: `film/plates/beak-id.svg` · alt: "A mudflat at low tide with shallow pools and reeds" · 22843 bytes
- Question: A bird with a long, thin bill probes deep in mud. Its bill is shaped for…
- Choices: Cracking big seeds | Tearing meat | Finding food hidden in mud
- Answer: Finding food hidden in mud — feedback: Long thin bills probe mud for hidden invertebrates; shape matches the job.
- Taught concepts: beaks-feet, adaptations
- Official source: Missouri Department of Conservation — Mountain Lion Signs (https://mdc.mo.gov/wildlife/report-wildlife-sightings/mountain-lion-reports/mountain-lion-signs) [Moderate 1/1]
- ID/measurement (×2 reviewers): yes
- contentHash: `644ff5c70ccc37d154ed582c24b42506fc283e72e3ac580befee2b7d9e3ff729`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:id:camouflage` — beginner · 7-10

- Plate: `film/plates/camouflage-id.svg` · alt: "Brown bark and leaf litter in soft forest light" · 31075 bytes
- Question: A brown moth rests on brown bark and vanishes. This hiding trick is called…
- Choices: Camouflage | Migration | Hibernation
- Answer: Camouflage — feedback: Camouflage blends an animal with its background so hunters overlook it.
- Taught concepts: camouflage, adaptations
- Official source: Alaska Department of Fish and Game — Become a Skull Detective (https://www.adfg.alaska.gov/index.cfm?adfg=wildlifenews.view_article&articles_id=1049) [Moderate 1/1]
- ID/measurement (×2 reviewers): yes
- contentHash: `f8fcff5dfbd96c843c12ba687fe72e8140c27ce5c1ac9cb4bc7fe07697046e81`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:id:webbed-feet` — beginner · 7-10

- Plate: `film/plates/webbed-feet-id.svg` · alt: "A calm pond with ripples and lily pads at dawn" · 34456 bytes
- Question: Which feet belong to a strong swimmer?
- Choices: Sharp talons | Webbed feet | Long running toes
- Answer: Webbed feet — feedback: Webbing pushes water like a paddle, so webbed feet suit swimming birds.
- Taught concepts: beaks-feet, adaptations
- Official source: US Fish & Wildlife Service — Leaf Litter Investigation Lesson Plan (https://www.fws.gov/sites/default/files/documents/2024-09/leaf-litter-investigation-final_final.pdf) [Moderate 1/1]
- ID/measurement (×2 reviewers): yes
- contentHash: `5967a01db25a0fbfe8a5b970abf8c764b60b452ea5b33cba978a42f50c081f8a`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:id:big-eyes` — explorer · 7-10

- Plate: `film/plates/big-eyes-id.svg` · alt: "Woods at dusk with a pale evening sky" · 32208 bytes
- Question: An owl's very large eyes help it most by…
- Choices: Seeing colours at noon | Spotting things behind it | Gathering light to hunt at night
- Answer: Gathering light to hunt at night — feedback: Large eyes gather scarce light, an adaptation for nocturnal hunting.
- Taught concepts: nocturnal, adaptations
- Official source: US Fish & Wildlife Service — Bird of the Month – Eastern Screech-Owl (https://www.fws.gov/story/2024-08/september-2024-bird-month-eastern-screech-owl?page=178) [Moderate 1/1]
- ID/measurement (×2 reviewers): yes
- contentHash: `14a1a4cb430f4a9fa531226d923b756e06713eb6f373a03460fc96f7e0736ecc`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:id:tracks-claws` — explorer · 10-18

- Plate: `film/plates/tracks-claws-id.svg` · alt: "A four-toed print with claw marks in pale dust" · 18856 bytes
- Question: A four-toed print in dust shows clear claw marks ahead of the toes. Which family left it?
- Choices: Deer family | Weasel family | Dog family | Cat family
- Answer: Dog family — feedback: Dogs, coyotes and foxes walk with claws out, so claw marks often show; cats retract claws and usually leave none. Soft or deep ground can change what registers, so check more prints.
- Taught concepts: track-families, field-marks
- Official source: Missouri Department of Conservation — Mountain Lion Signs (https://mdc.mo.gov/wildlife/report-wildlife-sightings/mountain-lion-reports/mountain-lion-signs) [Moderate 1/1]
- ID/measurement (×2 reviewers): yes
- contentHash: `85c06673bed6f263d5bc73815b7c15796e7f14e2d1a33b39c612a23fac3f2143`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:id:skulls-teeth` — explorer · 10-18

- Plate: `film/plates/skulls-teeth-id.svg` · alt: "A pale animal skull with flat back teeth on a shelf" · 19433 bytes
- Question: A skull has flat, ridged back teeth and no sharp fangs. What did this animal mostly eat?
- Choices: Fish | Insects | Other animals | Plants
- Answer: Plants — feedback: Flat grinding molars crush plant material; meat eaters carry shearing teeth and fangs.
- Taught concepts: skull-teeth, adaptations
- Official source: Alaska Department of Fish and Game — Become a Skull Detective (https://www.adfg.alaska.gov/index.cfm?adfg=wildlifenews.view_article&articles_id=1049) [Moderate 1/1]
- ID/measurement (×2 reviewers): yes
- contentHash: `9ca898f5cc52789ca4bb8dceaea95cd35ab21163d03911a2e54bbf27bf94a68f`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:id:eyes-forward` — field-ready · 10-18

- Plate: `film/plates/eyes-forward-id.svg` · alt: "Sunlit forest clearing with ferns and tall trees" · 43238 bytes
- Question: Forward-facing eyes, like an owl's or a fox's, mainly help a hunter by…
- Choices: Judging distance to prey | Watching for danger on all sides | Seeing in bright sun | Finding plants
- Answer: Judging distance to prey — feedback: Eyes facing forward overlap their view, giving depth judgement for striking prey. Prey animals often have side eyes for a wide warning view.
- Taught concepts: adaptations, field-marks
- Official source: US Fish & Wildlife Service — Leaf Litter Investigation Lesson Plan (https://www.fws.gov/sites/default/files/documents/2024-09/leaf-litter-investigation-final_final.pdf) [Moderate 1/1]
- ID/measurement (×2 reviewers): yes
- contentHash: `c76ff95cbf3acbe904101f3bdb99f9f4c9fae9744a2b70e77894d86104a8c40e`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:id:key-step` — field-ready · 10-18

- Plate: `film/plates/key-step-id.svg` · alt: "A marsh with tall reeds and still shallow water" · 31678 bytes
- Question: Your key asks: legs long and bill pointed, or legs short and bill flat? The bird has long legs and a pointed bill. You should…
- Choices: Start the key over | Follow the long-legs choice to the next pair | Pick the name you like best | Skip to the last page
- Answer: Follow the long-legs choice to the next pair — feedback: Each key step is a paired choice; your answer sends you to the next pair until one name remains.
- Taught concepts: dichotomous-key, field-marks
- Official source: US Fish & Wildlife Service — Bird of the Month – Eastern Screech-Owl (https://www.fws.gov/story/2024-08/september-2024-bird-month-eastern-screech-owl?page=178) [Moderate 1/1]
- ID/measurement (×2 reviewers): yes
- contentHash: `427e1216fbd18f2b631e469da640513742e095ef92cf70b2b9a54b25cbf1cd16`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:id:conflicting` — master · 10-18

- Plate: `film/plates/conflicting-id.svg` · alt: "Soft wet mud with a round four-toed print" · 28508 bytes
- Question: A round four-toed print in soft mud shows faint claw dots. The careful conclusion is…
- Choices: It must be a cat | It must be a dog | Check more prints; soft ground can register claws or hide them | Tracks cannot be identified
- Answer: Check more prints; soft ground can register claws or hide them — feedback: Claw marks vary with substrate. Several prints on firmer ground give a surer family call.
- Taught concepts: track-families, field-marks
- Official source: Missouri Department of Conservation — Mountain Lion Signs (https://mdc.mo.gov/wildlife/report-wildlife-sightings/mountain-lion-reports/mountain-lion-signs) [Moderate 1/1]
- ID/measurement (×2 reviewers): yes
- contentHash: `53f98983e162d61353482c7717161f6ca0d38e8c7d42d14838bcfeaa40e75717`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:id:key-work` — master · 18+

- Plate: `film/plates/key-work-id.svg` · alt: "A marsh path forking in two among tall reeds" · 43363 bytes
- Question: In a dichotomous key, what does each step ask you to do?
- Choices: Count every feather | Compare the specimen with every species picture at once | Guess the name first | Choose between two opposite statements about the specimen
- Answer: Choose between two opposite statements about the specimen — feedback: A dichotomous key offers paired choices; each answer sends you to the next pair until one name remains.
- Taught concepts: dichotomous-key
- Official source: Alaska Department of Fish and Game — Become a Skull Detective (https://www.adfg.alaska.gov/index.cfm?adfg=wildlifenews.view_article&articles_id=1049) [Moderate 1/1]
- ID/measurement (×2 reviewers): yes
- contentHash: `1a03531b1df405412d1b77bca03785cca5e099c19cef7918bf3b5e91331fc9aa`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

## Topic: `wildlife:food-webs` — Food Webs: Who Eats Whom

- Tier counts: beginner 3 · explorer 3 · field-ready 2 · master 2
- Lesson script: hook — Every meadow is a web of dinners, and every thread pulls on another. Story — At dusk the owl leaves the barn. Below, mice nibble seeds, grass drinks sunlight, and fungi quietly recycle last year's leaves. Pull one thread — the owl — and the whole web trembles. Demo — Draw energy arrows from food to consumer. Sun to plants, plants to mice, mice to owls, and decomposers returning nutrients to the soil. Recap — Producers make food, consumers eat, decomposers recycle. A food web links many chains, so removing one species can cascade through the rest.
- Guided practice: worked — Sunlight grows grass. A mouse eats grass seeds. An owl eats the mouse. Arrows point from food to eater — grass to mouse to owl — showing energy on the move. Try — If the owls leave a meadow, what happens first to the mice? Hint: fewer hunters, more survivors. Answer before the puzzles.
- What this lesson covers: producers, consumers, decomposers, food-chain, food-web, energy-flow, predator-prey, trophic-cascade
- Vocabulary: producer — a plant that makes food from sunlight; consumer — an animal that eats plants or other animals; decomposer — a living thing that breaks down dead material
- Coverage map: wildlife:food-webs:producer [producers, energy-flow]; wildlife:food-webs:chain-order [food-chain, consumers]; wildlife:food-webs:decomposer [decomposers]; wildlife:food-webs:herbivore [consumers, producers]; wildlife:ecology:food-web [food-web, predator-prey]; wildlife:food-webs:arrow [energy-flow, food-chain]; wildlife:food-webs:web-vs-chain [food-web, food-chain]; wildlife:food-webs:cascade [trophic-cascade, predator-prey]; wildlife:food-webs:otter [trophic-cascade, food-web]; wildlife:food-webs:manage-web [trophic-cascade, food-web, predator-prey]
- Film: **dark preview (not a finished film)** — `public/assets/wildlife/wildlife-lesson-food-webs.mp4` (42.58 s, 640×360, narration muxed in, opening scene loops) + `-card.mp4` loop; narration `.opus`, captions `.vtt`, transcript wired. Full 75–90 s multi-scene film still owed; AC-3 not complete.
- Lesson source: USGS — The Fragile Fringe — Glossary (https://www.usgs.gov/educational-resources/fragile-fringe-glossary) [Moderate 1/1]

### `wildlife:food-webs:producer` — beginner · 7-10

- Plate: `film/plates/producer-food-webs.svg` · alt: "A sunny meadow of green shoots and wildflowers" · 40330 bytes
- Question: Which living thing makes its own food from sunlight?
- Choices: Grass | Mouse | Owl
- Answer: Grass — feedback: Plants are producers: they build food from sunlight, water and air.
- Taught concepts: producers, energy-flow
- Official source: USGS — The Fragile Fringe — Glossary (https://www.usgs.gov/educational-resources/fragile-fringe-glossary) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `c6f30fa838f781a2b0634251d4ba4baa818d34e41048fdaa18058a9c3112d544`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:food-webs:chain-order` — beginner · 7-10

- Plate: `film/plates/chain-order-food-webs.svg` · alt: "A meadow at dusk with tall grass and a barn silhouette" · 30914 bytes
- Question: Which order shows energy moving through a meadow?
- Choices: Owl, then mouse, then grass | Grass, then mouse, then owl | Mouse, then grass, then owl
- Answer: Grass, then mouse, then owl — feedback: Energy flows from food to eater: grass to mouse to owl.
- Taught concepts: food-chain, consumers
- Official source: USGS — Jim Estes Explains How Sea Otters Run the World (https://www.usgs.gov/centers/werc/news/emeritus-and-distinguished-alumni-profile-jim-estes-explains-how-sea-otters-run) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `144dd22610653cb7832800da4e8371f9508b4e656895b420deb6e3d317efd780`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:food-webs:decomposer` — beginner · 7-10

- Plate: `film/plates/decomposer-food-webs.svg` · alt: "A mossy fallen log in green forest shade" · 29906 bytes
- Question: Fungi on a rotting log are decomposers because they…
- Choices: Hunt mice at night | Make seeds | Break down dead material into soil nutrients
- Answer: Break down dead material into soil nutrients — feedback: Decomposers recycle dead plants and animals into nutrients plants can use again.
- Taught concepts: decomposers
- Official source: USGS — The Fragile Fringe — Glossary (https://www.usgs.gov/educational-resources/fragile-fringe-glossary) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `6b7d2047738a0e5f80491337fc773beab85eb3283f5da84ce3bd0bd7936187c3`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:food-webs:herbivore` — explorer · 7-10

- Plate: `film/plates/herbivore-food-webs.svg` · alt: "A patch of clover and grass at a field edge" · 39609 bytes
- Question: A rabbit eating clover is a…
- Choices: Consumer that eats producers | Producer | Decomposer
- Answer: Consumer that eats producers — feedback: Animals that eat plants are consumers; the plants they eat are producers.
- Taught concepts: consumers, producers
- Official source: USGS — Jim Estes Explains How Sea Otters Run the World (https://www.usgs.gov/centers/werc/news/emeritus-and-distinguished-alumni-profile-jim-estes-explains-how-sea-otters-run) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `26ec770f56cb4a62f5d641333ef9fc28a5cca419f7f82e493b6e65c1288cfc0c`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:ecology:food-web` — explorer · 10-18

- Plate: `film/plates/food-web-food-webs.svg` · alt: "An owl flying away over a grassy meadow at dusk" · 33434 bytes
- Question: If the owls leave a meadow, what most likely happens first to the mice?
- Choices: Mouse numbers fall | Mouse numbers rise | Grass grows taller because mice eat less | Nothing changes
- Answer: Mouse numbers rise — feedback: With fewer predators, more mice survive and breed, until food or another limit checks them.
- Taught concepts: food-web, predator-prey
- Official source: USGS — The Fragile Fringe — Glossary (https://www.usgs.gov/educational-resources/fragile-fringe-glossary) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `f128d99fa74283774dde84f047dd4850e6f8af1328ddbd38e80b2a19bf32ee5b`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:food-webs:arrow` — explorer · 10-18

- Plate: `film/plates/arrow-food-webs.svg` · alt: "A meadow scene with grass, seeds and evening light" · 32951 bytes
- Question: In a food-web diagram, an arrow from mouse to owl means…
- Choices: The mouse eats the owl | The mouse chases the owl | Energy flows from mouse to owl; the owl eats the mouse | They are friends
- Answer: Energy flows from mouse to owl; the owl eats the mouse — feedback: Arrows point from food to consumer, the direction energy moves.
- Taught concepts: energy-flow, food-chain
- Official source: USGS — Jim Estes Explains How Sea Otters Run the World (https://www.usgs.gov/centers/werc/news/emeritus-and-distinguished-alumni-profile-jim-estes-explains-how-sea-otters-run) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `4ac0170d5db796477c432d6d2e5a5de18f9aacd332cc13416e7020863e76c8dc`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:food-webs:web-vs-chain` — field-ready · 10-18

- Plate: `film/plates/web-vs-chain-food-webs.svg` · alt: "A rich meadow with flowers, grass and a pond edge" · 41374 bytes
- Question: Why is a food web a truer picture than one food chain?
- Choices: Chains are always wrong | Webs have no predators | Only plants belong in webs | Most animals eat and are eaten by several species
- Answer: Most animals eat and are eaten by several species — feedback: Real feeding links branch and cross; a web shows those many connections.
- Taught concepts: food-web, food-chain
- Official source: USGS — The Fragile Fringe — Glossary (https://www.usgs.gov/educational-resources/fragile-fringe-glossary) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `58a0b5c8dc7a628482cc5483e4b5164e60418f979bd26c0fee4449480741ee64`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:food-webs:cascade` — field-ready · 10-18

- Plate: `film/plates/cascade-food-webs.svg` · alt: "A meadow heavy with grass seed heads in late light" · 37386 bytes
- Question: Owls leave, mice multiply, and seed-eating pressure rises. What is the likely next change?
- Choices: Fewer grass seeds survive to grow new plants | Grass grows thicker at once | Foxes stop eating mice | Decomposers disappear
- Answer: Fewer grass seeds survive to grow new plants — feedback: A cascade ripples down: fewer predators, more prey, harder pressure on plants.
- Taught concepts: trophic-cascade, predator-prey
- Official source: USGS — Jim Estes Explains How Sea Otters Run the World (https://www.usgs.gov/centers/werc/news/emeritus-and-distinguished-alumni-profile-jim-estes-explains-how-sea-otters-run) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `b896345a69ae36b3ee5613184afd7d68c9d51fbc8bcbf2b990f5d67bfcedbc5f`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:food-webs:otter` — master · 10-18

- Plate: `film/plates/otter-food-webs.svg` · alt: "Kelp fronds swaying in blue coastal water" · 23601 bytes
- Question: Sea otters eat sea urchins, and urchins graze kelp. If otters vanish, kelp most likely…
- Choices: Grows thicker at once | Shrinks as urchins multiply | Turns into coral | Is unaffected
- Answer: Shrinks as urchins multiply — feedback: Without otters, urchins boom and overgraze kelp — a classic trophic cascade.
- Taught concepts: trophic-cascade, food-web
- Official source: USGS — The Fragile Fringe — Glossary (https://www.usgs.gov/educational-resources/fragile-fringe-glossary) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `6e58494f5d1a95f0ce588129861d495f525b532a0f2e148757d3a98546fa3321`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:food-webs:manage-web` — master · 18+

- Plate: `film/plates/manage-web-food-webs.svg` · alt: "Deer grazing at the edge of a misty meadow" · 29821 bytes
- Question: Removing coyotes to boost deer most risks which web effect?
- Choices: Deer stop eating plants | Plants grow without limit | Deer overbrowse plants, then face food shortage and disease | Nothing else changes
- Answer: Deer overbrowse plants, then face food shortage and disease — feedback: Predators check prey numbers; removing them can trigger overbrowsing and a later crash.
- Taught concepts: trophic-cascade, food-web, predator-prey
- Official source: USGS — Jim Estes Explains How Sea Otters Run the World (https://www.usgs.gov/centers/werc/news/emeritus-and-distinguished-alumni-profile-jim-estes-explains-how-sea-otters-run) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `ad845a5d3a37dc0244c20af323496c8c32742d90312ce9963fed1ec1239874e9`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

## Topic: `wildlife:populations` — Populations: Limits and Counting

- Tier counts: beginner 3 · explorer 3 · field-ready 2 · master 2
- Lesson script: hook — No meadow feeds an endless herd; every population meets its limit. Story — Year by year the deer herd grows, until the winter browse is stripped bare. The meadow has not changed its mind — it simply cannot carry more. Scientists call that ceiling carrying capacity, and it moves with the seasons. Demo — List what could limit a population: food, water, shelter, disease, predators, weather. Then ask which one bites first, and in which season. Recap — Populations are held by limiting factors. Carrying capacity changes with resources and season. Surveys — counts, sign and mark-recapture — estimate numbers honestly.
- Guided practice: worked — A deer herd grows while summers are kind. Then a hard winter arrives and winter food runs short. The herd had passed the number its habitat can carry through the hardest season — its carrying capacity. Try — A pond holds many frogs in spring, fewer after a dry summer. Which limiting factor changed? Hint: think water. Decide before the puzzles.
- What this lesson covers: population, limiting-factors, carrying-capacity, surveys, mark-recapture, density, seasonal-change
- Vocabulary: population — all the animals of one species in one area; limiting factor — something that holds a population back, like winter food; carrying capacity — the number a habitat can support through hard times
- Coverage map: wildlife:populations:what-is [population]; wildlife:populations:limit-food [limiting-factors, population]; wildlife:populations:more-deer [population, limiting-factors]; wildlife:populations:count-sign [surveys]; wildlife:ecology:carrying-capacity [carrying-capacity, limiting-factors]; wildlife:populations:seasonal [carrying-capacity, seasonal-change]; wildlife:populations:density [density, population]; wildlife:populations:mark-recapture [mark-recapture, surveys]; wildlife:populations:survey-limits [surveys, density]; wildlife:populations:manage-herd [carrying-capacity, limiting-factors, surveys]
- Film: **dark preview (not a finished film)** — `public/assets/wildlife/wildlife-lesson-populations.mp4` (68.46 s, 854×480, narration muxed in, opening scene loops) + `-card.mp4` loop; narration `.opus`, captions `.vtt`, transcript wired. Full 75–90 s multi-scene film still owed; AC-3 not complete.
- Lesson source: California Department of Fish and Game — Deer Book, part 2 (https://nrm.dfg.ca.gov/FileHandler.ashx?DocumentID=83536) [Moderate 1/1]

### `wildlife:populations:what-is` — beginner · 7-10

- Plate: `film/plates/what-is-populations.svg` · alt: "A meadow at dawn with grass and wildflowers" · 35581 bytes
- Question: All the rabbits living in one meadow make up a…
- Choices: Species everywhere | Food web | Population
- Answer: Population — feedback: A population is all the animals of one species in one area.
- Taught concepts: population
- Official source: California Department of Fish and Game — Deer Book, part 2 (https://nrm.dfg.ca.gov/FileHandler.ashx?DocumentID=83536) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `438d23898192db7bfb6a7dc384a20b664b6103acffe31297b23310daea1254c8`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:populations:limit-food` — beginner · 7-10

- Plate: `film/plates/limit-food-populations.svg` · alt: "Short winter grass under a pale sky" · 15993 bytes
- Question: Rabbits stop increasing when winter grass runs out. The grass is a…
- Choices: Limiting factor | Producer only | Territory
- Answer: Limiting factor — feedback: Whatever holds a population back — here, winter food — is a limiting factor.
- Taught concepts: limiting-factors, population
- Official source: Minnesota Department of Natural Resources — Counting on Cameras (https://www.dnr.state.mn.us/mcvmagazine/issues/2018/jan-feb/game-cameras.html) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `39f8f65d5287983f6366114f4585c36b201b68863c5d85f15ef818380b386448`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:populations:more-deer` — beginner · 7-10

- Plate: `film/plates/more-deer-populations.svg` · alt: "A green spring meadow with fresh shoots" · 38487 bytes
- Question: After a gentle winter with plenty of food, a deer herd will most likely…
- Choices: Shrink to nothing | Grow | Stop eating
- Answer: Grow — feedback: With limits eased, more young survive and the population grows — until a limit bites again.
- Taught concepts: population, limiting-factors
- Official source: USGS — Population estimate of Chinese mystery snail in a Nebraska reservoir (https://www.usgs.gov/publications/population-estimate-chinese-mystery-snail-bellamya-chinensis-a-nebraska-reservoir) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `cdeaa320050cad38939c124c703dd22eda0f9f529442cb0ab1e8d2dcd9659b29`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:populations:count-sign` — explorer · 7-10

- Plate: `film/plates/count-sign-populations.svg` · alt: "A snowy field crossed by animal tracks" · 22693 bytes
- Question: How can scientists estimate deer numbers without seeing every deer?
- Choices: Guess a round number | Count only the biggest deer | Count tracks and other sign on set routes
- Answer: Count tracks and other sign on set routes — feedback: Sign surveys on set routes estimate numbers and trends when animals hide.
- Taught concepts: surveys
- Official source: California Department of Fish and Game — Deer Book, part 2 (https://nrm.dfg.ca.gov/FileHandler.ashx?DocumentID=83536) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `29794619f83b30af6baa6626ec8b7b7f7b8002f7386596b50a43514a6fb519cf`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:ecology:carrying-capacity` — explorer · 10-18

- Plate: `film/plates/carrying-capacity-populations.svg` · alt: "Many deer in a snowy meadow with little food left" · 26432 bytes
- Question: A deer herd outgrows its winter food and many animals weaken. What limit has the herd passed?
- Choices: Migration route | Home range | Population density | Carrying capacity
- Answer: Carrying capacity — feedback: Carrying capacity is the number the habitat can support through the hardest season — and it changes as food and weather change.
- Taught concepts: carrying-capacity, limiting-factors
- Official source: Minnesota Department of Natural Resources — Counting on Cameras (https://www.dnr.state.mn.us/mcvmagazine/issues/2018/jan-feb/game-cameras.html) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `1b559bdb7f3068bf97921a97743da4b64abef6965e61e0b8743d95fad26542ae`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:populations:seasonal` — explorer · 10-18

- Plate: `film/plates/seasonal-populations.svg` · alt: "Woods with green summer leaves and bare branches" · 18060 bytes
- Question: Why can the same habitat carry more deer in summer than in winter?
- Choices: Food and shelter change with the season | Deer shrink in winter | Capacity is fixed forever | Winter has no limiting factors
- Answer: Food and shelter change with the season — feedback: Capacity tracks resources: summer growth feeds more animals than winter scarcity.
- Taught concepts: carrying-capacity, seasonal-change
- Official source: USGS — Population estimate of Chinese mystery snail in a Nebraska reservoir (https://www.usgs.gov/publications/population-estimate-chinese-mystery-snail-bellamya-chinensis-a-nebraska-reservoir) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `5b8ab72a5e901abf818077a349cddcd119fc3cbd57446fb9b2fb42ed55ebcc0b`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:populations:density` — field-ready · 10-18

- Plate: `film/plates/density-populations.svg` · alt: "A pond with lily pads and reeds in summer" · 36128 bytes
- Question: Population density means…
- Choices: How heavy each animal is | How many animals live in a given area | How far animals migrate | How many species exist
- Answer: How many animals live in a given area — feedback: Density is numbers per area, which is why crowding depends on space as well as count.
- Taught concepts: density, population
- Official source: California Department of Fish and Game — Deer Book, part 2 (https://nrm.dfg.ca.gov/FileHandler.ashx?DocumentID=83536) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `4820ebeaff2acac37fc64fed55a193771e98efff743cd72e04b3702d3377f9d2`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:populations:mark-recapture` — field-ready · 10-18

- Plate: `film/plates/mark-recapture-populations.svg` · alt: "A calm lake with reeds and a wooden dock" · 33273 bytes
- Question: Scientists tag and release fish, then later catch a sample with some tagged. This estimates population size because…
- Choices: Tagged fish are easier to catch | Every fish gets caught twice | The tagged share of the sample mirrors the tagged share of the lake | Tags attract other fish
- Answer: The tagged share of the sample mirrors the tagged share of the lake — feedback: Mark-recapture uses the tagged fraction in a later sample to estimate the whole population.
- Taught concepts: mark-recapture, surveys
- Official source: Minnesota Department of Natural Resources — Counting on Cameras (https://www.dnr.state.mn.us/mcvmagazine/issues/2018/jan-feb/game-cameras.html) [Moderate 1/1]
- ID/measurement (×2 reviewers): yes
- contentHash: `3c189bd48bef1e8cf5049309436ffb29ae7f611d1d72610afd16217e876365aa`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:populations:survey-limits` — master · 10-18

- Plate: `film/plates/survey-limits-populations.svg` · alt: "A snowy woodland route with tracks and pines" · 19636 bytes
- Question: Track counts on set routes rise three winters running. The careful conclusion is…
- Choices: Exactly that many deer exist | Deer have stopped hiding | The habitat has no limits | The population is likely growing; tracks show trend, not exact count
- Answer: The population is likely growing; tracks show trend, not exact count — feedback: Sign surveys track trend and distribution; detection varies, so exact counts need more evidence.
- Taught concepts: surveys, density
- Official source: USGS — Population estimate of Chinese mystery snail in a Nebraska reservoir (https://www.usgs.gov/publications/population-estimate-chinese-mystery-snail-bellamya-chinensis-a-nebraska-reservoir) [Moderate 1/1]
- ID/measurement (×2 reviewers): yes
- contentHash: `eeee96f5b1b4fbacfcbd516c350e91badb3d7dc170405e500d64185571fc0b46`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:populations:manage-herd` — master · 18+

- Plate: `film/plates/manage-herd-populations.svg` · alt: "Woods with a browse line on shrubs and young trees" · 34588 bytes
- Question: Deer exceed winter capacity and seedlings are browsed away. The soundest response weighs…
- Choices: Reducing pressure or improving habitat, guided by survey evidence | Feeding deer all winter without limit | Ignoring seedlings | Removing all predators
- Answer: Reducing pressure or improving habitat, guided by survey evidence — feedback: Over-capacity herds damage their own habitat; evidence-led action protects both herd and woods.
- Taught concepts: carrying-capacity, limiting-factors, surveys
- Official source: California Department of Fish and Game — Deer Book, part 2 (https://nrm.dfg.ca.gov/FileHandler.ashx?DocumentID=83536) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `05e2ba0d46703d01a12af46193faf49dbb207b67dab1939bf9fcdb968ef937c4`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

## Topic: `wildlife:migration` — Migration, Corridors and Succession

- Tier counts: beginner 3 · explorer 3 · field-ready 2 · master 2
- Lesson script: hook — Twice a year, the sky becomes a highway with rest stops. Story — At dawn the marsh empties upward: hundreds of birds bound along an ancient flyway. They will rest at wetlands strung like beads, breed in the north, and return when the light changes. An old field below slowly turns to forest as they pass. Demo — Trace the journey: breeding habitat, stopover sites, wintering habitat. Then cut the chain with a road, and mend it with a corridor. Recap — Migration links breeding, stopover and wintering habitat along flyways. Fragmentation breaks the chain; corridors reconnect it. Succession slowly remakes habitat over years.
- Guided practice: worked — A warbler breeds in northern forest and winters far south. Between them lie stopover wetlands where it rests and refuels. Lose the stopovers, and the journey fails even if both ends remain. Try — A road splits a wetland from the woods. What happens to frogs that must cross? Hint: think fragmentation. Answer before the puzzles.
- What this lesson covers: migration, flyways, stopover, fragmentation, corridors, succession
- Vocabulary: migration — seasonal travel between breeding and wintering areas; stopover habitat — a resting and feeding place along a migration route; corridor — a connected strip of habitat animals travel through
- Coverage map: wildlife:migration:why-travel [migration]; wildlife:migration:stopover-rest [stopover, migration]; wildlife:migration:seasons-return [migration]; wildlife:migration:old-field [succession]; wildlife:ecology:succession [succession]; wildlife:migration:flyways [flyways, migration]; wildlife:migration:fragmentation [fragmentation, corridors]; wildlife:migration:broken-chain [stopover, fragmentation, migration]; wildlife:migration:corridor-fix [corridors, fragmentation]; wildlife:migration:landscape-plan [corridors, stopover, succession]
- Film: **dark preview (not a finished film)** — `public/assets/wildlife/wildlife-lesson-migration.mp4` (61.21 s, 640×360, narration muxed in, opening scene loops) + `-card.mp4` loop; narration `.opus`, captions `.vtt`, transcript wired. Full 75–90 s multi-scene film still owed; AC-3 not complete.
- Lesson source: US Fish & Wildlife Service — Migratory Bird Program Administrative Flyways (https://www.fws.gov/partner/migratory-bird-program-administrative-flyways?page=18) [Moderate 1/1]

### `wildlife:migration:why-travel` — beginner · 7-10

- Plate: `film/plates/why-travel-migration.svg` · alt: "A marsh at dawn with birds rising over reeds" · 33938 bytes
- Question: Why do many birds fly south before winter?
- Choices: Food and warmth are easier to find there | They dislike snowflakes | The north disappears
- Answer: Food and warmth are easier to find there — feedback: Migration follows food and milder weather between breeding and wintering areas.
- Taught concepts: migration
- Official source: US Fish & Wildlife Service — Migratory Bird Program Administrative Flyways (https://www.fws.gov/partner/migratory-bird-program-administrative-flyways?page=18) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `594fe40e36353949446b85ef6ff7b056a8378d76eeb15b0278e206056682a7bf`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:migration:stopover-rest` — beginner · 7-10

- Plate: `film/plates/stopover-rest-migration.svg` · alt: "A quiet wetland with reeds and shallow water" · 31766 bytes
- Question: A stopover wetland helps migrating birds by giving them…
- Choices: A place to build winter nests | Rest, food and shelter on the journey | Permanent homes
- Answer: Rest, food and shelter on the journey — feedback: Stopovers are refuelling stations: rest, food and shelter between long flights.
- Taught concepts: stopover, migration
- Official source: US Fish & Wildlife Service — Migration: It's a Risky Journey! (https://www.fws.gov/story/migration-its-risky-journey?page=113) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `a6db53517e965b1a2408f55edb76541b91b1df4bdee140162e6ba25d36fd3db4`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:migration:seasons-return` — beginner · 7-10

- Plate: `film/plates/seasons-return-migration.svg` · alt: "Spring fields with fresh green growth" · 37306 bytes
- Question: Birds that flew south for winter usually…
- Choices: Stay south forever | Fly to the moon | Return north to breed in spring
- Answer: Return north to breed in spring — feedback: Migration is seasonal and round-trip: south for winter, north to breed.
- Taught concepts: migration
- Official source: USDA Forest Service — Natural forest succession and fire history (https://research.fs.usda.gov/treesearch/28680) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `518738cc91c09b75b8587b89f0f2d76a995b4298d641c8a02c05d9abc6a9be94`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:migration:old-field` — explorer · 7-10

- Plate: `film/plates/old-field-migration.svg` · alt: "An old field with grasses, shrubs and young trees" · 48450 bytes
- Question: An old field left alone for many years will most likely become…
- Choices: Shrubs and young trees, then forest | A desert | A pond at once
- Answer: Shrubs and young trees, then forest — feedback: Succession moves old fields through shrubs and young trees toward forest, at a pace set by region and soil.
- Taught concepts: succession
- Official source: US Fish & Wildlife Service — Migratory Bird Program Administrative Flyways (https://www.fws.gov/partner/migratory-bird-program-administrative-flyways?page=18) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `bcce15f5f877bff2d97b857053727baca6c5b5d079964ae6254176840ca5a33c`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:ecology:succession` — explorer · 10-18

- Plate: `film/plates/succession-migration.svg` · alt: "An old field changing into young forest over years" · 29273 bytes
- Question: An old field is left alone for decades. What is the usual order of change?
- Choices: Forest first, then grasses | Grasses, then shrubs, then young trees, then forest | Shrubs, then grasses, then young trees, then forest | Shrubs, then bare rock
- Answer: Grasses, then shrubs, then young trees, then forest — feedback: Succession often moves from grasses and wildflowers to shrubs, then pioneer trees, then mature forest — though paths and pace vary by region.
- Taught concepts: succession
- Official source: US Fish & Wildlife Service — Migration: It's a Risky Journey! (https://www.fws.gov/story/migration-its-risky-journey?page=113) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `62a7c46aa87148beb42d37583ad94b0d1464f8c2ffdffe34bdc743be916aa906`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:migration:flyways` — explorer · 10-18

- Plate: `film/plates/flyways-migration.svg` · alt: "A wide sky over wetlands and distant hills" · 32443 bytes
- Question: North America's four administrative flyways are…
- Choices: North, South, East and West | River, Lake, Coast and Mountain | Atlantic, Mississippi, Central and Pacific | Spring, Summer, Autumn and Winter
- Answer: Atlantic, Mississippi, Central and Pacific — feedback: Migratory birds are managed along the Atlantic, Mississippi, Central and Pacific flyways.
- Taught concepts: flyways, migration
- Official source: US Fish & Wildlife Service — Migratory Bird Program Administrative Flyways (https://www.fws.gov/partner/migratory-bird-program-administrative-flyways?page=18) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `956620d6cd2c27a92ec3670283d3770449e0a9b0ff97c65d549c7d70645afbdc`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:migration:fragmentation` — field-ready · 10-18

- Plate: `film/plates/fragmentation-migration.svg` · alt: "A road cutting between a wetland and woods" · 36297 bytes
- Question: Habitat fragmentation means…
- Choices: Habitat grows larger | Animals migrate faster | Forest turns to grassland overnight | Habitat is split into smaller, separated pieces
- Answer: Habitat is split into smaller, separated pieces — feedback: Fragmentation breaks connected habitat into isolated pieces, raising travel risk.
- Taught concepts: fragmentation, corridors
- Official source: US Fish & Wildlife Service — Migratory Bird Program Administrative Flyways (https://www.fws.gov/partner/migratory-bird-program-administrative-flyways?page=18) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `a9aa463495c0db0e951be92082ace992cacbde063f721ea5ed10e2debc294d0a`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:migration:broken-chain` — field-ready · 10-18

- Plate: `film/plates/broken-chain-migration.svg` · alt: "A dry wetland basin under a wide sky" · 20101 bytes
- Question: Breeding and wintering grounds are protected, but migrants arrive exhausted. The likely failed link is…
- Choices: Stopover habitat lost along the route | Birds forgot the way | Winter became summer | Flyways moved
- Answer: Stopover habitat lost along the route — feedback: Migration needs the whole chain; losing stopovers raises the journey's energy cost.
- Taught concepts: stopover, fragmentation, migration
- Official source: US Fish & Wildlife Service — Migration: It's a Risky Journey! (https://www.fws.gov/story/migration-its-risky-journey?page=113) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `74e52fa15749352c042d22f1aa218063c20afd79606ef10d1f87f53563b098b8`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:migration:corridor-fix` — master · 10-18

- Plate: `film/plates/corridor-fix-migration.svg` · alt: "A green corridor of grass and shrubs linking pond and woods" · 43881 bytes
- Question: Which change best reconnects a pond and woods split by a road?
- Choices: A taller fence along the road | A vegetated corridor with a safe crossing | Draining the pond | Paving the woods
- Answer: A vegetated corridor with a safe crossing — feedback: Corridors and safe crossings restore movement between split habitats.
- Taught concepts: corridors, fragmentation
- Official source: USDA Forest Service — Natural forest succession and fire history (https://research.fs.usda.gov/treesearch/28680) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `3f663f4afbddf125b8d284b9c7c8d2d61195e979cce00c692a123db2a7b78e27`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:migration:landscape-plan` — master · 18+

- Plate: `film/plates/landscape-plan-migration.svg` · alt: "Fields, wetland and woods in one wide landscape" · 34786 bytes
- Question: A county can fund one project: protect a stopover wetland, plant a corridor, or let an old field succeed to forest. The soundest first step is…
- Choices: Always plant trees first | Fund the prettiest site | Survey which link in the migration chain is weakest, then fund that | Split funds evenly without evidence
- Answer: Survey which link in the migration chain is weakest, then fund that — feedback: Landscape choices need evidence about the weakest link; each option helps a different stage.
- Taught concepts: corridors, stopover, succession
- Official source: US Fish & Wildlife Service — Migratory Bird Program Administrative Flyways (https://www.fws.gov/partner/migratory-bird-program-administrative-flyways?page=18) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `c7979467fc979db7e69df78c7a1e4d5e1a58cc952ea765b56b7e58896f907cb1`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

## Topic: `wildlife:management` — Managing Wildlife: Inventory, Buffers and Monitoring

- Tier counts: beginner 3 · explorer 3 · field-ready 2 · master 2
- Lesson script: hook — Good wildlife work starts with a walk, a map and honest notes. Story — The landowner wants wildlife and a working farm, both. So first she walks: creek, brush line, wet corner. Then she plants a buffer, watches what returns, and adjusts. Inventory, action, monitoring — the manager's loop. Demo — Follow the loop: inventory what exists, protect the best, restore what is missing, monitor results, and adapt the plan. Recap — Inventory first, buffers guard streams, invasive means introduced and harmful, endangered and threatened are legal risk levels, and monitoring drives adaptive management.
- Guided practice: worked — Before planting anything, walk the farm and map what exists: creek, brush, old field, wet corner. Inventory first — existing habitat decides what to protect, plant or change. Try — A stream runs bare between two fields. What single change helps its wildlife most? Hint: think buffer. Decide before the puzzles.
- What this lesson covers: inventory, riparian-buffers, invasive-species, endangered-threatened, monitoring, adaptive-management
- Vocabulary: inventory — a survey of what habitat and wildlife already exist; invasive species — a non-native species that thrives and causes harm; monitoring — repeated checks over time to see if a plan works
- Coverage map: wildlife:management:buffer-help [riparian-buffers]; wildlife:management:leave-brush [inventory, monitoring]; wildlife:management:new-plant [invasive-species]; wildlife:management:watch-return [monitoring]; wildlife:management:buffers [riparian-buffers]; wildlife:management:invasives [invasive-species]; wildlife:management:endangered [endangered-threatened]; wildlife:management:monitor-evidence [monitoring, adaptive-management]; wildlife:management:introduced-not-invasive [invasive-species]; wildlife:management:plan-order [inventory, adaptive-management, monitoring]
- Film: **dark preview (not a finished film)** — `public/assets/wildlife/wildlife-lesson-management.mp4` (67.69 s, 640×360, narration muxed in, opening scene loops) + `-card.mp4` loop; narration `.opus`, captions `.vtt`, transcript wired. Full 75–90 s multi-scene film still owed; AC-3 not complete.
- Lesson source: US Fish & Wildlife Service — Inventory and Monitoring Plan, Washita and Optima NWR (https://iris.fws.gov/APPS/ServCat/DownloadFile/53131) [Moderate 1/1]

### `wildlife:management:buffer-help` — beginner · 7-10

- Plate: `film/plates/buffer-help-management.svg` · alt: "A stream with grass and trees along its bank" · 39103 bytes
- Question: Which change helps stream wildlife most?
- Choices: Mow right to the water | Plant grass and trees along the bank | Straighten the stream
- Answer: Plant grass and trees along the bank — feedback: A vegetated buffer shades water, traps soil and gives cover and food along the bank.
- Taught concepts: riparian-buffers
- Official source: US Fish & Wildlife Service — Inventory and Monitoring Plan, Washita and Optima NWR (https://iris.fws.gov/APPS/ServCat/DownloadFile/53131) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `779ce46b51d935a8ea3c57ff2e0c7e95c76a4d87476611007f41d1f885ea19aa`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:management:leave-brush` — beginner · 7-10

- Plate: `film/plates/leave-brush-management.svg` · alt: "A brushy field corner full of shrubs and grass" · 37541 bytes
- Question: A brushy corner already shelters many birds. The best first move is…
- Choices: Clear it for lawn | Burn it to start fresh | Leave it standing and watch who uses it
- Answer: Leave it standing and watch who uses it — feedback: Existing habitat is valuable now; inventory and protect before replacing.
- Taught concepts: inventory, monitoring
- Official source: USDA Natural Resources Conservation Service — Riparian buffers guard streams (https://www.nrcs.usda.gov/programs-initiatives/working-lands-for-wildlife/news/riparian-buffers-guard-streams-provides) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `82a2691f7c49feee68cc9ce3424ef1cedbace66b7a11f7bb74ea54b9a6b821d1`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:management:new-plant` — beginner · 7-10

- Plate: `film/plates/new-plant-management.svg` · alt: "A prairie with one spreading plant among native flowers" · 42596 bytes
- Question: A plant from far away spreads fast and crowds out native flowers. It is behaving as…
- Choices: An invasive species | A producer only | A decomposer
- Answer: An invasive species — feedback: A non-native species that thrives and causes harm is invasive.
- Taught concepts: invasive-species
- Official source: US Fish & Wildlife Service — Invasive Species — What We Do (https://www.fws.gov/program/invasive-species/what-we-do) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `8aafc7df32752db6cfd0af9b56b152cf0cc494af3a2b0d6cd90de646c15b5996`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:management:watch-return` — explorer · 7-10

- Plate: `film/plates/watch-return-management.svg` · alt: "Young trees and grass planted along a creek" · 32531 bytes
- Question: After planting a buffer, why return each season to look?
- Choices: To count fence posts | To see whether wildlife uses it and what to adjust | Plants need applause
- Answer: To see whether wildlife uses it and what to adjust — feedback: Monitoring checks whether actions work, so plans can adapt.
- Taught concepts: monitoring
- Official source: US Fish & Wildlife Service — Listing and Classification (https://www.fws.gov/program/listing-and-classification/about-us) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `57445b685220f596a3596f6764ee4a0ca67d2c33a74c0ba2224d87bd765e3b95`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:management:buffers` — explorer · 10-18

- Plate: `film/plates/buffers-management.svg` · alt: "A wide strip of grass and trees along a stream bank" · 52590 bytes
- Question: Which change helps stream wildlife most?
- Choices: Straighten the stream | Plant a narrow strip of mown grass along the bank | Plant a wide strip of grass and trees along the bank | Mow right to the water
- Answer: Plant a wide strip of grass and trees along the bank — feedback: A wide vegetated buffer shades water, traps soil and gives cover and food along the bank.
- Taught concepts: riparian-buffers
- Official source: US Fish & Wildlife Service — Inventory and Monitoring Plan, Washita and Optima NWR (https://iris.fws.gov/APPS/ServCat/DownloadFile/53131) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `b21d2fecbef50e9e50384e0eb88d2d3d1782f68e8e865e6f653af6d971cacc3b`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:management:invasives` — explorer · 10-18

- Plate: `film/plates/invasives-management.svg` · alt: "One new plant spreading seeds across a prairie" · 39496 bytes
- Question: Why can an introduced plant take over a prairie?
- Choices: Native plants stop growing | It can only grow in rich, fertilised soil | It is always taller | It may arrive without the insects and diseases that checked it at home
- Answer: It may arrive without the insects and diseases that checked it at home — feedback: Without its old enemies, an introduced species can spread unchecked and crowd out natives — but not every introduced species becomes invasive.
- Taught concepts: invasive-species
- Official source: USDA Natural Resources Conservation Service — Riparian buffers guard streams (https://www.nrcs.usda.gov/programs-initiatives/working-lands-for-wildlife/news/riparian-buffers-guard-streams-provides) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `2cefec2724ddd9e84eca297729d97e2c3dd8f37600c07dbc95ac2bf26b4d7ed3`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:management:endangered` — field-ready · 10-18

- Plate: `film/plates/endangered-management.svg` · alt: "A wetland and meadow in soft evening light" · 39389 bytes
- Question: Under the Endangered Species Act, a threatened species is one that…
- Choices: Is likely to become endangered in the foreseeable future | Is already extinct | Is common everywhere | Needs no protection
- Answer: Is likely to become endangered in the foreseeable future — feedback: Endangered means in danger of extinction now; threatened means likely to become endangered soon.
- Taught concepts: endangered-threatened
- Official source: US Fish & Wildlife Service — Listing and Classification (https://www.fws.gov/program/listing-and-classification/about-us) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `5a76470038d965687d92cdd96e05873078705f1a833e2a17bf6a0e53346a976f`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:management:monitor-evidence` — field-ready · 10-18

- Plate: `film/plates/monitor-evidence-management.svg` · alt: "A field edge with shrubs and tall grass" · 36664 bytes
- Question: Buffer plantings survive, but bird counts stay flat while a neighbour's unmown field gains birds. The adaptive next step is…
- Choices: Declare buffers useless forever | Compare habitats, adjust management, keep monitoring | Stop counting | Mow everything
- Answer: Compare habitats, adjust management, keep monitoring — feedback: Adaptive management uses monitoring evidence to adjust actions, not abandon learning.
- Taught concepts: monitoring, adaptive-management
- Official source: US Fish & Wildlife Service — Listing and Classification (https://www.fws.gov/program/listing-and-classification/about-us) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `88fc1d34f787efee20f35c53984e597746ec38655dd34f01173efb28aaaee409`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:management:introduced-not-invasive` — master · 10-18

- Plate: `film/plates/introduced-not-invasive-management.svg` · alt: "A garden fence with flowers and grass" · 37170 bytes
- Question: A non-native garden plant survives by a fence but never spreads or harms natives. It is…
- Choices: Invasive by definition | Native | Introduced, but not invasive | Endangered
- Answer: Introduced, but not invasive — feedback: Invasive requires thriving and harm; introduced alone does not make a species invasive.
- Taught concepts: invasive-species
- Official source: US Fish & Wildlife Service — Inventory and Monitoring Plan, Washita and Optima NWR (https://iris.fws.gov/APPS/ServCat/DownloadFile/53131) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `6f9140bc413dcd0015525605045e46c9e4794fee80469e54fb017d1591eeb4be`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

### `wildlife:management:plan-order` — master · 18+

- Plate: `film/plates/plan-order-management.svg` · alt: "A farm seen from above with fields, creek and woods" · 11094 bytes
- Question: What is the sound first step in a habitat plan for a farm?
- Choices: Release animals first | Choose which animals to attract before mapping the land | Buy plants first | Walk the land and map what habitat already exists
- Answer: Walk the land and map what habitat already exists — feedback: Inventory first: existing habitat, soils and water decide what to protect, plant or change — then monitor and adapt.
- Taught concepts: inventory, adaptive-management, monitoring
- Official source: USDA Natural Resources Conservation Service — Riparian buffers guard streams (https://www.nrcs.usda.gov/programs-initiatives/working-lands-for-wildlife/news/riparian-buffers-guard-streams-provides) [Moderate 1/1]
- ID/measurement (×2 reviewers): no
- contentHash: `139788889016da6e8533e934755d423ed076c09cfc368943064f011c3e42be7b`
- Verification: beta fact-check passed under owner waiver; educatorVerdict UNVERIFIED (human review pending).

## Sign-off

- [ ] Every fact traced to the cited official source; no copied competition material; no untaught fact/term/threshold tested.
- [ ] Plates answer-blind, painted storybook, no text in image.
- [ ] Answer balance + validator green on exact head: ____
- Expert signature/date: ____ · Teacher signature/date: ____

- 2026-12-30 owner rulings: film cap raised 1.16 MB -> 8 MB for quality; lip sync required for speaking avatar. Muse weekly video limit hit; Wan 2.2 TI2V-5B + MuseTalk 1.5 ZeroGPU fallback audited and tested anonymous — calls error, quota needs signed-in free HF account. Migration pilot remains dark preview, not done, awaiting regeneration.
