# Soil Lab educator packet — beta waiver, dark, do not flip
Human educator sign-off waived for beta by owner, 2026-12-27; primary-source verification recorded below.
Human signature: ______________________ (unsigned — waived for beta, not impersonated)
`educatorVerdict` stays UNVERIFIED on every record and lesson. Beta readiness per item: `educator/verification.json` (70 records + 7 lessons, each with direct primary-source links, confidence [Moderate 2/2], [Inferred] interpretation of the cited source; counts [Tested] from shipped records, n=70).
Flip dependency (open): the frozen validator blocks any live puzzle whose record or lesson is not VERIFIED. The future flip needs a separate, reviewed integrator change that lets only fully verified beta content go live under this waiver, while still blocking rejected, missing, or stale-hash content. Owner flip word still required. Films are not waived: 7 motion films pending (scripts only + 1 pilot keyframe/VTT).
Plates: 14 painted plates wired; 56 records use answer-blind drawn scenes mapped to the painted set in `film/plate-map.ts`; painted coverage for the remaining scenes is still owed before flip (see Open in PR).

Status: human educator sign-off waived for beta by owner 2026-12-27 (later human review still owed; ID/measurement subset needs 2 reviewers then). 70 puzzles, 7 topics x 10, tiers beginner 21 / explorer 21 / field-ready 14 / master 14. Bands 7-10:21, 10-18:39, 18+:10. Soil-health tagged: 22. Every question fresh-authored; facts sourced below; no competition material copied.
Coverage gate note: the build-time validator checks every listed vocabulary term is actually used in its lesson's teach text, and that no new question's correct choice is a length cue (only-longest near chance, none wide-margin). Educator still verifies the plain definitions and facts — UNVERIFIED stands until sign-off.

## Soil formation & horizons (`formation-horizons`)
Source: USDA NRCS New Hampshire Soils Handbook — https://efotg.sc.egov.usda.gov/references/public/NH/Soil_handbook_Final_Version.pdf
Lesson covers: the five things that make soil; layers O A E B C R top to bottom; topsoil vs subsoil; parent material and bedrock; hilltop vs low spot soils; reading a whole profile
Story: At a Nebraska prairie pit, the soil scientist brushes the pit wall clean. Bands of colour appear like stripes on a layer cake, and the child explorer asks who stacked them.

Demo: The expert points top to bottom, naming each band and what washed down or gathered there; the child predicts the next band before it is revealed.
Vocabulary: horizon = one layer band in the ground; parent material = the broken rock or sediment soil formed from; profile = the whole stack of layers in a pit
Worked example: dark loose top, dark topsoil, pale washed band, browner dense band, broken rock, solid rock reads O, A, E, B, C, R.

Guided practice: A pit shows dark topsoil, then a browner dense band, then broken rock. Name the three letters in order. (hint: Topsoil first, gathering band second, broken rock third.; answer: A, B, C)

| Item | Tier | Question | Answer | Concepts |
|---|---|---|---|---|
| soil-lab:profile:top | beginner | (existing record, plate wired) | see records | horizon-order |
| soil-lab:profile:bedrock | beginner | (existing record, plate wired) | see records | parent-material |
| soil-lab:profile:subsoil | explorer | (existing record, plate wired) | see records | topsoil-subsoil |
| soil-lab:profile:order | master | (existing record, plate wired) | see records | horizon-order, profile-reading |
| soil-lab:formation-horizons:formation-five | beginner | Which list names helpers that make soil over time? | **Climate, life, land shape, parent material, time** — Soil forms from climate, organisms, relief (land shape), parent material, and time — all five together. | formation-factors |
| soil-lab:formation-horizons:a-horizon-dark | field-ready | Why is the A horizon usually dark? | **It holds the most decayed plant material** — Decayed plant material darkens the A horizon, the mineral topsoil where most roots feed. | topsoil-subsoil, horizon-order |
| soil-lab:formation-horizons:e-horizon-pale | explorer | A pale, light-grey band sits under the topsoil. Which horizon is it most likely to be? | **Layer E** — E is the pale layer material has washed out of, leaving light colours behind. | horizon-order, profile-reading |
| soil-lab:formation-horizons:c-horizon-parent | explorer | What is the C horizon mostly made of? | **Broken parent material, little changed** — C is substratum: weathered parent material above bedrock, little affected by surface processes. | parent-material |
| soil-lab:formation-horizons:hilltop-vs-hollow | field-ready | Which spot usually has thinner, drier soil? | **The hilltop crest** — Crests shed water and lose material, so soils stay thinner; hollows collect water and sediment. | landscape-position, formation-factors |
| soil-lab:formation-horizons:profile-defend | master | A pit shows thick dark A, no E, a browner dense B, then broken rock at depth. What is the best reading? | **Deep, developed profile; material gathered in B** — Thick dark A plus a developed B over C shows long formation in place; a missing E is normal in many soils. | profile-reading, landscape-position |

