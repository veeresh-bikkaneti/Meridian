# Water/Aquatic educator packet — UNVERIFIED

- Station / seat / prompt: Water & Watershed / firefox / FW-11.2 · Records: 70 · Lessons: 7 · Films: 0 rendered (7 slots, scripts in film/SCRIPTS.md, honest unavailable fallback)
- Content hash (sha256 of canonical records, keys sorted, contentHash excluded): 401fe14d12978feb463017661c33cccc0a1aa7ea218e4ffdc4762ab2d7e59663
- Hashing rule: per-record contentHash = sha256 of JSON.stringify of the record with object keys sorted recursively and the contentHash field itself excluded. Packet hash = same rule over the array of all 70 records in WATER_WATERSHED_RECORDS order.
- Reviewers: expert ____ · HS teacher ____ · Dates: ____
- Status: UNVERIFIED, dark released:false on subject, every record and every lesson.
- Owner beta waiver (Veeresh, Dec 27, 2026): real human educator sign-off is waived for the full beta until a real human educator reviews it. Nothing here is human-verified; no signatures are forged. educatorVerdict stays UNVERIFIED; automated validation result is recorded separately as beta-eligible under the waiver. Integrator note: the shared live gate in src/subjects/kit/coverage-validator.ts still requires VERIFIED for record and lesson, so a later flip PR must encode the waiver there. The waiver does not waive missing films.
- Zero-biology note: the 14 original items carry an older "zero biology" header; the 56 aquatic records teach fish and macroinvertebrates. Aquatic curriculum kept; no biology added to the original 14.
- Owed bespoke plates (generic creek scene still shown): watersheds:3, streams-wetlands:2, streams-wetlands:3, macroinvertebrates:4, macroinvertebrates:5, fish:6, fish:7, fish:8, pollution-ogallala:1, pollution-ogallala:3, monitoring-policy:1, monitoring-policy:2, monitoring-policy:3, monitoring-policy:5, monitoring-policy:7, monitoring-policy:8.
- All 40 plates compressed into 10,000-80,000 bytes.

## Background verification audit (not player-facing)

- pH 6.5-9.0 [High 2/2]: EPA freshwater criteria suggest 6.5-9, and Nebraska Title 117 Ch.4 003.01A requires pH maintained between 6.5 and 9.0 for aquatic life unless natural conditions. Correction applied: taught as Nebraska standard. https://www.epa.gov/caddis/ph · https://dwee.nebraska.gov/sites/default/files/titles/Title%20117%20Effective%2006-24-2019.pdf
- Turbidity vs background [Moderate 2/3]: example criterion only (not EPA national, no numeric NTU in Nebraska Title 117; narrative aesthetics only). Specific NTU numbers labelled example/other-jurisdiction. https://www.epa.gov/sites/default/files/2021-03/documents/13a-data_analysis_assessment_kate_pinkerton.pdf
- Dissolved oxygen hypoxia below 2 mg/L [High 2/2]: EPA indicator and USGS definition; freshwater stress begins above 2, so 2 is a floor not a health target. https://cfpub.epa.gov/roe/technical-documentation.cfm?i=41 · https://www.usgs.gov/water-science-school/science/dissolved-oxygen-and-water
- Nitrate MCL 10 mg/L as nitrogen [High 2/2]: drinking-water standard protecting against methemoglobinemia, not a stream limit. https://www.epa.gov/wa/lower-yakima-valley-groundwater
- Strahler stream order [High 2/2]: headwater 1; equal orders join to next order; unequal keep higher. Worked: 1+1=2, 1+2=2, (1+1)+(1+1)=3. https://www.usgs.gov/media/images/streamorder
- Water budget [High 1/1] [Tested]: P = R + ET + storage change; 60 = 13 + 42 + storage, so storage = 60 - 42 - 13 = +5 cm. https://pubs.usgs.gov/wri/1985/4235/report.pdf
- Hilsenhoff [High 2/3]: abundance-weighted mean, denominator = individuals with tolerance values. https://www.epa.gov/sites/default/files/2015-10/documents/tech_memo_4_oct_15.pdf
- Ogallala / High Plains [High 2/2]: parts of 8 states; recharge 0.024 to 6 in/yr, fastest in dune sand. https://www.usgs.gov/centers/colorado-water-science-center/science/nawqa-high-plains-regional-groundwater-study
- Phosphorus limiting [Moderate 2/2]: often limiting in freshwater lakes; taught with "most often" hedge. https://nepis.epa.gov/Exe/ZyPURL.cgi?Dockey=P100TG0C.TXT
- Nebraska Integrated Report [High 2/2]: 303(d) + 305(b) combined, biennial. https://dwee.nebraska.gov/aid/water-quality-planning/impaired-waters-and-total-maximum-daily-loads-tmdls

## Cumulative coverage map (concept -> first taught -> questions)

- 303-d -> first taught water-lesson-7 (water:monitoring-policy) -> water-watershed:monitoring-policy:1, water-watershed:monitoring-policy:5
- 305-b -> first taught water-lesson-7 (water:monitoring-policy) -> water-watershed:monitoring-policy:5
- 4r -> first taught water-lesson-6 (water:pollution-ogallala) -> water-watershed:pollution-ogallala:8
- alkaline -> first taught water-lesson-3 (water:quality) -> water-watershed:quality:2
- ambush-predator -> first taught water-lesson-5 (water:fish) -> water-watershed:fish:1
- antecedent-moisture -> first taught water-lesson-1 (water:watersheds) -> water-watershed:watersheds:6
- aquatic-life-range -> first taught water-lesson-3 (water:quality) -> water-watershed:quality:2
- artesian-pressure -> first taught water-lesson-2 (water:streams-wetlands) -> water-watershed:streams-wetlands:4
- background -> first taught water-lesson-3 (water:quality) -> water-watershed:quality:5
- base-flow -> first taught water-lesson-2 (water:streams-wetlands) -> water-watershed:streams-wetlands:2
- beneficial-uses -> first taught water-lesson-7 (water:monitoring-policy) -> water-watershed:monitoring-policy:7
- bioassessment -> first taught water-lesson-4 (water:macroinvertebrates) -> water-watershed:macroinvertebrates:3
- bioindicators -> first taught water-lesson-7 (water:monitoring-policy) -> water-watershed:monitoring-policy:8
- biosurvey-methods -> first taught water-lesson-7 (water:monitoring-policy) -> water-watershed:monitoring-policy:3
- bluegill -> first taught water-lesson-5 (water:fish) -> water-watershed:fish:3
- bmp -> first taught water-lesson-6 (water:pollution-ogallala) -> water-watershed:pollution-ogallala:5, water-watershed:pollution-ogallala:8
- caddisfly-id -> first taught water-lesson-4 (water:macroinvertebrates) -> water-watershed:macroinvertebrates:6
- channel-catfish -> first taught water-lesson-5 (water:fish) -> water-watershed:fish:2
- coldwater-fish -> first taught water-lesson-5 (water:fish) -> water-watershed:fish:5
- comparability -> first taught water-lesson-1 (water:watersheds) -> water-watershed:watersheds:8
- composite-sample -> first taught water-lesson-7 (water:monitoring-policy) -> water-watershed:monitoring-policy:6
- condensation -> first taught water-lesson-1 (water:watersheds) -> water-watershed:watersheds:3
- conductivity -> first taught water-lesson-6 (water:pollution-ogallala) -> water-watershed:detective:road
- confined-aquifer -> first taught water-lesson-2 (water:streams-wetlands) -> water-watershed:streams-wetlands:4
- connectivity -> first taught water-lesson-5 (water:fish) -> water-watershed:fish:7
- cover -> first taught water-lesson-5 (water:fish) -> water-watershed:fish:8
- cover-crops -> first taught water-lesson-6 (water:pollution-ogallala) -> water-watershed:pollution-ogallala:5
- cwa-definitions -> first taught water-lesson-6 (water:pollution-ogallala) -> water-watershed:pollution-ogallala:1
- dawn-minimum -> first taught water-lesson-3 (water:quality) -> water-watershed:quality:8
- designated-use -> first taught water-lesson-7 (water:monitoring-policy) -> lesson only
- designated-uses -> first taught water-lesson-7 (water:monitoring-policy) -> water-watershed:monitoring-policy:1, water-watershed:monitoring-policy:7
- detention -> first taught water-lesson-7 (water:monitoring-policy) -> water-watershed:stewardship:detention
- diel-cycle -> first taught water-lesson-3 (water:quality) -> water-watershed:quality:6
- dissolved-oxygen -> first taught water-lesson-3 (water:quality) -> water-watershed:readings:oxygen
- diversity -> first taught water-lesson-4 (water:macroinvertebrates) -> water-watershed:macroinvertebrates:7
- do -> first taught water-lesson-3 (water:quality) -> water-watershed:quality:4
- do-solubility -> first taught water-lesson-3 (water:quality) -> water-watershed:quality:1
- drainage-area -> first taught water-lesson-1 (water:watersheds) -> water-watershed:watershed:two-outlets, water-watershed:watersheds:1
- drinking-water -> first taught water-lesson-3 (water:quality) -> water-watershed:quality:3
- dune-sand -> first taught water-lesson-6 (water:pollution-ogallala) -> water-watershed:pollution-ogallala:4
- embeddedness -> first taught water-lesson-2 (water:streams-wetlands) -> water-watershed:streams-wetlands:7
- endangered -> first taught water-lesson-5 (water:fish) -> water-watershed:fish:4
- enrichment -> first taught water-lesson-3 (water:quality) -> water-watershed:quality:8
- ephemeroptera -> first taught water-lesson-4 (water:macroinvertebrates) -> water-watershed:macroinvertebrates:1
- ept -> first taught water-lesson-4 (water:macroinvertebrates) -> lesson only
- ept-index -> first taught water-lesson-4 (water:macroinvertebrates) -> water-watershed:macroinvertebrates:4
- eutrophication -> first taught water-lesson-3 (water:quality) -> water-watershed:quality:7, water-watershed:pollution-ogallala:2
- evapotranspiration -> first taught water-lesson-1 (water:watersheds) -> water-watershed:watersheds:2
- flood-storage -> first taught water-lesson-2 (water:streams-wetlands) -> water-watershed:streams-wetlands:1
- functional-habit -> first taught water-lesson-4 (water:macroinvertebrates) -> water-watershed:macroinvertebrates:5
- groundwater-depletion -> first taught water-lesson-6 (water:pollution-ogallala) -> water-watershed:pollution-ogallala:7
- groundwater-discharge -> first taught water-lesson-2 (water:streams-wetlands) -> water-watershed:streams-wetlands:2
- habitat-complexity -> first taught water-lesson-5 (water:fish) -> water-watershed:fish:8
- habitat-diversity -> first taught water-lesson-2 (water:streams-wetlands) -> water-watershed:streams-wetlands:6
- high-plains-aquifer -> first taught water-lesson-6 (water:pollution-ogallala) -> water-watershed:pollution-ogallala:3
- hilsenhoff -> first taught water-lesson-4 (water:macroinvertebrates) -> water-watershed:macroinvertebrates:8
- hilsenhoff-value -> first taught water-lesson-4 (water:macroinvertebrates) -> lesson only
- hydric-soil -> first taught water-lesson-2 (water:streams-wetlands) -> water-watershed:streams-wetlands:8
- hydrophytes -> first taught water-lesson-2 (water:streams-wetlands) -> water-watershed:streams-wetlands:8
- hypoxia -> first taught water-lesson-3 (water:quality) -> water-watershed:readings:oxygen
- impaired-waters -> first taught water-lesson-7 (water:monitoring-policy) -> water-watershed:monitoring-policy:1
- indicator-taxa -> first taught water-lesson-4 (water:macroinvertebrates) -> water-watershed:macroinvertebrates:7
- infiltration -> first taught water-lesson-1 (water:watersheds) -> water-watershed:watershed:rain-path, water-watershed:watersheds:7
- integrated-report -> first taught water-lesson-7 (water:monitoring-policy) -> water-watershed:monitoring-policy:5
- irrigation -> first taught water-lesson-6 (water:pollution-ogallala) -> water-watershed:pollution-ogallala:7
- kick-net -> first taught water-lesson-7 (water:monitoring-policy) -> water-watershed:monitoring-policy:6
- large-river -> first taught water-lesson-5 (water:fish) -> water-watershed:fish:4
- largemouth-bass -> first taught water-lesson-5 (water:fish) -> water-watershed:fish:1
- larval-drift -> first taught water-lesson-5 (water:fish) -> water-watershed:fish:7
- limiting-nutrient -> first taught water-lesson-3 (water:quality) -> water-watershed:quality:7
- lithophilic -> first taught water-lesson-5 (water:fish) -> lesson only
- lithophilic-spawning -> first taught water-lesson-5 (water:fish) -> water-watershed:fish:6
- load-allocation -> first taught water-lesson-7 (water:monitoring-policy) -> water-watershed:monitoring-policy:4
- low-flow -> first taught water-lesson-5 (water:fish) -> water-watershed:fish:6
- mass-balance -> first taught water-lesson-1 (water:watersheds) -> water-watershed:watersheds:5
- mayfly-id -> first taught water-lesson-4 (water:macroinvertebrates) -> water-watershed:macroinvertebrates:1
- mcl -> first taught water-lesson-3 (water:quality) -> lesson only
- methemoglobinemia -> first taught water-lesson-3 (water:quality) -> water-watershed:quality:3
- methods -> first taught water-lesson-1 (water:watersheds) -> water-watershed:watersheds:8
- migration-barrier -> first taught water-lesson-5 (water:fish) -> water-watershed:fish:7
- migration-stopover -> first taught water-lesson-2 (water:streams-wetlands) -> water-watershed:streams-wetlands:5
- nebraska -> first taught water-lesson-7 (water:monitoring-policy) -> water-watershed:monitoring-policy:7
- nested-watersheds -> first taught water-lesson-1 (water:watersheds) -> water-watershed:watersheds:4
- nitrate-mcl -> first taught water-lesson-3 (water:quality) -> water-watershed:quality:3
- nonpoint-source -> first taught water-lesson-6 (water:pollution-ogallala) -> water-watershed:detective:field
- npdes -> first taught water-lesson-7 (water:monitoring-policy) -> water-watershed:monitoring-policy:2
- ntu -> first taught water-lesson-3 (water:quality) -> water-watershed:quality:5
- nutrient-loss -> first taught water-lesson-6 (water:pollution-ogallala) -> water-watershed:pollution-ogallala:5
- nutrient-management -> first taught water-lesson-6 (water:pollution-ogallala) -> water-watershed:pollution-ogallala:8
- nutrient-pollution -> first taught water-lesson-6 (water:pollution-ogallala) -> water-watershed:pollution-ogallala:2
- nutrient-response -> first taught water-lesson-4 (water:macroinvertebrates) -> water-watershed:macroinvertebrates:4
- ogallala -> first taught water-lesson-6 (water:pollution-ogallala) -> water-watershed:pollution-ogallala:3
- outlet -> first taught water-lesson-1 (water:watersheds) -> water-watershed:watershed:divide, water-watershed:watershed:two-outlets, water-watershed:watersheds:1
- outlet-dependence -> first taught water-lesson-1 (water:watersheds) -> water-watershed:watersheds:8
- pallid-sturgeon -> first taught water-lesson-5 (water:fish) -> water-watershed:fish:4
- parental-care -> first taught water-lesson-5 (water:fish) -> water-watershed:fish:2
- particulate-phosphorus -> first taught water-lesson-6 (water:pollution-ogallala) -> water-watershed:pollution-ogallala:6
- percent-saturation -> first taught water-lesson-3 (water:quality) -> water-watershed:quality:4
- ph -> first taught water-lesson-3 (water:quality) -> water-watershed:readings:ph, water-watershed:quality:2
- phase-change -> first taught water-lesson-1 (water:watersheds) -> water-watershed:watersheds:3
- phosphorus -> first taught water-lesson-3 (water:quality) -> water-watershed:quality:7
- photosynthesis -> first taught water-lesson-3 (water:quality) -> water-watershed:quality:6
- playa-like-wetlands -> first taught water-lesson-2 (water:streams-wetlands) -> water-watershed:streams-wetlands:5
- plecoptera -> first taught water-lesson-4 (water:macroinvertebrates) -> water-watershed:macroinvertebrates:2
- point-source-permit -> first taught water-lesson-7 (water:monitoring-policy) -> water-watershed:monitoring-policy:2
- point-vs-nonpoint -> first taught water-lesson-6 (water:pollution-ogallala) -> water-watershed:pollution-ogallala:1
- pond-habitat -> first taught water-lesson-5 (water:fish) -> water-watershed:fish:3
- pool-refugia -> first taught water-lesson-5 (water:fish) -> water-watershed:fish:6
- rainbow-trout -> first taught water-lesson-5 (water:fish) -> water-watershed:fish:5
- rainwater-basin -> first taught water-lesson-2 (water:streams-wetlands) -> water-watershed:streams-wetlands:5
- recharge -> first taught water-lesson-6 (water:pollution-ogallala) -> lesson only
- recharge-rate -> first taught water-lesson-6 (water:pollution-ogallala) -> water-watershed:pollution-ogallala:4
- recovery -> first taught water-lesson-5 (water:fish) -> water-watershed:fish:8
- refugia -> first taught water-lesson-2 (water:streams-wetlands) -> water-watershed:streams-wetlands:6
- respiration -> first taught water-lesson-3 (water:quality) -> water-watershed:quality:6
- riffle-pool -> first taught water-lesson-2 (water:streams-wetlands) -> water-watershed:streams-wetlands:6
- riparian-buffer -> first taught water-lesson-6 (water:pollution-ogallala) -> water-watershed:stewardship:buffer
- runoff -> first taught water-lesson-1 (water:watersheds) -> water-watershed:watershed:rain-path, water-watershed:detective:field, water-watershed:detective:road, water-watershed:detective:construction, water-watershed:stewardship:buffer, water-watershed:watersheds:6
- sampling-design -> first taught water-lesson-7 (water:monitoring-policy) -> water-watershed:monitoring-policy:6
- sand-hills -> first taught water-lesson-1 (water:watersheds) -> water-watershed:watersheds:7
- saturated-thickness -> first taught water-lesson-6 (water:pollution-ogallala) -> water-watershed:pollution-ogallala:7
- saturated-zone -> first taught water-lesson-2 (water:streams-wetlands) -> water-watershed:streams-wetlands:3
- saturation -> first taught water-lesson-1 (water:watersheds) -> water-watershed:watersheds:6
- scale -> first taught water-lesson-1 (water:watersheds) -> water-watershed:watersheds:4
- sediment-attached-pollutants -> first taught water-lesson-6 (water:pollution-ogallala) -> water-watershed:pollution-ogallala:6
- sedimentation -> first taught water-lesson-2 (water:streams-wetlands) -> water-watershed:streams-wetlands:7
- sensitive-taxa -> first taught water-lesson-4 (water:macroinvertebrates) -> water-watershed:macroinvertebrates:2
- snapshot-vs-chronic -> first taught water-lesson-7 (water:monitoring-policy) -> water-watershed:monitoring-policy:8
- soil-texture -> first taught water-lesson-1 (water:watersheds) -> water-watershed:watersheds:7
- spatial-variability -> first taught water-lesson-6 (water:pollution-ogallala) -> water-watershed:pollution-ogallala:4
- spawning -> first taught water-lesson-5 (water:fish) -> water-watershed:fish:2
- stonefly-id -> first taught water-lesson-4 (water:macroinvertebrates) -> water-watershed:macroinvertebrates:2
- storage -> first taught water-lesson-1 (water:watersheds) -> water-watershed:watersheds:5
- stormwater -> first taught water-lesson-7 (water:monitoring-policy) -> water-watershed:stewardship:detention
- stream-order -> first taught water-lesson-2 (water:streams-wetlands) -> water-watershed:stream-order:first, water-watershed:stream-order:unequal, water-watershed:stream-order:three-level
- substrate -> first taught water-lesson-2 (water:streams-wetlands) -> water-watershed:streams-wetlands:7
- taxonomic-resolution -> first taught water-lesson-7 (water:monitoring-policy) -> water-watershed:monitoring-policy:3
- temperature -> first taught water-lesson-3 (water:quality) -> water-watershed:quality:1
- temperature-correction -> first taught water-lesson-3 (water:quality) -> water-watershed:quality:4
- temporal-integration -> first taught water-lesson-7 (water:monitoring-policy) -> water-watershed:monitoring-policy:8
- threshold-context -> first taught water-lesson-3 (water:quality) -> water-watershed:quality:8
- tmdl -> first taught water-lesson-7 (water:monitoring-policy) -> water-watershed:monitoring-policy:4
- tolerance-groups -> first taught water-lesson-4 (water:macroinvertebrates) -> water-watershed:macroinvertebrates:3
- tolerance-nuance -> first taught water-lesson-4 (water:macroinvertebrates) -> water-watershed:macroinvertebrates:5
- tolerance-value -> first taught water-lesson-4 (water:macroinvertebrates) -> water-watershed:macroinvertebrates:8
- tolerant-dominance -> first taught water-lesson-4 (water:macroinvertebrates) -> water-watershed:macroinvertebrates:7
- trichoptera -> first taught water-lesson-4 (water:macroinvertebrates) -> water-watershed:macroinvertebrates:5, water-watershed:macroinvertebrates:6
- turbidity -> first taught water-lesson-3 (water:quality) -> water-watershed:readings:cloudy, water-watershed:detective:construction, water-watershed:quality:5
- unconfined-aquifer -> first taught water-lesson-2 (water:streams-wetlands) -> water-watershed:streams-wetlands:3
- vegetated-habitat -> first taught water-lesson-5 (water:fish) -> water-watershed:fish:1
- water-budget -> first taught water-lesson-1 (water:watersheds) -> water-watershed:watersheds:5
- water-cycle-fluxes -> first taught water-lesson-1 (water:watersheds) -> water-watershed:watersheds:2
- water-table -> first taught water-lesson-2 (water:streams-wetlands) -> water-watershed:streams-wetlands:3
- watershed -> first taught water-lesson-1 (water:watersheds) -> water-watershed:watershed:divide, water-watershed:watershed:two-outlets, water-watershed:watersheds:1
- weighted-mean -> first taught water-lesson-4 (water:macroinvertebrates) -> water-watershed:macroinvertebrates:8
- wetland-delineation -> first taught water-lesson-2 (water:streams-wetlands) -> water-watershed:streams-wetlands:8
- wetland-functions -> first taught water-lesson-2 (water:streams-wetlands) -> water-watershed:streams-wetlands:1

