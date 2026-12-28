# Water/Aquatic educator packet — UNVERIFIED

- Station / seat / prompt: Water & Watershed / firefox / FW-11.2 · Records: 70 · Lessons: 7 · Films: 1 rendered (kick-net-sampling, 15s + 4s loop, public/assets/water/); 6 slots honest unavailable fallback (scripts in film/SCRIPTS.md)
- Content hash (sha256 of canonical records, keys sorted, contentHash excluded): cf549787771e1d9e81684546ba8963d4f959410387d11a0dbf85b1a050d85d6f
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
- Guided practice worked example: Worked example: Rain falls on a ridge above a creek gauge. Step 1: pick the outlet — the gauge. Step 2: follow the slope downhill; every drop that ends at the gauge is inside this watershed, and drops over the ridge are not. Step 3: budget it — 60 cm of rain came in, 42 cm left by evapotranspiration and 13 cm ran off, so storage grew by 60 − 42 − 13 = 5 cm.
- Guided practice try with hints: Now you try: A smaller gauge sits halfway up the same creek. Is its watershed bigger or smaller than the first one, and why? Hint: move the outlet in your head and ask which land still drains past it. Then budget a dry month: 20 cm in, 18 cm evapotranspiration, 1 cm runoff — how much did storage change?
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
| Answer + why-feedback | Evapotranspiration — Evapotranspiration — evaporation plus water lost through plants — is the main way water leaves the land for the air. |
| Taught concepts | evapotranspiration, water-cycle-fluxes |
| Official source | USGS, water cycle, https://www.usgs.gov/water-science-school/water-cycle |
| ID/measurement? | no |
| contentHash | 7ca4623a559a820ac358a4a35c8a0fd0069cc18f547c6cac9d9beef7345e62b4 |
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
| Answer + why-feedback | Smaller watersheds drain into larger ones along the way — Larger watersheds contain many smaller watersheds; it depends on the outflow point. |
| Taught concepts | nested-watersheds, scale |
| Official source | USGS, watersheds and drainage basins, https://www.usgs.gov/water-science-school/science/watersheds-and-drainage-basins |
| ID/measurement? | no |
| contentHash | 087dead03d30220087aaf8ea1c07a171a9cf9b9fcf6717062692d64aa6ead600 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:watersheds:5

Options: +5 cm | -5 cm | 0 cm | +18 cm

| Field | Value |
|---|---|
| id / tier / band | water-watershed:watersheds:5 / explorer / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | Annual water budget: precipitation 60 cm, evapotranspiration 42 cm, streamflow out 13 cm. Assuming no other fluxes, storage change is: Choices: +5 cm | -5 cm | 0 cm | +18 cm |
| Answer + why-feedback | +5 cm — Rain in must balance water out plus storage: 60 = 42 + 13 + storage change, so storage grew by 5 cm. |
| Taught concepts | water-budget, storage, mass-balance |
| Official source | USGS, watersheds and drainage basins, https://www.usgs.gov/water-science-school/science/watersheds-and-drainage-basins |
| ID/measurement? | yes (2 reviewers) |
| contentHash | 318c1e48f0a60c4c32cfa4497b7a5d214e37ebd7dfc1889a0d3838f1413d2c61 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:watersheds:6

Options: B, dry soil repels all water | A, saturated soil can absorb little more, like a wet sponge | Equal, antecedent moisture never matters because storm size alone sets runoff | A, because saturation increases infiltration

| Field | Value |
|---|---|
| id / tier / band | water-watershed:watersheds:6 / field-ready / 10-18 |
| Plate | runoff-rain.webp · alt: Two grass plots under one storm · 79838 bytes |
| Question + choices | Two identical grass plots get the same storm. Plot A had rain yesterday and its soil is saturated; Plot B was dry. Which produces more surface runoff, and why? Choices: B, dry soil repels all water | A, saturated soil can absorb little more, like a wet sponge | Equal, antecedent moisture never matters because storm size alone sets runoff | A, because saturation increases infiltration |
| Answer + why-feedback | A, saturated soil can absorb little more, like a wet sponge — Soil already full of water is like a wet sponge — it cannot soak up much more, so extra rain runs off instead. |
| Taught concepts | antecedent-moisture, saturation, runoff |
| Official source | USGS, watersheds and drainage basins, https://www.usgs.gov/water-science-school/science/watersheds-and-drainage-basins |
| ID/measurement? | no |
| contentHash | 49b9e57ce3aff0ad8141d6d78e3d0d0a45aa3ad657cc370f10034311f7a77dd4 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:watersheds:7

Options: Precipitation never falls there | The water table is always at the surface | Sandy soil readily infiltrates precipitation | Streams are all lined with clay

| Field | Value |
|---|---|
| id / tier / band | water-watershed:watersheds:7 / field-ready / 10-18 |
| Plate | sandhills-lake.webp · alt: Rolling sand hills after rain · 71964 bytes |
| Question + choices | In Nebraska's Sand Hills, runoff rarely occurs mainly because: Choices: Precipitation never falls there | The water table is always at the surface | Sandy soil readily infiltrates precipitation | Streams are all lined with clay |
| Answer + why-feedback | Sandy soil readily infiltrates precipitation — Sand Hills runoff rarely occurs because precipitation readily infiltrates sandy soil. |
| Taught concepts | infiltration, sand-hills, soil-texture |
| Official source | University of Nebraska Extension, view, https://extensionpubs.unl.edu/publication/g2150/na/html/view |
| ID/measurement? | yes (2 reviewers) |
| contentHash | bb0f817dbaa1fdad8da902802d7c1981d3790ebc68c9ac76ad26871c2e9e601b |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:watersheds:8

Options: Areas must match; any difference is measurement error in the mapping method | Area should decrease downstream | Watershed area is fixed by the river name | Area grows downstream; reports differ unless the outlet change is noted

| Field | Value |
|---|---|
| id / tier / band | water-watershed:watersheds:8 / master / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | A team moves its study outlet from a tributary mouth to a point 20 km downstream on the main river, then compares 'watershed area' with last year's report. The sound conclusion is: Choices: Areas must match; any difference is measurement error in the mapping method | Area should decrease downstream | Watershed area is fixed by the river name | Area grows downstream; reports differ unless the outlet change is noted |
| Answer + why-feedback | Area grows downstream; reports differ unless the outlet change is noted — A watershed's area depends on its outlet. Comparing areas measured from different outlets, without saying so, compares two different things. |
| Taught concepts | outlet-dependence, comparability, methods |
| Official source | USGS, watersheds and drainage basins, https://www.usgs.gov/water-science-school/science/watersheds-and-drainage-basins |
| ID/measurement? | no |
| contentHash | 1aecf23124d86aa811c8b0aff0d4bc63c834de60bb6507ec6ea235343c200cf1 |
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
- Guided practice worked example: Worked example: A storm drops rain on a wetland and on a parking lot. The wetland soaks water up like a sponge and lets it out slowly, so the creek rises gently. A week later, with no rain, the creek still flows: groundwater is discharging into it as base flow.
- Guided practice try with hints: Now you try: Two wells are drilled — one into an unconfined aquifer, one into a confined aquifer squeezed between tight layers. In which well does water rise above the top of the aquifer, and why? Hint: think about which water is under pressure.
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
| Answer + why-feedback | Natural sponges that store floodwater and slow its release — Wetlands trap and slowly release surface water, rain, snowmelt, groundwater and flood waters, lowering flood heights. |
| Taught concepts | wetland-functions, flood-storage |
| Official source | EPA, why are wetlands important, https://www.epa.gov/wetlands/why-are-wetlands-important |
| ID/measurement? | no |
| contentHash | e8f17ad727ae68a70ee1f95d13c2fe0df30d4d35e7aacab139a361181f3a651b |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:streams-wetlands:2