## Texture & feel (`texture-feel`)
Source: USDA NRCS Soil Survey Manual, Agriculture Handbook 18 — https://www.nrcs.usda.gov/sites/default/files/2022-09/Soil-Survey-Manual.pdf
Lesson covers: sand silt clay sizes and feel; the ribbon test by feel; reading the texture triangle; the three parts add to 100; naming a texture class; feel estimate vs lab measure
Story: Three jars, three pinches. One crunches gritty, one dusts smooth, one sticks — and the child must name each before the labels turn around.

Demo: Moisten, roll a ball, squeeze a ribbon between thumb and finger; longer ribbon means more clay. Then plot the mix on the triangle.
Vocabulary: texture = how much sand, silt and clay a soil holds; ribbon = a squeezed strip of moist soil; loam = a balanced mix of the three parts
Worked example: 50% sand, 20% silt, 30% clay meets in sandy clay loam on the triangle.

Guided practice: A moist pinch forms a long sticky ribbon and stains fingers. Which part is plentiful? (hint: Long ribbon is the clay signal.; answer: Clay)

| Item | Tier | Question | Answer | Concepts |
|---|---|---|---|---|
| soil-lab:texture:feel | beginner | (existing record, plate wired) | see records | particle-sizes |
| soil-lab:texture:triangle-drag | field-ready | (existing record, plate wired) | see records | triangle-reading, texture-class |
| soil-lab:texture:triangle-read | explorer | (existing record, plate wired) | see records | triangle-reading |
| soil-lab:texture:parts-sum | master | (existing record, plate wired) | see records | parts-sum |
| soil-lab:texture-feel:ribbon-long | beginner | A moist pinch makes a long, sticky ribbon. Which part is plentiful? | **Clay** — Long sticky ribbons are the clay signal; sand makes no ribbon and silt only a short flaky one. | ribbon-test, particle-sizes |
| soil-lab:texture-feel:ball-crumbles | beginner | A moist pinch feels gritty and will not form a ball. What is it mostly? | **Sand** — Sand feels gritty, is not sticky, and does not hold a ball or ribbon. | ribbon-test |
| soil-lab:texture-feel:silt-flour | explorer | Which feel matches silt? | **Smooth like flour, with a short flaky ribbon** — Silt feels smooth like flour and may make a short ribbon with a flaky surface. | particle-sizes |
| soil-lab:texture-feel:triangle-loam | explorer | A mix is 40% sand, 40% silt, and 20% clay. Which class does the triangle give? | **Loam** — Balanced parts with moderate clay meet in loam, the middle of the triangle. | triangle-reading, texture-class |
| soil-lab:texture-feel:triangle-clayloam | field-ready | A mix is 30% sand and 35% clay. What percent is silt, and which class fits? | **35% silt, clay loam** — Parts add to 100, so silt is 35%; that mix meets in clay loam. | triangle-reading, parts-sum |
| soil-lab:texture-feel:feel-vs-lab | master | Why do scientists still check a feel estimate in the lab for a big decision? | **Feel is an estimate; lab counts are measured** — Texture by feel is fast and useful, but measured sand, silt and clay percentages settle close calls. | feel-vs-lab, texture-class |

## Structure, colour & drainage (`structure-color-drainage`)
Source: USDA NRCS Basic Soils curriculum (drainage, depth, interpretations) — https://www.nrcs.usda.gov/sites/default/files/2022-10/Basic_Soils_AK_Curriculm%20-%20UPDATED.pdf
Lesson covers: crumbs blocks and plates: soil structure; Munsell hue value chroma; what colour says about wetness and matter; drainage classes wet to dry; how fast water moves through; rusty and grey mottles
Story: Two pits side by side: one bright and crumbly, one grey with rusty spots. Same rain, very different stories — colour is the witness.

