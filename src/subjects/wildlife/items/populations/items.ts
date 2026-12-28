/**
 * Wildlife records — populations topic (10 puzzles, dark,
 * released: false, educatorVerdict UNVERIFIED under the
 * owner beta waiver). Split from items.ts by topic; record
 * content, order and contentHash values are unchanged —
 * items.ts aggregates every topic in trail order.
 */
import type { SubjectItem } from "../../../kit/subject-item.ts";

export const POPULATIONS_RECORDS: SubjectItem[] = [
  {
      "id": "wildlife:populations:what-is",
      "group": "7-10",
      "released": false,
      "objective": "After this, a learner can define a population.",
      "standard": "UNVERIFIED",
      "why": "Rabbits dot the whole meadow at dawn.",
      "buildsOn": ["wildlife:food-webs:manage-web"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "All the rabbits living in one meadow make up a…",
        "choices": ["Species everywhere", "Food web", "Population"],
        "correct": "Population",
        "derivation": "A population is all the animals of one species in one area."
      },
      "topicId": "wildlife:populations",
      "tier": "beginner",
      "lessonId": "wildlife-lesson-populations",
      "taughtConcepts": ["population"],
      "source": {
        "agency": "California Department of Fish and Game",
        "title": "Deer Book, part 2",
        "url": "https://nrm.dfg.ca.gov/FileHandler.ashx?DocumentID=83536"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "California Department of Fish and Game — Deer Book, part 2",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "438d23898192db7bfb6a7dc384a20b664b6103acffe31297b23310daea1254c8"
    },
  {
      "id": "wildlife:populations:limit-food",
      "group": "7-10",
      "released": false,
      "objective": "After this, a learner can spot food as a limiting factor.",
      "standard": "UNVERIFIED",
      "why": "Winter grass is cropped to the ground.",
      "buildsOn": ["wildlife:populations:what-is"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "Rabbits stop increasing when winter grass runs out. The grass is a…",
        "choices": ["Limiting factor", "Producer only", "Territory"],
        "correct": "Limiting factor",
        "derivation": "Whatever holds a population back — here, winter food — is a limiting factor."
      },
      "topicId": "wildlife:populations",
      "tier": "beginner",
      "lessonId": "wildlife-lesson-populations",
      "taughtConcepts": ["limiting-factors", "population"],
      "source": {
        "agency": "Minnesota Department of Natural Resources",
        "title": "Counting on Cameras",
        "url": "https://www.dnr.state.mn.us/mcvmagazine/issues/2018/jan-feb/game-cameras.html"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "Minnesota Department of Natural Resources — Counting on Cameras",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "39f8f65d5287983f6366114f4585c36b201b68863c5d85f15ef818380b386448"
    },
  {
      "id": "wildlife:populations:more-deer",
      "group": "7-10",
      "released": false,
      "objective": "After this, a learner can predict growth when food is plentiful.",
      "standard": "UNVERIFIED",
      "why": "A mild spring follows a gentle winter.",
      "buildsOn": ["wildlife:populations:limit-food"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "After a gentle winter with plenty of food, a deer herd will most likely…",
        "choices": ["Shrink to nothing", "Grow", "Stop eating"],
        "correct": "Grow",
        "derivation": "With limits eased, more young survive and the population grows — until a limit bites again."
      },
      "topicId": "wildlife:populations",
      "tier": "beginner",
      "lessonId": "wildlife-lesson-populations",
      "taughtConcepts": ["population", "limiting-factors"],
      "source": {
        "agency": "USGS",
        "title": "Population estimate of Chinese mystery snail in a Nebraska reservoir",
        "url": "https://www.usgs.gov/publications/population-estimate-chinese-mystery-snail-bellamya-chinensis-a-nebraska-reservoir"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "USGS — Population estimate of Chinese mystery snail in a Nebraska reservoir",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "cdeaa320050cad38939c124c703dd22eda0f9f529442cb0ab1e8d2dcd9659b29"
    },
  {
      "id": "wildlife:populations:count-sign",
      "group": "7-10",
      "released": false,
      "objective": "After this, a learner can count animals by sign.",
      "standard": "UNVERIFIED",
      "why": "Snow overnight, and the field is written with prints.",
      "buildsOn": ["wildlife:populations:more-deer"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "How can scientists estimate deer numbers without seeing every deer?",
        "choices": ["Guess a round number", "Count only the biggest deer", "Count tracks and other sign on set routes"],
        "correct": "Count tracks and other sign on set routes",
        "derivation": "Sign surveys on set routes estimate numbers and trends when animals hide."
      },
      "topicId": "wildlife:populations",
      "tier": "explorer",
      "lessonId": "wildlife-lesson-populations",
      "taughtConcepts": ["surveys"],
      "source": {
        "agency": "California Department of Fish and Game",
        "title": "Deer Book, part 2",
        "url": "https://nrm.dfg.ca.gov/FileHandler.ashx?DocumentID=83536"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "California Department of Fish and Game — Deer Book, part 2",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "29794619f83b30af6baa6626ec8b7b7f7b8002f7386596b50a43514a6fb519cf"
    },
  {
      "id": "wildlife:ecology:carrying-capacity",
      "group": "10-18",
      "released": false,
      "objective": "After this, a learner can explain carrying capacity in a hard winter.",
      "standard": "UNVERIFIED",
      "why": "A meadow herd grows for years, then a hard winter arrives.",
      "buildsOn": ["wildlife:populations:count-sign"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "A deer herd outgrows its winter food and many animals weaken. What limit has the herd passed?",
        "choices": ["Migration route", "Home range", "Population density", "Carrying capacity"],
        "correct": "Carrying capacity",
        "derivation": "Carrying capacity is the number the habitat can support through the hardest season — and it changes as food and weather change."
      },
      "topicId": "wildlife:populations",
      "tier": "explorer",
      "lessonId": "wildlife-lesson-populations",
      "taughtConcepts": ["carrying-capacity", "limiting-factors"],
      "source": {
        "agency": "Minnesota Department of Natural Resources",
        "title": "Counting on Cameras",
        "url": "https://www.dnr.state.mn.us/mcvmagazine/issues/2018/jan-feb/game-cameras.html"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "Minnesota Department of Natural Resources — Counting on Cameras",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "1b559bdb7f3068bf97921a97743da4b64abef6965e61e0b8743d95fad26542ae"
    },
  {
      "id": "wildlife:populations:seasonal",
      "group": "10-18",
      "released": false,
      "objective": "After this, a learner can explain why carrying capacity changes.",
      "standard": "UNVERIFIED",
      "why": "The same woods, generous in June, stingy in February.",
      "buildsOn": ["wildlife:ecology:carrying-capacity"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "Why can the same habitat carry more deer in summer than in winter?",
        "choices": ["Food and shelter change with the season", "Deer shrink in winter", "Capacity is fixed forever", "Winter has no limiting factors"],
        "correct": "Food and shelter change with the season",
        "derivation": "Capacity tracks resources: summer growth feeds more animals than winter scarcity."
      },
      "topicId": "wildlife:populations",
      "tier": "explorer",
      "lessonId": "wildlife-lesson-populations",
      "taughtConcepts": ["carrying-capacity", "seasonal-change"],
      "source": {
        "agency": "USGS",
        "title": "Population estimate of Chinese mystery snail in a Nebraska reservoir",
        "url": "https://www.usgs.gov/publications/population-estimate-chinese-mystery-snail-bellamya-chinensis-a-nebraska-reservoir"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "USGS — Population estimate of Chinese mystery snail in a Nebraska reservoir",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "5b8ab72a5e901abf818077a349cddcd119fc3cbd57446fb9b2fb42ed55ebcc0b"
    },
  {
      "id": "wildlife:populations:density",
      "group": "10-18",
      "released": false,
      "objective": "After this, a learner can define population density.",
      "standard": "UNVERIFIED",
      "why": "Two ponds, one crowded with frogs, one nearly empty.",
      "buildsOn": ["wildlife:populations:seasonal"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "Population density means…",
        "choices": ["How heavy each animal is", "How many animals live in a given area", "How far animals migrate", "How many species exist"],
        "correct": "How many animals live in a given area",
        "derivation": "Density is numbers per area, which is why crowding depends on space as well as count."
      },
      "topicId": "wildlife:populations",
      "tier": "field-ready",
      "lessonId": "wildlife-lesson-populations",
      "taughtConcepts": ["density", "population"],
      "source": {
        "agency": "California Department of Fish and Game",
        "title": "Deer Book, part 2",
        "url": "https://nrm.dfg.ca.gov/FileHandler.ashx?DocumentID=83536"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "California Department of Fish and Game — Deer Book, part 2",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "4820ebeaff2acac37fc64fed55a193771e98efff743cd72e04b3702d3377f9d2"
    },
  {
      "id": "wildlife:populations:mark-recapture",
      "group": "10-18",
      "released": false,
      "objective": "After this, a learner can interpret a mark-recapture estimate.",
      "standard": "UNVERIFIED",
      "why": "Tagged fish slip back into the water.",
      "buildsOn": ["wildlife:populations:density"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "Scientists tag and release fish, then later catch a sample with some tagged. This estimates population size because…",
        "choices": ["Tagged fish are easier to catch", "Every fish gets caught twice", "The tagged share of the sample mirrors the tagged share of the lake", "Tags attract other fish"],
        "correct": "The tagged share of the sample mirrors the tagged share of the lake",
        "derivation": "Mark-recapture uses the tagged fraction in a later sample to estimate the whole population."
      },
      "topicId": "wildlife:populations",
      "tier": "field-ready",
      "lessonId": "wildlife-lesson-populations",
      "taughtConcepts": ["mark-recapture", "surveys"],
      "source": {
        "agency": "Minnesota Department of Natural Resources",
        "title": "Counting on Cameras",
        "url": "https://www.dnr.state.mn.us/mcvmagazine/issues/2018/jan-feb/game-cameras.html"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "Minnesota Department of Natural Resources — Counting on Cameras",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "3c189bd48bef1e8cf5049309436ffb29ae7f611d1d72610afd16217e876365aa"
    },
  {
      "id": "wildlife:populations:survey-limits",
      "group": "10-18",
      "released": false,
      "objective": "After this, a learner can judge what a track survey proves.",
      "standard": "UNVERIFIED",
      "why": "Track counts rise on the same winter routes.",
      "buildsOn": ["wildlife:populations:mark-recapture"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "Track counts on set routes rise three winters running. The careful conclusion is…",
        "choices": ["Exactly that many deer exist", "Deer have stopped hiding", "The habitat has no limits", "The population is likely growing; tracks show trend, not exact count"],
        "correct": "The population is likely growing; tracks show trend, not exact count",
        "derivation": "Sign surveys track trend and distribution; detection varies, so exact counts need more evidence."
      },
      "topicId": "wildlife:populations",
      "tier": "master",
      "lessonId": "wildlife-lesson-populations",
      "taughtConcepts": ["surveys", "density"],
      "source": {
        "agency": "USGS",
        "title": "Population estimate of Chinese mystery snail in a Nebraska reservoir",
        "url": "https://www.usgs.gov/publications/population-estimate-chinese-mystery-snail-bellamya-chinensis-a-nebraska-reservoir"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "USGS — Population estimate of Chinese mystery snail in a Nebraska reservoir",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "eeee96f5b1b4fbacfcbd516c350e91badb3d7dc170405e500d64185571fc0b46"
    },
  {
      "id": "wildlife:populations:manage-herd",
      "group": "18+",
      "released": false,
      "objective": "After this, a learner can weigh a herd decision against habitat evidence.",
      "standard": "UNVERIFIED",
      "why": "Browse lines climb the shrubs and seedlings vanish.",
      "buildsOn": ["wildlife:populations:survey-limits"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "Deer exceed winter capacity and seedlings are browsed away. The soundest response weighs…",
        "choices": ["Reducing pressure or improving habitat, guided by survey evidence", "Feeding deer all winter without limit", "Ignoring seedlings", "Removing all predators"],
        "correct": "Reducing pressure or improving habitat, guided by survey evidence",
        "derivation": "Over-capacity herds damage their own habitat; evidence-led action protects both herd and woods."
      },
      "topicId": "wildlife:populations",
      "tier": "master",
      "lessonId": "wildlife-lesson-populations",
      "taughtConcepts": ["carrying-capacity", "limiting-factors", "surveys"],
      "source": {
        "agency": "California Department of Fish and Game",
        "title": "Deer Book, part 2",
        "url": "https://nrm.dfg.ca.gov/FileHandler.ashx?DocumentID=83536"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "California Department of Fish and Game — Deer Book, part 2",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "05e2ba0d46703d01a12af46193faf49dbb207b67dab1939bf9fcdb968ef937c4"
    }
];