Options: Peak flow | Base flow | Sheet flow only | Condensation

| Field | Value |
|---|---|
| id / tier / band | water-watershed:streams-wetlands:2 / beginner / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | A stream keeps flowing weeks after the last rain, with no direct runoff. That sustained flow, largely from groundwater discharge, is: Choices: Peak flow | Base flow | Sheet flow only | Condensation |
| Answer + why-feedback | Base flow — Base flow is the steady flow that keeps a creek running between rains; most of it is groundwater seeping in. |
| Taught concepts | base-flow, groundwater-discharge |
| Official source | USGS, definitions, https://md.water.usgs.gov/groundwater/definitions.html |
| ID/measurement? | no |
| contentHash | cc0ad205f6ba13aebeda833f57dda951451702ee5fb86f64973f76eb8e498a82 |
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
| Answer + why-feedback | Confined (under pressure) — A confined aquifer is squeezed between layers water cannot pass through; its water is under pressure and rises up a well above the aquifer's top. |
| Taught concepts | confined-aquifer, artesian-pressure |
| Official source | USGS, definitions, https://md.water.usgs.gov/groundwater/definitions.html |
| ID/measurement? | no |
| contentHash | 3e6f07e30ad1d8cf2d6a651af4edb5d7eafd9193b63396eb10d47a7606d9c133 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:streams-wetlands:5

Options: Shallow basins where migrating birds rest and feed | Deep mountain lakes fed by snowmelt high above the plains | Tidal marshes | Irrigation canals

| Field | Value |
|---|---|
| id / tier / band | water-watershed:streams-wetlands:5 / explorer / 10-18 |
| Plate | wetland-rainwater-basin.webp · alt: Shallow basins on the spring plains · 65094 bytes |
| Question + choices | South-central Nebraska's Rainwater Basin wetlands are best described as: Choices: Shallow basins where migrating birds rest and feed | Deep mountain lakes fed by snowmelt high above the plains | Tidal marshes | Irrigation canals |
| Answer + why-feedback | Shallow basins where migrating birds rest and feed — Rainwater Basin is a complex of shallow wetland basins used by millions of birds in spring/fall migration. |
| Taught concepts | rainwater-basin, playa-like-wetlands, migration-stopover |
| Official source | USFWS, about us, https://www.fws.gov/locations/rainwater-basin-wetland-management-district/about-us |
| ID/measurement? | no |
| contentHash | eda1e5da86ca6686bf07ce2cd69049806953b0d4a5ecd47720cef66b6393c2ec |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:streams-wetlands:6

Options: It makes habitat uniform | Riffles oxygenate coarse beds; pools shelter life at low flow | Pools always have higher dissolved oxygen than riffles at every hour | Riffles exist only in lakes

| Field | Value |
|---|---|
| id / tier / band | water-watershed:streams-wetlands:6 / field-ready / 10-18 |
| Plate | riffle-pool.webp · alt: Fast shallows, then a deep bend · 71176 bytes |
| Question + choices | A reach alternates shallow, fast, coarse-bed riffles with deeper, slower pools. Why does that sequence matter? Choices: It makes habitat uniform | Riffles oxygenate coarse beds; pools shelter life at low flow | Pools always have higher dissolved oxygen than riffles at every hour | Riffles exist only in lakes |
| Answer + why-feedback | Riffles oxygenate coarse beds; pools shelter life at low flow — Most natural streams alternate riffles and pools: pools are calm refuges, riffles shallow, tumbling and rich in oxygen. |
| Taught concepts | riffle-pool, habitat-diversity, refugia |
| Official source | EPA, physical habitat, https://www.epa.gov/caddis/physical-habitat |
| ID/measurement? | no |
| contentHash | 826b4488c9259f31447b877bc0ba517e5a9e6d0b686361303e983d6360870a16 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:streams-wetlands:7

Options: Condensation; more oxygen | Stratification; warmer water layers over colder water near the bed in summer | Embeddedness; buried cobbles leave less shelter and spawning space | Recharge; higher base flow

| Field | Value |
|---|---|
| id / tier / band | water-watershed:streams-wetlands:7 / field-ready / 10-18 |
| Plate | stream-bank-erosion.webp · alt: Cobbles half-buried in silt · 71542 bytes |
| Question + choices | Cobbles in a riffle are half-buried in sand and silt, with few open spaces between them. This condition and its main effect are: Choices: Condensation; more oxygen | Stratification; warmer water layers over colder water near the bed in summer | Embeddedness; buried cobbles leave less shelter and spawning space | Recharge; higher base flow |
| Answer + why-feedback | Embeddedness; buried cobbles leave less shelter and spawning space — Embeddedness means rocks are sunk into silt, sand or mud, leaving less clean rock surface for stream life. |
| Taught concepts | embeddedness, sedimentation, substrate |
| Official source | EPA, ch05b, https://archive.epa.gov/water/archive/web/html/ch05b.html |
| ID/measurement? | no |
| contentHash | 38691df6919023f5887079f5d79be563f6b36a290dee1071446d8407a9245f0d |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:streams-wetlands:8

Options: Sand, gravel, bedrock | Nitrate, pH, turbidity readings from a single summer visit | Riffle, pool, run | Wetland hydrology, hydric soils, hydrophytic vegetation

| Field | Value |
|---|---|
| id / tier / band | water-watershed:streams-wetlands:8 / master / 10-18 |
| Plate | wetland-cattails.webp · alt: A soggy site under survey · 74436 bytes |
| Question + choices | Which trio is used to recognise a wetland site? Choices: Sand, gravel, bedrock | Nitrate, pH, turbidity readings from a single summer visit | Riffle, pool, run | Wetland hydrology, hydric soils, hydrophytic vegetation |
| Answer + why-feedback | Wetland hydrology, hydric soils, hydrophytic vegetation — A wetland is marked by water-loving plants, wet hydric soils, and ground that stays saturated for long stretches. |
| Taught concepts | wetland-delineation, hydric-soil, hydrophytes |
| Official source | EPA, wetlands, https://www.epa.gov/wetlands |
| ID/measurement? | no |
| contentHash | 4b75f1cf1cfb46d5197322468691f59da4d17fc85482d9337be121dce1ed4ccf |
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
- Guided practice worked example: Worked example: A probe reads pH 8.2 at dawn. Step 1: above 7 means the water is on the basic side. Step 2: Nebraska's aquatic-life range is 6.5 to 9.0, and 8.2 sits inside it. So the reading is basic but still within the range — not automatically a problem.
- Guided practice try with hints: Now you try: The same creek reads dissolved oxygen of 9.0 mg/L in the afternoon, but water that warm can only hold about 7.6 mg/L. Is the creek over or under 100 percent saturation? Hint: compare the reading with what the water can hold, and think about what algae do in sunlight.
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
| Answer + why-feedback | Cold winter/spring water — Cold water can hold more dissolved oxygen than warm water — warmer water holds less. |
| Taught concepts | do-solubility, temperature |
| Official source | USGS, dissolved oxygen and water, https://www.usgs.gov/water-science-school/science/dissolved-oxygen-and-water |
| ID/measurement? | no |
| contentHash | 705c6d36236ee8490ffa7dea1efd40edfd6adc713ea71108ba36d5557ee6fb94 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:quality:2