## Topic: water:watersheds — Watersheds & hydrologic cycle

- Lesson: water-lesson-1 · tier counts beginner 5 · explorer 2 · field-ready 3 · master 1
- What this lesson covers: watershed, outlet, drainage-area, evapotranspiration, water-cycle-fluxes, condensation, phase-change, nested-watersheds, scale, water-budget, storage, mass-balance, antecedent-moisture, saturation, runoff, infiltration, sand-hills, soil-texture, outlet-dependence, comparability, methods
- Vocabulary: watershed — land draining to one outlet; evapotranspiration — evaporation plus plant water loss; infiltration — water soaking into soil
- Guided practice worked example: Worked example: Trace a raindrop from a ridge to an outlet on a map, then balance a simple water budget with hints; feedback explains each step. Revisitable mid-quiz without losing progress.
- Guided practice try with hints: Now you try, with hints if you want them: Trace a raindrop from a ridge to an outlet on a map, then balance a simple water budget with hints; feedback explains each step. Revisitable mid-quiz without losing progress.
- Film: slot watershed-drop-journey, status unavailable (script in film/SCRIPTS.md; illustrated lesson fallback; no slideshow claimed as film)
- Lesson script (teach prose):
  - Beginner: a watershed is all the land that drains to one chosen outlet, such as a creek gauge. Move the outlet and the watershed changes, so small watersheds nest inside larger ones, like a tributary valley inside the Platte River basin.
  - Explorer: rain leaves land by evapotranspiration (evaporation plus plant transpiration), by streamflow, or into storage. A water budget balances those fluxes: what comes in must leave or be stored. Condensation is vapour turning back to liquid droplets.
  - Field and master: soil that is already saturated sheds rain like a wet sponge, while dry sandy soil, as in the Sand Hills, soaks rain in. Comparing watershed areas only makes sense when the outlet is the same; note any outlet change before comparing reports.

### water-watershed:watersheds:1

Options: All land that drains rainfall and streams to that gauge point | Only land within 1 km of the gauge | Only land that is currently wet | Only land owned by the same county, wherever its rain drains to

| Field | Value |
|---|---|
| id / tier / band | water-watershed:watersheds:1 / beginner / 10-18 |
| Plate | watershed-aerial.webp · alt: Fields and hills around a creek gauge · 78640 bytes |
| Question + choices | A Nebraska creek gauge is the chosen outlet. Which land belongs to that creek's watershed? Choices: All land that drains rainfall and streams to that gauge point | Only land within 1 km of the gauge | Only land that is currently wet | Only land owned by the same county, wherever its rain drains to |
| Answer + why-feedback | All land that drains rainfall and streams to that gauge point — A watershed is defined by drainage to a common outlet; changing the outlet changes the area. |
| Taught concepts | watershed, outlet, drainage-area |
| Official source | USGS, watersheds and drainage basins, https://www.usgs.gov/water-science-school/science/watersheds-and-drainage-basins |
| ID/measurement? | no |
| contentHash | e3c15ca1fd9cbdabe64d14cfb4c225153a1ebe63bbc775016e22668e625c067f |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:watersheds:2

Options: Condensation | Evapotranspiration | Infiltration | Precipitation

| Field | Value |
|---|---|
| id / tier / band | water-watershed:watersheds:2 / beginner / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | Water leaves a cornfield both by evaporation from soil and by plant transpiration. The combined flux is called: Choices: Condensation | Evapotranspiration | Infiltration | Precipitation |
| Answer + why-feedback | Evapotranspiration — USGS describes evapotranspiration as the main way water moves from land surface to atmosphere. |
| Taught concepts | evapotranspiration, water-cycle-fluxes |
| Official source | USGS, water cycle, https://www.usgs.gov/water-science-school/water-cycle |
| ID/measurement? | no |
| contentHash | e3cffefa9ac5f1c59f3557531b588e4e6043b84af794ea6e807108023441b3b8 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:watersheds:3

Options: Evaporation | Runoff | Condensation | Recharge

| Field | Value |
|---|---|
| id / tier / band | water-watershed:watersheds:3 / beginner / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | On a cool morning, invisible water vapour in air forms tiny liquid cloud droplets. This is: Choices: Evaporation | Runoff | Condensation | Recharge |
| Answer + why-feedback | Condensation — Condensation is vapour turning to liquid; evaporation is the reverse. |
| Taught concepts | condensation, phase-change |
| Official source | USGS, water science glossary, https://www.usgs.gov/water-science-school/science/water-science-glossary |
| ID/measurement? | no |
| contentHash | 93ae92506850ce7b25cd193895fa8a7450522455ea939fb917b7e8bdd7b2a7c9 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:watersheds:4

Options: Watersheds cannot nest, so a tributary area can never sit inside a river area | County lines define both | Groundwater ignores outlets | Smaller watersheds drain into larger ones along the way

