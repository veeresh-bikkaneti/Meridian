/** Teach-first lessons + topic extras (story, flow, film hook,
 * narration blocks). Lesson objects match schema v1; extras stay
 * in this sidecar so frozen lesson records carry no extra fields. */
import type { Lesson } from "../../kit/lesson-schema.ts";
export type StationLesson = Lesson;
export interface TopicExtra {
  topicId: string; slug: string; title: string;
  covers: { concept: string; label: string }[];
  story: string; demo: string; recap: string; guidedAnswer: string;
  mini: Record<"explorer" | "field-ready" | "master", string>;
  flow: { title: string; caption: string }[];
  film: { hook: string; discover: string; tryIt: string; pausePredict: string; pauseIdentify: string };
  narration: string[];
}
export const CURRENT_ISSUE_LESSONS: StationLesson[] = [
  {
    "id": "current-issue:healthy-soil:lesson",
    "station": "current-issue",
    "topicId": "current-issue:healthy-soil",
    "title": "What healthy soil is",
    "covers": [
      "soil-structure",
      "organic-matter",
      "water-holding",
      "air-in-soil",
      "roots-and-growth"
    ],
    "vocabulary": [
      {
        "conceptId": "organic-matter",
        "term": "organic matter",
        "plainMeaning": "dark, crumbly bits left from plants and animals that once lived"
      },
      {
        "conceptId": "soil-structure",
        "term": "soil structure",
        "plainMeaning": "the way soil bits stick together into small crumbs"
      },
      {
        "conceptId": "water-holding",
        "term": "water holding",
        "plainMeaning": "how well soil keeps water for plants to drink later"
      }
    ],
    "guidedPractice": {
      "workedExample": "A bed feels soft, looks dark, and crumbs break apart in your hand. Those clues point to good structure and organic matter, so roots and water can move well.",
      "tryWithHints": "You pick up soil that is dark, soft, and crumbly. What is one good clue about it? Hint: Think about what dark crumbs tell you about old plant bits."
    },
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED"
  },
  {
    "id": "current-issue:living-soil:lesson",
    "station": "current-issue",
    "topicId": "current-issue:living-soil",
    "title": "Soil is alive",
    "covers": [
      "microbes",
      "earthworms",
      "fungi",
      "decomposition",
      "soil-food-web"
    ],
    "vocabulary": [
      {
        "conceptId": "microbes",
        "term": "microbes",
        "plainMeaning": "living things so tiny you need a microscope to see them"
      },
      {
        "conceptId": "fungi",
        "term": "fungi",
        "plainMeaning": "living threads, like mushroom kin, that grow through soil"
      },
      {
        "conceptId": "decomposition",
        "term": "decomposition",
        "plainMeaning": "the slow breaking down of dead leaves and roots"
      }
    ],
    "guidedPractice": {
      "workedExample": "Leaves vanish from a garden corner over time and the soil turns darker. Worms and microbes broke the leaves down and mixed them into the soil.",
      "tryWithHints": "Why do fallen leaves slowly disappear into the soil? Hint: Think about who munches and breaks down old leaves."
    },
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED"
  },
  {
    "id": "current-issue:water-nutrients-runoff:lesson",
    "station": "current-issue",
    "topicId": "current-issue:water-nutrients-runoff",
    "title": "Water, nutrients and runoff",
    "covers": [
      "infiltration",
      "nutrients",
      "runoff",
      "erosion",
      "buffers",
      "runoff-carries",
      "home-choices",
      "point-source",
      "nonpoint-source"
    ],
    "vocabulary": [
      {
        "conceptId": "infiltration",
        "term": "infiltration",
        "plainMeaning": "water soaking down into the soil"
      },
      {
        "conceptId": "runoff",
        "term": "runoff",
        "plainMeaning": "rainwater that flows across the surface instead of soaking in"
      },
      {
        "conceptId": "nutrients",
        "term": "nutrients",
        "plainMeaning": "plant foods in soil, like nitrogen and phosphorus"
      }
    ],
    "guidedPractice": {
      "workedExample": "A bare slope sends muddy water downhill in a storm, while a grassy strip slows the flow. Cover helps water soak in and keeps soil in place.",
      "tryWithHints": "Rain falls hard on bare, sloped soil. What is likely to happen? Hint: Think about whether water soaks in or flows over the top."
    },
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED"
  },
  {
    "id": "current-issue:soil-principles:lesson",
    "station": "current-issue",
    "topicId": "current-issue:soil-principles",
    "title": "Soil health principles (five habits here; agencies group them as four or five principles)",
    "covers": [
      "keep-soil-covered",
      "living-roots",
      "disturb-less",
      "plant-diversity",
      "animals-in-system"
    ],
    "vocabulary": [
      {
        "conceptId": "disturb-less",
        "term": "disturbance",
        "plainMeaning": "digging, plowing, or stirring that breaks soil crumbs apart"
      },
      {
        "conceptId": "plant-diversity",
        "term": "diversity",
        "plainMeaning": "having many different kinds of plants growing"
      },
      {
        "conceptId": "living-roots",
        "term": "living roots",
        "plainMeaning": "roots that stay alive in soil and feed soil helpers"
      }
    ],
    "guidedPractice": {
      "workedExample": "A field kept green between crops, planted with mixed species, and plowed rarely follows several principles at once. Each habit protects crumbs and feeds soil life.",
      "tryWithHints": "A bed sits bare all winter. Which habit could help its soil? Hint: Think about what shields soil from rain and sun."
    },
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED"
  },
  {
    "id": "current-issue:cover-crops-tillage:lesson",
    "station": "current-issue",
    "topicId": "current-issue:cover-crops-tillage",
    "title": "Cover crops and tillage choices",
    "covers": [
      "cover-crops",
      "tillage",
      "erosion-control",
      "weed-suppression",
      "soil-moisture",
      "buffer-strips",
      "nutrient-timing"
    ],
    "vocabulary": [
      {
        "conceptId": "cover-crops",
        "term": "cover crop",
        "plainMeaning": "a plant grown mainly to cover and protect the soil"
      },
      {
        "conceptId": "tillage",
        "term": "tillage",
        "plainMeaning": "turning or stirring soil with tools or machines"
      }
    ],
    "guidedPractice": {
      "workedExample": "Rye sown after harvest covers bare ground through winter and its roots hold soil. In spring the farmer plants into the rye residue with little digging.",
      "tryWithHints": "Why sow rye on a field after the main crop is picked? Hint: Think about what bare soil needs in winter."
    },
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED"
  },
  {
    "id": "current-issue:stewardship-plan:lesson",
    "station": "current-issue",
    "topicId": "current-issue:stewardship-plan",
    "title": "Stewardship plans for a farm",
    "covers": [
      "farm-goals",
      "field-map",
      "practices",
      "tradeoffs",
      "monitoring",
      "wetland-filter",
      "cost-share",
      "upstream-downstream"
    ],
    "vocabulary": [
      {
        "conceptId": "practices",
        "term": "stewardship",
        "plainMeaning": "caring for land so it stays healthy for the future"
      },
      {
        "conceptId": "tradeoffs",
        "term": "tradeoff",
        "plainMeaning": "giving up a bit of one thing to gain more of another"
      }
    ],
    "guidedPractice": {
      "workedExample": "A steep field near a creek gets permanent grass, while flat fields grow crops with cover between them. The plan fits each practice to its place.",
      "tryWithHints": "Why draw a farm map before choosing practices? Hint: Think about how hills, creeks, and flat fields differ."
    },
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED"
  },
  {
    "id": "current-issue:test-measure-improve:lesson",
    "station": "current-issue",
    "topicId": "current-issue:test-measure-improve",
    "title": "Test, measure, improve",
    "covers": [
      "soil-test",
      "sampling",
      "compare-results",
      "adjust-plan",
      "records",
      "measure-first"
    ],
    "vocabulary": [
      {
        "conceptId": "soil-test",
        "term": "soil test",
        "plainMeaning": "a check of soil nutrients and acidity from a sample"
      },
      {
        "conceptId": "sampling",
        "term": "sample",
        "plainMeaning": "a small part taken to stand for the whole field"
      }
    ],
    "guidedPractice": {
      "workedExample": "A test shows low phosphorus but plenty of potassium, so the farmer adds only what is needed. That saves money and keeps extra nutrients out of the creek.",
      "tryWithHints": "Why mix scoops from many spots instead of taking one scoop? Hint: Think about how one corner might differ from the rest."
    },
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED"
  }
];
export const CURRENT_ISSUE_TOPICS: TopicExtra[] = [
  {
    "topicId": "current-issue:healthy-soil",
    "slug": "healthy-soil",
    "title": "What healthy soil is",
    "covers": [
      {
        "concept": "soil-structure",
        "label": "soil crumbs that hold together"
      },
      {
        "concept": "organic-matter",
        "label": "dark bits from old plants and animals"
      },
      {
        "concept": "water-holding",
        "label": "soil holding water like a sponge"
      },
      {
        "concept": "air-in-soil",
        "label": "tiny air spaces in soil"
      },
      {
        "concept": "roots-and-growth",
        "label": "roots growing deep and strong"
      }
    ],
    "story": "Maya squeezed a handful of garden soil and it held together like a soft cookie, then broke into crumbs. Farmer Jo smiled and said that crumbly feel was a clue the soil was healthy. Together they dug a little deeper to see how far the roots could travel.",
    "demo": "Squeeze moist soil gently in your hand, then poke it with a finger. Healthy soil forms a soft ball that crumbles apart instead of staying hard or falling to dust.",
    "recap": "Healthy soil is crumbly, dark, and full of tiny air and water spaces. Roots can push through it easily to find food and drink.",
    "guidedAnswer": "It likely has organic matter and good structure for roots.",
    "mini": {
      "explorer": "Healthy soil works like a sponge and a house at the same time. Its crumbs hold water, leave air spaces, and give roots room to grow.",
      "field-ready": "Compare two handfuls by feel, color, and how fast water soaks in. The soil that crumbles, holds moisture, and lets roots spread usually supports plants better.",
      "master": "A healthy soil claim needs more than one clue, such as structure, organic matter, and root growth together. Weigh those clues against the crop, weather, and field history before choosing a plan."
    },
    "flow": [
      {
        "caption": "Leaves and roots add bits to the soil.",
        "title": "Plants grow"
      },
      {
        "caption": "Old plant bits become dark organic matter.",
        "title": "Bits break down"
      },
      {
        "caption": "Soil bits stick into soft crumbs with spaces.",
        "title": "Crumbs form"
      },
      {
        "caption": "Rain soaks in and air fills tiny gaps.",
        "title": "Water and air enter"
      },
      {
        "caption": "Roots grow deep to find water and food.",
        "title": "Roots thrive"
      }
    ],
    "film": {
      "discover": "Maya and Farmer Jo compare soft dark crumbs with hard pale clods.",
      "hook": "Can you tell if soil is healthy just by squeezing it?",
      "pauseIdentify": "Pause: point to the clue that shows good soil structure.",
      "pausePredict": "Pause: which handful do you think will hold water better?",
      "tryIt": "Squeeze, poke, and crumble two handfuls of soil and compare them."
    },
    "narration": [
      "Maya squeezed a handful of garden soil and it held together like a soft cookie, then broke into crumbs. Farmer Jo smiled and said that crumbly feel was a clue the soil was healthy. Together they dug a little deeper to see how far the roots could travel.",
      "Squeeze moist soil gently in your hand, then poke it with a finger. Healthy soil forms a soft ball that crumbles apart instead of staying hard or falling to dust.",
      "Healthy soil is crumbly, dark, and full of tiny air and water spaces. Roots can push through it easily to find food and drink."
    ]
  },
  {
    "topicId": "current-issue:living-soil",
    "slug": "living-soil",
    "title": "Soil is alive",
    "covers": [
      {
        "concept": "microbes",
        "label": "tiny living things too small to see"
      },
      {
        "concept": "earthworms",
        "label": "worms that mix and tunnel through soil"
      },
      {
        "concept": "fungi",
        "label": "thread-like helpers that link to roots"
      },
      {
        "concept": "decomposition",
        "label": "breaking old leaves into soil food"
      },
      {
        "concept": "soil-food-web",
        "label": "living things eating and helping each other"
      }
    ],
    "story": "Under a fallen log, Leo found worms, white threads, and soil that smelled sweet and earthy. Soil scientist Ana said the ground was busy with life, even the parts too small to see. They watched a worm pull a leaf bit down into its tunnel.",
    "demo": "Lift a damp leaf pile gently and look for worms and tiny threads underneath. Put the leaves back so the soil animals keep their home.",
    "recap": "Soil is full of microbes, fungi, worms, and other helpers. They break down old leaves and share food with plant roots.",
    "guidedAnswer": "Worms, fungi, and microbes break them down into soil food.",
    "mini": {
      "explorer": "Soil helpers work as a team in a food web. Worms mix, fungi reach far, and microbes finish breaking bits into plant food.",
      "field-ready": "More kinds of soil life usually mean faster breakdown and better nutrient sharing. Compare worm counts, leaf decay, and root health to judge how alive a soil is.",
      "master": "Protecting soil life means feeding it with roots and residues while limiting harsh disturbance. Judge a practice by whether the whole food web, not just one species, stays active."
    },
    "flow": [
      {
        "caption": "Old leaves and roots land on the soil.",
        "title": "Leaves fall"
      },
      {
        "caption": "Worms drag and mix leaf bits into tunnels.",
        "title": "Worms pull bits down"
      },
      {
        "caption": "Fungal threads reach bits roots cannot.",
        "title": "Fungi spread threads"
      },
      {
        "caption": "Tiny microbes turn bits into plant food.",
        "title": "Microbes break bits down"
      },
      {
        "caption": "Roots take up food the helpers released.",
        "title": "Plants feed"
      }
    ],
    "film": {
      "discover": "Leo and Ana peek under leaves to find worms and fungal threads.",
      "hook": "Is the soil under your feet alive?",
      "pauseIdentify": "Pause: point to a sign that soil life is at work.",
      "pausePredict": "Pause: what do you think happens to a leaf left on damp soil?",
      "tryIt": "Look under a leaf pile, count the helpers, then tuck the leaves back."
    },
    "narration": [
      "Under a fallen log, Leo found worms, white threads, and soil that smelled sweet and earthy. Soil scientist Ana said the ground was busy with life, even the parts too small to see. They watched a worm pull a leaf bit down into its tunnel.",
      "Lift a damp leaf pile gently and look for worms and tiny threads underneath. Put the leaves back so the soil animals keep their home.",
      "Soil is full of microbes, fungi, worms, and other helpers. They break down old leaves and share food with plant roots."
    ]
  },
  {
    "topicId": "current-issue:water-nutrients-runoff",
    "slug": "water-nutrients-runoff",
    "title": "Water, nutrients and runoff",
    "covers": [
      {
        "concept": "infiltration",
        "label": "water soaking into soil"
      },
      {
        "concept": "nutrients",
        "label": "plant food in the soil"
      },
      {
        "concept": "runoff",
        "label": "water flowing over the ground"
      },
      {
        "concept": "erosion",
        "label": "soil washing or blowing away"
      },
      {
        "concept": "buffers",
        "label": "plant strips that slow water down"
      },
      {
        "concept": "runoff-carries",
        "label": "runoff carries"
      },
      {
        "concept": "home-choices",
        "label": "home choices"
      },
      {
        "concept": "point-source",
        "label": "point source"
      },
      {
        "concept": "nonpoint-source",
        "label": "nonpoint source"
      }
    ],
    "story": "After a hard rain, Sam saw muddy water rushing off a bare slope toward the creek. Farmer Jo showed him a grassy strip where the water slowed and soaked in. They followed the two paths to see where the soil ended up.",
    "demo": "Pour water slowly on bare soil and on soil covered with grass or leaves. Watch which one soaks in and which one runs off carrying mud.",
    "recap": "When rain soaks in, soil and nutrients stay for plants. When water rushes over bare ground, it can carry soil and plant food away.",
    "guidedAnswer": "Water may run off and carry soil downhill.",
    "mini": {
      "explorer": "Soil that soaks up rain keeps nutrients where roots can use them. Bare or packed soil sheds water, and runoff can carry soil away.",
      "field-ready": "Compare slope, cover, and how fast water soaks in to predict runoff risk. Buffers and cover slow water, trap soil, and protect nearby streams.",
      "master": "Managing runoff means matching nutrient timing and amount to crop need while keeping water soaking in. Weigh field shape, soil, weather, and downstream effects together."
    },
    "flow": [
      {
        "caption": "Storm water lands on the field.",
        "title": "Rain falls"
      },
      {
        "caption": "Covered soil soaks water in; bare soil sheds it.",
        "title": "Soil soaks or sheds"
      },
      {
        "caption": "Flowing water picks up soil and nutrients.",
        "title": "Runoff gathers speed"
      },
      {
        "caption": "Plant strips trap mud and let water sink.",
        "title": "Buffers slow water"
      },
      {
        "caption": "Less soil reaches the stream.",
        "title": "Creek stays clearer"
      }
    ],
    "film": {
      "discover": "Sam and Farmer Jo trace muddy runoff and a grassy buffer after rain.",
      "hook": "Where does rainwater go when it cannot soak in?",
      "pauseIdentify": "Pause: point to where runoff is carrying soil.",
      "pausePredict": "Pause: which tray do you think will send out muddier water?",
      "tryIt": "Pour water on bare and covered soil and compare what flows away."
    },
    "narration": [
      "After a hard rain, Sam saw muddy water rushing off a bare slope toward the creek. Farmer Jo showed him a grassy strip where the water slowed and soaked in. They followed the two paths to see where the soil ended up.",
      "Pour water slowly on bare soil and on soil covered with grass or leaves. Watch which one soaks in and which one runs off carrying mud.",
      "When rain soaks in, soil and nutrients stay for plants. When water rushes over bare ground, it can carry soil and plant food away."
    ]
  },
  {
    "topicId": "current-issue:soil-principles",
    "slug": "soil-principles",
    "title": "Soil health principles (five habits here; agencies group them as four or five principles)",
    "covers": [
      {
        "concept": "keep-soil-covered",
        "label": "keeping soil covered with plants or mulch"
      },
      {
        "concept": "living-roots",
        "label": "keeping living roots in the ground"
      },
      {
        "concept": "disturb-less",
        "label": "digging and tilling less often"
      },
      {
        "concept": "plant-diversity",
        "label": "growing many kinds of plants"
      },
      {
        "concept": "animals-in-system",
        "label": "adding grazing animals with care"
      }
    ],
    "story": "Priya walked two fields with Farmer Jo: one bare and freshly plowed, one green with mixed plants. The green field felt soft and smelled earthy under her boots. They listed the habits that made the two fields so different.",
    "demo": "Compare a covered garden bed with a bare one after rain. Notice which surface is protected and which shows splashed, crusted soil.",
    "recap": "Healthy soil habits are simple: cover it, keep roots alive, disturb it less, and grow many kinds of plants. Grazing animals can help when they are moved with care.",
    "guidedAnswer": "Cover it with mulch or growing plants.",
    "mini": {
      "explorer": "The principles work together: cover shields soil, roots feed helpers, and less digging protects crumbs. Many plant kinds add different roots and foods.",
      "field-ready": "Judge a field by how many principles it follows and how well each fits the place. A practice that covers soil but harms roots may need adjusting.",
      "master": "Principles are guides, not fixed recipes, so adapt them to soil, climate, and farm goals. Defend a plan by showing how each principle is honored or consciously traded off."
    },
    "flow": [
      {
        "caption": "Plants or mulch shield the surface.",
        "title": "Cover the soil"
      },
      {
        "caption": "Roots feed microbes and fungi.",
        "title": "Keep roots alive"
      },
      {
        "caption": "Crumbs and tunnels stay intact.",
        "title": "Disturb less"
      },
      {
        "caption": "Different roots use different spaces and foods.",
        "title": "Mix plant kinds"
      },
      {
        "caption": "Structure, life, and water holding improve.",
        "title": "Soil grows healthier"
      }
    ],
    "film": {
      "discover": "Priya and Farmer Jo compare a bare plowed field with a green mixed one.",
      "hook": "What habits keep soil healthy year after year?",
      "pauseIdentify": "Pause: name one soil health principle you can see.",
      "pausePredict": "Pause: which field do you think soaks up rain better?",
      "tryIt": "Check a garden bed: is it covered, rooted, and full of plant kinds?"
    },
    "narration": [
      "Priya walked two fields with Farmer Jo: one bare and freshly plowed, one green with mixed plants. The green field felt soft and smelled earthy under her boots. They listed the habits that made the two fields so different.",
      "Compare a covered garden bed with a bare one after rain. Notice which surface is protected and which shows splashed, crusted soil.",
      "Healthy soil habits are simple: cover it, keep roots alive, disturb it less, and grow many kinds of plants. Grazing animals can help when they are moved with care."
    ]
  },
  {
    "topicId": "current-issue:cover-crops-tillage",
    "slug": "cover-crops-tillage",
    "title": "Cover crops and tillage choices",
    "covers": [
      {
        "concept": "cover-crops",
        "label": "plants grown to protect soil between crops"
      },
      {
        "concept": "tillage",
        "label": "digging or plowing soil to prepare it"
      },
      {
        "concept": "erosion-control",
        "label": "stopping soil from washing away"
      },
      {
        "concept": "weed-suppression",
        "label": "crowding out weeds with cover"
      },
      {
        "concept": "soil-moisture",
        "label": "water stored in the soil"
      },
      {
        "concept": "buffer-strips",
        "label": "buffer strips"
      },
      {
        "concept": "nutrient-timing",
        "label": "nutrient timing"
      }
    ],
    "story": "After harvest, Ben helped sow rye across an empty field while the next field was plowed bare. Weeks later the rye field was green and soft, and the bare field had crusty ridges. Farmer Jo asked Ben to guess which soil would greet spring better.",
    "demo": "Plant fast seeds in one tray and leave another tray bare, then water both. Compare splashing, crusting, and how moist each tray stays.",
    "recap": "Cover crops protect soil, crowd weeds, and keep roots feeding soil life. Less tillage protects crumbs, though some fields still need careful, limited digging.",
    "guidedAnswer": "The rye covers and protects the soil until spring.",
    "mini": {
      "explorer": "Cover crops act like a living blanket that holds soil and shades weeds. Plowing can bury weeds but also breaks crumbs and dries soil.",
      "field-ready": "Compare cover and tillage choices by erosion, moisture, weeds, cost, and timing. The best choice protects soil while still letting the next crop start well.",
      "master": "Choose cover species and tillage intensity for the soil, weather window, and equipment at hand. Defend the choice with expected soil gains and a backup plan if growth is poor."
    },
    "flow": [
      {
        "caption": "The main crop leaves ground open.",
        "title": "Harvest ends"
      },
      {
        "caption": "Rye or clover starts growing.",
        "title": "Cover seed sown"
      },
      {
        "caption": "Cover shields against rain and wind.",
        "title": "Roots hold soil"
      },
      {
        "caption": "Shade and roots slow weed growth.",
        "title": "Weeds get crowded"
      },
      {
        "caption": "Seed goes in with little digging.",
        "title": "Next crop planted"
      }
    ],
    "film": {
      "discover": "Ben and Farmer Jo compare green rye cover with bare plowed ground.",
      "hook": "What should a field wear in winter?",
      "pauseIdentify": "Pause: point to how the cover crop protects the soil.",
      "pausePredict": "Pause: which tray do you think will lose less soil?",
      "tryIt": "Grow a cover in one tray, leave one bare, and water both."
    },
    "narration": [
      "After harvest, Ben helped sow rye across an empty field while the next field was plowed bare. Weeks later the rye field was green and soft, and the bare field had crusty ridges. Farmer Jo asked Ben to guess which soil would greet spring better.",
      "Plant fast seeds in one tray and leave another tray bare, then water both. Compare splashing, crusting, and how moist each tray stays.",
      "Cover crops protect soil, crowd weeds, and keep roots feeding soil life. Less tillage protects crumbs, though some fields still need careful, limited digging."
    ]
  },
  {
    "topicId": "current-issue:stewardship-plan",
    "slug": "stewardship-plan",
    "title": "Stewardship plans for a farm",
    "covers": [
      {
        "concept": "farm-goals",
        "label": "what the farmer wants for land and family"
      },
      {
        "concept": "field-map",
        "label": "a map of fields, slopes, and water"
      },
      {
        "concept": "practices",
        "label": "actions chosen to care for soil and water"
      },
      {
        "concept": "tradeoffs",
        "label": "gains and costs weighed together"
      },
      {
        "concept": "monitoring",
        "label": "checking whether the plan is working"
      },
      {
        "concept": "wetland-filter",
        "label": "wetland filter"
      },
      {
        "concept": "cost-share",
        "label": "cost share"
      },
      {
        "concept": "upstream-downstream",
        "label": "upstream downstream"
      }
    ],
    "story": "Nora spread a farm map on the table and marked the creek, the steep hill, and the flat fields. Farmer Jo helped her match each spot with a caring practice. Their plan had to protect soil and still grow enough food.",
    "demo": "Draw a simple map of a garden or schoolyard and mark sunny, shady, and wet spots. Match each spot with a plant or practice that fits it.",
    "recap": "A stewardship plan starts with goals and a map, then matches practices to each place. Checking results helps the farmer adjust the plan over time.",
    "guidedAnswer": "The map shows where each practice fits best.",
    "mini": {
      "explorer": "A good plan connects goals, places, and practices instead of treating every field the same. Each choice is checked to see if soil and water improve.",
      "field-ready": "Weigh practice benefits against cost, labor, and risk for each field. A plan that protects the creek but bankrupts the farm will not last.",
      "master": "Defend a stewardship plan by linking goals, evidence, costs, and monitoring triggers for change. Revise it when weather, prices, or soil results shift the tradeoffs."
    },
    "flow": [
      {
        "caption": "Decide what healthy land and farm success mean.",
        "title": "Set goals"
      },
      {
        "caption": "Mark slopes, soil types, and water paths.",
        "title": "Map the farm"
      },
      {
        "caption": "Fit cover, buffers, or grazing to each place.",
        "title": "Match practices"
      },
      {
        "caption": "Compare gains, costs, labor, and risk.",
        "title": "Weigh tradeoffs"
      },
      {
        "caption": "Monitor results and improve the plan.",
        "title": "Check and adjust"
      }
    ],
    "film": {
      "discover": "Nora and Farmer Jo map a farm and match practices to each spot.",
      "hook": "How do you make a care plan for a whole farm?",
      "pauseIdentify": "Pause: point to a tradeoff in the plan.",
      "pausePredict": "Pause: where would you put grass to protect the creek?",
      "tryIt": "Map a garden and match a caring practice to each area."
    },
    "narration": [
      "Nora spread a farm map on the table and marked the creek, the steep hill, and the flat fields. Farmer Jo helped her match each spot with a caring practice. Their plan had to protect soil and still grow enough food.",
      "Draw a simple map of a garden or schoolyard and mark sunny, shady, and wet spots. Match each spot with a plant or practice that fits it.",
      "A stewardship plan starts with goals and a map, then matches practices to each place. Checking results helps the farmer adjust the plan over time."
    ]
  },
  {
    "topicId": "current-issue:test-measure-improve",
    "slug": "test-measure-improve",
    "title": "Test, measure, improve",
    "covers": [
      {
        "concept": "soil-test",
        "label": "checking what is in the soil"
      },
      {
        "concept": "sampling",
        "label": "taking fair small samples from a field"
      },
      {
        "concept": "compare-results",
        "label": "comparing numbers over time or places"
      },
      {
        "concept": "adjust-plan",
        "label": "changing practices based on results"
      },
      {
        "concept": "records",
        "label": "writing down what was done and seen"
      },
      {
        "concept": "measure-first",
        "label": "measure first"
      }
    ],
    "story": "Theo scooped soil from spots across one uniform part of the field — same soil and history — and mixed them in a clean bucket. Scientist Ana explained that a composite sample must represent a uniform area; obviously different areas get sampled separately, and fair samples tell a truer story than one scoop by the gate. They labeled the bag and wrote the field name in a notebook.",
    "demo": "Take small scoops from several spots in one uniform garden bed and mix them together; sample a clearly different area separately. Compare that mixed sample with a single scoop from one corner.",
    "recap": "Fair samples and soil tests show what plants need and what soil lacks. Records and repeat tests show whether changes are helping.",
    "guidedAnswer": "Mixed scoops from one uniform area give a fairer picture of that area.",
    "mini": {
      "explorer": "Testing turns guesses into evidence about nutrients and soil health. Comparing results over time shows whether a practice is working.",
      "field-ready": "Sample the same way each time so results can be compared fairly. Judge trends across tests, not one number alone, before changing the plan.",
      "master": "Design monitoring that can actually detect change: fair sampling, consistent methods, and clear decision triggers. Revise practices when evidence, not habit, says to."
    },
    "flow": [
      {
        "caption": "Scoop from many spots in one uniform area and mix.",
        "title": "Take fair samples"
      },
      {
        "caption": "Measure nutrients and acidity.",
        "title": "Test the soil"
      },
      {
        "caption": "See what is low, enough, or too much.",
        "title": "Read the results"
      },
      {
        "caption": "Add only what plants need.",
        "title": "Adjust the plan"
      },
      {
        "caption": "Check whether soil improved.",
        "title": "Test again later"
      }
    ],
    "film": {
      "discover": "Theo and Ana take fair samples and read a soil test together.",
      "hook": "How can a bucket of soil tell a field's story?",
      "pauseIdentify": "Pause: point to the result that should change the plan.",
      "pausePredict": "Pause: which sample do you think is fairer, and why?",
      "tryIt": "Mix scoops from across one uniform bed and compare with one corner scoop."
    },
    "narration": [
      "Theo scooped soil from spots across one uniform part of the field — same soil and history — and mixed them in a clean bucket. Scientist Ana explained that a composite sample must represent a uniform area; obviously different areas get sampled separately, and fair samples tell a truer story than one scoop by the gate. They labeled the bag and wrote the field name in a notebook.",
      "Take small scoops from several spots in one uniform garden bed and mix them together; sample a clearly different area separately. Compare that mixed sample with a single scoop from one corner.",
      "Fair samples and soil tests show what plants need and what soil lacks. Records and repeat tests show whether changes are helping."
    ]
  }
];
export function topicForRecord(recordId: string, topicId: string | undefined): TopicExtra | null {
  void recordId;
  return CURRENT_ISSUE_TOPICS.find((t) => t.topicId === topicId) ?? null;
}