Options: Acidic and below range | Alkaline but within the general range | Neutral | Above the general range

| Field | Value |
|---|---|
| id / tier / band | water-watershed:quality:2 / beginner / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | A creek reads pH 8.2. Using the general freshwater aquatic-life range 6.5–9.0 cited by EPA, this reading is: Choices: Acidic and below range | Alkaline but within the general range | Neutral | Above the general range |
| Answer + why-feedback | Alkaline but within the general range — Above 7 is the basic side of the pH scale, and 8.2 still sits inside the 6.5 to 9.0 range for aquatic life. |
| Taught concepts | ph, alkaline, aquatic-life-range |
| Official source | Nebraska DWEE, Title 117 water quality standards, https://dwee.nebraska.gov/sites/default/files/titles/Title%20117%20Effective%2006-24-2019.pdf |
| ID/measurement? | no |
| contentHash | e820132f2299f5ba2f797569d40df8577a726a1dafdf4820857a534163d55604 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:quality:3

Options: Below the 10 mg/L MCL, so no action is needed for drinking at home today | Exactly at the MCL | Above the 10 mg/L MCL; alternative water/treatment should be sought | Unregulated because nitrate has no MCL

| Field | Value |
|---|---|
| id / tier / band | water-watershed:quality:3 / beginner / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | A private drinking-water well tests at 12 mg/L nitrate (as nitrogen). Compared with EPA's drinking-water MCL, it is: Choices: Below the 10 mg/L MCL, so no action is needed for drinking at home today | Exactly at the MCL | Above the 10 mg/L MCL; alternative water/treatment should be sought | Unregulated because nitrate has no MCL |
| Answer + why-feedback | Above the 10 mg/L MCL; alternative water/treatment should be sought — The drinking-water limit for nitrate is 10 mg/L, set to protect babies — a tap-water standard, not a stream standard. |
| Taught concepts | nitrate-mcl, drinking-water, methemoglobinemia |
| Official source | EPA, national primary drinking water regulations, https://www.epa.gov/ground-water-and-drinking-water/national-primary-drinking-water-regulations |
| ID/measurement? | no |
| contentHash | 81869509bf888b9134042ff10521214031e762c620dc9abe34af31d59f0fd7c3 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:quality:4

Options: Hypoxic | About 50% saturated | Impossible to interpret without pH | Supersaturated relative to 30°C saturation

| Field | Value |
|---|---|
| id / tier / band | water-watershed:quality:4 / explorer / 10-18 |
| Plate | probe-testing.webp · alt: A probe in warm dock water · 76746 bytes |
| Question + choices | Saturation DO is about 11.3 mg/L at 10°C and about 7.6 mg/L at 30°C. A 30°C sample reading 9.0 mg/L is best described as: Choices: Hypoxic | About 50% saturated | Impossible to interpret without pH | Supersaturated relative to 30°C saturation |
| Answer + why-feedback | Supersaturated relative to 30°C saturation — 9.0 is more than the 7.6 mg/L water can normally hold, so over 100 percent saturated — daytime algae photosynthesis can push it that high. |
| Taught concepts | percent-saturation, do, temperature-correction |
| Official source | USGS, report, https://pubs.usgs.gov/of/1981/0408/report.pdf |
| ID/measurement? | yes (2 reviewers) |
| contentHash | cf339fe80c2b4f11a49b3bd62317cc270352752684f75162d2fbd69fe23825b3 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:quality:5

Options: A rise well above background needs checking against the standard | 70 NTU is safe everywhere because NTU has one universal limit for all waters | Turbidity fell | NTU measures nitrate

| Field | Value |
|---|---|
| id / tier / band | water-watershed:quality:5 / explorer / 10-18 |
| Plate | turbidity-jar.webp · alt: Clear water above, cloudy below · 76998 bytes |
| Question + choices | Background turbidity upstream is 40 NTU; below a work site it is 70 NTU. The most defensible interpretation is: Choices: A rise well above background needs checking against the standard | 70 NTU is safe everywhere because NTU has one universal limit for all waters | Turbidity fell | NTU measures nitrate |
| Answer + why-feedback | A rise well above background needs checking against the standard — Turbidity is judged against background cloudiness upstream — for example no more than 5 NTU above background — not one number everywhere. |
| Taught concepts | turbidity, background, ntu |
| Official source | EPA, 13a data analysis assessment kate pinkerton, https://www.epa.gov/sites/default/files/2021-03/documents/13a-data_analysis_assessment_kate_pinkerton.pdf |
| ID/measurement? | yes (2 reviewers) |
| contentHash | e5db3cda6449bdaddf7f106a343f3adbe16d66d0862e9fcbc409bde5153d8639 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:quality:6

Options: Groundwater recharge at noon | Photosynthesis by day, respiration and decay by night | Tides | Evaporation removing oxygen only at night while the pond cools down

| Field | Value |
|---|---|
| id / tier / band | water-watershed:quality:6 / field-ready / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | In a nutrient-rich pond, DO and pH climb by afternoon and fall before dawn. The main driver is: Choices: Groundwater recharge at noon | Photosynthesis by day, respiration and decay by night | Tides | Evaporation removing oxygen only at night while the pond cools down |
| Answer + why-feedback | Photosynthesis by day, respiration and decay by night — Algae make oxygen by day and use it by night, so dissolved oxygen and pH swing daily; decaying algae use up more oxygen. |
| Taught concepts | diel-cycle, photosynthesis, respiration |
| Official source | EPA, ZyPURL.cgi?Dockey=P1012SVJ.txt, https://nepis.epa.gov/Exe/ZyPURL.cgi?Dockey=P1012SVJ.txt |
| ID/measurement? | yes (2 reviewers) |
| contentHash | 609c3ed062b671d29bc51e8015c55a8a5078c0b3d9bb78609e8d07c2e83f7ecf |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:quality:7

Options: Sodium | Silica in all lakes | Phosphorus | Oxygen

| Field | Value |
|---|---|
| id / tier / band | water-watershed:quality:7 / field-ready / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | In many freshwater lakes, which nutrient most often limits algal growth, so controlling it is a key lever? Choices: Sodium | Silica in all lakes | Phosphorus | Oxygen |
| Answer + why-feedback | Phosphorus — In many lakes phosphorus is the limiting nutrient controlling pace of algal production. |
| Taught concepts | limiting-nutrient, phosphorus, eutrophication |
| Official source | EPA, should your lake be on a diet 2017 7%2918 22, https://www.epa.gov/system/files/documents/2022-07/should_your_lake_be_on_a_diet_2017_7%2918_22.pdf |
| ID/measurement? | no |
| contentHash | cbc69a492ef7422b8b52b6b47ae76ac5d3c5e55fba159a23444dccb9b7ea94ef |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:quality:8

Options: Safe because nitrate is below the 10 mg/L drinking MCL and DO is above hypoxic 2 mg/L | Hypoxic by definition | pH must be acidic | Warm, dawn-low oxygen and enrichment risk; wrong benchmark