| Field | Value |
|---|---|
| id / tier / band | water-watershed:watersheds:4 / explorer / 10-18 |
| Plate | platte-river.webp · alt: A small valley inside a great river valley · 76736 bytes |
| Question + choices | Why can a small tributary watershed also be part of the much larger Platte River watershed? Choices: Watersheds cannot nest, so a tributary area can never sit inside a river area | County lines define both | Groundwater ignores outlets | Smaller watersheds drain into larger ones along the way |
| Answer + why-feedback | Smaller watersheds drain into larger ones along the way — USGS: larger watersheds contain many smaller watersheds; it depends on the outflow point. |
| Taught concepts | nested-watersheds, scale |
| Official source | USGS, watersheds and drainage basins, https://www.usgs.gov/water-science-school/science/watersheds-and-drainage-basins |
| ID/measurement? | no |
| contentHash | b2b1618357b5a428fd39ffa8b841126b83122487b48e816a8b51465c2ded64d0 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:watersheds:5

Options: +5 cm | -5 cm | 0 cm | +18 cm

| Field | Value |
|---|---|
| id / tier / band | water-watershed:watersheds:5 / explorer / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | Annual water budget: precipitation 60 cm, evapotranspiration 42 cm, streamflow out 13 cm. Assuming no other fluxes, storage change is: Choices: +5 cm | -5 cm | 0 cm | +18 cm |
| Answer + why-feedback | +5 cm — 60 = 42 + 13 + Δstorage, so Δstorage = +5 cm. A water budget relates inflow to evaporation, recharge and streamflow out. |
| Taught concepts | water-budget, storage, mass-balance |
| Official source | USGS, watersheds and drainage basins, https://www.usgs.gov/water-science-school/science/watersheds-and-drainage-basins |
| ID/measurement? | yes (2 reviewers) |
| contentHash | c733cc72a10558c2c8e64182545c3f94830e27022a4a43bf22b5a1ff0e14b284 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:watersheds:6

Options: B, dry soil repels all water | A, saturated soil can absorb little more, like a wet sponge | Equal, antecedent moisture never matters because storm size alone sets runoff | A, because saturation increases infiltration

| Field | Value |
|---|---|
| id / tier / band | water-watershed:watersheds:6 / field-ready / 10-18 |
| Plate | runoff-rain.webp · alt: Two grass plots under one storm · 79838 bytes |
| Question + choices | Two identical grass plots get the same storm. Plot A had rain yesterday and its soil is saturated; Plot B was dry. Which produces more surface runoff, and why? Choices: B, dry soil repels all water | A, saturated soil can absorb little more, like a wet sponge | Equal, antecedent moisture never matters because storm size alone sets runoff | A, because saturation increases infiltration |
| Answer + why-feedback | A, saturated soil can absorb little more, like a wet sponge — USGS uses the wet-sponge analogy: saturated soil cannot absorb much more, so more rainfall becomes runoff. Distinct from existing hard-vs-grass item. |
| Taught concepts | antecedent-moisture, saturation, runoff |
| Official source | USGS, watersheds and drainage basins, https://www.usgs.gov/water-science-school/science/watersheds-and-drainage-basins |
| ID/measurement? | no |
| contentHash | 9a49ac0f11ef5f6d12222b19ff75122cdf4067d2591ec380f6fa48769c6e2456 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:watersheds:7

Options: Precipitation never falls there | The water table is always at the surface | Sandy soil readily infiltrates precipitation | Streams are all lined with clay

| Field | Value |
|---|---|
| id / tier / band | water-watershed:watersheds:7 / field-ready / 10-18 |
| Plate | sandhills-lake.webp · alt: Rolling sand hills after rain · 71964 bytes |
| Question + choices | In Nebraska's Sand Hills, runoff rarely occurs mainly because: Choices: Precipitation never falls there | The water table is always at the surface | Sandy soil readily infiltrates precipitation | Streams are all lined with clay |
| Answer + why-feedback | Sandy soil readily infiltrates precipitation — UNL Extension: Sand Hills runoff rarely occurs because precipitation readily infiltrates sandy soil. |
| Taught concepts | infiltration, sand-hills, soil-texture |
| Official source | University of Nebraska Extension, view, https://extensionpubs.unl.edu/publication/g2150/na/html/view |
| ID/measurement? | yes (2 reviewers) |
| contentHash | 5fe3e4a5f502bb0122049f7fa178bef9a2479844cf33bc951d821d6a62405080 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:watersheds:8

Options: Areas must match; any difference is measurement error in the mapping method | Area should decrease downstream | Watershed area is fixed by the river name | Area grows downstream; reports differ unless the outlet change is noted

| Field | Value |
|---|---|
| id / tier / band | water-watershed:watersheds:8 / master / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | A team moves its study outlet from a tributary mouth to a point 20 km downstream on the main river, then compares 'watershed area' with last year's report. The sound conclusion is: Choices: Areas must match; any difference is measurement error in the mapping method | Area should decrease downstream | Watershed area is fixed by the river name | Area grows downstream; reports differ unless the outlet change is noted |
| Answer + why-feedback | Area grows downstream; reports differ unless the outlet change is noted — Watershed area is outlet-dependent. Comparing areas across different outlets without disclosure is a methods error. |
| Taught concepts | outlet-dependence, comparability, methods |
| Official source | USGS, watersheds and drainage basins, https://www.usgs.gov/water-science-school/science/watersheds-and-drainage-basins |
| ID/measurement? | no |
| contentHash | bd8f8be25d54a475c9818a17382cf5107a8145b463809d6e8f471a911f2ecadb |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:watershed:divide

| Field | Value |
|---|---|
| id / tier / band | water-watershed:watershed:divide / beginner / 7-10 |
| Plate | watershed-divide.webp · alt: High ground between two valleys · 23520 bytes |
| Question + choices | Rain falls on a ridge between two valleys. Some of it runs down one side, some down the other. What is the ridge called? Choices: A drainage divide | A river mouth | A reservoir |
| Answer + why-feedback | A drainage divide — The high ground that splits rain between two valleys is called the drainage divide — one side drains to one valley, the other side to the other. |
| Taught concepts | watershed, outlet |
| Official source | USGS, watersheds and drainage basins, https://www.usgs.gov/water-science-school/science/watersheds-and-drainage-basins |
| ID/measurement? | no |
| contentHash | 2b0c1c5215d80dbdb33146bd7b77ee4cab28ddd4893bb67eda46ff64651653a3 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:watershed:rain-path

| Field | Value |
|---|---|
| id / tier / band | water-watershed:watershed:rain-path / beginner / 7-10 |
| Plate | rain-path.webp · alt: Hard ground and soft ground side by side · 45136 bytes |
| Question + choices | Rain falls on a parking lot and on a grassy field. The lot is hard and flat, the field is soft. Where does the rain run off fastest? Choices: Into the storm drain | Into the grassy field | Up into the clouds |
| Answer + why-feedback | Into the storm drain — Hard ground like a parking lot is a fast lane for rain — it runs off into storm drains that drain straight into the creek, while soft ground soaks some of it in. |
| Taught concepts | runoff, infiltration |
| Official source | USGS, watersheds and drainage basins, https://www.usgs.gov/water-science-school/science/watersheds-and-drainage-basins |
| ID/measurement? | no |
| contentHash | 0703f3a55e223f84dc16adba326034c9a4023b4121f914faf11d90a898eb4970 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:watershed:two-outlets

| Field | Value |
|---|---|
| id / tier / band | water-watershed:watershed:two-outlets / field-ready / 10-18 |
| Plate | two-outlets.webp · alt: A ridge with a valley on each side · 50114 bytes |
| Question + choices | Rain falls on the ridge cell at the top of a height grid. Water always runs to the lowest neighbour. Which outlet does the rain reach — the west outlet or the east outlet? Choices: The west outlet | It stays on the ridge | The east outlet | It splits evenly to both outlets |
| Answer + why-feedback | The east outlet — Water runs downhill to the lowest neighbour at each step. From the ridge cell the lowest neighbour leads down the east side, so the rain reaches the east outlet. |
| Taught concepts | watershed, outlet, drainage-area |
| Official source | USGS, watersheds and drainage basins, https://www.usgs.gov/water-science-school/science/watersheds-and-drainage-basins |
| ID/measurement? | no |
| contentHash | 204964f386859a41e6a3e75c32890608b1724710eef461fd6a98a32f6c927ca4 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

## Topic: water:streams-wetlands — Streams, wetlands, groundwater

- Lesson: water-lesson-2 · tier counts beginner 4 · explorer 3 · field-ready 3 · master 1
- What this lesson covers: wetland-functions, flood-storage, base-flow, groundwater-discharge, water-table, unconfined-aquifer, saturated-zone, confined-aquifer, artesian-pressure, rainwater-basin, playa-like-wetlands, migration-stopover, riffle-pool, habitat-diversity, refugia, embeddedness, sedimentation, substrate, wetland-delineation, hydric-soil, hydrophytes, stream-order
- Vocabulary: base flow — groundwater feeding a stream between rains; hydric soil — soil formed under wet conditions; embeddedness — stones buried by fine sediment
- Guided practice worked example: Worked example: Sort field photos into wetland, riffle, pool and well scenes, then explain what each does for floodwater and base flow; feedback explains why. Revisitable mid-quiz without losing progress.
- Guided practice try with hints: Now you try, with hints if you want them: Sort field photos into wetland, riffle, pool and well scenes, then explain what each does for floodwater and base flow; feedback explains why. Revisitable mid-quiz without losing progress.
- Film: slot streams-wetlands-groundwater, status unavailable (script in film/SCRIPTS.md; illustrated lesson fallback; no slideshow claimed as film)
- Lesson script (teach prose):
  - Beginner: wetlands act as natural sponges, storing floodwater and releasing it slowly. Streams keep flowing between rains because groundwater discharges into them as base flow.
  - Explorer: the water table is the top of the saturated zone in an unconfined aquifer. An aquifer squeezed between impermeable layers is confined, and its water rises in a well under pressure. Nebraska's Rainwater Basin holds shallow wetlands where migrating birds rest and feed.
  - Field and master: riffles are shallow, fast and oxygenated over coarse beds; pools are deeper, slower refuges, and the sequence supports diverse life. Cobbles buried in silt (embeddedness) lose shelter space. A wetland site is recognised by wetland hydrology, hydric soils and hydrophytic vegetation together. Stream order counts how streams join: a headwater with no tributaries is order 1; when two streams of the same order join, the stream below is the next order; when different orders join, the stream keeps the higher order. So two order-1 streams make order 2, but an order-1 joining an order-2 stays order 2.

### water-watershed:streams-wetlands:1

Options: Natural sponges that store floodwater and slow its release | Pipes that speed floodwater downstream through a straightened channel | Barriers that stop all groundwater flow | Sources of precipitation

| Field | Value |
|---|---|
| id / tier / band | water-watershed:streams-wetlands:1 / beginner / 10-18 |
| Plate | detention-wetland.webp · alt: A marsh beside a flooding creek · 75854 bytes |
| Question + choices | A wetland beside a Nebraska creek fills during a flood and releases water slowly afterward. This best shows wetlands acting as: Choices: Natural sponges that store floodwater and slow its release | Pipes that speed floodwater downstream through a straightened channel | Barriers that stop all groundwater flow | Sources of precipitation |
| Answer + why-feedback | Natural sponges that store floodwater and slow its release — EPA: wetlands trap and slowly release surface water, rain, snowmelt, groundwater and flood waters, lowering flood heights. |
| Taught concepts | wetland-functions, flood-storage |
| Official source | EPA, why are wetlands important, https://www.epa.gov/wetlands/why-are-wetlands-important |
| ID/measurement? | no |
| contentHash | 0230d49b1e759606cc85b9b868dd30cbb17f400f1bee2cef157ab5bd6ff95b6c |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:streams-wetlands:2

Options: Peak flow | Base flow | Sheet flow only | Condensation

| Field | Value |
|---|---|
| id / tier / band | water-watershed:streams-wetlands:2 / beginner / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | A stream keeps flowing weeks after the last rain, with no direct runoff. That sustained flow, largely from groundwater discharge, is: Choices: Peak flow | Base flow | Sheet flow only | Condensation |
| Answer + why-feedback | Base flow — USGS glossary: base flow is sustained streamflow in absence of direct runoff, largely groundwater discharge. |
| Taught concepts | base-flow, groundwater-discharge |
| Official source | USGS, definitions, https://md.water.usgs.gov/groundwater/definitions.html |
| ID/measurement? | no |
| contentHash | d6e5b6eb76f25661c814ddd8914de90fbc11a6aa2417f7cd0cb8901e2cda664d |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:streams-wetlands:3

Options: A layer of impermeable clay | The surface of a reservoir held behind a dam on the creek | The top of the saturated zone in an unconfined aquifer | The depth of a well casing

| Field | Value |
|---|---|
| id / tier / band | water-watershed:streams-wetlands:3 / beginner / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | The water table is: Choices: A layer of impermeable clay | The surface of a reservoir held behind a dam on the creek | The top of the saturated zone in an unconfined aquifer | The depth of a well casing |
| Answer + why-feedback | The top of the saturated zone in an unconfined aquifer — In an unconfined aquifer the upper water surface (water table) is at atmospheric pressure and can rise and fall. |
| Taught concepts | water-table, unconfined-aquifer, saturated-zone |
| Official source | USGS, definitions, https://md.water.usgs.gov/groundwater/definitions.html |
| ID/measurement? | no |
| contentHash | 0686aac2170a578c172e83c84fe72f050ed7468792e39b598900a07ac82891ca |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:streams-wetlands:4

Options: Unconfined | A wetland | Perched precipitation | Confined (under pressure)

| Field | Value |
|---|---|
| id / tier / band | water-watershed:streams-wetlands:4 / explorer / 10-18 |
| Plate | groundwater-well.webp · alt: A well through tight rock layers · 73762 bytes |
| Question + choices | A well taps an aquifer sandwiched between impermeable layers; water rises in the well above the top of the aquifer. The aquifer is: Choices: Unconfined | A wetland | Perched precipitation | Confined (under pressure) |
| Answer + why-feedback | Confined (under pressure) — USGS definition of confined aquifer: impermeable layers above/below, under pressure, water rises above aquifer top when penetrated. |
| Taught concepts | confined-aquifer, artesian-pressure |
| Official source | USGS, definitions, https://md.water.usgs.gov/groundwater/definitions.html |
| ID/measurement? | no |
| contentHash | 09aea06c7f5cbe112d7bbaa66349657b4e4c5cd07ccc1e68cc692aabedd385c6 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:streams-wetlands:5

