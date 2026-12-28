/**
 * Wildlife records — management topic (10 puzzles, dark,
 * released: false, educatorVerdict UNVERIFIED under the
 * owner beta waiver). Split from items.ts by topic; record
 * content, order and contentHash values are unchanged —
 * items.ts aggregates every topic in trail order.
 */
import type { SubjectItem } from "../../../kit/subject-item.ts";

export const MANAGEMENT_RECORDS: SubjectItem[] = [
  {
      "id": "wildlife:management:buffer-help",
      "group": "7-10",
      "released": false,
      "objective": "After this, a learner can pick a streamside buffer as habitat help.",
      "standard": "UNVERIFIED",
      "why": "A stream runs between two fields, bare to the water's edge.",
      "buildsOn": ["wildlife:migration:landscape-plan"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "Which change helps stream wildlife most?",
        "choices": ["Mow right to the water", "Plant grass and trees along the bank", "Straighten the stream"],
        "correct": "Plant grass and trees along the bank",
        "derivation": "A vegetated buffer shades water, traps soil and gives cover and food along the bank."
      },
      "topicId": "wildlife:management",
      "tier": "beginner",
      "lessonId": "wildlife-lesson-management",
      "taughtConcepts": ["riparian-buffers"],
      "source": {
        "agency": "US Fish & Wildlife Service",
        "title": "Inventory and Monitoring Plan, Washita and Optima NWR",
        "url": "https://iris.fws.gov/APPS/ServCat/DownloadFile/53131"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "US Fish & Wildlife Service — Inventory and Monitoring Plan, Washita and Optima NWR",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "779ce46b51d935a8ea3c57ff2e0c7e95c76a4d87476611007f41d1f885ea19aa"
    },
  {
      "id": "wildlife:management:leave-brush",
      "group": "7-10",
      "released": false,
      "objective": "After this, a learner can value existing habitat.",
      "standard": "UNVERIFIED",
      "why": "A brushy corner hums with birdsong.",
      "buildsOn": ["wildlife:management:buffer-help"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "A brushy corner already shelters many birds. The best first move is…",
        "choices": ["Clear it for lawn", "Burn it to start fresh", "Leave it standing and watch who uses it"],
        "correct": "Leave it standing and watch who uses it",
        "derivation": "Existing habitat is valuable now; inventory and protect before replacing."
      },
      "topicId": "wildlife:management",
      "tier": "beginner",
      "lessonId": "wildlife-lesson-management",
      "taughtConcepts": ["inventory", "monitoring"],
      "source": {
        "agency": "USDA Natural Resources Conservation Service",
        "title": "Riparian buffers guard streams",
        "url": "https://www.nrcs.usda.gov/programs-initiatives/working-lands-for-wildlife/news/riparian-buffers-guard-streams-provides"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "USDA Natural Resources Conservation Service — Riparian buffers guard streams",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "82a2691f7c49feee68cc9ce3424ef1cedbace66b7a11f7bb74ea54b9a6b821d1"
    },
  {
      "id": "wildlife:management:new-plant",
      "group": "7-10",
      "released": false,
      "objective": "After this, a learner can spot a plant taking over.",
      "standard": "UNVERIFIED",
      "why": "One new plant is spreading across the whole prairie.",
      "buildsOn": ["wildlife:management:leave-brush"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "A plant from far away spreads fast and crowds out native flowers. It is behaving as…",
        "choices": ["An invasive species", "A producer only", "A decomposer"],
        "correct": "An invasive species",
        "derivation": "A non-native species that thrives and causes harm is invasive."
      },
      "topicId": "wildlife:management",
      "tier": "beginner",
      "lessonId": "wildlife-lesson-management",
      "taughtConcepts": ["invasive-species"],
      "source": {
        "agency": "US Fish & Wildlife Service",
        "title": "Invasive Species — What We Do",
        "url": "https://www.fws.gov/program/invasive-species/what-we-do"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "US Fish & Wildlife Service — Invasive Species — What We Do",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "8aafc7df32752db6cfd0af9b56b152cf0cc494af3a2b0d6cd90de646c15b5996"
    },
  {
      "id": "wildlife:management:watch-return",
      "group": "7-10",
      "released": false,
      "objective": "After this, a learner can explain monitoring simply.",
      "standard": "UNVERIFIED",
      "why": "New plantings line the creek, and spring is coming.",
      "buildsOn": ["wildlife:management:new-plant"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "After planting a buffer, why return each season to look?",
        "choices": ["To count fence posts", "To see whether wildlife uses it and what to adjust", "Plants need applause"],
        "correct": "To see whether wildlife uses it and what to adjust",
        "derivation": "Monitoring checks whether actions work, so plans can adapt."
      },
      "topicId": "wildlife:management",
      "tier": "explorer",
      "lessonId": "wildlife-lesson-management",
      "taughtConcepts": ["monitoring"],
      "source": {
        "agency": "US Fish & Wildlife Service",
        "title": "Listing and Classification",
        "url": "https://www.fws.gov/program/listing-and-classification/about-us"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "US Fish & Wildlife Service — Listing and Classification",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "57445b685220f596a3596f6764ee4a0ca67d2c33a74c0ba2224d87bd765e3b95"
    },
  {
      "id": "wildlife:management:buffers",
      "group": "10-18",
      "released": false,
      "objective": "After this, a learner can pick a wide streamside buffer over narrow mown grass.",
      "standard": "UNVERIFIED",
      "why": "A stream runs between two fields, bare to the water's edge.",
      "buildsOn": ["wildlife:management:watch-return"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "Which change helps stream wildlife most?",
        "choices": ["Straighten the stream", "Plant a narrow strip of mown grass along the bank", "Plant a wide strip of grass and trees along the bank", "Mow right to the water"],
        "correct": "Plant a wide strip of grass and trees along the bank",
        "derivation": "A wide vegetated buffer shades water, traps soil and gives cover and food along the bank."
      },
      "topicId": "wildlife:management",
      "tier": "explorer",
      "lessonId": "wildlife-lesson-management",
      "taughtConcepts": ["riparian-buffers"],
      "source": {
        "agency": "US Fish & Wildlife Service",
        "title": "Inventory and Monitoring Plan, Washita and Optima NWR",
        "url": "https://iris.fws.gov/APPS/ServCat/DownloadFile/53131"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "US Fish & Wildlife Service — Inventory and Monitoring Plan, Washita and Optima NWR",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "b21d2fecbef50e9e50384e0eb88d2d3d1782f68e8e865e6f653af6d971cacc3b"
    },
  {
      "id": "wildlife:management:invasives",
      "group": "10-18",
      "released": false,
      "objective": "After this, a learner can explain why an introduced species can harm natives.",
      "standard": "UNVERIFIED",
      "why": "A new plant spreads across the prairie faster than anything planted it.",
      "buildsOn": ["wildlife:management:buffers"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "Why can an introduced plant take over a prairie?",
        "choices": ["Native plants stop growing", "It can only grow in rich, fertilised soil", "It is always taller", "It may arrive without the insects and diseases that checked it at home"],
        "correct": "It may arrive without the insects and diseases that checked it at home",
        "derivation": "Without its old enemies, an introduced species can spread unchecked and crowd out natives — but not every introduced species becomes invasive."
      },
      "topicId": "wildlife:management",
      "tier": "explorer",
      "lessonId": "wildlife-lesson-management",
      "taughtConcepts": ["invasive-species"],
      "source": {
        "agency": "USDA Natural Resources Conservation Service",
        "title": "Riparian buffers guard streams",
        "url": "https://www.nrcs.usda.gov/programs-initiatives/working-lands-for-wildlife/news/riparian-buffers-guard-streams-provides"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "USDA Natural Resources Conservation Service — Riparian buffers guard streams",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "2cefec2724ddd9e84eca297729d97e2c3dd8f37600c07dbc95ac2bf26b4d7ed3"
    },
  {
      "id": "wildlife:management:endangered",
      "group": "10-18",
      "released": false,
      "objective": "After this, a learner can separate endangered from threatened.",
      "standard": "UNVERIFIED",
      "why": "Two species, two levels of danger.",
      "buildsOn": ["wildlife:management:invasives"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "Under the Endangered Species Act, a threatened species is one that…",
        "choices": ["Is likely to become endangered in the foreseeable future", "Is already extinct", "Is common everywhere", "Needs no protection"],
        "correct": "Is likely to become endangered in the foreseeable future",
        "derivation": "Endangered means in danger of extinction now; threatened means likely to become endangered soon."
      },
      "topicId": "wildlife:management",
      "tier": "field-ready",
      "lessonId": "wildlife-lesson-management",
      "taughtConcepts": ["endangered-threatened"],
      "source": {
        "agency": "US Fish & Wildlife Service",
        "title": "Listing and Classification",
        "url": "https://www.fws.gov/program/listing-and-classification/about-us"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "US Fish & Wildlife Service — Listing and Classification",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "5a76470038d965687d92cdd96e05873078705f1a833e2a17bf6a0e53346a976f"
    },
  {
      "id": "wildlife:management:monitor-evidence",
      "group": "10-18",
      "released": false,
      "objective": "After this, a learner can decide from monitoring evidence.",
      "standard": "UNVERIFIED",
      "why": "Three springs of bird counts line the notebook.",
      "buildsOn": ["wildlife:management:endangered"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "Buffer plantings survive, but bird counts stay flat while a neighbour's unmown field gains birds. The adaptive next step is…",
        "choices": ["Declare buffers useless forever", "Compare habitats, adjust management, keep monitoring", "Stop counting", "Mow everything"],
        "correct": "Compare habitats, adjust management, keep monitoring",
        "derivation": "Adaptive management uses monitoring evidence to adjust actions, not abandon learning."
      },
      "topicId": "wildlife:management",
      "tier": "field-ready",
      "lessonId": "wildlife-lesson-management",
      "taughtConcepts": ["monitoring", "adaptive-management"],
      "source": {
        "agency": "US Fish & Wildlife Service",
        "title": "Listing and Classification",
        "url": "https://www.fws.gov/program/listing-and-classification/about-us"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "US Fish & Wildlife Service — Listing and Classification",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "88fc1d34f787efee20f35c53984e597746ec38655dd34f01173efb28aaaee409"
    },
  {
      "id": "wildlife:management:introduced-not-invasive",
      "group": "10-18",
      "released": false,
      "objective": "After this, a learner can separate introduced from invasive.",
      "standard": "UNVERIFIED",
      "why": "A garden plant escapes but never spreads.",
      "buildsOn": ["wildlife:management:monitor-evidence"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "A non-native garden plant survives by a fence but never spreads or harms natives. It is…",
        "choices": ["Invasive by definition", "Native", "Introduced, but not invasive", "Endangered"],
        "correct": "Introduced, but not invasive",
        "derivation": "Invasive requires thriving and harm; introduced alone does not make a species invasive."
      },
      "topicId": "wildlife:management",
      "tier": "master",
      "lessonId": "wildlife-lesson-management",
      "taughtConcepts": ["invasive-species"],
      "source": {
        "agency": "US Fish & Wildlife Service",
        "title": "Inventory and Monitoring Plan, Washita and Optima NWR",
        "url": "https://iris.fws.gov/APPS/ServCat/DownloadFile/53131"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "US Fish & Wildlife Service — Inventory and Monitoring Plan, Washita and Optima NWR",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "6f9140bc413dcd0015525605045e46c9e4794fee80469e54fb017d1591eeb4be"
    },
  {
      "id": "wildlife:management:plan-order",
      "group": "18+",
      "released": false,
      "objective": "After this, a learner can order the steps of a habitat management plan.",
      "standard": "UNVERIFIED",
      "why": "A landowner wants more wildlife and a working farm, both.",
      "buildsOn": ["wildlife:management:introduced-not-invasive"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "What is the sound first step in a habitat plan for a farm?",
        "choices": ["Release animals first", "Choose which animals to attract before mapping the land", "Buy plants first", "Walk the land and map what habitat already exists"],
        "correct": "Walk the land and map what habitat already exists",
        "derivation": "Inventory first: existing habitat, soils and water decide what to protect, plant or change — then monitor and adapt."
      },
      "topicId": "wildlife:management",
      "tier": "master",
      "lessonId": "wildlife-lesson-management",
      "taughtConcepts": ["inventory", "adaptive-management", "monitoring"],
      "source": {
        "agency": "USDA Natural Resources Conservation Service",
        "title": "Riparian buffers guard streams",
        "url": "https://www.nrcs.usda.gov/programs-initiatives/working-lands-for-wildlife/news/riparian-buffers-guard-streams-provides"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "USDA Natural Resources Conservation Service — Riparian buffers guard streams",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "139788889016da6e8533e934755d423ed076c09cfc368943064f011c3e42be7b"
    }
];