| Field | Value |
|---|---|
| id / tier / band | water-watershed:quality:8 / master / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | Creek in August: 28°C, DO 5.5 mg/L at dawn, nitrate-N 8 mg/L. Best assessment? Choices: Safe because nitrate is below the 10 mg/L drinking MCL and DO is above hypoxic 2 mg/L | Hypoxic by definition | pH must be acidic | Warm, dawn-low oxygen and enrichment risk; wrong benchmark |
| Answer + why-feedback | Warm, dawn-low oxygen and enrichment risk; wrong benchmark — Below 2 mg/L dissolved oxygen is hypoxia, but stream life can be stressed well above that line — one number does not fit every creek. |
| Taught concepts | threshold-context, dawn-minimum, enrichment |
| Official source | USGS, dissolved oxygen and water, https://www.usgs.gov/water-science-school/science/dissolved-oxygen-and-water |
| ID/measurement? | no |
| contentHash | 60157cbd7c39b64d729cfd183bcea7f3e74eade3e2df1d8f775e2af17232aabc |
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
- Guided practice worked example: Worked example: A tray holds a nymph with feathery gills along its belly and three hair-like tails. Three tails plus plate-like gills point to a mayfly — a sensitive Group I animal, good news for the creek.
- Guided practice try with hints: Now you try: The next animal has two tails, long antennae and strong claws; another has six legs, rear hooks and no tails. Name each one. Hint: count tails first, then look for hooks. Which group would a tray full of worms and midges suggest?
- Film: slot kick-net-sampling, status ready (true-motion 15s film + muted 4s loop in public/assets/water/; narration/captions/transcript pushed; script in film/SCRIPTS.md)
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
| Answer + why-feedback | Mayfly (Ephemeroptera) — Mayflies have plate-like/feathery abdominal gills and three hair-like tails. |
| Taught concepts | mayfly-id, ephemeroptera |
| Official source | EPA, 20004GU6.PDF?Dockey=20004GU6.PDF, https://nepis.epa.gov/Exe/ZyPDF.cgi/20004GU6.PDF?Dockey=20004GU6.PDF |
| ID/measurement? | yes (2 reviewers) |
| contentHash | 5bc61af260b7b8a3c76a97d46551769df9464cc59db4cb01fff87e21191022b5 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:macroinvertebrates:2

Options: Mayfly | Stonefly | Caddisfly | Sowbug

| Field | Value |
|---|---|
| id / tier / band | water-watershed:macroinvertebrates:2 / beginner / 10-18 |
| Plate | macro-stonefly.webp · alt: A two-tailed nymph on a cobble · 75120 bytes |
| Question + choices | A nymph with two hair-like tails, long antennae, six legs with strong claws is most likely a: Choices: Mayfly | Stonefly | Caddisfly | Sowbug |
| Answer + why-feedback | Stonefly — Stoneflies have two hair-like tails, long antennae, strong claws; Group I pollution-sensitive. |
| Taught concepts | stonefly-id, plecoptera, sensitive-taxa |
| Official source | EPA, 20004GU6.PDF?Dockey=20004GU6.PDF, https://nepis.epa.gov/Exe/ZyPDF.cgi/20004GU6.PDF?Dockey=20004GU6.PDF |
| ID/measurement? | yes (2 reviewers) |
| contentHash | 146cd55d31962e23eb84cdfa7cfda1b7ac48e8edec16d1fc12f92a9fc4cfc1bc |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:macroinvertebrates:3

Options: Group I sensitive / good quality | Group II somewhat tolerant / fair | Group III tolerant / poor quality | EPT group

| Field | Value |
|---|---|
| id / tier / band | water-watershed:macroinvertebrates:3 / beginner / 10-18 |
| Plate | macro-snail.webp · alt: A snail among the creek stones · 74550 bytes |
| Question + choices | A sample dominated by worms, leeches and midges, with no sensitive taxa, falls in EPA Streamside Biosurvey: Choices: Group I sensitive / good quality | Group II somewhat tolerant / fair | Group III tolerant / poor quality | EPT group |
| Answer + why-feedback | Group III tolerant / poor quality — Worms, leeches and midges are tolerant Group III animals — finding mostly these suggests poor water quality. |
| Taught concepts | tolerance-groups, bioassessment |
| Official source | EPA, vms42, https://archive.epa.gov/water/archive/web/html/vms42.html |
| ID/measurement? | yes (2 reviewers) |
| contentHash | bc94620af435e13fb45edf4ad946b718ad0789423da706da2085f9455af91e95 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:macroinvertebrates:4

Options: Eutrophic pond taxa | Every pollution-tolerant taxon found in a streamside kick-net sample in spring | Ephemeral pool types | Ephemeroptera, Plecoptera, Trichoptera (mayflies, stoneflies, caddisflies)

| Field | Value |
|---|---|
| id / tier / band | water-watershed:macroinvertebrates:4 / explorer / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | EPT richness falls steadily as nutrient enrichment increases. EPT stands for: Choices: Eutrophic pond taxa | Every pollution-tolerant taxon found in a streamside kick-net sample in spring | Ephemeral pool types | Ephemeroptera, Plecoptera, Trichoptera (mayflies, stoneflies, caddisflies) |
| Answer + why-feedback | Ephemeroptera, Plecoptera, Trichoptera (mayflies, stoneflies, caddisflies) — Mayfly, stonefly and caddisfly larvae (the EPT orders) usually become rarer as nutrient enrichment and other stresses rise. |
| Taught concepts | ept-index, nutrient-response |
| Official source | EPA, nutrients, https://www.epa.gov/caddis/nutrients |
| ID/measurement? | yes (2 reviewers) |
| contentHash | c870ad1b77468de3b6f7a96e1a6bdc9847efc4696299f1fa8ad4b991c05c32fc |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:macroinvertebrates:5

Options: Net-spinning forms are somewhat tolerant; habit matters | Net-spinners are fish | All caddisflies are equally tolerant of every kind of pollution | To count tails

| Field | Value |
|---|---|
| id / tier / band | water-watershed:macroinvertebrates:5 / explorer / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | Why do some biosurveys split caddisflies into net-spinning vs non-net-spinning? Choices: Net-spinning forms are somewhat tolerant; habit matters | Net-spinners are fish | All caddisflies are equally tolerant of every kind of pollution | To count tails |
| Answer + why-feedback | Net-spinning forms are somewhat tolerant; habit matters — Caddisflies split by habit: net-spinning kinds are somewhat tolerant, others sensitive — the order alone can mislead. |
| Taught concepts | trichoptera, tolerance-nuance, functional-habit |
| Official source | EPA, vms42, https://archive.epa.gov/water/archive/web/html/vms42.html |
| ID/measurement? | yes (2 reviewers) |
| contentHash | ef7ecd8f1977c9d0f1f188cfb2311fab1edaae1655d1fbc4ef27c0489b672a60 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:macroinvertebrates:6

Options: Mayfly | Caddisfly | Stonefly | Dobsonfly

| Field | Value |
|---|---|
| id / tier / band | water-watershed:macroinvertebrates:6 / field-ready / 10-18 |
| Plate | macro-caddisfly.webp · alt: A hooked larva in a sand case · 71906 bytes |
| Question + choices | A larva has three pairs of segmented legs, two rear hooks, no tails, and tiny eyes. Best ID? Choices: Mayfly | Caddisfly | Stonefly | Dobsonfly |
| Answer + why-feedback | Caddisfly — Caddisfly larvae have three pairs of jointed legs, two hooks at the back, and no tails. |
| Taught concepts | caddisfly-id, trichoptera |
| Official source | EPA, 20004GU6.PDF?Dockey=20004GU6.PDF, https://nepis.epa.gov/Exe/ZyPDF.cgi/20004GU6.PDF?Dockey=20004GU6.PDF |
| ID/measurement? | yes (2 reviewers) |
| contentHash | cbc3211f396f7b88713fb0615b26dd96713821bc985d5f98cafae7b8cae87fc3 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:macroinvertebrates:7

