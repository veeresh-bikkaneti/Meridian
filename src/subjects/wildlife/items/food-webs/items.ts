/**
 * Wildlife records — food-webs topic (10 puzzles, dark,
 * released: false, educatorVerdict UNVERIFIED under the
 * owner beta waiver). Split from items.ts by topic; record
 * content, order and contentHash values are unchanged —
 * items.ts aggregates every topic in trail order.
 */
import type { SubjectItem } from "../../../kit/subject-item.ts";

export const FOOD_WEBS_RECORDS: SubjectItem[] = [
  {
      "id": "wildlife:food-webs:producer",
      "group": "7-10",
      "released": false,
      "objective": "After this, a learner can name plants as producers.",
      "standard": "UNVERIFIED",
      "why": "Sunlight pours over the meadow all morning.",
      "buildsOn": ["wildlife:id:key-work"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "Which living thing makes its own food from sunlight?",
        "choices": ["Grass", "Mouse", "Owl"],
        "correct": "Grass",
        "derivation": "Plants are producers: they build food from sunlight, water and air."
      },
      "topicId": "wildlife:food-webs",
      "tier": "beginner",
      "lessonId": "wildlife-lesson-food-webs",
      "taughtConcepts": ["producers", "energy-flow"],
      "source": {
        "agency": "USGS",
        "title": "The Fragile Fringe — Glossary",
        "url": "https://www.usgs.gov/educational-resources/fragile-fringe-glossary"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "USGS — The Fragile Fringe — Glossary",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "c6f30fa838f781a2b0634251d4ba4baa818d34e41048fdaa18058a9c3112d544"
    },
  {
      "id": "wildlife:food-webs:chain-order",
      "group": "7-10",
      "released": false,
      "objective": "After this, a learner can order a simple food chain.",
      "standard": "UNVERIFIED",
      "why": "Seeds, whiskers and silent wings at dusk.",
      "buildsOn": ["wildlife:food-webs:producer"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "Which order shows energy moving through a meadow?",
        "choices": ["Owl, then mouse, then grass", "Grass, then mouse, then owl", "Mouse, then grass, then owl"],
        "correct": "Grass, then mouse, then owl",
        "derivation": "Energy flows from food to eater: grass to mouse to owl."
      },
      "topicId": "wildlife:food-webs",
      "tier": "beginner",
      "lessonId": "wildlife-lesson-food-webs",
      "taughtConcepts": ["food-chain", "consumers"],
      "source": {
        "agency": "USGS",
        "title": "Jim Estes Explains How Sea Otters Run the World",
        "url": "https://www.usgs.gov/centers/werc/news/emeritus-and-distinguished-alumni-profile-jim-estes-explains-how-sea-otters-run"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "USGS — Jim Estes Explains How Sea Otters Run the World",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "144dd22610653cb7832800da4e8371f9508b4e656895b420deb6e3d317efd780"
    },
  {
      "id": "wildlife:food-webs:decomposer",
      "group": "7-10",
      "released": false,
      "objective": "After this, a learner can name decomposers and their job.",
      "standard": "UNVERIFIED",
      "why": "A fallen log is soft, damp and full of tiny life.",
      "buildsOn": ["wildlife:food-webs:chain-order"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "Fungi on a rotting log are decomposers because they…",
        "choices": ["Hunt mice at night", "Make seeds", "Break down dead material into soil nutrients"],
        "correct": "Break down dead material into soil nutrients",
        "derivation": "Decomposers recycle dead plants and animals into nutrients plants can use again."
      },
      "topicId": "wildlife:food-webs",
      "tier": "beginner",
      "lessonId": "wildlife-lesson-food-webs",
      "taughtConcepts": ["decomposers"],
      "source": {
        "agency": "USGS",
        "title": "The Fragile Fringe — Glossary",
        "url": "https://www.usgs.gov/educational-resources/fragile-fringe-glossary"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "USGS — The Fragile Fringe — Glossary",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "6b7d2047738a0e5f80491337fc773beab85eb3283f5da84ce3bd0bd7936187c3"
    },
  {
      "id": "wildlife:food-webs:herbivore",
      "group": "7-10",
      "released": false,
      "objective": "After this, a learner can recognise a plant-eating consumer.",
      "standard": "UNVERIFIED",
      "why": "A rabbit nibbles clover at the field edge.",
      "buildsOn": ["wildlife:food-webs:decomposer"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "A rabbit eating clover is a…",
        "choices": ["Consumer that eats producers", "Producer", "Decomposer"],
        "correct": "Consumer that eats producers",
        "derivation": "Animals that eat plants are consumers; the plants they eat are producers."
      },
      "topicId": "wildlife:food-webs",
      "tier": "explorer",
      "lessonId": "wildlife-lesson-food-webs",
      "taughtConcepts": ["consumers", "producers"],
      "source": {
        "agency": "USGS",
        "title": "Jim Estes Explains How Sea Otters Run the World",
        "url": "https://www.usgs.gov/centers/werc/news/emeritus-and-distinguished-alumni-profile-jim-estes-explains-how-sea-otters-run"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "USGS — Jim Estes Explains How Sea Otters Run the World",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "26ec770f56cb4a62f5d641333ef9fc28a5cca419f7f82e493b6e65c1288cfc0c"
    },
  {
      "id": "wildlife:ecology:food-web",
      "group": "10-18",
      "released": false,
      "objective": "After this, a learner can trace a food-web knock-on when owls leave.",
      "standard": "UNVERIFIED",
      "why": "Owls hunt the meadow every night; then the old barn falls.",
      "buildsOn": ["wildlife:food-webs:herbivore"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "If the owls leave a meadow, what most likely happens first to the mice?",
        "choices": ["Mouse numbers fall", "Mouse numbers rise", "Grass grows taller because mice eat less", "Nothing changes"],
        "correct": "Mouse numbers rise",
        "derivation": "With fewer predators, more mice survive and breed, until food or another limit checks them."
      },
      "topicId": "wildlife:food-webs",
      "tier": "explorer",
      "lessonId": "wildlife-lesson-food-webs",
      "taughtConcepts": ["food-web", "predator-prey"],
      "source": {
        "agency": "USGS",
        "title": "The Fragile Fringe — Glossary",
        "url": "https://www.usgs.gov/educational-resources/fragile-fringe-glossary"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "USGS — The Fragile Fringe — Glossary",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "f128d99fa74283774dde84f047dd4850e6f8af1328ddbd38e80b2a19bf32ee5b"
    },
  {
      "id": "wildlife:food-webs:arrow",
      "group": "10-18",
      "released": false,
      "objective": "After this, a learner can read the arrow direction in a food chain diagram.",
      "standard": "UNVERIFIED",
      "why": "Arrows march across the classroom chart.",
      "buildsOn": ["wildlife:ecology:food-web"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "In a food-web diagram, an arrow from mouse to owl means…",
        "choices": ["The mouse eats the owl", "The mouse chases the owl", "Energy flows from mouse to owl; the owl eats the mouse", "They are friends"],
        "correct": "Energy flows from mouse to owl; the owl eats the mouse",
        "derivation": "Arrows point from food to consumer, the direction energy moves."
      },
      "topicId": "wildlife:food-webs",
      "tier": "explorer",
      "lessonId": "wildlife-lesson-food-webs",
      "taughtConcepts": ["energy-flow", "food-chain"],
      "source": {
        "agency": "USGS",
        "title": "Jim Estes Explains How Sea Otters Run the World",
        "url": "https://www.usgs.gov/centers/werc/news/emeritus-and-distinguished-alumni-profile-jim-estes-explains-how-sea-otters-run"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "USGS — Jim Estes Explains How Sea Otters Run the World",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "4ac0170d5db796477c432d6d2e5a5de18f9aacd332cc13416e7020863e76c8dc"
    },
  {
      "id": "wildlife:food-webs:web-vs-chain",
      "group": "10-18",
      "released": false,
      "objective": "After this, a learner can separate a food web from a single chain.",
      "standard": "UNVERIFIED",
      "why": "One mouse is hunted by owl, fox and snake alike.",
      "buildsOn": ["wildlife:food-webs:arrow"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "Why is a food web a truer picture than one food chain?",
        "choices": ["Chains are always wrong", "Webs have no predators", "Only plants belong in webs", "Most animals eat and are eaten by several species"],
        "correct": "Most animals eat and are eaten by several species",
        "derivation": "Real feeding links branch and cross; a web shows those many connections."
      },
      "topicId": "wildlife:food-webs",
      "tier": "field-ready",
      "lessonId": "wildlife-lesson-food-webs",
      "taughtConcepts": ["food-web", "food-chain"],
      "source": {
        "agency": "USGS",
        "title": "The Fragile Fringe — Glossary",
        "url": "https://www.usgs.gov/educational-resources/fragile-fringe-glossary"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "USGS — The Fragile Fringe — Glossary",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "58a0b5c8dc7a628482cc5483e4b5164e60418f979bd26c0fee4449480741ee64"
    },
  {
      "id": "wildlife:food-webs:cascade",
      "group": "10-18",
      "released": false,
      "objective": "After this, a learner can trace a trophic cascade in three steps.",
      "standard": "UNVERIFIED",
      "why": "The owls are gone and the meadow is changing.",
      "buildsOn": ["wildlife:food-webs:web-vs-chain"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "Owls leave, mice multiply, and seed-eating pressure rises. What is the likely next change?",
        "choices": ["Fewer grass seeds survive to grow new plants", "Grass grows thicker at once", "Foxes stop eating mice", "Decomposers disappear"],
        "correct": "Fewer grass seeds survive to grow new plants",
        "derivation": "A cascade ripples down: fewer predators, more prey, harder pressure on plants."
      },
      "topicId": "wildlife:food-webs",
      "tier": "field-ready",
      "lessonId": "wildlife-lesson-food-webs",
      "taughtConcepts": ["trophic-cascade", "predator-prey"],
      "source": {
        "agency": "USGS",
        "title": "Jim Estes Explains How Sea Otters Run the World",
        "url": "https://www.usgs.gov/centers/werc/news/emeritus-and-distinguished-alumni-profile-jim-estes-explains-how-sea-otters-run"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "USGS — Jim Estes Explains How Sea Otters Run the World",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "b896345a69ae36b3ee5613184afd7d68c9d51fbc8bcbf2b990f5d67bfcedbc5f"
    },
  {
      "id": "wildlife:food-webs:otter",
      "group": "10-18",
      "released": false,
      "objective": "After this, a learner can apply a cascade to a coastal example.",
      "standard": "UNVERIFIED",
      "why": "Kelp forests sway where sea otters raft.",
      "buildsOn": ["wildlife:food-webs:cascade"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "Sea otters eat sea urchins, and urchins graze kelp. If otters vanish, kelp most likely…",
        "choices": ["Grows thicker at once", "Shrinks as urchins multiply", "Turns into coral", "Is unaffected"],
        "correct": "Shrinks as urchins multiply",
        "derivation": "Without otters, urchins boom and overgraze kelp — a classic trophic cascade."
      },
      "topicId": "wildlife:food-webs",
      "tier": "master",
      "lessonId": "wildlife-lesson-food-webs",
      "taughtConcepts": ["trophic-cascade", "food-web"],
      "source": {
        "agency": "USGS",
        "title": "The Fragile Fringe — Glossary",
        "url": "https://www.usgs.gov/educational-resources/fragile-fringe-glossary"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "USGS — The Fragile Fringe — Glossary",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "6e58494f5d1a95f0ce588129861d495f525b532a0f2e148757d3a98546fa3321"
    },
  {
      "id": "wildlife:food-webs:manage-web",
      "group": "18+",
      "released": false,
      "objective": "After this, a learner can weigh predator removal inside a food web.",
      "standard": "UNVERIFIED",
      "why": "A town debates removing coyotes to help deer.",
      "buildsOn": ["wildlife:food-webs:otter"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "Removing coyotes to boost deer most risks which web effect?",
        "choices": ["Deer stop eating plants", "Plants grow without limit", "Deer overbrowse plants, then face food shortage and disease", "Nothing else changes"],
        "correct": "Deer overbrowse plants, then face food shortage and disease",
        "derivation": "Predators check prey numbers; removing them can trigger overbrowsing and a later crash."
      },
      "topicId": "wildlife:food-webs",
      "tier": "master",
      "lessonId": "wildlife-lesson-food-webs",
      "taughtConcepts": ["trophic-cascade", "food-web", "predator-prey"],
      "source": {
        "agency": "USGS",
        "title": "Jim Estes Explains How Sea Otters Run the World",
        "url": "https://www.usgs.gov/centers/werc/news/emeritus-and-distinguished-alumni-profile-jim-estes-explains-how-sea-otters-run"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "USGS — Jim Estes Explains How Sea Otters Run the World",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "ad845a5d3a37dc0244c20af323496c8c32742d90312ce9963fed1ec1239874e9"
    }
];