Options: Shallow basins where migrating birds rest and feed | Deep mountain lakes fed by snowmelt high above the plains | Tidal marshes | Irrigation canals

| Field | Value |
|---|---|
| id / tier / band | water-watershed:streams-wetlands:5 / explorer / 10-18 |
| Plate | wetland-rainwater-basin.webp · alt: Shallow basins on the spring plains · 65094 bytes |
| Question + choices | South-central Nebraska's Rainwater Basin wetlands are best described as: Choices: Shallow basins where migrating birds rest and feed | Deep mountain lakes fed by snowmelt high above the plains | Tidal marshes | Irrigation canals |
| Answer + why-feedback | Shallow basins where migrating birds rest and feed — USFWS: Rainwater Basin is a complex of shallow wetland basins used by millions of birds in spring/fall migration. |
| Taught concepts | rainwater-basin, playa-like-wetlands, migration-stopover |
| Official source | USFWS, about us, https://www.fws.gov/locations/rainwater-basin-wetland-management-district/about-us |
| ID/measurement? | no |
| contentHash | 17366725985a45fe591898626eba4faca06addd07cf37bd2e76a25694c33f57f |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:streams-wetlands:6

Options: It makes habitat uniform | Riffles oxygenate coarse beds; pools shelter life at low flow | Pools always have higher dissolved oxygen than riffles at every hour | Riffles exist only in lakes

| Field | Value |
|---|---|
| id / tier / band | water-watershed:streams-wetlands:6 / field-ready / 10-18 |
| Plate | riffle-pool.webp · alt: Fast shallows, then a deep bend · 71176 bytes |
| Question + choices | A reach alternates shallow, fast, coarse-bed riffles with deeper, slower pools. Why does that sequence matter? Choices: It makes habitat uniform | Riffles oxygenate coarse beds; pools shelter life at low flow | Pools always have higher dissolved oxygen than riffles at every hour | Riffles exist only in lakes |
| Answer + why-feedback | Riffles oxygenate coarse beds; pools shelter life at low flow — EPA CADDIS: most natural streams have riffle-pool sequences; pools are flow refugia, riffles turbulent and highly oxygenated. |
| Taught concepts | riffle-pool, habitat-diversity, refugia |
| Official source | EPA, physical habitat, https://www.epa.gov/caddis/physical-habitat |
| ID/measurement? | no |
| contentHash | f805ee5a07e6e811cae3f2ec5b9f5e937b5897ed400708ce3ef7100dee97b2b7 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:streams-wetlands:7

Options: Condensation; more oxygen | Stratification; warmer water layers over colder water near the bed in summer | Embeddedness; buried cobbles leave less shelter and spawning space | Recharge; higher base flow

| Field | Value |
|---|---|
| id / tier / band | water-watershed:streams-wetlands:7 / field-ready / 10-18 |
| Plate | stream-bank-erosion.webp · alt: Cobbles half-buried in silt · 71542 bytes |
| Question + choices | Cobbles in a riffle are half-buried in sand and silt, with few open spaces between them. This condition and its main effect are: Choices: Condensation; more oxygen | Stratification; warmer water layers over colder water near the bed in summer | Embeddedness; buried cobbles leave less shelter and spawning space | Recharge; higher base flow |
| Answer + why-feedback | Embeddedness; buried cobbles leave less shelter and spawning space — EPA habitat assessment: embeddedness = rocks covered/sunken into silt/sand/mud, decreasing available surface area. |
| Taught concepts | embeddedness, sedimentation, substrate |
| Official source | EPA, ch05b, https://archive.epa.gov/water/archive/web/html/ch05b.html |
| ID/measurement? | no |
| contentHash | 2ea317e2a86158be790453ac3f474bee175db781f750fd01bc07c86ccab0228f |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:streams-wetlands:8

Options: Sand, gravel, bedrock | Nitrate, pH, turbidity readings from a single summer visit | Riffle, pool, run | Wetland hydrology, hydric soils, hydrophytic vegetation

| Field | Value |
|---|---|
| id / tier / band | water-watershed:streams-wetlands:8 / master / 10-18 |
| Plate | wetland-cattails.webp · alt: A soggy site under survey · 74436 bytes |
| Question + choices | Which trio is used to recognise a wetland site? Choices: Sand, gravel, bedrock | Nitrate, pH, turbidity readings from a single summer visit | Riffle, pool, run | Wetland hydrology, hydric soils, hydrophytic vegetation |
| Answer + why-feedback | Wetland hydrology, hydric soils, hydrophytic vegetation — EPA: wetlands are characterised by hydrophytic vegetation, hydric soils and wetland hydrology (prolonged saturation). |
| Taught concepts | wetland-delineation, hydric-soil, hydrophytes |
| Official source | EPA, wetlands, https://www.epa.gov/wetlands |
| ID/measurement? | no |
| contentHash | 5cb06cc9515e5fd232cd6585f1c975fac27bd61e7cfe422d86ae70978476dcc5 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:stream-order:first

| Field | Value |
|---|---|
| id / tier / band | water-watershed:stream-order:first / beginner / 7-10 |
| Plate | stream-order-first.webp · alt: Two small streams meet · 54334 bytes |
| Question + choices | Two tiny headwater streams join into one stream. Headwater streams are order 1. What order is the joined stream? Choices: Order 2 | Order 1 | Order 3 |
| Answer + why-feedback | Order 2 — Two order-1 streams joining make an order-2 stream — equal orders join one higher. |
| Taught concepts | stream-order |
| Official source | NOAA Fisheries, iteminfo, https://maps.fisheries.noaa.gov/server/rest/services/WCR/National_Hydrography_Dataset/MapServer/info/iteminfo |
| ID/measurement? | yes (2 reviewers) |
| contentHash | 8d6bcfb76b9000dfce6ab46439d4cc47cc6003f46d6ff92957b308c55fb60aab |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:stream-order:unequal

| Field | Value |
|---|---|
| id / tier / band | water-watershed:stream-order:unequal / explorer / 10-18 |
| Plate | stream-order-unequal.webp · alt: A wide stream meets a thin one · 47614 bytes |
| Question + choices | A stream of order 3 meets a stream of order 1. They join into one stream. What order is the joined stream? Choices: Order 3 | Order 4 | Order 1 | Order 2 |
| Answer + why-feedback | Order 3 — When streams of different orders join, the joined stream keeps the higher order — the small stream does not raise it. |
| Taught concepts | stream-order |
| Official source | NOAA Fisheries, iteminfo, https://maps.fisheries.noaa.gov/server/rest/services/WCR/National_Hydrography_Dataset/MapServer/info/iteminfo |
| ID/measurement? | yes (2 reviewers) |
| contentHash | f872110dd7c90277e8a98869af9017ae610e5fb92191aa7129c877ba6705b20d |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:stream-order:three-level

| Field | Value |
|---|---|
| id / tier / band | water-watershed:stream-order:three-level / field-ready / 10-18 |
| Plate | stream-order-three-level.webp · alt: Streams join in pairs, then again · 49972 bytes |
| Question + choices | Headwater streams A, B, C, D and E are all order 1. A and B join, C and D join, then those two join, then E joins. What order is the stream at the outlet? Choices: Order 2 | Order 3 | Order 4 | Order 5 |
| Answer + why-feedback | Order 3 — Two pairs make two order-2 streams; the pairs joining make order 3; E joining last does not raise it. |
| Taught concepts | stream-order |
| Official source | NOAA Fisheries, iteminfo, https://maps.fisheries.noaa.gov/server/rest/services/WCR/National_Hydrography_Dataset/MapServer/info/iteminfo |
| ID/measurement? | yes (2 reviewers) |
| contentHash | 7602473e40017108d9161c4410b796bf92fc2908d28c50f2c95f14f0440f26a6 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

## Topic: water:quality — Water quality & chemistry

- Lesson: water-lesson-3 · tier counts beginner 4 · explorer 4 · field-ready 2 · master 1
- What this lesson covers: do-solubility, temperature, ph, alkaline, aquatic-life-range, nitrate-mcl, drinking-water, methemoglobinemia, percent-saturation, do, temperature-correction, turbidity, background, ntu, diel-cycle, photosynthesis, respiration, limiting-nutrient, phosphorus, eutrophication, threshold-context, dawn-minimum, enrichment, dissolved-oxygen, hypoxia, mcl
- Vocabulary: dissolved oxygen — oxygen gas dissolved in water; MCL — legal drinking-water limit; eutrophication — nutrient enrichment fuelling excess growth
- Guided practice worked example: Worked example: Read probe cards for oxygen, pH and turbidity at dawn and afternoon, then judge each against its benchmark; feedback explains why. Revisitable mid-quiz without losing progress.
- Guided practice try with hints: Now you try, with hints if you want them: Read probe cards for oxygen, pH and turbidity at dawn and afternoon, then judge each against its benchmark; feedback explains why. Revisitable mid-quiz without losing progress.
- Film: slot do-ph-probe, status unavailable (script in film/SCRIPTS.md; illustrated lesson fallback; no slideshow claimed as film)
- Lesson script (teach prose):
  - Beginner: cold water holds more dissolved oxygen than warm water. Nebraska water-quality standards keep pH between 6.5 and 9.0 for aquatic life, unless natural conditions push it outside that range, so a reading on the basic side can still be inside the range. Drinking-water limits, such as the nitrate MCL, protect people at the tap.
  - Explorer: percent saturation compares a reading with what water at that temperature can hold, so warm water can read supersaturated. Turbidity is judged against background levels upstream, not one universal number.
  - Field and master: photosynthesis raises oxygen and pH by day while respiration and decay pull them down at night, so dawn is the daily oxygen minimum. Phosphorus most often limits algal growth in freshwater lakes, and enrichment risks eutrophication. A drinking-water MCL is the wrong benchmark for stream ecology. Water with dissolved oxygen below about 2 mg/L is called hypoxic — too little oxygen for most aquatic life. The pH scale runs 0 to 14 with 7 neutral; below 7 is acidic and above 7 is alkaline, and each step is ten times the one before.

### water-watershed:quality:1

Options: Cold winter/spring water | Warm summer water | Water at boiling point | Salty warm water

| Field | Value |
|---|---|
| id / tier / band | water-watershed:quality:1 / beginner / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | All else equal, which water can hold more dissolved oxygen at saturation? Choices: Cold winter/spring water | Warm summer water | Water at boiling point | Salty warm water |
| Answer + why-feedback | Cold winter/spring water — USGS: cold water can hold more dissolved oxygen than warm water; DO is inversely related to temperature. |
| Taught concepts | do-solubility, temperature |
| Official source | USGS, dissolved oxygen and water, https://www.usgs.gov/water-science-school/science/dissolved-oxygen-and-water |
| ID/measurement? | no |
| contentHash | a73e4396bd5fe61ab665a1e8dba6bd4735bbdfa2c2f341ef026a7548e823ee45 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:quality:2

Options: Acidic and below range | Alkaline but within the general range | Neutral | Above the general range

| Field | Value |
|---|---|
| id / tier / band | water-watershed:quality:2 / beginner / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | A creek reads pH 8.2. Using the general freshwater aquatic-life range 6.5–9.0 cited by EPA, this reading is: Choices: Acidic and below range | Alkaline but within the general range | Neutral | Above the general range |
| Answer + why-feedback | Alkaline but within the general range — pH >7 is alkaline; 8.2 lies inside 6.5–9.0. Distinct from existing pH 5 item. |
| Taught concepts | ph, alkaline, aquatic-life-range |
| Official source | Nebraska DWEE, Title 117 water quality standards, https://dwee.nebraska.gov/sites/default/files/titles/Title%20117%20Effective%2006-24-2019.pdf |
| ID/measurement? | no |
| contentHash | 4088d4f3ce8e49e9698fecfdd58c3a4f486f320889d6ad93a91270737025f6b3 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:quality:3

Options: Below the 10 mg/L MCL, so no action is needed for drinking at home today | Exactly at the MCL | Above the 10 mg/L MCL; alternative water/treatment should be sought | Unregulated because nitrate has no MCL

| Field | Value |
|---|---|
| id / tier / band | water-watershed:quality:3 / beginner / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | A private drinking-water well tests at 12 mg/L nitrate (as nitrogen). Compared with EPA's drinking-water MCL, it is: Choices: Below the 10 mg/L MCL, so no action is needed for drinking at home today | Exactly at the MCL | Above the 10 mg/L MCL; alternative water/treatment should be sought | Unregulated because nitrate has no MCL |
| Answer + why-feedback | Above the 10 mg/L MCL; alternative water/treatment should be sought — EPA MCL/MCLG for nitrate (as N) = 10 mg/L, set to protect infants from blue-baby syndrome. Note: drinking-water standard, not a stream standard. |
| Taught concepts | nitrate-mcl, drinking-water, methemoglobinemia |
| Official source | EPA, national primary drinking water regulations, https://www.epa.gov/ground-water-and-drinking-water/national-primary-drinking-water-regulations |
| ID/measurement? | no |
| contentHash | f0707c583a8750f91497b858456c8006175076e090fa82b095cbe8260a27a645 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:quality:4

Options: Hypoxic | About 50% saturated | Impossible to interpret without pH | Supersaturated relative to 30°C saturation