Options: X, because abundance is highest and numbers alone prove quality | Equal; counts are all that matters | Y: diversity plus sensitive taxa beat tolerant dominance | Neither; macroinvertebrates cannot indicate quality

| Field | Value |
|---|---|
| id / tier / band | water-watershed:macroinvertebrates:7 / field-ready / 10-18 |
| Plate | macro-dragonfly.webp · alt: A dragonfly nymph from a creek sample · 75892 bytes |
| Question + choices | Site X: 500 midges + 200 worms, 2 taxa total. Site Y: 12 taxa including mayflies/stoneflies/caddisflies, moderate counts. Stronger evidence of good quality is: Choices: X, because abundance is highest and numbers alone prove quality | Equal; counts are all that matters | Y: diversity plus sensitive taxa beat tolerant dominance | Neither; macroinvertebrates cannot indicate quality |
| Answer + why-feedback | Y: diversity plus sensitive taxa beat tolerant dominance — These animals live in the creek for months and cannot swim away from pollution, so the mix of sensitive and tolerant kinds tells the creek's story over time. |
| Taught concepts | diversity, tolerant-dominance, indicator-taxa |
| Official source | EPA, vms40, https://archive.epa.gov/water/archive/web/html/vms40.html |
| ID/measurement? | yes (2 reviewers) |
| contentHash | f4f4cd10a9457b45f42444468bcf519750931cb3a910da86b56d6d374e0cf8e5 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:macroinvertebrates:8

Options: 5.0 | 8.0 | 2.5 | 6.5

| Field | Value |
|---|---|
| id / tier / band | water-watershed:macroinvertebrates:8 / master / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | Hilsenhoff tolerance values (0=intolerant to 10=tolerant): 10 individuals at TV 2 and 30 at TV 8. Abundance-weighted mean TV is: Choices: 5.0 | 8.0 | 2.5 | 6.5 |
| Answer + why-feedback | 6.5 — Weight each group by its numbers: (10×2 + 30×8) ÷ 40 = 260 ÷ 40 = 6.5 on the Hilsenhoff 0-to-10 scale — skewed toward tolerant animals. |
| Taught concepts | hilsenhoff, weighted-mean, tolerance-value |
| Official source | EPA, Water reference, https://archive.epa.gov/water/archive/web/html/108.html |
| ID/measurement? | yes (2 reviewers) |
| contentHash | fab9fe9f07bfcfc88e0b3e5e70a66833af406e7b2b1e4eadd9a68270c07e84a8 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

## Topic: water:fish — Fish & aquatic habitat

- Lesson: water-lesson-5 · tier counts beginner 3 · explorer 2 · field-ready 2 · master 1
- What this lesson covers: largemouth-bass, vegetated-habitat, ambush-predator, channel-catfish, spawning, parental-care, bluegill, pond-habitat, pallid-sturgeon, endangered, large-river, rainbow-trout, coldwater-fish, pool-refugia, refugia, low-flow, lithophilic-spawning, lithophilic, connectivity, migration-barrier, larval-drift, habitat-complexity, cover, recovery
- Vocabulary: lithophilic — spawning on gravel or rock; refugia — shelter places during stress; connectivity — open paths for movement
- Guided practice worked example: Worked example: A quiet, weedy backwater with lily pads is largemouth bass country: the bass hides in the plants and ambushes prey that swims past. Match the fish to the water it needs, not just the water it is found in.
- Guided practice try with hints: Now you try: A farmer stocks rainbow trout in a warm, shallow pond and they struggle all summer. What two things does the trout need that the pond cannot give? Hint: think temperature and oxygen. Where would a channel catfish choose to spawn instead?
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
| Answer + why-feedback | Largemouth bass — Largemouth bass inhabit clear vegetated lakes/ponds/backwaters and use submerged vegetation to ambush prey. |
| Taught concepts | largemouth-bass, vegetated-habitat, ambush-predator |
| Official source | USFWS, largemouth bass, https://fws.gov/sites/default/files/documents/largemouth-bass.pdf |
| ID/measurement? | yes (2 reviewers) |
| contentHash | a13306cd30fcb12bc5eddee87160158a639d5ce7045eebf94e461ad8aadcb4d1 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:fish:2

Options: Bluegill | Channel catfish | Largemouth bass | Pallid sturgeon

| Field | Value |
|---|---|
| id / tier / band | water-watershed:fish:2 / beginner / 10-18 |
| Plate | fish-catfish.webp · alt: A nest hollow in a clean river · 71200 bytes |
| Question + choices | Which fish prefers clean, well-oxygenated rivers/streams, spawns in a bottom depression or cavity, and the male guards the eggs? Choices: Bluegill | Channel catfish | Largemouth bass | Pallid sturgeon |
| Answer + why-feedback | Channel catfish — Channel catfish live in rivers and streams, spawn in cavities or hollows, and the male guards the eggs. |
| Taught concepts | channel-catfish, spawning, parental-care |
| Official source | USFWS, channel catfish, https://www.fws.gov/sites/default/files/documents/channel-catfish.pdf |
| ID/measurement? | yes (2 reviewers) |
| contentHash | 3eb30a99f9c41c0c770119218409a050c232e03c7390b67e4c0919ff9f124d25 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:fish:3

Options: Pallid sturgeon | Stonefly | Bluegill | Rainbow trout

| Field | Value |
|---|---|
| id / tier / band | water-watershed:fish:3 / beginner / 10-18 |
| Plate | fish-bluegill.webp · alt: Weed beds around sunken islands · 72258 bytes |
| Question + choices | Quiet pond, weed beds and creek channels around sunken islands — prime habitat for: Choices: Pallid sturgeon | Stonefly | Bluegill | Rainbow trout |
| Answer + why-feedback | Bluegill — Bluegill use weed beds, deep points and creek channels in quiet streams, ponds and moderate lakes. |
| Taught concepts | bluegill, pond-habitat |
| Official source | USFWS, bluegill 8, https://www.fws.gov/media/bluegill-8 |
| ID/measurement? | yes (2 reviewers) |
| contentHash | 8d50b21fc0943a0f3f8b6a650f4a2ba769d50a1e35a55d55bdb72b8085478ee4 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:fish:4

Options: Channel catfish | Largemouth bass | Bluegill | Pallid sturgeon

| Field | Value |
|---|---|
| id / tier / band | water-watershed:fish:4 / explorer / 10-18 |
| Plate | fish-pallid-sturgeon.webp · alt: A pale giant over a muddy bottom · 47062 bytes |
| Question + choices | Spade-shaped snout, pale colour, bottom-oriented, large Missouri/Mississippi river fish, federally endangered since 1990: Choices: Channel catfish | Largemouth bass | Bluegill | Pallid sturgeon |
| Answer + why-feedback | Pallid sturgeon — The pallid sturgeon is a pale, bottom-hugging fish of big rivers, listed as endangered in 1990; Nebraska is part of its range. |
| Taught concepts | pallid-sturgeon, endangered, large-river |
| Official source | USFWS, 7162, https://ecos.fws.gov/ecp/species/7162 |
| ID/measurement? | yes (2 reviewers) |
| contentHash | ceb4ac4806b802f92e5b83aedf6488460b6e1bf9b396bb0fa414cf4845644b37 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:fish:5

Options: Rainbow trout | Bluegill | Largemouth bass | Channel catfish