Demo: Match a moist clod to a colour chart, read hue value chroma aloud, then pour water and time how fast each pit drinks.
Vocabulary: structure = how soil bits clump into crumbs or blocks; Munsell = a colour code: hue, value, chroma; drainage class = how wet a soil stays in its natural state
Worked example: 10YR 3/1 is hue 10YR, value 3 (dark), chroma 1 (weak colour) — a dark, dull brown.

Guided practice: In 7.5YR 5/6, which number tells lightness? (hint: Value sits before the slash.; answer: 5, the value)

| Item | Tier | Question | Answer | Concepts |
|---|---|---|---|---|
| soil-lab:chemistry:drain | explorer | (existing record, plate wired) | see records | permeability |
| soil-lab:structure-color-drainage:crumb-structure | beginner | Soil that breaks into soft round crumbs has which structure? | **Granular, crumb-like structure** — Granular structure — crumbs with pore space — lets air, water and roots move well. | structure-peds |
| soil-lab:structure-color-drainage:munsell-parts | beginner | In the code 10YR 3/1, what does the 3 tell you? | **Value: how dark or light it is** — Munsell notation is hue value/chroma: 10YR is hue, 3 is value (dark), 1 is chroma (weak). | munsell |
| soil-lab:structure-color-drainage:dark-means-matter | beginner | A very dark topsoil usually signals what? | **Plenty of decayed plant material** — Dark colours in topsoil come mostly from organic matter; pale topsoil holds less. | color-clues, munsell |
| soil-lab:structure-color-drainage:grey-wet | explorer | Grey colours deep in a profile most often mean what? | **It stays wet and short of air for long spells** — Long wetness strips iron colours away, leaving grey, low-chroma colours. | color-clues, drainage-classes |
| soil-lab:structure-color-drainage:mottles-rusty | explorer | Rusty mottles in a grey layer tell you what? | **Water level rises and falls there yearly** — Mottles form where wetting and drying alternate: iron rusts orange in air, greys when soaked. | mottles, drainage-classes |
| soil-lab:structure-color-drainage:drainage-order | master | Which order runs wettest to driest? | **Poorly drained, moderately well drained, excessively drained** — Natural drainage class describes how wet soil stays: of these three, poorly drained is wettest and excessively drained driest; very poorly drained is wetter still. | drainage-classes |
| soil-lab:structure-color-drainage:permeability-clay | field-ready | A clay layer lets water through slowly. What is that property called? | **Low permeability** — Permeability is how fast water moves through soil; clay is slow, sand is fast. | permeability |
| soil-lab:structure-color-drainage:structure-compacted | field-ready | What does compaction do to soil structure and water? | **Crushes pores, so water and roots move poorly** — Compaction destroys crumb structure and pore space, slowing infiltration and root growth. | structure-peds, permeability |
| soil-lab:structure-color-drainage:site-drainage-call | master | Grey colours and rusty mottles start shallow, and the pit seeps water. Best drainage call? | **Somewhat poorly to poorly drained, long wet** — Shallow grey plus mottles plus seepage is the classic wet-soil signature. | drainage-classes, mottles, color-clues |

## pH, nutrients & fertility (`ph-nutrients-fertility`)
Source: USDA NRCS Soil Quality Agronomy Technical Note 8 (soil pH) — https://www.nrcs.usda.gov/sites/default/files/2023-04/nrcs142p2_053252.pdf
Lesson covers: the pH scale acid to basic; each pH step is ten times; lime lifts acid soil; plants need more than water; dark matter feeds fertility; healthy soil basics: cover and roots
Story: Two garden beds, same seeds. One thrives, one sulks yellow — a test strip and a pinch of dark crumbs explain why.

Demo: Dip strips in two samples, compare colours to the scale, then show lime being spread on the acid bed.
Vocabulary: pH = a 0 to 14 scale of acid to basic; lime = crushed rock spread to lift pH; fertility = how well soil feeds plants
Worked example: pH 5 is ten times more acid than pH 6, and a hundred times more than pH 7.

Guided practice: A bed reads pH 5 and plants sulk. What is spread to lift it toward neutral? (hint: Crushed rock, not sand.; answer: Lime)