| Field | Value |
|---|---|
| id / tier / band | water-watershed:quality:4 / explorer / 10-18 |
| Plate | probe-testing.webp · alt: A probe in warm dock water · 76746 bytes |
| Question + choices | Saturation DO is about 11.3 mg/L at 10°C and about 7.6 mg/L at 30°C. A 30°C sample reading 9.0 mg/L is best described as: Choices: Hypoxic | About 50% saturated | Impossible to interpret without pH | Supersaturated relative to 30°C saturation |
| Answer + why-feedback | Supersaturated relative to 30°C saturation — 9.0 > 7.6, so >100% saturation at that temperature (photosynthesis can supersaturate daytime water). Values are approximate, pressure-dependent. |
| Taught concepts | percent-saturation, do, temperature-correction |
| Official source | USGS, report, https://pubs.usgs.gov/of/1981/0408/report.pdf |
| ID/measurement? | yes (2 reviewers) |
| contentHash | 9d4518a77f309eac51217db534c92dcd4f491e63321d1319a91be4a9455d2e70 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:quality:5

Options: A rise well above background needs checking against the standard | 70 NTU is safe everywhere because NTU has one universal limit for all waters | Turbidity fell | NTU measures nitrate

| Field | Value |
|---|---|
| id / tier / band | water-watershed:quality:5 / explorer / 10-18 |
| Plate | turbidity-jar.webp · alt: Clear water above, cloudy below · 76998 bytes |
| Question + choices | Background turbidity upstream is 40 NTU; below a work site it is 70 NTU. The most defensible interpretation is: Choices: A rise well above background needs checking against the standard | 70 NTU is safe everywhere because NTU has one universal limit for all waters | Turbidity fell | NTU measures nitrate |
| Answer + why-feedback | A rise well above background needs checking against the standard — EPA examples express turbidity limits as increase over background (e.g. +5 NTU when background ≤50 NTU in one cited criterion), not one universal NTU. |
| Taught concepts | turbidity, background, ntu |
| Official source | EPA, 13a data analysis assessment kate pinkerton, https://www.epa.gov/sites/default/files/2021-03/documents/13a-data_analysis_assessment_kate_pinkerton.pdf |
| ID/measurement? | yes (2 reviewers) |
| contentHash | c99106990ff089dd84734333da0433a95c9f998b9a60b8339389fe69e3774155 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:quality:6

Options: Groundwater recharge at noon | Photosynthesis by day, respiration and decay by night | Tides | Evaporation removing oxygen only at night while the pond cools down

| Field | Value |
|---|---|
| id / tier / band | water-watershed:quality:6 / field-ready / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | In a nutrient-rich pond, DO and pH climb by afternoon and fall before dawn. The main driver is: Choices: Groundwater recharge at noon | Photosynthesis by day, respiration and decay by night | Tides | Evaporation removing oxygen only at night while the pond cools down |
| Answer + why-feedback | Photosynthesis by day, respiration and decay by night — EPA nutrient factsheet: algal photosynthesis/respiration drives diel DO and amplified daily pH variation; decay consumes oxygen. |
| Taught concepts | diel-cycle, photosynthesis, respiration |
| Official source | EPA, ZyPURL.cgi?Dockey=P1012SVJ.txt, https://nepis.epa.gov/Exe/ZyPURL.cgi?Dockey=P1012SVJ.txt |
| ID/measurement? | yes (2 reviewers) |
| contentHash | 7f683c2fa64bd56e2915ee4a2358d1a2f9de6d5813fec6bfb6a44ccabeffceb4 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:quality:7

Options: Sodium | Silica in all lakes | Phosphorus | Oxygen

| Field | Value |
|---|---|
| id / tier / band | water-watershed:quality:7 / field-ready / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | In many freshwater lakes, which nutrient most often limits algal growth, so controlling it is a key lever? Choices: Sodium | Silica in all lakes | Phosphorus | Oxygen |
| Answer + why-feedback | Phosphorus — EPA National Lakes Assessment: in many lakes phosphorus is the limiting nutrient controlling pace of algal production. |
| Taught concepts | limiting-nutrient, phosphorus, eutrophication |
| Official source | EPA, should your lake be on a diet 2017 7%2918 22, https://www.epa.gov/system/files/documents/2022-07/should_your_lake_be_on_a_diet_2017_7%2918_22.pdf |
| ID/measurement? | no |
| contentHash | 1071ed33a1185ce4d7a0d46b78e7e66f79c7592bafb2b15ecd1ebe5c301a99db |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:quality:8

Options: Safe because nitrate is below the 10 mg/L drinking MCL and DO is above hypoxic 2 mg/L | Hypoxic by definition | pH must be acidic | Warm, dawn-low oxygen and enrichment risk; wrong benchmark

| Field | Value |
|---|---|
| id / tier / band | water-watershed:quality:8 / master / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | Creek in August: 28°C, DO 5.5 mg/L at dawn, nitrate-N 8 mg/L. Best assessment? Choices: Safe because nitrate is below the 10 mg/L drinking MCL and DO is above hypoxic 2 mg/L | Hypoxic by definition | pH must be acidic | Warm, dawn-low oxygen and enrichment risk; wrong benchmark |
| Answer + why-feedback | Warm, dawn-low oxygen and enrichment risk; wrong benchmark — Thresholds are context-specific: <2 mg/L defines hypoxia, but ecological stress and nutrient enrichment occur well above/below drinking-water lines. |
| Taught concepts | threshold-context, dawn-minimum, enrichment |
| Official source | USGS, dissolved oxygen and water, https://www.usgs.gov/water-science-school/science/dissolved-oxygen-and-water |
| ID/measurement? | no |
| contentHash | c00e47f5950daea06588b234f40ca94f59f6684317c1c1fb05ebd48b668551e7 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:readings:cloudy

| Field | Value |
|---|---|
| id / tier / band | water-watershed:readings:cloudy / beginner / 7-10 |
| Plate | cloudy.webp · alt: A jar of creek water · 44600 bytes |
| Question + choices | Rain washes soil into the creek. A meter reads the cloudiness: 4 NTU upstream and 60 NTU downstream. What does the downstream reading show? Choices: Higher than upstream | Lower than upstream | The same as upstream |
| Answer + why-feedback | Higher than upstream — Turbidity is the cloudiness of water. After rain, soil washes in and the downstream reading climbs above the upstream one. |
| Taught concepts | turbidity |
| Official source | USGS, turbidity and water, https://www.usgs.gov/special-topics/water-science-school/science/turbidity-and-water |
| ID/measurement? | yes (2 reviewers) |
| contentHash | 3377ac434a47dcb5deb0daedd268c5c4d094b4a1e034794665770d5268aee4ec |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:readings:ph

| Field | Value |
|---|---|
| id / tier / band | water-watershed:readings:ph / explorer / 10-18 |
| Plate | ph.webp · alt: A paper strip waiting for a drop · 38298 bytes |
| Question + choices | A creek sample reads pH 5. The pH scale runs from 0 to 14, with 7 in the middle. What is the sample? Choices: Neutral | Alkaline | Slightly alkaline | Acidic |
| Answer + why-feedback | Acidic — Below 7 is acidic. Each step down the scale is ten times more acidic, so pH 5 is ten times more acidic than pH 6. |
| Taught concepts | ph |
| Official source | USGS, ph and water, https://www.usgs.gov/water-science-school/science/ph-and-water |
| ID/measurement? | yes (2 reviewers) |
| contentHash | 4464fa5fae91a4e7d33268f870283d73c1931b2c13b5c619d3adca439c520959 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:readings:oxygen

| Field | Value |
|---|---|
| id / tier / band | water-watershed:readings:oxygen / explorer / 10-18 |
| Plate | oxygen.webp · alt: A meter with a needle · 56146 bytes |
| Question + choices | A creek sample reads 1.5 mg/L of dissolved oxygen. The USGS calls water below 2 mg/L hypoxic. What is this sample? Choices: Hypoxic | Normal for summer water | Frozen | Supersaturated with oxygen |
| Answer + why-feedback | Hypoxic — Dissolved oxygen below 2 mg/L is hypoxic — low in oxygen. This sample reads 1.5 mg/L, below the line. |
| Taught concepts | dissolved-oxygen, hypoxia |
| Official source | USGS, dissolved oxygen and water, https://www.usgs.gov/special-topics/water-science-school/science/dissolved-oxygen-and-water |
| ID/measurement? | yes (2 reviewers) |
| contentHash | 535ac51800d38282a2456be31fb1e9858706bb064d0b7d87869504fb527369a7 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

## Topic: water:macroinvertebrates — Macroinvertebrates & bioindicators

- Lesson: water-lesson-4 · tier counts beginner 3 · explorer 2 · field-ready 2 · master 1
- What this lesson covers: mayfly-id, ephemeroptera, stonefly-id, plecoptera, sensitive-taxa, tolerance-groups, bioassessment, ept-index, nutrient-response, trichoptera, tolerance-nuance, functional-habit, caddisfly-id, diversity, tolerant-dominance, indicator-taxa, hilsenhoff, weighted-mean, tolerance-value, ept, hilsenhoff-value
- Vocabulary: Ephemeroptera — mayfly order; EPT — mayfly, stonefly and caddisfly groups; Hilsenhoff value — weighted pollution-tolerance score
- Guided practice worked example: Worked example: Key out tray specimens by tails, gills and cases, then score a sample by its tolerance groups; feedback explains each ID. Revisitable mid-quiz without losing progress.
- Guided practice try with hints: Now you try, with hints if you want them: Key out tray specimens by tails, gills and cases, then score a sample by its tolerance groups; feedback explains each ID. Revisitable mid-quiz without losing progress.
- Film: slot kick-net-sampling, status unavailable (script in film/SCRIPTS.md; illustrated lesson fallback; no slideshow claimed as film)
- Lesson script (teach prose):
  - Beginner: mayfly nymphs carry plate or feathery gills and three hair-like tails; stonefly nymphs have two tails, long antennae and strong claws. Caddisfly larvae have three pairs of legs, rear hooks and no tails.
  - Explorer: biosurveys sort animals into tolerance groups, from sensitive Group I to tolerant Group III. EPT richness counts the mayfly, stonefly and caddisfly orders (Ephemeroptera, Plecoptera, Trichoptera) and falls as enrichment rises.
  - Field and master: habit matters inside a group: net-spinning caddisflies are somewhat tolerant while non-net-spinning forms are sensitive. Diversity plus sensitive taxa beat raw abundance, and a Hilsenhoff score is the abundance-weighted mean of tolerance values.

### water-watershed:macroinvertebrates:1

Options: Mayfly (Ephemeroptera) | Stonefly (Plecoptera) | Midge (Diptera) | Leech

| Field | Value |
|---|---|
| id / tier / band | water-watershed:macroinvertebrates:1 / beginner / 10-18 |
| Plate | macro-mayfly.webp · alt: A three-tailed nymph under a stone · 76816 bytes |
| Question + choices | A nymph has six jointed legs, plate/feathery gills on the abdomen, and three hair-like tails. It is most likely a: Choices: Mayfly (Ephemeroptera) | Stonefly (Plecoptera) | Midge (Diptera) | Leech |
| Answer + why-feedback | Mayfly (Ephemeroptera) — EPA ID description: mayflies have plate-like/feathery abdominal gills and three hair-like tails. |
| Taught concepts | mayfly-id, ephemeroptera |
| Official source | EPA, 20004GU6.PDF?Dockey=20004GU6.PDF, https://nepis.epa.gov/Exe/ZyPDF.cgi/20004GU6.PDF?Dockey=20004GU6.PDF |
| ID/measurement? | yes (2 reviewers) |
| contentHash | d28ae585ea85791dd655ac7d04e0d5d0e44a277a82a40db510d50b82b2450abc |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:macroinvertebrates:2

Options: Mayfly | Stonefly | Caddisfly | Sowbug

| Field | Value |
|---|---|
| id / tier / band | water-watershed:macroinvertebrates:2 / beginner / 10-18 |
| Plate | macro-stonefly.webp · alt: A two-tailed nymph on a cobble · 75120 bytes |
| Question + choices | A nymph with two hair-like tails, long antennae, six legs with strong claws is most likely a: Choices: Mayfly | Stonefly | Caddisfly | Sowbug |
| Answer + why-feedback | Stonefly — EPA: stoneflies have two hair-like tails, long antennae, strong claws; Group I pollution-sensitive. |
| Taught concepts | stonefly-id, plecoptera, sensitive-taxa |
| Official source | EPA, 20004GU6.PDF?Dockey=20004GU6.PDF, https://nepis.epa.gov/Exe/ZyPDF.cgi/20004GU6.PDF?Dockey=20004GU6.PDF |
| ID/measurement? | yes (2 reviewers) |
| contentHash | 97d36478f79ffd490b63b9a8fea511824df5a037f6632047922ffbbbc0f9dc05 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:macroinvertebrates:3

Options: Group I sensitive / good quality | Group II somewhat tolerant / fair | Group III tolerant / poor quality | EPT group

| Field | Value |
|---|---|
| id / tier / band | water-watershed:macroinvertebrates:3 / beginner / 10-18 |
| Plate | macro-snail.webp · alt: A snail among the creek stones · 74550 bytes |
| Question + choices | A sample dominated by worms, leeches and midges, with no sensitive taxa, falls in EPA Streamside Biosurvey: Choices: Group I sensitive / good quality | Group II somewhat tolerant / fair | Group III tolerant / poor quality | EPT group |
| Answer + why-feedback | Group III tolerant / poor quality — EPA Group III tolerant organisms include worms, leeches and midges, found in poor-quality water. |
| Taught concepts | tolerance-groups, bioassessment |
| Official source | EPA, vms42, https://archive.epa.gov/water/archive/web/html/vms42.html |
| ID/measurement? | yes (2 reviewers) |
| contentHash | 2836fbd44f6e67fab0bdda3abc3984acf54e3e91e887a58a2373be1bee984c49 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:macroinvertebrates:4

Options: Eutrophic pond taxa | Every pollution-tolerant taxon found in a streamside kick-net sample in spring | Ephemeral pool types | Ephemeroptera, Plecoptera, Trichoptera (mayflies, stoneflies, caddisflies)