| Field | Value |
|---|---|
| id / tier / band | water-watershed:fish:5 / explorer / 10-18 |
| Plate | fish-trout.webp · alt: Cold clear water in a raceway · 74182 bytes |
| Question + choices | A hatchery must supply cold water for proper growth of this stocked fish; warm, low-oxygen pond water is unsuitable. The fish is: Choices: Rainbow trout | Bluegill | Largemouth bass | Channel catfish |
| Answer + why-feedback | Rainbow trout — Rainbow trout need cold water to grow well, so they are stocked into cold water below dams. |
| Taught concepts | rainbow-trout, coldwater-fish |
| Official source | USFWS, arizona rainbow trout stocking restarts willow beach national fish hatchery, https://www.fws.gov/story/2017-01/arizona-rainbow-trout-stocking-restarts-willow-beach-national-fish-hatchery |
| ID/measurement? | yes (2 reviewers) |
| contentHash | 3083981b6be427d7ca18b79bfb4f734f12f37791bf5bb6aef36e8f84b54c2709 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:fish:6

Options: Spawning gravel | Flow/depth refugia | Barriers | Recharge zones only

| Field | Value |
|---|---|
| id / tier / band | water-watershed:fish:6 / field-ready / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | During late-summer low flow, large fish concentrate in deep pools while gravel riffles are used by spawning lithophilic fish and sprawling macroinvertebrates. The pools function mainly as: Choices: Spawning gravel | Flow/depth refugia | Barriers | Recharge zones only |
| Answer + why-feedback | Flow/depth refugia — Deep, slow pools are refuges where big fish ride out low flow; clean gravel riffles are where gravel-spawning fish lay eggs. |
| Taught concepts | pool-refugia, low-flow, lithophilic-spawning |
| Official source | EPA, physical habitat, https://www.epa.gov/caddis/physical-habitat |
| ID/measurement? | yes (2 reviewers) |
| contentHash | 399e33392f465c2ffcb9f17581b56f3af63c67c765b298a53012aab08665829e |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:fish:7

Options: They make water too clear for all fish to find food or shelter | They increase sandbars | Dams block spawning runs and strand drifting larvae | They stop evaporation

| Field | Value |
|---|---|
| id / tier / band | water-watershed:fish:7 / field-ready / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | Why do dams especially harm pallid sturgeon reproduction? Choices: They make water too clear for all fish to find food or shelter | They increase sandbars | Dams block spawning runs and strand drifting larvae | They stop evaporation |
| Answer + why-feedback | Dams block spawning runs and strand drifting larvae — Dams block fish from spawning and feeding grounds, and drifting larvae may never reach safe nursery water. |
| Taught concepts | connectivity, migration-barrier, larval-drift |
| Official source | USFWS, Fish Need to Move Pallid sturgeon, https://www.fws.gov/sites/default/files/documents/Fish-Need-to-Move-Pallid-sturgeon.pdf |
| ID/measurement? | yes (2 reviewers) |
| contentHash | f324d21270ca3e615c00e02ee32374481b393b05f8205af2b2e5564ee5e97e18 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:fish:8

Options: Higher diversity and faster recovery | No effect if chemistry is acceptable on the day of sampling | More EPT taxa | Uniform habitat lowers diversity and recovery potential

| Field | Value |
|---|---|
| id / tier / band | water-watershed:fish:8 / master / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | Reach assessment: channelised, uniform depth, embedded substrate, no snags/undercut banks/cover. Predicted biological effect? Choices: Higher diversity and faster recovery | No effect if chemistry is acceptable on the day of sampling | More EPT taxa | Uniform habitat lowers diversity and recovery potential |
| Answer + why-feedback | Uniform habitat lowers diversity and recovery potential — When cover — logs, plants, varied banks — disappears, habitat becomes all the same and fewer kinds of animals can live there. |
| Taught concepts | habitat-complexity, cover, recovery |
| Official source | EPA, ch05b, https://archive.epa.gov/water/archive/web/html/ch05b.html |
| ID/measurement? | yes (2 reviewers) |
| contentHash | e7725c6370fa1e69433d68d4bcf858494522789669bd7874e0cacca3a6be6b5b |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

## Topic: water:pollution-ogallala — Pollution, runoff, Ogallala

- Lesson: water-lesson-6 · tier counts beginner 3 · explorer 4 · field-ready 3 · master 2
- What this lesson covers: point-vs-nonpoint, cwa-definitions, eutrophication, nutrient-pollution, ogallala, high-plains-aquifer, recharge-rate, dune-sand, spatial-variability, cover-crops, bmp, nutrient-loss, particulate-phosphorus, sediment-attached-pollutants, groundwater-depletion, saturated-thickness, irrigation, nutrient-management, 4r, nonpoint-source, runoff, conductivity, turbidity, riparian-buffer, recharge
- Vocabulary: nonpoint source — diffuse pollution from land runoff; recharge — water refilling an aquifer; saturated thickness — water-filled aquifer thickness
- Guided practice worked example: Worked example: A storm crosses a bare field. Rain that cannot soak in runs off, carrying soil — and most inorganic phosphorus rides attached to those soil particles. A grass buffer strip slows the runoff, drops the soil, and cuts the phosphorus load with it.
- Guided practice try with hints: Now you try: Two farms get the same storm: one bare, one under cover crops. Which sends more sediment to the creek, and what else rides along with that sediment? Hint: follow the soil particles. Is the field's runoff a point source or nonpoint pollution?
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
| Answer + why-feedback | Point source — A point source is pollution from one clear, single outlet, like a pipe. |
| Taught concepts | point-vs-nonpoint, cwa-definitions |
| Official source | EPA, npdes permit basics, https://www.epa.gov/npdes/npdes-permit-basics |
| ID/measurement? | no |
| contentHash | c835ca13ecf1be9bfdcbc43c4776182b39ff0c94e8df1f2ab91e8b7ee0aa7743 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:pollution-ogallala:2

Options: Higher DO permanently because algae add oxygen day and night without pause | Eutrophication: algal growth, then oxygen depletion as algae die/decay | Lower pH to 0 | Freezing

| Field | Value |
|---|---|
| id / tier / band | water-watershed:pollution-ogallala:2 / beginner / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | Excess nitrogen and phosphorus washing into a lake most directly risk: Choices: Higher DO permanently because algae add oxygen day and night without pause | Eutrophication: algal growth, then oxygen depletion as algae die/decay | Lower pH to 0 | Freezing |
| Answer + why-feedback | Eutrophication: algal growth, then oxygen depletion as algae die/decay — Too much nitrogen and phosphorus feeds algal blooms; when algae decay, oxygen crashes and water turns murky — that chain is eutrophication. |
| Taught concepts | eutrophication, nutrient-pollution |
| Official source | EPA, n steps online overview, https://www.epa.gov/n-steps-online/n-steps-online-overview |
| ID/measurement? | no |
| contentHash | ab7c74f27ae5ce62ac9543f6cf4ec19a28a72e9285c0d5182aeb111ce48ebf0b |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:pollution-ogallala:3

Options: Floridan aquifer | Great Lakes aquifer | High Plains aquifer | Rio Grande alluvium only

