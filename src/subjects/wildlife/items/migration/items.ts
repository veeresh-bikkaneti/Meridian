/**
 * Wildlife records — migration topic (10 puzzles, dark,
 * released: false, educatorVerdict UNVERIFIED under the
 * owner beta waiver). Split from items.ts by topic; record
 * content, order and contentHash values are unchanged —
 * items.ts aggregates every topic in trail order.
 */
import type { SubjectItem } from "../../../kit/subject-item.ts";

export const MIGRATION_RECORDS: SubjectItem[] = [
  {
      "id": "wildlife:migration:why-travel",
      "group": "7-10",
      "released": false,
      "objective": "After this, a learner can say why birds migrate.",
      "standard": "UNVERIFIED",
      "why": "The marsh empties upward at dawn.",
      "buildsOn": ["wildlife:populations:manage-herd"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "Why do many birds fly south before winter?",
        "choices": ["Food and warmth are easier to find there", "They dislike snowflakes", "The north disappears"],
        "correct": "Food and warmth are easier to find there",
        "derivation": "Migration follows food and milder weather between breeding and wintering areas."
      },
      "topicId": "wildlife:migration",
      "tier": "beginner",
      "lessonId": "wildlife-lesson-migration",
      "taughtConcepts": ["migration"],
      "source": {
        "agency": "US Fish & Wildlife Service",
        "title": "Migratory Bird Program Administrative Flyways",
        "url": "https://www.fws.gov/partner/migratory-bird-program-administrative-flyways?page=18"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "US Fish & Wildlife Service — Migratory Bird Program Administrative Flyways",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "594fe40e36353949446b85ef6ff7b056a8378d76eeb15b0278e206056682a7bf"
    },
  {
      "id": "wildlife:migration:stopover-rest",
      "group": "7-10",
      "released": false,
      "objective": "After this, a learner can explain a stopover.",
      "standard": "UNVERIFIED",
      "why": "Tired travellers settle on a quiet wetland.",
      "buildsOn": ["wildlife:migration:why-travel"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "A stopover wetland helps migrating birds by giving them…",
        "choices": ["A place to build winter nests", "Rest, food and shelter on the journey", "Permanent homes"],
        "correct": "Rest, food and shelter on the journey",
        "derivation": "Stopovers are refuelling stations: rest, food and shelter between long flights."
      },
      "topicId": "wildlife:migration",
      "tier": "beginner",
      "lessonId": "wildlife-lesson-migration",
      "taughtConcepts": ["stopover", "migration"],
      "source": {
        "agency": "US Fish & Wildlife Service",
        "title": "Migration: It's a Risky Journey!",
        "url": "https://www.fws.gov/story/migration-its-risky-journey?page=113"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "US Fish & Wildlife Service — Migration: It's a Risky Journey!",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "a6db53517e965b1a2408f55edb76541b91b1df4bdee140162e6ba25d36fd3db4"
    },
  {
      "id": "wildlife:migration:seasons-return",
      "group": "7-10",
      "released": false,
      "objective": "After this, a learner can know migration is a round trip.",
      "standard": "UNVERIFIED",
      "why": "The light lengthens over the fields.",
      "buildsOn": ["wildlife:migration:stopover-rest"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "Birds that flew south for winter usually…",
        "choices": ["Stay south forever", "Fly to the moon", "Return north to breed in spring"],
        "correct": "Return north to breed in spring",
        "derivation": "Migration is seasonal and round-trip: south for winter, north to breed."
      },
      "topicId": "wildlife:migration",
      "tier": "beginner",
      "lessonId": "wildlife-lesson-migration",
      "taughtConcepts": ["migration"],
      "source": {
        "agency": "USDA Forest Service",
        "title": "Natural forest succession and fire history",
        "url": "https://research.fs.usda.gov/treesearch/28680"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "USDA Forest Service — Natural forest succession and fire history",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "518738cc91c09b75b8587b89f0f2d76a995b4298d641c8a02c05d9abc6a9be94"
    },
  {
      "id": "wildlife:migration:old-field",
      "group": "7-10",
      "released": false,
      "objective": "After this, a learner can recognise an old field changing.",
      "standard": "UNVERIFIED",
      "why": "An old field, left alone, changes year by year.",
      "buildsOn": ["wildlife:migration:seasons-return"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "An old field left alone for many years will most likely become…",
        "choices": ["Shrubs and young trees, then forest", "A desert", "A pond at once"],
        "correct": "Shrubs and young trees, then forest",
        "derivation": "Succession moves old fields through shrubs and young trees toward forest, at a pace set by region and soil."
      },
      "topicId": "wildlife:migration",
      "tier": "explorer",
      "lessonId": "wildlife-lesson-migration",
      "taughtConcepts": ["succession"],
      "source": {
        "agency": "US Fish & Wildlife Service",
        "title": "Migratory Bird Program Administrative Flyways",
        "url": "https://www.fws.gov/partner/migratory-bird-program-administrative-flyways?page=18"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "US Fish & Wildlife Service — Migratory Bird Program Administrative Flyways",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "bcce15f5f877bff2d97b857053727baca6c5b5d079964ae6254176840ca5a33c"
    },
  {
      "id": "wildlife:ecology:succession",
      "group": "10-18",
      "released": false,
      "objective": "After this, a learner can order succession from bare ground to forest.",
      "standard": "UNVERIFIED",
      "why": "An old field, left alone, changes year by year.",
      "buildsOn": ["wildlife:migration:old-field"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "An old field is left alone for decades. What is the usual order of change?",
        "choices": ["Forest first, then grasses", "Grasses, then shrubs, then young trees, then forest", "Shrubs, then grasses, then young trees, then forest", "Shrubs, then bare rock"],
        "correct": "Grasses, then shrubs, then young trees, then forest",
        "derivation": "Succession often moves from grasses and wildflowers to shrubs, then pioneer trees, then mature forest — though paths and pace vary by region."
      },
      "topicId": "wildlife:migration",
      "tier": "explorer",
      "lessonId": "wildlife-lesson-migration",
      "taughtConcepts": ["succession"],
      "source": {
        "agency": "US Fish & Wildlife Service",
        "title": "Migration: It's a Risky Journey!",
        "url": "https://www.fws.gov/story/migration-its-risky-journey?page=113"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "US Fish & Wildlife Service — Migration: It's a Risky Journey!",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "62a7c46aa87148beb42d37583ad94b0d1464f8c2ffdffe34bdc743be916aa906"
    },
  {
      "id": "wildlife:migration:flyways",
      "group": "10-18",
      "released": false,
      "objective": "After this, a learner can name the North American flyways.",
      "standard": "UNVERIFIED",
      "why": "Four great sky-roads cross the continent.",
      "buildsOn": ["wildlife:ecology:succession"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "North America's four administrative flyways are…",
        "choices": ["North, South, East and West", "River, Lake, Coast and Mountain", "Atlantic, Mississippi, Central and Pacific", "Spring, Summer, Autumn and Winter"],
        "correct": "Atlantic, Mississippi, Central and Pacific",
        "derivation": "Migratory birds are managed along the Atlantic, Mississippi, Central and Pacific flyways."
      },
      "topicId": "wildlife:migration",
      "tier": "explorer",
      "lessonId": "wildlife-lesson-migration",
      "taughtConcepts": ["flyways", "migration"],
      "source": {
        "agency": "US Fish & Wildlife Service",
        "title": "Migratory Bird Program Administrative Flyways",
        "url": "https://www.fws.gov/partner/migratory-bird-program-administrative-flyways?page=18"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "US Fish & Wildlife Service — Migratory Bird Program Administrative Flyways",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "956620d6cd2c27a92ec3670283d3770449e0a9b0ff97c65d549c7d70645afbdc"
    },
  {
      "id": "wildlife:migration:fragmentation",
      "group": "10-18",
      "released": false,
      "objective": "After this, a learner can define habitat fragmentation.",
      "standard": "UNVERIFIED",
      "why": "A highway cuts the wetland from the woods.",
      "buildsOn": ["wildlife:migration:flyways"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "Habitat fragmentation means…",
        "choices": ["Habitat grows larger", "Animals migrate faster", "Forest turns to grassland overnight", "Habitat is split into smaller, separated pieces"],
        "correct": "Habitat is split into smaller, separated pieces",
        "derivation": "Fragmentation breaks connected habitat into isolated pieces, raising travel risk."
      },
      "topicId": "wildlife:migration",
      "tier": "field-ready",
      "lessonId": "wildlife-lesson-migration",
      "taughtConcepts": ["fragmentation", "corridors"],
      "source": {
        "agency": "US Fish & Wildlife Service",
        "title": "Migratory Bird Program Administrative Flyways",
        "url": "https://www.fws.gov/partner/migratory-bird-program-administrative-flyways?page=18"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "US Fish & Wildlife Service — Migratory Bird Program Administrative Flyways",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "a9aa463495c0db0e951be92082ace992cacbde063f721ea5ed10e2debc294d0a"
    },
  {
      "id": "wildlife:migration:broken-chain",
      "group": "10-18",
      "released": false,
      "objective": "After this, a learner can find the failed link in a migration chain.",
      "standard": "UNVERIFIED",
      "why": "Both ends of the journey remain, yet birds arrive thin.",
      "buildsOn": ["wildlife:migration:fragmentation"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "Breeding and wintering grounds are protected, but migrants arrive exhausted. The likely failed link is…",
        "choices": ["Stopover habitat lost along the route", "Birds forgot the way", "Winter became summer", "Flyways moved"],
        "correct": "Stopover habitat lost along the route",
        "derivation": "Migration needs the whole chain; losing stopovers raises the journey's energy cost."
      },
      "topicId": "wildlife:migration",
      "tier": "field-ready",
      "lessonId": "wildlife-lesson-migration",
      "taughtConcepts": ["stopover", "fragmentation", "migration"],
      "source": {
        "agency": "US Fish & Wildlife Service",
        "title": "Migration: It's a Risky Journey!",
        "url": "https://www.fws.gov/story/migration-its-risky-journey?page=113"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "US Fish & Wildlife Service — Migration: It's a Risky Journey!",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "74e52fa15749352c042d22f1aa218063c20afd79606ef10d1f87f53563b098b8"
    },
  {
      "id": "wildlife:migration:corridor-fix",
      "group": "10-18",
      "released": false,
      "objective": "After this, a learner can choose a corridor fix.",
      "standard": "UNVERIFIED",
      "why": "Frogs must cross between pond and woods each spring.",
      "buildsOn": ["wildlife:migration:broken-chain"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "Which change best reconnects a pond and woods split by a road?",
        "choices": ["A taller fence along the road", "A vegetated corridor with a safe crossing", "Draining the pond", "Paving the woods"],
        "correct": "A vegetated corridor with a safe crossing",
        "derivation": "Corridors and safe crossings restore movement between split habitats."
      },
      "topicId": "wildlife:migration",
      "tier": "master",
      "lessonId": "wildlife-lesson-migration",
      "taughtConcepts": ["corridors", "fragmentation"],
      "source": {
        "agency": "USDA Forest Service",
        "title": "Natural forest succession and fire history",
        "url": "https://research.fs.usda.gov/treesearch/28680"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "USDA Forest Service — Natural forest succession and fire history",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "3f663f4afbddf125b8d284b9c7c8d2d61195e979cce00c692a123db2a7b78e27"
    },
  {
      "id": "wildlife:migration:landscape-plan",
      "group": "18+",
      "released": false,
      "objective": "After this, a learner can plan across a landscape weighing links and stages.",
      "standard": "UNVERIFIED",
      "why": "One budget, three fields, and a flyway overhead.",
      "buildsOn": ["wildlife:migration:corridor-fix"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "A county can fund one project: protect a stopover wetland, plant a corridor, or let an old field succeed to forest. The soundest first step is…",
        "choices": ["Always plant trees first", "Fund the prettiest site", "Survey which link in the migration chain is weakest, then fund that", "Split funds evenly without evidence"],
        "correct": "Survey which link in the migration chain is weakest, then fund that",
        "derivation": "Landscape choices need evidence about the weakest link; each option helps a different stage."
      },
      "topicId": "wildlife:migration",
      "tier": "master",
      "lessonId": "wildlife-lesson-migration",
      "taughtConcepts": ["corridors", "stopover", "succession"],
      "source": {
        "agency": "US Fish & Wildlife Service",
        "title": "Migratory Bird Program Administrative Flyways",
        "url": "https://www.fws.gov/partner/migratory-bird-program-administrative-flyways?page=18"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "US Fish & Wildlife Service — Migratory Bird Program Administrative Flyways",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "c7979467fc979db7e69df78c7a1e4d5e1a58cc952ea765b56b7e58896f907cb1"
    }
];