| Field | Value |
|---|---|
| id / tier / band | water-watershed:macroinvertebrates:4 / explorer / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | EPT richness falls steadily as nutrient enrichment increases. EPT stands for: Choices: Eutrophic pond taxa | Every pollution-tolerant taxon found in a streamside kick-net sample in spring | Ephemeral pool types | Ephemeroptera, Plecoptera, Trichoptera (mayflies, stoneflies, caddisflies) |
| Answer + why-feedback | Ephemeroptera, Plecoptera, Trichoptera (mayflies, stoneflies, caddisflies) — EPA CADDIS: EPT larvae often decrease with nutrient enrichment and other stressors. |
| Taught concepts | ept-index, nutrient-response |
| Official source | EPA, nutrients, https://www.epa.gov/caddis/nutrients |
| ID/measurement? | yes (2 reviewers) |
| contentHash | d5dae14ba1ad4e8b0104ffff79e7359a2624b3eac0e95db0e491d2f257ccea09 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:macroinvertebrates:5

Options: Net-spinning forms are somewhat tolerant; habit matters | Net-spinners are fish | All caddisflies are equally tolerant of every kind of pollution | To count tails

| Field | Value |
|---|---|
| id / tier / band | water-watershed:macroinvertebrates:5 / explorer / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | Why do some biosurveys split caddisflies into net-spinning vs non-net-spinning? Choices: Net-spinning forms are somewhat tolerant; habit matters | Net-spinners are fish | All caddisflies are equally tolerant of every kind of pollution | To count tails |
| Answer + why-feedback | Net-spinning forms are somewhat tolerant; habit matters — EPA Streamside Biosurvey separates caddisfly tolerance by net-spinning habit; order alone can mislead. |
| Taught concepts | trichoptera, tolerance-nuance, functional-habit |
| Official source | EPA, vms42, https://archive.epa.gov/water/archive/web/html/vms42.html |
| ID/measurement? | yes (2 reviewers) |
| contentHash | 71549e72208e58d3ba7380b5c29a9998e10342a552c473986deaea3612e1f428 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:macroinvertebrates:6

Options: Mayfly | Caddisfly | Stonefly | Dobsonfly

| Field | Value |
|---|---|
| id / tier / band | water-watershed:macroinvertebrates:6 / field-ready / 10-18 |
| Plate | macro-caddisfly.webp · alt: A hooked larva in a sand case · 71906 bytes |
| Question + choices | A larva has three pairs of segmented legs, two rear hooks, no tails, and tiny eyes. Best ID? Choices: Mayfly | Caddisfly | Stonefly | Dobsonfly |
| Answer + why-feedback | Caddisfly — EPA description of caddisfly larvae: three pairs segmented legs, two back hooks, no tails. |
| Taught concepts | caddisfly-id, trichoptera |
| Official source | EPA, 20004GU6.PDF?Dockey=20004GU6.PDF, https://nepis.epa.gov/Exe/ZyPDF.cgi/20004GU6.PDF?Dockey=20004GU6.PDF |
| ID/measurement? | yes (2 reviewers) |
| contentHash | 9c44ff33c78365a950847d506fd118a6f8215c763af2525a3810281617fbe5e8 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:macroinvertebrates:7

Options: X, because abundance is highest and numbers alone prove quality | Equal; counts are all that matters | Y: diversity plus sensitive taxa beat tolerant dominance | Neither; macroinvertebrates cannot indicate quality

| Field | Value |
|---|---|
| id / tier / band | water-watershed:macroinvertebrates:7 / field-ready / 10-18 |
| Plate | macro-dragonfly.webp · alt: A dragonfly nymph from a creek sample · 75892 bytes |
| Question + choices | Site X: 500 midges + 200 worms, 2 taxa total. Site Y: 12 taxa including mayflies/stoneflies/caddisflies, moderate counts. Stronger evidence of good quality is: Choices: X, because abundance is highest and numbers alone prove quality | Equal; counts are all that matters | Y: diversity plus sensitive taxa beat tolerant dominance | Neither; macroinvertebrates cannot indicate quality |
| Answer + why-feedback | Y: diversity plus sensitive taxa beat tolerant dominance — Macroinvertebrates integrate stress over time, are relatively stationary, and differ in tolerance; diversity + sensitive taxa matter, not raw abundance. |
| Taught concepts | diversity, tolerant-dominance, indicator-taxa |
| Official source | EPA, vms40, https://archive.epa.gov/water/archive/web/html/vms40.html |
| ID/measurement? | yes (2 reviewers) |
| contentHash | f64308652aedaf95471ea455ea083c841f0ecfe82c3ea9750d6ad50d4812ac11 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:macroinvertebrates:8

Options: 5.0 | 8.0 | 2.5 | 6.5

| Field | Value |
|---|---|
| id / tier / band | water-watershed:macroinvertebrates:8 / master / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | Hilsenhoff tolerance values (0=intolerant to 10=tolerant): 10 individuals at TV 2 and 30 at TV 8. Abundance-weighted mean TV is: Choices: 5.0 | 8.0 | 2.5 | 6.5 |
| Answer + why-feedback | 6.5 — (10×2 + 30×8)/40 = 260/40 = 6.5, skewed tolerant. EPA metrics use Hilsenhoff 0–10 scale. |
| Taught concepts | hilsenhoff, weighted-mean, tolerance-value |
| Official source | EPA, Water reference, https://archive.epa.gov/water/archive/web/html/108.html |
| ID/measurement? | yes (2 reviewers) |
| contentHash | 803af49dfcbacad8905f37470e323804a1f549dc0102a4b96de8a0d8324fed86 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

## Topic: water:fish — Fish & aquatic habitat

- Lesson: water-lesson-5 · tier counts beginner 3 · explorer 2 · field-ready 2 · master 1
- What this lesson covers: largemouth-bass, vegetated-habitat, ambush-predator, channel-catfish, spawning, parental-care, bluegill, pond-habitat, pallid-sturgeon, endangered, large-river, rainbow-trout, coldwater-fish, pool-refugia, refugia, low-flow, lithophilic-spawning, lithophilic, connectivity, migration-barrier, larval-drift, habitat-complexity, cover, recovery
- Vocabulary: lithophilic — spawning on gravel or rock; refugia — shelter places during stress; connectivity — open paths for movement
- Guided practice worked example: Worked example: Match each fish to its habitat card (weedy backwater, guarded nest, quiet pond, great river, cold raceway), then explain the match; feedback explains why. Revisitable mid-quiz without losing progress.
- Guided practice try with hints: Now you try, with hints if you want them: Match each fish to its habitat card (weedy backwater, guarded nest, quiet pond, great river, cold raceway), then explain the match; feedback explains why. Revisitable mid-quiz without losing progress.
- Film: slot fish-aquatic-habitat, status unavailable (script in film/SCRIPTS.md; illustrated lesson fallback; no slideshow claimed as film)
- Lesson script (teach prose):
  - Beginner: largemouth bass ambush prey from vegetated backwaters, bluegill use quiet ponds with weed beds, and channel catfish spawn in bottom cavities where the male guards the eggs.
  - Explorer: pallid sturgeon are pale, bottom-oriented fish of large rivers and are federally endangered; rainbow trout need cold, well-oxygenated water and fail in warm ponds.
  - Field and master: deep pools are flow and depth refugia during low flow, while gravel riffles serve lithophilic spawners. Dams block spawning migrations and strand drifting larvae, and uniform channelised reaches with embedded substrate and no cover lower diversity and recovery potential.

### water-watershed:fish:1

Options: Largemouth bass | Pallid sturgeon | Rainbow trout | Channel catfish only

| Field | Value |
|---|---|
| id / tier / band | water-watershed:fish:1 / beginner / 10-18 |
| Plate | fish-bass.webp · alt: Weeds swaying in a clear backwater · 75958 bytes |
| Question + choices | Clear, vegetated lake backwater with submerged weeds used as ambush cover best matches adult: Choices: Largemouth bass | Pallid sturgeon | Rainbow trout | Channel catfish only |
| Answer + why-feedback | Largemouth bass — USFWS: largemouth bass inhabit clear vegetated lakes/ponds/backwaters and use submerged vegetation to ambush prey. |
| Taught concepts | largemouth-bass, vegetated-habitat, ambush-predator |
| Official source | USFWS, largemouth bass, https://fws.gov/sites/default/files/documents/largemouth-bass.pdf |
| ID/measurement? | yes (2 reviewers) |
| contentHash | 490a6fe03cf384d89f921bc29be6bb0e74d265c22793f8017b249f83be6d2a47 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:fish:2

Options: Bluegill | Channel catfish | Largemouth bass | Pallid sturgeon

| Field | Value |
|---|---|
| id / tier / band | water-watershed:fish:2 / beginner / 10-18 |
| Plate | fish-catfish.webp · alt: A nest hollow in a clean river · 71200 bytes |
| Question + choices | Which fish prefers clean, well-oxygenated rivers/streams, spawns in a bottom depression or cavity, and the male guards the eggs? Choices: Bluegill | Channel catfish | Largemouth bass | Pallid sturgeon |
| Answer + why-feedback | Channel catfish — USFWS channel catfish profile: river/stream habitat, cavity/depression spawning, male guards eggs. |
| Taught concepts | channel-catfish, spawning, parental-care |
| Official source | USFWS, channel catfish, https://www.fws.gov/sites/default/files/documents/channel-catfish.pdf |
| ID/measurement? | yes (2 reviewers) |
| contentHash | 9f104d0d521229d349a45b66fca82af748b182ddaf86590c7d0a429901ad1f9f |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:fish:3

Options: Pallid sturgeon | Stonefly | Bluegill | Rainbow trout

| Field | Value |
|---|---|
| id / tier / band | water-watershed:fish:3 / beginner / 10-18 |
| Plate | fish-bluegill.webp · alt: Weed beds around sunken islands · 72258 bytes |
| Question + choices | Quiet pond, weed beds and creek channels around sunken islands — prime habitat for: Choices: Pallid sturgeon | Stonefly | Bluegill | Rainbow trout |
| Answer + why-feedback | Bluegill — USFWS bluegill: weed beds, deep points, creek channels; quiet streams, ponds, lagoons, moderate lakes. |
| Taught concepts | bluegill, pond-habitat |
| Official source | USFWS, bluegill 8, https://www.fws.gov/media/bluegill-8 |
| ID/measurement? | yes (2 reviewers) |
| contentHash | 260f5fb5e11854663d217a72dcf7f031cad2eccabd3264dfcc89bb8136e7d021 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:fish:4

Options: Channel catfish | Largemouth bass | Bluegill | Pallid sturgeon

| Field | Value |
|---|---|
| id / tier / band | water-watershed:fish:4 / explorer / 10-18 |
| Plate | fish-pallid-sturgeon.webp · alt: A pale giant over a muddy bottom · 47062 bytes |
| Question + choices | Spade-shaped snout, pale colour, bottom-oriented, large Missouri/Mississippi river fish, federally endangered since 1990: Choices: Channel catfish | Largemouth bass | Bluegill | Pallid sturgeon |
| Answer + why-feedback | Pallid sturgeon — USFWS: pallid sturgeon Scaphirhynchus albus ('spade-snouted' + 'white'), bottom-oriented large-river obligate, listed endangered 1990, range includes Nebraska. |
| Taught concepts | pallid-sturgeon, endangered, large-river |
| Official source | USFWS, 7162, https://ecos.fws.gov/ecp/species/7162 |
| ID/measurement? | yes (2 reviewers) |
| contentHash | 7bc4541ef89f2dd10a169c3d8bbe4c8a108901324cf8df7f086d31b454bc5b40 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:fish:5

Options: Rainbow trout | Bluegill | Largemouth bass | Channel catfish

| Field | Value |
|---|---|
| id / tier / band | water-watershed:fish:5 / explorer / 10-18 |
| Plate | fish-trout.webp · alt: Cold clear water in a raceway · 74182 bytes |
| Question + choices | A hatchery must supply cold water for proper growth of this stocked fish; warm, low-oxygen pond water is unsuitable. The fish is: Choices: Rainbow trout | Bluegill | Largemouth bass | Channel catfish |
| Answer + why-feedback | Rainbow trout — USFWS: cold water is needed by (rainbow) trout for proper growth; stocked into cold waters below dams. |
| Taught concepts | rainbow-trout, coldwater-fish |
| Official source | USFWS, arizona rainbow trout stocking restarts willow beach national fish hatchery, https://www.fws.gov/story/2017-01/arizona-rainbow-trout-stocking-restarts-willow-beach-national-fish-hatchery |
| ID/measurement? | yes (2 reviewers) |
| contentHash | 5a6e872e60a58d02e9c626b8fc47a57084361eb4df7d29a71bf8b8887d4409eb |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:fish:6

Options: Spawning gravel | Flow/depth refugia | Barriers | Recharge zones only

| Field | Value |
|---|---|
| id / tier / band | water-watershed:fish:6 / field-ready / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | During late-summer low flow, large fish concentrate in deep pools while gravel riffles are used by spawning lithophilic fish and sprawling macroinvertebrates. The pools function mainly as: Choices: Spawning gravel | Flow/depth refugia | Barriers | Recharge zones only |
| Answer + why-feedback | Flow/depth refugia — EPA: pools/low-velocity areas are flow refugia; large fish need deep pools at low flow; coarse unembedded substrate serves lithophilic spawners. |
| Taught concepts | pool-refugia, low-flow, lithophilic-spawning |
| Official source | EPA, physical habitat, https://www.epa.gov/caddis/physical-habitat |
| ID/measurement? | yes (2 reviewers) |
| contentHash | cc0811c87a0633e32ada4db3fec9530f176963e490e4d81f907856b3ad1c5895 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:fish:7

Options: They make water too clear for all fish to find food or shelter | They increase sandbars | Dams block spawning runs and strand drifting larvae | They stop evaporation