| Item | Tier | Question | Answer | Concepts |
|---|---|---|---|---|
| soil-lab:chemistry:acid | beginner | (existing record, plate wired) | see records | ph-scale |
| soil-lab:chemistry:ten-times | explorer | (existing record, plate wired) | see records | ph-steps |
| soil-lab:ph-nutrients-fertility:ph-basic | beginner | A sample reads pH 8. Is it acid, neutral, or basic? | **Basic** — Above 7 is basic (alkaline), 7 is neutral, below 7 is acid. | ph-scale |
| soil-lab:ph-nutrients-fertility:lime-lifts | beginner | What is spread on acid soil to lift its pH? | **Lime** — Lime neutralises acidity and raises pH toward neutral, helping nutrients become available. | lime, ph-scale |
| soil-lab:ph-nutrients-fertility:ph-hundred | explorer | How much more acid is pH 4 than pH 6? | **A hundred times more acid** — Each step is ten times: two steps down means 10 x 10 = a hundred times. | ph-steps |
| soil-lab:ph-nutrients-fertility:acid-locks-nutrients | explorer | Why does strong acidity hurt many crops? | **Some nutrients lock up and roots struggle** — pH controls nutrient availability; very acid soil locks up food and can release harmful metals. | ph-scale, nutrients |
| soil-lab:ph-nutrients-fertility:dark-fertile | master | What does organic matter do for fertility? | **Feeds soil life and holds water and nutrients** — Organic matter is the pantry and sponge of soil: nutrients, water holding and structure. | organic-matter |
| soil-lab:ph-nutrients-fertility:cover-roots-health | field-ready | Why keep living roots and cover on soil between crops? | **Roots feed soil life and hold soil in place** — Soil-health basics: keep soil covered, keep living roots, disturb less, grow diversity. | soil-health-basics, organic-matter |
| soil-lab:ph-nutrients-fertility:fertility-plan | field-ready | Best first plan for acid, low-organic-matter soil? | **Lime, add organic matter, feed as tested** — Fix pH and organic matter first; nutrient additions work better once soil can hold them. | nutrients, lime, organic-matter |
| soil-lab:ph-nutrients-fertility:defend-fertility | master | Soil reads pH 5. A teammate says it is only a little more acid than neutral. Best reply? | **pH 5 is a hundred times more acid than pH 7** — Two pH steps below neutral is 10 x 10: a hundredfold difference worth correcting. | ph-steps, nutrients, soil-health-basics |

## Erosion & conservation (`erosion-conservation`)
Source: USDA NRCS Conservation Practice Standard 330, Contour Farming — https://efotg.sc.egov.usda.gov/references/public/Ca/Pages_(25-48)_from_PracticeStandards-TGNotice94.pdf
Lesson covers: sheet rill and gully erosion; fast water carries soil; contour rows and terraces; cover and residue armour; grass buffers by streams; prescribing a practice for a site
Story: A hard rain races down a bare slope, brown with soil. Across the fence, rows curve around the hill and the water stays clear.

Demo: Pour water on bare, covered, and contour-row trays; watch which tray keeps its soil.
Vocabulary: erosion = soil carried away by water or wind; runoff = rain that flows over the surface; buffer = a grass strip that slows muddy water
Worked example: rows across the slope turn runoff sideways, so water sinks in instead of racing down.

Guided practice: Muddy water runs straight to a creek. What strip slows it before the bank? (hint: Grass, planted on purpose.; answer: A buffer strip)

