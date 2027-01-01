import type { SoilLesson } from "./types.ts";

/** Teach-first lessons: one per topic, shown before any quiz.
 * story/demo/teach/workedExample are the narrated paragraphs
 * (recorded af_heart, captions word-for-word); shortTake is the
 * plain-language quick version, deepDive and masterNote are
 * lesson-only reading that raises the ceiling without touching
 * the recorded narration. */
export const SOIL_LESSONS: SoilLesson[] = [
  {
    "topicId": "soil:formation-horizons",
    "title": "Soil formation & horizons",
    "covers": [
      {
        "concept": "formation-factors",
        "label": "the five things that make soil"
      },
      {
        "concept": "horizon-order",
        "label": "layers O A E B C R top to bottom"
      },
      {
        "concept": "topsoil-subsoil",
        "label": "topsoil vs subsoil"
      },
      {
        "concept": "parent-material",
        "label": "parent material and bedrock"
      },
      {
        "concept": "landscape-position",
        "label": "hilltop vs low spot soils"
      },
      {
        "concept": "profile-reading",
        "label": "reading a whole profile"
      },
      {
        "concept": "soil-orders",
        "label": "twelve soil orders, like Mollisols"
      }
    ],
    "story": "At a Nebraska prairie pit, the soil scientist brushes the pit wall clean. Bands of color appear like stripes on a layer cake, and the child explorer asks who stacked them.",
    "demo": "The expert points top to bottom, naming each band and what washed down or gathered there; the child predicts the next band before it is revealed.",
    "teach": [
      "Five helpers make soil over time: climate (rain and temperature), living things (roots, worms, microbes), land shape (steep or flat, hilltop or hollow), parent material (the rock or sediment it starts from), and time itself. Change any helper and the soil changes.",
      "Horizons stack top to bottom. O is fresh leaves and litter. A is dark topsoil, rich in decayed plant material, where most roots feed. E is a pale washed band where water carried color and minerals down and out. B is the browner, denser gathering band where washed-down clay and minerals collect. C is broken parent material, little changed. R is solid bedrock.",
      "Topsoil (A) is dark and crumbly; subsoil (B) is usually browner, denser, and holds less decayed matter. A hilltop crest sheds water, so its soil is usually thinner and drier; a hollow collects water and washed-down material, so its soil is usually thicker and wetter. Reading a profile means telling the whole story: how deep, which bands are present or missing, and where material gathered."
    ],
    "vocabulary": [
      {
        "term": "horizon",
        "plain": "one layer band in the ground"
      },
      {
        "term": "parent material",
        "plain": "the broken rock or sediment soil formed from"
      },
      {
        "term": "profile",
        "plain": "the whole stack of layers in a pit"
      }
    ],
    "workedExample": "Worked example: a dark crumbly band over a browner dense band tells you topsoil sits over subsoil, before you name any letters.",
    "guidedPractice": {
      "prompt": "A pit shows dark topsoil, then a browner dense band, then broken rock. Name the three letters in order.",
      "hint": "Topsoil first, gathering band second, broken rock third.",
      "answer": "A, B, C",
      "choices": [
        "O, B, C",
        "A, B, C",
        "A, E, R",
        "B, C, R"
      ]
    },
    "source": {
      "agency": "USDA NRCS",
      "title": "New Hampshire Soils Handbook",
      "url": "https://efotg.sc.egov.usda.gov/references/public/NH/Soil_handbook_Final_Version.pdf"
    },
    "shortTake": [
      "Soil forms slowly. Five helpers shape it.",
      "Layers stack from O at the top to R rock.",
      "Not every soil has every layer."
    ],
    "deepDive": {
      "title": "Go deeper: soil orders",
      "paragraphs": [
        "Scientists sort all soils into twelve soil orders, the broadest level of Soil Taxonomy. The order name sums up how the soil formed and how developed its profile is; it is not a grade or a ranking.",
        "Mollisols are the deep, dark grassland soils of the Great Plains, with a thick dark surface layer. Entisols are young soils with little profile development, often on fresh sediment. Vertisols are clay soils that shrink and swell as they dry and wet. Histosols form mostly from organic material in wet places.",
        "Reading a pit therefore answers two questions: which horizons are present, and which order that pattern points to. A thick dark A over a developed B on a prairie points toward a Mollisol; fresh layered sediment with no B points toward an Entisol."
      ]
    },
    "masterNote": "Horizon letters record processes, not just position. An E horizon records eluviation, where material washed out. A B horizon records illuviation or alteration in place. Parent material and drainage can imitate development, though. So classification weighs diagnostic horizons against climate and landscape, rather than trusting color alone.",
    "moreWords": [
      {
        "term": "soil order",
        "plain": "the broadest soil group, one of twelve"
      }
    ]
  },
  {
    "topicId": "soil:texture-feel",
    "title": "Texture & feel",
    "covers": [
      {
        "concept": "particle-sizes",
        "label": "sand silt clay sizes and feel"
      },
      {
        "concept": "ribbon-test",
        "label": "the ribbon test by feel"
      },
      {
        "concept": "triangle-reading",
        "label": "reading the texture triangle"
      },
      {
        "concept": "parts-sum",
        "label": "the three parts add to 100"
      },
      {
        "concept": "texture-class",
        "label": "naming a texture class"
      },
      {
        "concept": "feel-vs-lab",
        "label": "feel estimate vs lab measure"
      }
    ],
    "story": "Three jars, three pinches. One crunches gritty, one dusts smooth, one sticks — and the child must name each before the labels turn around.",
    "demo": "Moisten, roll a ball, squeeze a ribbon between thumb and finger; longer ribbon means more clay. Then plot the mix on the triangle.",
    "teach": [
      "Texture is the mix of three particle sizes. Sand is biggest and feels gritty; a gritty pinch that will not form a ball is mostly sand. Silt is middle-sized and feels smooth like flour, making only a short flaky ribbon. Clay is smallest, feels sticky, and makes a long ribbon.",
      "The ribbon test: moisten soil, roll a ball, then squeeze a ribbon between thumb and finger. Longer, stickier ribbon means more clay; no ball at all means mostly sand. The three parts always add to 100 percent, so if two parts are known, the third is what remains.",
      "The texture triangle names the class where the three percentages meet: balanced mixes are loam, clay-rich mixes lean clay loam, sand-rich mixes lean sandy loam. Feel is a fast estimate; a lab measures the parts exactly, so big decisions check feel against lab counts."
    ],
    "vocabulary": [
      {
        "term": "texture",
        "plain": "how much sand, silt and clay a soil holds"
      },
      {
        "term": "ribbon",
        "plain": "a squeezed strip of moist soil"
      },
      {
        "term": "loam",
        "plain": "a balanced mix of the three parts"
      }
    ],
    "workedExample": "Worked example: a mix that is mostly sand with a little clay meets on the sandy side of the triangle, far from the clay corner.",
    "guidedPractice": {
      "prompt": "A pinch crunches gritty and falls apart instead of balling. Is it mostly sand, silt, or clay?",
      "hint": "Grit plus no ball is the sand signal.",
      "answer": "Sand",
      "choices": [
        "Sand",
        "Silt",
        "Clay",
        "Loam"
      ]
    },
    "source": {
      "agency": "USDA NRCS",
      "title": "Soil Survey Manual, Agriculture Handbook 18",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-09/Soil-Survey-Manual.pdf"
    },
    "shortTake": [
      "Sand feels gritty. Silt feels smooth. Clay sticks.",
      "A long ribbon means more clay.",
      "Sand, silt, and clay add to 100 percent."
    ],
    "deepDive": {
      "title": "Go deeper: why particle size matters",
      "paragraphs": [
        "Sand grains run from 2.0 to 0.05 millimeters, silt from 0.05 to 0.002 millimeters, and clay is smaller than 0.002 millimeters. The size gaps are huge, so a pinch of clay holds far more particles than a pinch of sand.",
        "More, smaller particles mean more surface area. That surface is where water films cling and where nutrient ions are held, which is why clayey soils usually hold more water and nutrients than sandy soils, and why they drain more slowly.",
        "Feel estimates the mix in the field. A lab separates and weighs the three fractions, so a boundary case on the triangle is settled by measured percentages rather than by fingers."
      ]
    },
    "masterNote": "Texture is a ratio rather than a recipe, because the three fractions must close to one hundred percent. Every class boundary on the triangle is therefore a trade-off between fractions. Surface area scales inversely with particle size. Small shifts in clay percentage consequently change water retention, workability, and nutrient holding disproportionately.",
    "moreWords": []
  },
  {
    "topicId": "soil:structure-color-drainage",
    "title": "Structure, color & drainage",
    "covers": [
      {
        "concept": "structure-peds",
        "label": "crumbs blocks and plates: soil structure"
      },
      {
        "concept": "munsell",
        "label": "Munsell hue value chroma"
      },
      {
        "concept": "color-clues",
        "label": "what color says about wetness and matter"
      },
      {
        "concept": "drainage-classes",
        "label": "drainage classes wet to dry"
      },
      {
        "concept": "permeability",
        "label": "how fast water moves through"
      },
      {
        "concept": "mottles",
        "label": "rusty and gray mottles"
      }
    ],
    "story": "Two pits side by side: one bright and crumbly, one gray with rusty spots. Same rain, very different stories — color is the witness.",
    "demo": "Match a moist clod to a color chart, read hue value chroma aloud, then pour water and time how fast each pit drinks.",
    "teach": [
      "Structure is how soil bits clump. Soft round crumbs are granular structure and let roots and water move easily. Blocks and flat plates are other shapes. Compaction crushes the pores between crumbs, so water and roots move poorly.",
      "Munsell color codes read hue, value, chroma: hue is the color family, value is how dark or light, chroma is how strong the color is. Very dark topsoil usually signals plenty of decayed plant material. Gray colors deep down mean the soil stays wet and short of air for long spells. Rusty mottles in a gray layer mean the water level rises and falls there during the year.",
      "Drainage class says how wet soil stays naturally, from poorly drained (wettest) through moderately well drained to excessively drained (driest). Permeability is how fast water moves through: clay layers have low permeability and let water through slowly; sandy layers let it rush. Shallow gray, rusty mottles, and seeping water together call for somewhat poorly to poorly drained."
    ],
    "vocabulary": [
      {
        "term": "structure",
        "plain": "how soil bits clump into crumbs or blocks"
      },
      {
        "term": "Munsell",
        "plain": "a color code: hue, value, chroma"
      },
      {
        "term": "drainage class",
        "plain": "how wet a soil stays in its natural state"
      }
    ],
    "workedExample": "Worked example: in a code like 5YR 4/6, the middle number tells lightness and the last tells color strength.",
    "guidedPractice": {
      "prompt": "In 7.5YR 5/6, which number tells lightness?",
      "hint": "Value sits before the slash.",
      "answer": "5, the value",
      "choices": [
        "7.5YR, the hue",
        "5, the value",
        "6, the chroma",
        "The depth in inches"
      ]
    },
    "source": {
      "agency": "USDA NRCS",
      "title": "Basic Soils curriculum (drainage, depth, interpretations)",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-10/Basic_Soils_AK_Curriculm%20-%20UPDATED.pdf"
    },
    "shortTake": [
      "Crumbs let roots and water move.",
      "Color is a clue. Gray often means wet.",
      "Munsell reads hue, value, then chroma."
    ],
    "deepDive": {
      "title": "Go deeper: reading color and structure together",
      "paragraphs": [
        "Munsell color is read on a moist sample: hue names the color family, value says how dark or light it is, and chroma says how strong the color is. A low value usually means more organic matter; a low chroma deep in the profile often means iron was stripped away during long wet periods.",
        "Rusty mottles inside a gray layer are redoximorphic features: iron oxidized where air entered and was reduced where water sat. Their depth marks where the water table rises and falls during the year.",
        "Structure controls the pores between aggregates. Granular crumbs keep macropores open for drainage and roots, while compaction or platy structure closes them, so the same texture can drain very differently."
      ]
    },
    "masterNote": "Color, mottling, and structure are independent witnesses. They should converge before a drainage class is assigned. Inherited gray parent material can imitate wetness. Drainage class is therefore an inference about seasonal water-table behavior. The depth and abundance of redoximorphic features defend it.",
    "moreWords": [
      {
        "term": "mottles",
        "plain": "rusty and gray spots from wetting and drying"
      }
    ]
  },
  {
    "topicId": "soil:ph-nutrients-fertility",
    "title": "pH, nutrients & fertility",
    "covers": [
      {
        "concept": "ph-scale",
        "label": "the pH scale acid to basic"
      },
      {
        "concept": "ph-steps",
        "label": "each pH step is ten times"
      },
      {
        "concept": "lime",
        "label": "lime lifts acid soil"
      },
      {
        "concept": "nutrients",
        "label": "plants need more than water"
      },
      {
        "concept": "organic-matter",
        "label": "dark matter feeds fertility"
      },
      {
        "concept": "soil-health-basics",
        "label": "healthy soil basics: cover and roots"
      },
      {
        "concept": "npk-nutrients",
        "label": "nitrogen, phosphorus, potassium (N-P-K)"
      },
      {
        "concept": "nitrogen-cycle",
        "label": "the nitrogen cycle, fixation to leaching"
      },
      {
        "concept": "carbon-cycle",
        "label": "the carbon cycle and organic matter"
      },
      {
        "concept": "cation-exchange",
        "label": "CEC: clay and humus hold nutrients"
      }
    ],
    "story": "Two garden beds, same seeds. One thrives, one sulks yellow — a test strip and a pinch of dark crumbs explain why.",
    "demo": "Dip strips in two samples, compare colors to the scale, then show lime being spread on the acid bed.",
    "teach": [
      "pH measures acidity on a scale from 0 to 14. Below 7 is acid, 7 is neutral, above 7 is basic (alkaline), so a reading of 8 is basic. Each whole pH step is ten times more or less acid than the next, so two steps apart means a hundred times.",
      "Lime, a crushed rock spread on acid soil, lifts pH toward neutral. Strong acidity hurts many crops because some nutrients lock up and roots struggle to take them in. Organic matter, the dark decayed material, feeds soil life and holds water and nutrients for plants.",
      "Healthy soil keeps cover and living roots between crops: roots feed soil life and hold soil in place. Fixing acid, hungry soil starts with a test, then lime if needed, organic matter added, and feeding only as the test directs."
    ],
    "vocabulary": [
      {
        "term": "pH",
        "plain": "a 0 to 14 scale of acid to basic"
      },
      {
        "term": "lime",
        "plain": "crushed rock spread to lift pH"
      },
      {
        "term": "fertility",
        "plain": "how well soil feeds plants"
      }
    ],
    "workedExample": "Worked example: moving one step on the scale multiplies acidity by ten, every single step.",
    "guidedPractice": {
      "prompt": "A bed reads pH 5 and plants sulk. What is spread to lift it toward neutral?",
      "hint": "Crushed rock, not sand.",
      "answer": "Lime",
      "choices": [
        "Lime",
        "Gypsum",
        "Sand",
        "Sulfur"
      ]
    },
    "source": {
      "agency": "USDA NRCS",
      "title": "Soil Quality Agronomy Technical Note 8 (soil pH)",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2023-04/nrcs142p2_053252.pdf"
    },
    "shortTake": [
      "pH below 7 is acid. Above 7 is basic.",
      "Each pH step is ten times more acid.",
      "Lime lifts acid soil toward neutral."
    ],
    "deepDive": {
      "title": "Go deeper: N-P-K, the nitrogen and carbon cycles, and CEC",
      "paragraphs": [
        "Plants need nitrogen (N), phosphorus (P), and potassium (K) in the largest amounts. Nitrogen drives leafy growth, phosphorus supports roots, flowering, and seed, and potassium helps plants manage water and resist disease. A fertilizer label lists N, then phosphate (P2O5), then potash (K2O) as percentages, so the numbers are not pure P and K.",
        "In the nitrogen cycle, most nitrogen starts as inert N2 gas in air. Legume root bacteria and lightning fix some of it into forms plants can use; microbes mineralize organic nitrogen from residue and manure into ammonium, then nitrify it to nitrate. Nitrate moves easily with water and can leach below roots, and in saturated soil denitrifying bacteria return it to the air as gas.",
        "In the carbon cycle, plants pull carbon dioxide from air into roots and shoots. Residue and roots feed soil life, which respires much of that carbon back as carbon dioxide and leaves a smaller, steadier share as soil organic matter. Keeping cover and living roots keeps carbon flowing into the soil instead of leaving it bare.",
        "Cation exchange capacity (CEC) is the soil's nutrient pantry shelf: negatively charged sites on clay and humus hold positively charged ions such as potassium, calcium, magnesium, and ammonium, then trade them to roots. Sandy soil has few sites and a low CEC; clay and organic matter add sites and raise CEC. Nitrate is negatively charged, so CEC does not hold it, which is why nitrate leaches first."
      ]
    },
    "masterNote": "Feeding plants well is mostly about timing. As microbes break down carbon, they release nitrogen. Other microbes then turn held ammonium into nitrate. Nitrate moves easily with water, so it can be lost. Clay and humus hold positive nutrient ions. They do not hold negative ones. Fix acid soil first. Low pH changes nutrient supply, frees toxic aluminum, and slows microbes.",
    "moreWords": [
      {
        "term": "nitrogen (N)",
        "plain": "nutrient for leafy growth"
      },
      {
        "term": "phosphorus (P)",
        "plain": "nutrient for roots and seed"
      },
      {
        "term": "potassium (K)",
        "plain": "nutrient for water balance and strength"
      },
      {
        "term": "cation exchange capacity (CEC)",
        "plain": "how many nutrient ions clay and humus can hold"
      },
      {
        "term": "nitrogen cycle",
        "plain": "how nitrogen moves between air, soil, and plants"
      },
      {
        "term": "carbon cycle",
        "plain": "how carbon moves between air, plants, and soil"
      }
    ]
  },
  {
    "topicId": "soil:erosion-conservation",
    "title": "Erosion & conservation",
    "covers": [
      {
        "concept": "erosion-types",
        "label": "sheet rill and gully erosion"
      },
      {
        "concept": "runoff-energy",
        "label": "fast water carries soil"
      },
      {
        "concept": "contour-terraces",
        "label": "contour rows and terraces"
      },
      {
        "concept": "cover-residue",
        "label": "cover and residue armor"
      },
      {
        "concept": "buffer-strips",
        "label": "grass buffers by streams"
      },
      {
        "concept": "conservation-prescription",
        "label": "prescribing a practice for a site"
      }
    ],
    "story": "A hard rain races down a bare slope, brown with soil. Across the fence, rows curve around the hill and the water stays clear.",
    "demo": "Pour water on bare, covered, and contour-row trays; watch which tray keeps its soil.",
    "teach": [
      "Erosion is soil carried away by water or wind. Sheet erosion is thin, even loss across a whole slope, easy to miss. Rills are small channels cut by running water; gullies are large channels, too big to cross with farm tools. Faster runoff carries far more soil, because carrying power grows fast as speed rises.",
      "Cover and residue armor the surface: leaves and stems absorb raindrop impact and slow runoff. Contour rows curve across a slope so water sinks in instead of racing down. Terraces are level steps built into a steep slope that hold water and soil on each step. A grass buffer strip by a stream slows muddy runoff and traps sediment before it reaches the water.",
      "A strong conservation plan matches the site: cover and contour rows on the slope above, a buffer at the creek below. Communities may help pay for buffers because cleaner water helps everyone downstream, not only the farmer."
    ],
    "vocabulary": [
      {
        "term": "erosion",
        "plain": "soil carried away by water or wind"
      },
      {
        "term": "runoff",
        "plain": "rain that flows over the surface"
      },
      {
        "term": "buffer",
        "plain": "a grass strip that slows muddy water"
      }
    ],
    "workedExample": "Worked example: level steps cut into a steep slope hold rain where it falls instead of letting it race.",
    "guidedPractice": {
      "prompt": "Muddy water runs straight to a creek. What strip slows it before the bank?",
      "hint": "Grass, planted on purpose.",
      "answer": "A buffer strip",
      "choices": [
        "A buffer strip",
        "A terrace",
        "Contour rows",
        "A cover crop"
      ]
    },
    "source": {
      "agency": "USDA NRCS",
      "title": "Conservation Practice Standard 330, Contour Farming",
      "url": "https://efotg.sc.egov.usda.gov/references/public/Ca/Pages_(25-48)_from_PracticeStandards-TGNotice94.pdf"
    },
    "shortTake": [
      "Bare soil washes away fast.",
      "Cover and contour rows slow the water.",
      "A grass buffer guards the creek."
    ],
    "deepDive": {
      "title": "Go deeper: how erosion grows",
      "paragraphs": [
        "Sheet erosion removes a thin, even layer and is easy to miss. As runoff concentrates, it cuts rills, small channels that tillage can still cross. Left alone, rills deepen into gullies that farm tools cannot cross and that drain the field like ditches.",
        "Erosion grows with slope length and steepness, with bare and smooth surfaces, and with intense rain. Cover absorbs raindrop impact, residue slows runoff, contour rows shorten the downhill run, terraces break one long slope into level steps, and buffers trap sediment before it reaches water.",
        "No single practice fits every site. A defensible plan layers practices along the flow path, from cover on the slope to a buffer at the stream, and states what each layer is expected to do."
      ]
    },
    "masterNote": "Sediment delivery is not the same as soil loss. Much eroded material settles again farther downslope. It reaches a stream only where the path stays connected. Good practice therefore targets detachment with protective cover. It also reduces transport capacity by shortening slopes and slowing runoff.",
    "moreWords": []
  },
  {
    "topicId": "soil:land-capability-use",
    "title": "Land capability & use",
    "covers": [
      {
        "concept": "capability-classes",
        "label": "capability classes 1 to 8 (I to VIII)"
      },
      {
        "concept": "subclass-letters",
        "label": "subclass letters e w s c"
      },
      {
        "concept": "limiting-factor",
        "label": "the limiting factor rules"
      },
      {
        "concept": "suitability",
        "label": "septic and building suitability"
      },
      {
        "concept": "prime-farmland",
        "label": "prime farmland idea"
      },
      {
        "concept": "land-use-decision",
        "label": "site, recommend, defend"
      },
      {
        "concept": "roman-classes",
        "label": "Roman numerals I to VIII for classes"
      }
    ],
    "story": "A family must place a garden, a house, and a septic field on one parcel. The soil map votes on every spot.",
    "demo": "Walk three sites with a capability map: flat deep loam, wet low clay, steep thin rock — and defend each placement.",
    "teach": [
      "Land capability classes run 1 to 8. Class 1 has the fewest limits for crops. Classes 5 to 7 have severe limits and suit pasture, rangeland, forest, or wildlife habitat better than row crops. Class 8 is best left for wildlife, recreation, watershed, and scenery.",
      "The limiting factor is the worst problem, and it sets how land can be used. Subclass letters name that problem: e means erosion is the main hazard, w means water in or on the soil limits the land, s means shallow or stony soil, c means climate limits.",
      "Suitability asks how well soil fits a planned use. A septic absorption field wants deep, moderately permeable, well-drained soil; wet shrink-swell clay in a flood-prone low spot is riskiest for a house foundation. Prime farmland is land best suited to crops with few limits. A good plan puts crops on the best class, buffers the wet spot, and keeps trees on the steep slope."
    ],
    "vocabulary": [
      {
        "term": "capability class",
        "plain": "how limited land is for crops, 1 best to 8"
      },
      {
        "term": "limiting factor",
        "plain": "the worst problem sets the limit"
      },
      {
        "term": "suitability",
        "plain": "how well soil fits a planned use"
      }
    ],
    "workedExample": "Worked example: a class with the letter s warns the soil is shallow or stony, whatever the number says.",
    "guidedPractice": {
      "prompt": "A site is class 6 (VI) with severe limits. Crops, or pasture and trees?",
      "hint": "Class 5 (V) has other limits; classes 6 (VI) and 7 (VII) are severe. All lean to perennial cover.",
      "answer": "Pasture and trees",
      "choices": [
        "Row crops every year",
        "Pasture and trees",
        "A septic field",
        "A house foundation"
      ]
    },
    "source": {
      "agency": "USDA NRCS",
      "title": "Land Capability Classification",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-11/Land_Judging_Handbook.pdf"
    },
    "shortTake": [
      "Classes run 1 (I) to 8 (VIII).",
      "A higher number means more limits.",
      "The worst problem sets the limit."
    ],
    "deepDive": {
      "title": "Go deeper: Roman numerals I to VIII",
      "paragraphs": [
        "Land capability classes are written with Arabic numbers 1 to 8 in newer reports and Roman numerals I to VIII in older ones: I, II, III, IV, V, VI, VII, VIII. Both mean the same thing, so Class 2 and Class II are one class, and 2e is also written IIe.",
        "Class I (1) has few limits. Classes II (2), III (3), and IV (4) have moderate, severe, and very severe limits that careful management can handle. Class V (5) has little erosion hazard but other limits, such as wetness or stones, and it never carries the e subclass. Classes VI (6) and VII (7) are generally unsuited to cultivation, and Class VIII (8) is left for wildlife, recreation, watershed, and scenery.",
        "The subclass letter names the dominant limit: e for erosion hazard, w for water in or on the soil, s for shallow, droughty, or stony soil, and c for climate. The number says how strong the limit is; the letter says what kind it is."
      ]
    },
    "masterNote": "Capability classification is an interpretive grouping, not a direct soil property. It collapses erosion risk, wetness, rooting depth, and climate into one limiting factor. That simplification helps planning, but it can hide compensating strengths. Site decisions should still check the underlying properties directly.",
    "moreWords": [
      {
        "term": "Class 2",
        "plain": "moderate limits; also written Class 2"
      }
    ]
  },
  {
    "topicId": "soil:survey-maps-site",
    "title": "Soil survey, maps & site evaluation",
    "covers": [
      {
        "concept": "soil-survey",
        "label": "what a soil survey is"
      },
      {
        "concept": "map-units",
        "label": "map units and symbols"
      },
      {
        "concept": "web-soil-survey",
        "label": "using Web Soil Survey"
      },
      {
        "concept": "site-evaluation",
        "label": "checking a site in the field"
      },
      {
        "concept": "soil-health-plan",
        "label": "a soil-health plan for a site"
      },
      {
        "concept": "policy-tradeoffs",
        "label": "policy trade-offs and defending a plan"
      }
    ],
    "story": "On screen, a farm lights up in colored patches. In the field, the child checks whether the map told the truth.",
    "demo": "Draw an area in Web Soil Survey, read its soils and ratings, then auger one spot to verify texture and wetness.",
    "teach": [
      "A soil survey is maps plus data describing soils across an area. One map unit is an area dominated by named soils, with data about them. Web Soil Survey, run by USDA NRCS, is where official soil maps and ratings for a site are looked up.",
      "Ratings warn before building: very limited for septic fields means unfavorable features, so plan a special design or choose a new site. Maps are county-scale, so at one exact spot a field check wins: an auger can check texture, color, wetness, and depth to limits on site.",
      "A soil-health plan for a compacted, bare, eroding field starts with cover, living roots, less disturbance, then retesting. Communities debate paving prime farmland because it is easiest to build on and hardest to replace. A strong site decision reads the survey, verifies in the field, then defends the plan with both."
    ],
    "vocabulary": [
      {
        "term": "soil survey",
        "plain": "mapped soils with data for each area"
      },
      {
        "term": "map unit",
        "plain": "one mapped kind of soil area"
      },
      {
        "term": "site evaluation",
        "plain": "field-checking soil before a decision"
      }
    ],
    "workedExample": "Worked example: a map unit rated somewhat limited for a garden means plan around the named problem.",
    "guidedPractice": {
      "prompt": "The map and the auger disagree at one spot. Which do you trust for that spot?",
      "hint": "Maps are county-scale; the hole is exact.",
      "answer": "The field check",
      "choices": [
        "The map rating",
        "The field check",
        "The county average",
        "The oldest survey"
      ]
    },
    "source": {
      "agency": "USDA NRCS",
      "title": "Web Soil Survey",
      "url": "https://websoilsurvey.nrcs.usda.gov/app/"
    },
    "shortTake": [
      "The map shows soil patches and ratings.",
      "A map unit can hold other soils too.",
      "Check the exact spot in the field."
    ],
    "deepDive": {
      "title": "Go deeper: map units and ratings",
      "paragraphs": [
        "A map unit is an area dominated by named soils, drawn at county scale. Smaller areas of different soil, called inclusions, sit inside it and are too small to draw separately, so the map cannot promise the exact soil at one shovel hole.",
        "Web Soil Survey ratings, such as not limited, somewhat limited, and very limited for septic absorption fields, summarize the named soils in the unit. They warn where special design or a different site is likely, but they are not a permit and they do not replace a field check.",
        "An auger check at the exact spot verifies texture, color, wetness, and depth to a restrictive layer. When the auger and the map disagree at that spot, the field evidence governs that spot, and the plan should say so."
      ]
    },
    "masterNote": "Survey interpretations inherit the scale of mapping. Component percentages describe the map unit, not one exact point. A very limited rating can still contain a usable inclusion. A favorable rating can contain a limiting one. Professionals therefore treat the rating as a prior probability, then update it with onsite evidence.",
    "moreWords": [
      {
        "term": "inclusions",
        "plain": "small areas of different soil inside a map unit"
      }
    ]
  }
];