| Field | Value |
|---|---|
| id / tier / band | water-watershed:fish:7 / field-ready / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | Why do dams especially harm pallid sturgeon reproduction? Choices: They make water too clear for all fish to find food or shelter | They increase sandbars | Dams block spawning runs and strand drifting larvae | They stop evaporation |
| Answer + why-feedback | Dams block spawning runs and strand drifting larvae — USFWS: dams blocked access to spawning/feeding grounds; larvae drift with current and may fail to reach feeding areas. |
| Taught concepts | connectivity, migration-barrier, larval-drift |
| Official source | USFWS, Fish Need to Move Pallid sturgeon, https://www.fws.gov/sites/default/files/documents/Fish-Need-to-Move-Pallid-sturgeon.pdf |
| ID/measurement? | yes (2 reviewers) |
| contentHash | e6d478f66fb78dc339de5a64867263081fbc9e5e084d8917570aa75c835d1629 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:fish:8

Options: Higher diversity and faster recovery | No effect if chemistry is acceptable on the day of sampling | More EPT taxa | Uniform habitat lowers diversity and recovery potential

| Field | Value |
|---|---|
| id / tier / band | water-watershed:fish:8 / master / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | Reach assessment: channelised, uniform depth, embedded substrate, no snags/undercut banks/cover. Predicted biological effect? Choices: Higher diversity and faster recovery | No effect if chemistry is acceptable on the day of sampling | More EPT taxa | Uniform habitat lowers diversity and recovery potential |
| Answer + why-feedback | Uniform habitat lowers diversity and recovery potential — EPA habitat assessment: as cover variety/abundance decreases, habitat becomes monotonous, diversity and recovery potential decrease. |
| Taught concepts | habitat-complexity, cover, recovery |
| Official source | EPA, ch05b, https://archive.epa.gov/water/archive/web/html/ch05b.html |
| ID/measurement? | yes (2 reviewers) |
| contentHash | c464f7fdffb65337381c58447312aa203cc357289b04a2819c73934943883d28 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

## Topic: water:pollution-ogallala — Pollution, runoff, Ogallala

- Lesson: water-lesson-6 · tier counts beginner 3 · explorer 4 · field-ready 3 · master 2
- What this lesson covers: point-vs-nonpoint, cwa-definitions, eutrophication, nutrient-pollution, ogallala, high-plains-aquifer, recharge-rate, dune-sand, spatial-variability, cover-crops, bmp, nutrient-loss, particulate-phosphorus, sediment-attached-pollutants, groundwater-depletion, saturated-thickness, irrigation, nutrient-management, 4r, nonpoint-source, runoff, conductivity, turbidity, riparian-buffer, recharge
- Vocabulary: nonpoint source — diffuse pollution from land runoff; recharge — water refilling an aquifer; saturated thickness — water-filled aquifer thickness
- Guided practice worked example: Worked example: Follow a storm off a field and mark where cover crops, buffers and nutrient timing each cut the load; feedback explains why. Revisitable mid-quiz without losing progress.
- Guided practice try with hints: Now you try, with hints if you want them: Follow a storm off a field and mark where cover crops, buffers and nutrient timing each cut the load; feedback explains why. Revisitable mid-quiz without losing progress.
- Film: slot ogallala-groundwater, status unavailable (script in film/SCRIPTS.md; illustrated lesson fallback; no slideshow claimed as film)
- Lesson script (teach prose):
  - Beginner: pollution from one pipe is a point source; pollution washing off land is nonpoint. Excess nitrogen and phosphorus risk eutrophication: algal growth, then oxygen depletion as algae decay.
  - Explorer: Nebraska's Ogallala is part of the High Plains aquifer, mostly sand and gravel under parts of eight states. Recharge from precipitation varies hugely, fastest in dune sand. Cover crops reduce erosion and nutrient loss under seasonal cover.
  - Field and master: most inorganic phosphorus rides attached to soil particles, so erosion control cuts phosphorus loading too. Heavy pumping has dropped water levels by well over a hundred feet in places, shrinking saturated thickness. The 4R framework manages fertiliser rate, source, placement and timing. Conductivity measures how well water carries an electric current, which rises with dissolved salts such as road salt. A riparian buffer — rough, vegetated ground beside a creek — slows runoff so sediment settles before reaching the water.

### water-watershed:pollution-ogallala:1

Options: Point source | Nonpoint source | Atmospheric deposition | Base flow

| Field | Value |
|---|---|
| id / tier / band | water-watershed:pollution-ogallala:1 / beginner / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | Effluent leaving a factory through a single pipe into a creek is legally a: Choices: Point source | Nonpoint source | Atmospheric deposition | Base flow |
| Answer + why-feedback | Point source — Clean Water Act point source = discernible, confined, discrete conveyance such as a pipe. |
| Taught concepts | point-vs-nonpoint, cwa-definitions |
| Official source | EPA, npdes permit basics, https://www.epa.gov/npdes/npdes-permit-basics |
| ID/measurement? | no |
| contentHash | 9e2977bca83aa15388c93c7c5476282d07e42619e128e3aefbeb95afa456bfb6 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:pollution-ogallala:2

Options: Higher DO permanently because algae add oxygen day and night without pause | Eutrophication: algal growth, then oxygen depletion as algae die/decay | Lower pH to 0 | Freezing

| Field | Value |
|---|---|
| id / tier / band | water-watershed:pollution-ogallala:2 / beginner / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | Excess nitrogen and phosphorus washing into a lake most directly risk: Choices: Higher DO permanently because algae add oxygen day and night without pause | Eutrophication: algal growth, then oxygen depletion as algae die/decay | Lower pH to 0 | Freezing |
| Answer + why-feedback | Eutrophication: algal growth, then oxygen depletion as algae die/decay — EPA: excess N/P causes eutrophication, algal blooms, DO depletion and reduced transparency. |
| Taught concepts | eutrophication, nutrient-pollution |
| Official source | EPA, n steps online overview, https://www.epa.gov/n-steps-online/n-steps-online-overview |
| ID/measurement? | no |
| contentHash | 776cc6f4cc75ab550859a5141f3857fbe0e57631e342e31662aad2350b034795 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:pollution-ogallala:3

Options: Floridan aquifer | Great Lakes aquifer | High Plains aquifer | Rio Grande alluvium only

| Field | Value |
|---|---|
| id / tier / band | water-watershed:pollution-ogallala:3 / beginner / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | Nebraska's Ogallala is part of which larger aquifer system, underlying parts of eight states and composed mainly of sand/gravel with silt/clay? Choices: Floridan aquifer | Great Lakes aquifer | High Plains aquifer | Rio Grande alluvium only |
| Answer + why-feedback | High Plains aquifer — USGS: High Plains aquifer underlies ~175,000 sq mi in 8 states incl. Nebraska; Ogallala Formation is principal unit (~80%). |
| Taught concepts | ogallala, high-plains-aquifer |
| Official source | USGS, nawqa high plains regional groundwater study, https://www.usgs.gov/centers/colorado-water-science-center/science/nawqa-high-plains-regional-groundwater-study |
| ID/measurement? | no |
| contentHash | edbad89f7173118100b0d307fed857bce2aa30f954aa66883dc60517c655b8de |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:pollution-ogallala:4

Options: 0.06 in/yr | 0.6 in/yr | 60 in/yr | 6 in/yr

| Field | Value |
|---|---|
| id / tier / band | water-watershed:pollution-ogallala:4 / explorer / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | Recharge to the High Plains aquifer comes principally from precipitation, but rates vary hugely. USGS estimates range from 0.024 in/yr in parts of Texas to about ___ in dune-sand areas of Kansas/Nebraska. Choices: 0.06 in/yr | 0.6 in/yr | 60 in/yr | 6 in/yr |
| Answer + why-feedback | 6 in/yr — USGS High Plains study gives that 0.024 to 6 in/yr range. |
| Taught concepts | recharge-rate, dune-sand, spatial-variability |
| Official source | USGS, nawqa high plains regional groundwater study, https://www.usgs.gov/centers/colorado-water-science-center/science/nawqa-high-plains-regional-groundwater-study |
| ID/measurement? | no |
| contentHash | f626db93f5ac266fd1a67ca78d9796714b805402e6360bd6cc488a787c9fcc2b |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:pollution-ogallala:5

Options: Less erosion and nutrient loss under seasonal cover | Increasing bare soil | Pumping groundwater faster | Replacing buffers in all cases along every field edge

| Field | Value |
|---|---|
| id / tier / band | water-watershed:pollution-ogallala:5 / explorer / 10-18 |
| Plate | cover-crops.webp · alt: A living blanket over bare ground · 75166 bytes |
| Question + choices | Planting a cover crop after harvest mainly helps water quality by: Choices: Less erosion and nutrient loss under seasonal cover | Increasing bare soil | Pumping groundwater faster | Replacing buffers in all cases along every field edge |
| Answer + why-feedback | Less erosion and nutrient loss under seasonal cover — USDA NRCS: cover crops reduce soil erosion, improve soil health and reduce nutrient loss. |
| Taught concepts | cover-crops, bmp, nutrient-loss |
| Official source | USDA NRCS, WaterQualityPractices, https://www.nrcs.usda.gov/sites/default/files/2022-10/WaterQualityPractices.pdf |
| ID/measurement? | no |
| contentHash | 9c629ad65259f711128c6efdaa2b1de4d9365963bf4e7e1c96bd3994b97a0674 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:pollution-ogallala:6

Options: Phosphorus is a gas that escapes from fields into the open air above | Most inorganic phosphorus rides attached to soil particles | Phosphorus dissolves only in groundwater | Sediment creates phosphorus

| Field | Value |
|---|---|
| id / tier / band | water-watershed:pollution-ogallala:6 / field-ready / 10-18 |
| Plate | riparian-buffer.webp · alt: Muddy runoff leaving a field · 71802 bytes |
| Question + choices | Why does controlling sediment erosion also cut much inorganic phosphorus loading? Choices: Phosphorus is a gas that escapes from fields into the open air above | Most inorganic phosphorus rides attached to soil particles | Phosphorus dissolves only in groundwater | Sediment creates phosphorus |
| Answer + why-feedback | Most inorganic phosphorus rides attached to soil particles — NRCS: nearly 90% of inorganic P travels attached to particles, so reducing sediment transport reduces P loads. Distinct from existing buffer-slows-runoff item. |
| Taught concepts | particulate-phosphorus, sediment-attached-pollutants |
| Official source | USDA NRCS, idpmstn7248, https://www.nrcs.usda.gov/plantmaterials/idpmstn7248.pdf |
| ID/measurement? | no |
| contentHash | 9421523d70b76ec0d1d895f778f5bfca92eddbd824af69b6362436ea72929aac |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:pollution-ogallala:7

Options: 1.5 feet | 15 feet | 150 feet | 1,500 feet

| Field | Value |
|---|---|
| id / tier / band | water-watershed:pollution-ogallala:7 / field-ready / 10-18 |
| Plate | ogallala-irrigation.webp · alt: Irrigation pumps over deep wells · 72524 bytes |
| Question + choices | Heavy irrigation pumping since the 1940s has, in some parts of the High Plains aquifer, caused water-level declines of nearly: Choices: 1.5 feet | 15 feet | 150 feet | 1,500 feet |
| Answer + why-feedback | 150 feet — USGS: substantial pumping since 1940s caused declines of nearly 150 ft in some parts; ~30% of US irrigation groundwater is pumped from High Plains. |
| Taught concepts | groundwater-depletion, saturated-thickness, irrigation |
| Official source | USGS, nawqa high plains regional groundwater study, https://www.usgs.gov/centers/colorado-water-science-center/science/nawqa-high-plains-regional-groundwater-study |
| ID/measurement? | no |
| contentHash | e56cc3c7e49ac6bd9eab3df2240db44414f38b7e27ac4145ea97222615e21381 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:pollution-ogallala:8

Options: Detention | NPDES permitting | Stream ordering | The 4R nutrient stewardship framework as described by NRCS

| Field | Value |
|---|---|
| id / tier / band | water-watershed:pollution-ogallala:8 / master / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | A nutrient-management plan that manages amount (rate), source, placement and timing of fertiliser is applying: Choices: Detention | NPDES permitting | Stream ordering | The 4R nutrient stewardship framework as described by NRCS |
| Answer + why-feedback | The 4R nutrient stewardship framework as described by NRCS — USDA NRCS nutrient management: managing rate, source, placement and timing reduces unused nutrient loss. |
| Taught concepts | nutrient-management, 4r, bmp |
| Official source | USDA NRCS, WaterQualityPractices, https://www.nrcs.usda.gov/sites/default/files/2022-10/WaterQualityPractices.pdf |
| ID/measurement? | no |
| contentHash | 9ef438018f7a173a4ef96785054c5b049b5ef6312b3fc5f4f924d4e750411f86 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:detective:field

| Field | Value |
|---|---|
| id / tier / band | water-watershed:detective:field / explorer / 10-18 |
| Plate | detective-field.webp · alt: A creek past three stretches · 56092 bytes |
| Question + choices | A creek runs past a wood, a fertilised field, and a car park. Nitrate reads 1 mg/L after the wood, 9 mg/L after the field, and 9 mg/L after the car park. Which land use polluted the creek? Choices: The wood | The car park | The fertilised field | Both the field and the car park equally |
| Answer + why-feedback | The fertilised field — Nitrate climbs only after the field — fertiliser washes off fields into the creek. The wood and the car park sit where the reading is still low. |
| Taught concepts | nonpoint-source, runoff |
| Official source | EPA, what nonpoint source, https://www.epa.gov/nps/what-nonpoint-source |
| ID/measurement? | no |
| contentHash | dea0a64d63b2ae285320a85273b5064bd438a7003f729dd06e61cc99d7e0536c |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:detective:road

| Field | Value |
|---|---|
| id / tier / band | water-watershed:detective:road / explorer / 10-18 |
| Plate | detective-road.webp · alt: A creek past three stretches · 46984 bytes |
| Question + choices | A creek runs past a meadow, a road, and a wood. Conductivity reads 110 µS/cm after the meadow, 900 µS/cm after the road, and 900 µS/cm after the wood. Which land use polluted the creek? Choices: The meadow | The wood | Both the road and the wood equally | The road |
| Answer + why-feedback | The road — Conductivity climbs only after the road — road salt washes off the road into the creek in winter. The meadow and the wood sit where the reading is still low. |
| Taught concepts | runoff, conductivity |
| Official source | EPA, what nonpoint source, https://www.epa.gov/nps/what-nonpoint-source |
| ID/measurement? | no |
| contentHash | 10520d8169dca623c389949a4d32eea64b1fcf9cc80f8ff9f764b52eaa617388 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:detective:construction