| Item | Tier | Question | Answer | Concepts |
|---|---|---|---|---|
| soil-lab:stewardship:runoff | explorer | (existing record, plate wired) | see records | runoff-energy |
| soil-lab:stewardship:contour | field-ready | (existing record, plate wired) | see records | contour-terraces, cover-residue |
| soil-lab:stewardship:terraces | master | (existing record, plate wired) | see records | contour-terraces |
| soil-lab:erosion-conservation:sheet-erosion | beginner | Thin, even soil loss across a whole slope is called what? | **Sheet erosion** — Sheet erosion removes a thin layer broadly; rills are small channels, gullies are large ones. | erosion-types |
| soil-lab:erosion-conservation:rill-gully | beginner | What is the difference between a rill and a gully? | **Rills are small channels; gullies are large** — Rill erosion cuts small channels; unchecked, they grow into gullies. | erosion-types |
| soil-lab:erosion-conservation:cover-armour | beginner | How does surface cover slow erosion? | **It absorbs raindrop impact and slows runoff** — Residue and living cover armour soil: drops hit cover, water slows, soil stays. | cover-residue |
| soil-lab:erosion-conservation:fast-water-carries | explorer | Why does faster runoff erode so much more? | **Carrying power grows fast as speed rises** — Runoff energy rises steeply with speed, so slowing water is the core of conservation. | runoff-energy |
| soil-lab:erosion-conservation:buffer-strip | explorer | What does a grass buffer strip by a stream do? | **Slows muddy runoff and traps sediment** — Buffers slow water, drop sediment, and protect banks and water quality. | buffer-strips |
| soil-lab:erosion-conservation:policy-cost-share | field-ready | Why might a community help pay for a farmer's buffer strip? | **Cleaner water helps everyone downstream** — Policy item: conservation with public benefits is often cost-shared because gains are shared. | conservation-prescription, buffer-strips |
| soil-lab:erosion-conservation:defend-prescription | master | Bare steep slope, rills, muddy creek below. Strongest defended plan? | **Cover and contour above, buffer at the creek** — Layered defence slows water from slope top to stream, which is how erosion is actually beaten. | conservation-prescription, runoff-energy, cover-residue |

## Land capability & use (`land-capability-use`)
Source: USDA NRCS Land Capability Classification — https://www.nrcs.usda.gov/sites/default/files/2022-11/Land_Judging_Handbook.pdf
Lesson covers: capability classes 1 to 8; subclass letters e w s c; the limiting factor rules; septic and building suitability; prime farmland idea; site, recommend, defend
Story: A family must place a garden, a house, and a septic field on one parcel. The soil map votes on every spot.

Demo: Walk three sites with a capability map: flat deep loam, wet low clay, steep thin rock — and defend each placement.
Vocabulary: capability class = how limited land is for crops, 1 best to 8; limiting factor = the worst problem sets the limit; suitability = how well soil fits a planned use
Worked example: class 2e means moderate limits, and the letter e says erosion is the main hazard.

Guided practice: A site is class 6 with severe limits. Crops, or pasture and trees? (hint: Class 5 has other limits; classes 6 and 7 are severe. All lean to perennial cover.; answer: Pasture and trees)

| Item | Tier | Question | Answer | Concepts |
|---|---|---|---|---|
| soil-lab:land-capability-use:class-one-best | beginner | Which capability class has the fewest limits for crops? | **Class 1** — Class 1 soils have slight limitations; numbers rise as limits grow to class 8. | capability-classes |
| soil-lab:land-capability-use:class-eight | beginner | Class 8 land is best left for what? | **Wildlife, recreation, watershed and scenery** — Class 8 limits preclude commercial plant production; protect it for other uses. | capability-classes |
| soil-lab:land-capability-use:limiting-factor-rules | beginner | What does limiting factor mean? | **The worst problem sets how land can be used** — Capability follows the worst limitation, not the average of good and bad traits. | limiting-factor |
| soil-lab:land-capability-use:subclass-e | explorer | In class 2e, what does the letter e mean? | **Erosion is the main hazard** — Subclasses: e erosion, w wetness, s soil limits like shallow or stony, c climate. | subclass-letters |
| soil-lab:land-capability-use:subclass-w | explorer | In class 3w, what limits the land most? | **Water in or on the soil** — The w subclass means wetness interferes with growth or cultivation. | subclass-letters |
| soil-lab:land-capability-use:classes-five-seven | explorer | Classes 5 to 7 are generally best suited to what? | **Pasture, rangeland, forest or wildlife habitat** — Class 5 has little or no erosion hazard but other limits; classes 6-7 have severe limits. Classes 5-7 are generally unsuitable for regular cultivation; perennial cover fits. | capability-classes |
| soil-lab:land-capability-use:septic-suitability | field-ready | Which site suits a septic absorption field best? | **Deep, moderately permeable, well-drained soil** — Septic fields need moderate permeability, depth, and separation from water table and rock. | suitability |
| soil-lab:land-capability-use:building-suitability | field-ready | Which soil is riskiest for a house foundation? | **Wet shrink-swell clay in a flood-prone low spot** — Wetness, shrink-swell clay and flooding are severe building limitations. | suitability, limiting-factor |
| soil-lab:land-capability-use:prime-farmland | master | Prime farmland means what? | **Land best suited to crops, with few limits** — Prime farmland combines good soil, water and climate for sustained crop production. | prime-farmland, capability-classes |
| soil-lab:land-capability-use:site-recommend-defend | master | Parcel: flat class 2 loam, wet class 5w low spot, steep class 7 slope. Best plan? | **Crops on class 2, buffer the wet spot, trees on steep** — Match use to capability: farm the capable land, protect wet and steep land with perennial cover. | land-use-decision, capability-classes, suitability |