| Field | Value |
|---|---|
| id / tier / band | water-watershed:pollution-ogallala:3 / beginner / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | Nebraska's Ogallala is part of which larger aquifer system, underlying parts of eight states and composed mainly of sand/gravel with silt/clay? Choices: Floridan aquifer | Great Lakes aquifer | High Plains aquifer | Rio Grande alluvium only |
| Answer + why-feedback | High Plains aquifer — The High Plains aquifer lies under about 175,000 square miles in 8 states including Nebraska, and the Ogallala Formation is most of it. |
| Taught concepts | ogallala, high-plains-aquifer |
| Official source | USGS, nawqa high plains regional groundwater study, https://www.usgs.gov/centers/colorado-water-science-center/science/nawqa-high-plains-regional-groundwater-study |
| ID/measurement? | no |
| contentHash | dc7350549976b3aff3f41d1b76effc4b6dfbc3155f6e63042244faa7e36bee17 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:pollution-ogallala:4

Options: 0.06 in/yr | 0.6 in/yr | 60 in/yr | 6 in/yr

| Field | Value |
|---|---|
| id / tier / band | water-watershed:pollution-ogallala:4 / explorer / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | Recharge to the High Plains aquifer comes principally from precipitation, but rates vary hugely. USGS estimates range from 0.024 in/yr in parts of Texas to about ___ in dune-sand areas of Kansas/Nebraska. Choices: 0.06 in/yr | 0.6 in/yr | 60 in/yr | 6 in/yr |
| Answer + why-feedback | 6 in/yr — Recharge into the High Plains aquifer ranges from 0.024 to 6 inches a year, fastest where dune sand lets rain soak in. |
| Taught concepts | recharge-rate, dune-sand, spatial-variability |
| Official source | USGS, nawqa high plains regional groundwater study, https://www.usgs.gov/centers/colorado-water-science-center/science/nawqa-high-plains-regional-groundwater-study |
| ID/measurement? | no |
| contentHash | 5b8b968b6d5c8512714ffc8d4159b5057bed40fea045a991eaff08a77dcfbe77 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:pollution-ogallala:5

Options: Less erosion and nutrient loss under seasonal cover | Increasing bare soil | Pumping groundwater faster | Replacing buffers in all cases along every field edge

| Field | Value |
|---|---|
| id / tier / band | water-watershed:pollution-ogallala:5 / explorer / 10-18 |
| Plate | cover-crops.webp · alt: A living blanket over bare ground · 75166 bytes |
| Question + choices | Planting a cover crop after harvest mainly helps water quality by: Choices: Less erosion and nutrient loss under seasonal cover | Increasing bare soil | Pumping groundwater faster | Replacing buffers in all cases along every field edge |
| Answer + why-feedback | Less erosion and nutrient loss under seasonal cover — Cover crops reduce soil erosion, improve soil health and reduce nutrient loss. |
| Taught concepts | cover-crops, bmp, nutrient-loss |
| Official source | USDA NRCS, WaterQualityPractices, https://www.nrcs.usda.gov/sites/default/files/2022-10/WaterQualityPractices.pdf |
| ID/measurement? | no |
| contentHash | 92b3d007f5ca9fb2af5ef88b5c3725e19f2fba25a7089d2b31ddc19a11ac1ef0 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:pollution-ogallala:6

Options: Phosphorus is a gas that escapes from fields into the open air above | Most inorganic phosphorus rides attached to soil particles | Phosphorus dissolves only in groundwater | Sediment creates phosphorus

| Field | Value |
|---|---|
| id / tier / band | water-watershed:pollution-ogallala:6 / field-ready / 10-18 |
| Plate | riparian-buffer.webp · alt: Muddy runoff leaving a field · 71802 bytes |
| Question + choices | Why does controlling sediment erosion also cut much inorganic phosphorus loading? Choices: Phosphorus is a gas that escapes from fields into the open air above | Most inorganic phosphorus rides attached to soil particles | Phosphorus dissolves only in groundwater | Sediment creates phosphorus |
| Answer + why-feedback | Most inorganic phosphorus rides attached to soil particles — Nearly 90 percent of inorganic phosphorus rides attached to soil particles — stopping sediment stops most of that phosphorus too. |
| Taught concepts | particulate-phosphorus, sediment-attached-pollutants |
| Official source | USDA NRCS, idpmstn7248, https://www.nrcs.usda.gov/plantmaterials/idpmstn7248.pdf |
| ID/measurement? | no |
| contentHash | adaf9aceb3d33d005a91f771e0b95a0cd29d25769d6539ba0939d4df9583dea2 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:pollution-ogallala:7

Options: 1.5 feet | 15 feet | 150 feet | 1,500 feet

| Field | Value |
|---|---|
| id / tier / band | water-watershed:pollution-ogallala:7 / field-ready / 10-18 |
| Plate | ogallala-irrigation.webp · alt: Irrigation pumps over deep wells · 72524 bytes |
| Question + choices | Heavy irrigation pumping since the 1940s has, in some parts of the High Plains aquifer, caused water-level declines of nearly: Choices: 1.5 feet | 15 feet | 150 feet | 1,500 feet |
| Answer + why-feedback | 150 feet — Heavy pumping since the 1940s has dropped water levels by nearly 150 feet in some places; about 30 percent of US irrigation groundwater comes from the High Plains. |
| Taught concepts | groundwater-depletion, saturated-thickness, irrigation |
| Official source | USGS, nawqa high plains regional groundwater study, https://www.usgs.gov/centers/colorado-water-science-center/science/nawqa-high-plains-regional-groundwater-study |
| ID/measurement? | no |
| contentHash | 620e1e5b2149cc2965f8051c91acb9748fc8e2b5b509335b51865c75b73b16ff |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:pollution-ogallala:8

Options: Detention | NPDES permitting | Stream ordering | The 4R nutrient stewardship framework as described by NRCS

| Field | Value |
|---|---|
| id / tier / band | water-watershed:pollution-ogallala:8 / master / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | A nutrient-management plan that manages amount (rate), source, placement and timing of fertiliser is applying: Choices: Detention | NPDES permitting | Stream ordering | The 4R nutrient stewardship framework as described by NRCS |
| Answer + why-feedback | The 4R nutrient stewardship framework as described by NRCS — Managing rate, source, placement and timing reduces unused nutrient loss. |
| Taught concepts | nutrient-management, 4r, bmp |
| Official source | USDA NRCS, WaterQualityPractices, https://www.nrcs.usda.gov/sites/default/files/2022-10/WaterQualityPractices.pdf |
| ID/measurement? | no |
| contentHash | 4057f4cee4809cc10648720321c8258fca1ea8cf993e3b61ce3ba3baba966e7b |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:detective:field

| Field | Value |
|---|---|
| id / tier / band | water-watershed:detective:field / explorer / 10-18 |
| Plate | detective-field.webp · alt: Clear creek water rushing over mossy rocks, a stonefly nymph on a stone · 56092 bytes |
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
- Guided practice worked example: Worked example: A creek fails its water-quality standards, so it goes on the impaired-waters list. A factory pipe discharging into it needs a permit that sets limits and requires monitoring — the list says what is wrong, the permit controls one source of it.
- Guided practice try with hints: Now you try: Your class samples the creek and sorts animals to order level in the field. A lab later uses microscopes to go to family level. Which survey is which, and why does the lab go finer? Hint: think about what eyes alone can tell apart.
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
| Answer + why-feedback | Section 303(d) impaired-waters list — The 303(d) list is the public list of impaired or threatened waters — those not meeting their standards. |
| Taught concepts | 303-d, impaired-waters, designated-uses |
| Official source | Nebraska DWEE, impaired waters and total maximum daily loads tmdls, https://dwee.nebraska.gov/aid/water-quality-planning/impaired-waters-and-total-maximum-daily-loads-tmdls |
| ID/measurement? | no |
| contentHash | c1f390b3649e641e6e146c003d843a8d8306c74e4a544c574754ced2c6e97b5b |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:monitoring-policy:2