| Field | Value |
|---|---|
| id / tier / band | water-watershed:detective:construction / field-ready / 18+ |
| Plate | detective-construction.webp · alt: A creek past three stretches · 54210 bytes |
| Question + choices | A creek runs past a wood, a bare construction slope, and a meadow. Turbidity reads 6 NTU after the wood, 80 NTU after the slope, and 80 NTU after the meadow. Which land use polluted the creek? Choices: The meadow | The construction slope | The wood | Both the slope and the meadow equally |
| Answer + why-feedback | The construction slope — Turbidity — cloudiness from stirred-up sediment — jumps only after the bare slope. Rain washes soil off the bare ground into the creek. |
| Taught concepts | turbidity, runoff |
| Official source | EPA, what nonpoint source, https://www.epa.gov/nps/what-nonpoint-source |
| ID/measurement? | no |
| contentHash | 65d1cc2371a89c0b818b76378e38a72b6b1c3ed016aa66a99d0374c8eb982426 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:stewardship:buffer

| Field | Value |
|---|---|
| id / tier / band | water-watershed:stewardship:buffer / master / 18+ |
| Plate | buffer.webp · alt: A strip of rough ground by the bank · 56492 bytes |
| Question + choices | A strip of rough ground lies between a field and a creek bank. Rain runs across it toward the creek. What does the strip do? Choices: Speeds it up toward the creek | Stops the rain from falling | Traps all the rain so none reaches the creek | Slows it down so sediment settles |
| Answer + why-feedback | Slows it down so sediment settles — Rough ground slows the runoff, and slow water drops the sediment it carries before it reaches the creek. |
| Taught concepts | riparian-buffer, runoff |
| Official source | USDA NRCS, WaterQualityPractices, https://www.nrcs.usda.gov/sites/default/files/2022-10/WaterQualityPractices.pdf |
| ID/measurement? | no |
| contentHash | 6ea9b59e1e9f493ea7baa77da74a2fd2ca32f10841f495450b02f52653586a3e |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

## Topic: water:monitoring-policy — Monitoring, policy, stewardship

- Lesson: water-lesson-7 · tier counts beginner 3 · explorer 2 · field-ready 3 · master 1
- What this lesson covers: 303-d, impaired-waters, designated-uses, npdes, point-source-permit, taxonomic-resolution, biosurvey-methods, tmdl, load-allocation, integrated-report, 305-b, sampling-design, composite-sample, kick-net, beneficial-uses, nebraska, bioindicators, temporal-integration, snapshot-vs-chronic, stormwater, detention, designated-use
- Vocabulary: impaired waters — waters not meeting standards; TMDL — maximum pollutant load budget; designated use — protected use such as aquatic life
- Guided practice worked example: Worked example: Walk a creek through listing, permitting and budgeting decisions, then design a composite biosurvey sample; feedback explains each step. Revisitable mid-quiz without losing progress.
- Guided practice try with hints: Now you try, with hints if you want them: Walk a creek through listing, permitting and budgeting decisions, then design a composite biosurvey sample; feedback explains each step. Revisitable mid-quiz without losing progress.
- Film: slot monitoring-policy-stewardship, status unavailable (script in film/SCRIPTS.md; illustrated lesson fallback; no slideshow claimed as film)
- Lesson script (teach prose):
  - Beginner: a stream that does not meet standards for its designated uses goes on the Clean Water Act impaired-waters list. Discharging from a point source generally requires a permit with limits, monitoring and reporting.
  - Explorer: volunteer biosurveys identify animals to order level in the field; laboratory work with microscopes goes to family. Nebraska's biennial Integrated Report combines the impaired list with the statewide water-quality report.
  - Field and master: a TMDL calculates the maximum pollutant load a waterbody can receive and still meet goals, split into allocations. Designated uses include recreation, agricultural supply and healthy aquatic life. Macroinvertebrates integrate stress over time, so a tolerant-dominated community warns even when one midday chemistry sample looks fine. Stormwater detention basins hold rain runoff for a while and release it slowly, so a storm does not send one fast pulse downstream.

### water-watershed:monitoring-policy:1

Options: Section 303(d) impaired-waters list | NPDES permit list | Endangered species list | Section 404 dredge list only

| Field | Value |
|---|---|
| id / tier / band | water-watershed:monitoring-policy:1 / beginner / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | A Nebraska stream that does not meet water-quality standards for its designated uses is placed on which Clean Water Act list? Choices: Section 303(d) impaired-waters list | NPDES permit list | Endangered species list | Section 404 dredge list only |
| Answer + why-feedback | Section 303(d) impaired-waters list — Nebraska DWEE/EPA: 303(d) list is the public accounting of impaired/threatened waters not attaining standards. |
| Taught concepts | 303-d, impaired-waters, designated-uses |
| Official source | Nebraska DWEE, impaired waters and total maximum daily loads tmdls, https://dwee.nebraska.gov/aid/water-quality-planning/impaired-waters-and-total-maximum-daily-loads-tmdls |
| ID/measurement? | no |
| contentHash | 22e98500d1e5cce43cebc0e7287ee51af0a46db1e85317f564b2ea1e9989d3cb |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:monitoring-policy:2

Options: No permit if diluted | An NPDES permit with limits, monitoring and reporting | Only a fishing licence | A TMDL written by the discharger

| Field | Value |
|---|---|
| id / tier / band | water-watershed:monitoring-policy:2 / beginner / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | Discharging pollutants from a point source to US waters generally requires: Choices: No permit if diluted | An NPDES permit with limits, monitoring and reporting | Only a fishing licence | A TMDL written by the discharger |
| Answer + why-feedback | An NPDES permit with limits, monitoring and reporting — EPA: CWA prohibits point-source discharge without NPDES permit; permit sets limits/monitoring (max 5-year term). |
| Taught concepts | npdes, point-source-permit |
| Official source | EPA, npdes permit basics, https://www.epa.gov/npdes/npdes-permit-basics |
| ID/measurement? | no |
| contentHash | 3e7775cbf86ea1ce038ce32372e83aef4302aa3e4b8c17fa8bbe9984eccbd050 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:monitoring-policy:3

Options: Family; order | Species; genus | Order; family | Phylum; class only

| Field | Value |
|---|---|
| id / tier / band | water-watershed:monitoring-policy:3 / beginner / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | In volunteer biosurveys, field ID is usually to ___ level, while intensive lab work with microscopes goes to ___ level. Choices: Family; order | Species; genus | Order; family | Phylum; class only |
| Answer + why-feedback | Order; family — EPA: Streamside Biosurvey identifies to order in field; Intensive Biosurvey uses microscopes for family-level ID under professional supervision. |
| Taught concepts | taxonomic-resolution, biosurvey-methods |
| Official source | EPA, vms40, https://archive.epa.gov/water/archive/web/html/vms40.html |
| ID/measurement? | no |
| contentHash | 66113d8566a67ceadccfc802ab4cbacaefd32c0f7dbaba89c084a213586c4fda |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:monitoring-policy:4

Options: A fishing limit | A dam design | A groundwater pumping cap only | Calculation of maximum pollutant amount the waterbody can receive and still achieve water-quality goals

| Field | Value |
|---|---|
| id / tier / band | water-watershed:monitoring-policy:4 / explorer / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | A TMDL for an impaired Nebraska lake is best defined as: Choices: A fishing limit | A dam design | A groundwater pumping cap only | Calculation of maximum pollutant amount the waterbody can receive and still achieve water-quality goals |
| Answer + why-feedback | Calculation of maximum pollutant amount the waterbody can receive and still achieve water-quality goals — Nebraska DWEE definition of Total Maximum Daily Load. |
| Taught concepts | tmdl, load-allocation |
| Official source | Nebraska DWEE, impaired waters and total maximum daily loads tmdls, https://dwee.nebraska.gov/aid/water-quality-planning/impaired-waters-and-total-maximum-daily-loads-tmdls |
| ID/measurement? | no |
| contentHash | e1aff5ead17920dee00bad3aefb93611bda8f5ffa4309e017932c95d009ab286 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:monitoring-policy:5

Options: 303(d) impaired list + 305(b) water-quality report | NPDES permits + fishing regulations | Ogallala levels + crop yields | Wetland permits + highway plans

| Field | Value |
|---|---|
| id / tier / band | water-watershed:monitoring-policy:5 / explorer / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | Nebraska's biennial Integrated Report combines: Choices: 303(d) impaired list + 305(b) water-quality report | NPDES permits + fishing regulations | Ogallala levels + crop yields | Wetland permits + highway plans |
| Answer + why-feedback | 303(d) impaired list + 305(b) water-quality report — DWEE: Integrated Report = Section 303(d) list + Section 305(b) report, submitted to EPA; Category 5 is 303(d) list subject to EPA approval. |
| Taught concepts | integrated-report, 305-b, 303-d |
| Official source | Nebraska DWEE, impaired waters and total maximum daily loads tmdls, https://dwee.nebraska.gov/aid/water-quality-planning/impaired-waters-and-total-maximum-daily-loads-tmdls |
| ID/measurement? | no |
| contentHash | 7277cf4804f85820de8767e3d447f85527cc7bb0c4a217b7a33cee21868c55c3 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:monitoring-policy:6

Options: One grab only | Three samples composited | Ten samples kept separate always | No sample; visual only

| Field | Value |
|---|---|
| id / tier / band | water-watershed:monitoring-policy:6 / field-ready / 10-18 |
| Plate | macro-kicknet.webp · alt: Net sweeps through rocky shallows · 73974 bytes |
| Question + choices | Sampling a rocky-bottom stream for a Streamside Biosurvey, EPA guidance describes compositing how many samples into one before ID? Choices: One grab only | Three samples composited | Ten samples kept separate always | No sample; visual only |
| Answer + why-feedback | Three samples composited — EPA Streamside Biosurvey: in rocky-bottom streams, composite three samples into one before identifying. |
| Taught concepts | sampling-design, composite-sample, kick-net |
| Official source | EPA, vms42, https://archive.epa.gov/water/archive/web/html/vms42.html |
| ID/measurement? | no |
| contentHash | 70e748edf1c9d21b4b8dad59884b5995c0dea6f5bea582e58b8e23fe19edb263 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:monitoring-policy:7

Options: Only drinking water | Only navigation | Human recreation, agricultural water supply, and maintaining healthy aquatic life (among others) | Only irrigation

| Field | Value |
|---|---|
| id / tier / band | water-watershed:monitoring-policy:7 / field-ready / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | Nebraska beneficial/designated uses that impairment is judged against include: Choices: Only drinking water | Only navigation | Human recreation, agricultural water supply, and maintaining healthy aquatic life (among others) | Only irrigation |
| Answer + why-feedback | Human recreation, agricultural water supply, and maintaining healthy aquatic life (among others) — EPA Nebraska impaired-waters release lists recreation, agricultural supply and aquatic life as beneficial uses. |
| Taught concepts | designated-uses, beneficial-uses, nebraska |
| Official source | EPA, 79a819490852ee63852579e2006b0466, https://www.epa.gov/archive/epapages/newsroom_archive/newsreleases/79a819490852ee63852579e2006b0466.html |
| ID/measurement? | no |
| contentHash | e3d140468fa880bab2c016c48924fa5ac3bbdc7e20764f84d5fe575537ed8404 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:monitoring-policy:8

Options: Bugs are always right | Chemistry is never useful for judging a creek or a lake | DO cannot be measured | They live in the water and integrate stress over time

| Field | Value |
|---|---|
| id / tier / band | water-watershed:monitoring-policy:8 / master / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | One midday chemistry grab sample looks fine, but macroinvertebrate community is tolerant-dominated. Why trust the biology as a warning? Choices: Bugs are always right | Chemistry is never useful for judging a creek or a lake | DO cannot be measured | They live in the water and integrate stress over time |
| Answer + why-feedback | They live in the water and integrate stress over time — EPA: macroinvertebrates are good indicators because they live in water, cannot escape pollution, differ in tolerance and integrate effects over time. |
| Taught concepts | bioindicators, temporal-integration, snapshot-vs-chronic |
| Official source | EPA, vms40, https://archive.epa.gov/water/archive/web/html/vms40.html |
| ID/measurement? | no |
| contentHash | 993e1117cf084d48160caf51195d45e13be2dc8cb7e3eaa56db23200da0a74d0 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:stewardship:detention

| Field | Value |
|---|---|
| id / tier / band | water-watershed:stewardship:detention / field-ready / 18+ |
| Plate | detention.webp · alt: A wide hollow beside the creek · 51030 bytes |
| Question + choices | A detention basin holds storm water for a while and lets it out slowly at a set rate. What does the creek downstream see after a storm? Choices: A higher peak flow | No water at all | A lower peak flow | The same peak flow, only later |
| Answer + why-feedback | A lower peak flow — Holding the water back and releasing it slowly spreads the storm out, so the highest flow the creek sees is lower. |
| Taught concepts | stormwater, detention |
| Official source | EPA, nps ordinanceuments grandtra, https://www.epa.gov/sites/default/files/2015-12/documents/nps-ordinanceuments-grandtra.pdf |
| ID/measurement? | no |
| contentHash | 030527217194a580260d878f3756ddddc348da26436d8c72adf1d03ce60c0e55 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

## Sign-off

- [ ] Every fact traced to the cited official source; no copied competition material; no untaught fact/term/threshold tested.
- [ ] Plates answer-blind, painted storybook, no text in image.
- [ ] Answer balance + validator green on exact head: ____
- Expert signature/date: ____ · Teacher signature/date: ____ (waived for beta only, Dec 27, 2026; still owed before flip)