## Soil survey, maps & site evaluation (`survey-maps-site`)
Source: USDA NRCS Web Soil Survey — https://websoilsurvey.nrcs.usda.gov/app/
Lesson covers: what a soil survey is; map units and symbols; using Web Soil Survey; checking a site in the field; a soil-health plan for a site; policy trade-offs and defending a plan
Story: On screen, a farm lights up in coloured patches. In the field, the child checks whether the map told the truth.

Demo: Draw an area in Web Soil Survey, read its soils and ratings, then auger one spot to verify texture and wetness.
Vocabulary: soil survey = mapped soils with data for each area; map unit = one mapped kind of soil area; site evaluation = field-checking soil before a decision
Worked example: a map unit rated very limited for septic fields means check another spot or plan special design.

Guided practice: The map and the auger disagree at one spot. Which do you trust for that spot? (hint: Maps are county-scale; the hole is exact.; answer: The field check)

| Item | Tier | Question | Answer | Concepts |
|---|---|---|---|---|
| soil-lab:survey-maps-site:what-is-survey | beginner | What is a soil survey? | **Maps plus data describing soils across an area** — Soil surveys map soil areas and describe properties and suitabilities for each. | soil-survey |
| soil-lab:survey-maps-site:map-unit-meaning | beginner | What does one map unit on a soil map represent? | **An area dominated by named soils, with data** — Map units group similar soils; boundaries are useful but not inch-exact. | map-units |
| soil-lab:survey-maps-site:wss-lookup | beginner | Where do you look up official soil maps and ratings for a site? | **Web Soil Survey, run by USDA NRCS** — Web Soil Survey gives official soil maps, descriptions and suitability ratings. | web-soil-survey |
| soil-lab:survey-maps-site:rating-very-limited | explorer | A soil rated very limited for septic fields means what? | **Unfavourable features; special design or new site** — Very limited means limitations generally cannot be overcome without major work. | web-soil-survey, site-evaluation |
| soil-lab:survey-maps-site:map-vs-field | explorer | Map says loam, auger at your exact spot finds wet clay. What wins for that spot? | **The field check; maps are county-scale** — Survey maps guide, field verification decides at a specific site. | site-evaluation, map-units |
| soil-lab:survey-maps-site:auger-checks | explorer | What can an auger check on site? | **Texture, colour, wetness, depth to limits** — Augering verifies texture, drainage signs, depth and restrictive layers. | site-evaluation |
| soil-lab:survey-maps-site:health-plan-site | field-ready | Best soil-health plan start for a compacted, bare, eroding field? | **Cover, living roots, less disturbance, retest** — Soil-health planning follows principles: cover, roots, diversity, less disturbance. | soil-health-plan, site-evaluation |
| soil-lab:survey-maps-site:policy-prime-paving | field-ready | Why do communities debate paving prime farmland? | **Easiest to build on, hardest to replace** — Policy item: development pressure targets flat prime land, so protection is a public choice. | policy-tradeoffs, soil-survey |
| soil-lab:survey-maps-site:scenario-chain-map | master | Correct order for a site decision? | **Read the survey, verify in field, then defend** — Survey, site check, then a defended recommendation is the professional chain. | soil-survey, site-evaluation, soil-health-plan |
| soil-lab:survey-maps-site:defend-full-plan | master | Team plan: farm class 2, buffer the creek, trees on class 7, verify septic spot by auger. Why is it strong? | **Uses match capability and claims are field-checked** — Strong plans match use to soil, protect water, admit trade-offs, and verify on site. | policy-tradeoffs, soil-health-plan, site-evaluation |

## Sign-off
- [ ] Soil educator (station expert)
- [ ] High-school teacher
- [ ] Second reviewer for ID/measurement items
- [ ] Plates answer-blind check
- [ ] Lesson films captions/transcript check