Options: No permit if diluted | An NPDES permit with limits, monitoring and reporting | Only a fishing licence | A TMDL written by the discharger

| Field | Value |
|---|---|
| id / tier / band | water-watershed:monitoring-policy:2 / beginner / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | Discharging pollutants from a point source to US waters generally requires: Choices: No permit if diluted | An NPDES permit with limits, monitoring and reporting | Only a fishing licence | A TMDL written by the discharger |
| Answer + why-feedback | An NPDES permit with limits, monitoring and reporting — Point-source discharge needs a permit setting limits and requiring monitoring; permits run at most 5 years. |
| Taught concepts | npdes, point-source-permit |
| Official source | EPA, npdes permit basics, https://www.epa.gov/npdes/npdes-permit-basics |
| ID/measurement? | no |
| contentHash | 7b284a0b1540a0dd688c7c18b7e04efa256a9aa9818de8082db3744a7be0768d |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:monitoring-policy:3

Options: Family; order | Species; genus | Order; family | Phylum; class only

| Field | Value |
|---|---|
| id / tier / band | water-watershed:monitoring-policy:3 / beginner / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | In volunteer biosurveys, field ID is usually to ___ level, while intensive lab work with microscopes goes to ___ level. Choices: Family; order | Species; genus | Order; family | Phylum; class only |
| Answer + why-feedback | Order; family — Field biosurveys sort animals to order level on the bank; lab work with microscopes goes finer, to family level. |
| Taught concepts | taxonomic-resolution, biosurvey-methods |
| Official source | EPA, vms40, https://archive.epa.gov/water/archive/web/html/vms40.html |
| ID/measurement? | no |
| contentHash | ef383eb0958c23134ef583cc43cf371c7f47101bd4054475140cd7abf06221b3 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:monitoring-policy:4

Options: A fishing limit | A dam design | A groundwater pumping cap only | Calculation of maximum pollutant amount the waterbody can receive and still achieve water-quality goals

| Field | Value |
|---|---|
| id / tier / band | water-watershed:monitoring-policy:4 / explorer / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | A TMDL for an impaired Nebraska lake is best defined as: Choices: A fishing limit | A dam design | A groundwater pumping cap only | Calculation of maximum pollutant amount the waterbody can receive and still achieve water-quality goals |
| Answer + why-feedback | Calculation of maximum pollutant amount the waterbody can receive and still achieve water-quality goals — A Total Maximum Daily Load is the most of a pollutant a waterbody can receive each day and still meet its goals. |
| Taught concepts | tmdl, load-allocation |
| Official source | Nebraska DWEE, impaired waters and total maximum daily loads tmdls, https://dwee.nebraska.gov/aid/water-quality-planning/impaired-waters-and-total-maximum-daily-loads-tmdls |
| ID/measurement? | no |
| contentHash | 7f401ba8f7aa11c840215937b2e668789a15a062680161cfcbbe54be69de2bd2 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:monitoring-policy:5

Options: 303(d) impaired list + 305(b) water-quality report | NPDES permits + fishing regulations | Ogallala levels + crop yields | Wetland permits + highway plans

| Field | Value |
|---|---|
| id / tier / band | water-watershed:monitoring-policy:5 / explorer / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | Nebraska's biennial Integrated Report combines: Choices: 303(d) impaired list + 305(b) water-quality report | NPDES permits + fishing regulations | Ogallala levels + crop yields | Wetland permits + highway plans |
| Answer + why-feedback | 303(d) impaired list + 305(b) water-quality report — The Integrated Report combines the impaired-waters list with the statewide report; its most serious category is the 303(d) list itself. |
| Taught concepts | integrated-report, 305-b, 303-d |
| Official source | Nebraska DWEE, impaired waters and total maximum daily loads tmdls, https://dwee.nebraska.gov/aid/water-quality-planning/impaired-waters-and-total-maximum-daily-loads-tmdls |
| ID/measurement? | no |
| contentHash | 2cdab5252558dd2953b76af45f2f833921af8899fd83e9dc3c65ad55a2f6a460 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:monitoring-policy:6

Options: One grab only | Three samples composited | Ten samples kept separate always | No sample; visual only

| Field | Value |
|---|---|
| id / tier / band | water-watershed:monitoring-policy:6 / field-ready / 10-18 |
| Plate | macro-kicknet.webp · alt: Net sweeps through rocky shallows · 73974 bytes |
| Question + choices | Sampling a rocky-bottom stream for a Streamside Biosurvey, EPA guidance describes compositing how many samples into one before ID? Choices: One grab only | Three samples composited | Ten samples kept separate always | No sample; visual only |
| Answer + why-feedback | Three samples composited — In rocky-bottom streams, composite three samples into one before identifying. |
| Taught concepts | sampling-design, composite-sample, kick-net |
| Official source | EPA, vms42, https://archive.epa.gov/water/archive/web/html/vms42.html |
| ID/measurement? | no |
| contentHash | da42f1c815bc4ebb729dc921cfb0599e8139bfb9474a7bfd240f2fade4c73834 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:monitoring-policy:7

Options: Only drinking water | Only navigation | Human recreation, agricultural water supply, and maintaining healthy aquatic life (among others) | Only irrigation

| Field | Value |
|---|---|
| id / tier / band | water-watershed:monitoring-policy:7 / field-ready / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | Nebraska beneficial/designated uses that impairment is judged against include: Choices: Only drinking water | Only navigation | Human recreation, agricultural water supply, and maintaining healthy aquatic life (among others) | Only irrigation |
| Answer + why-feedback | Human recreation, agricultural water supply, and maintaining healthy aquatic life (among others) — Recreation, farm water supply and aquatic life are designated uses a Nebraska waterbody can be protected for. |
| Taught concepts | designated-uses, beneficial-uses, nebraska |
| Official source | EPA, 79a819490852ee63852579e2006b0466, https://www.epa.gov/archive/epapages/newsroom_archive/newsreleases/79a819490852ee63852579e2006b0466.html |
| ID/measurement? | no |
| contentHash | 90bfd4dcbe8e44f9cff6b6a756f4ac24fc7900a563aea7d12f4c1db198766681 |
| Verdict | UNVERIFIED (beta-eligible under owner waiver; not human-verified) |

### water-watershed:monitoring-policy:8

Options: Bugs are always right | Chemistry is never useful for judging a creek or a lake | DO cannot be measured | They live in the water and integrate stress over time

| Field | Value |
|---|---|
| id / tier / band | water-watershed:monitoring-policy:8 / master / 10-18 |
| Plate | none — generic creek scene owed bespoke plate |
| Question + choices | One midday chemistry grab sample looks fine, but macroinvertebrate community is tolerant-dominated. Why trust the biology as a warning? Choices: Bugs are always right | Chemistry is never useful for judging a creek or a lake | DO cannot be measured | They live in the water and integrate stress over time |
| Answer + why-feedback | They live in the water and integrate stress over time — These animals are good indicators: they live in the water, cannot escape pollution, differ in tolerance, and show months of effects, not one moment. |
| Taught concepts | bioindicators, temporal-integration, snapshot-vs-chronic |
| Official source | EPA, vms40, https://archive.epa.gov/water/archive/web/html/vms40.html |
| ID/measurement? | no |
| contentHash | fe15444dbdd55b8d136259c5c46f020d488e520ab8d80d9c43cbcde51f78c66c |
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
