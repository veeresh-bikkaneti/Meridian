/**
 * Wildlife records — habitat topic (10 puzzles, dark,
 * released: false, educatorVerdict UNVERIFIED under the
 * owner beta waiver). Split from items.ts by topic; record
 * content, order and contentHash values are unchanged —
 * items.ts aggregates every topic in trail order.
 */
import type { SubjectItem } from "../../../kit/subject-item.ts";

export const HABITAT_RECORDS: SubjectItem[] = [
  {
      "id": "wildlife:habitat:needs",
      "group": "7-10",
      "released": false,
      "objective": "After this, a learner can name the four things every wild animal needs from its habitat.",
      "standard": "UNVERIFIED",
      "why": "A pond, a meadow and a woodland edge, all in one walk.",
      "buildsOn": [],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "Which set lists what every wild animal needs from the place it lives?",
        "choices": ["Food and toys", "Food, water, shelter and space", "Only water"],
        "correct": "Food, water, shelter and space",
        "derivation": "Habitat must supply food, water, shelter or cover, and enough space."
      },
      "topicId": "wildlife:habitat",
      "tier": "beginner",
      "lessonId": "wildlife-lesson-habitat",
      "taughtConcepts": ["habitat-needs", "food", "water", "shelter-cover", "space"],
      "source": {
        "agency": "US Fish & Wildlife Service",
        "title": "What We Do — Stone Lakes National Wildlife Refuge",
        "url": "https://www.fws.gov/locations/stone-lakes-national-wildlife-refuge/what-we-do"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "US Fish & Wildlife Service — What We Do — Stone Lakes National Wildlife Refuge",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "3e0440ddb293e570b59446fa459c197a120fbc95e31109fd47a13b56d7620b0d"
    },
  {
      "id": "wildlife:habitat:edge",
      "group": "7-10",
      "released": false,
      "objective": "After this, a learner can explain why the edge between field and forest is used by many kinds of animals.",
      "standard": "UNVERIFIED",
      "why": "Morning light on the meadow, and the woodland is waking up.",
      "buildsOn": ["wildlife:habitat:needs"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "Where are field and forest both close enough to use in one short trip?",
        "choices": ["In the middle of a bare field", "On a paved lot", "Where field meets forest"],
        "correct": "Where field meets forest",
        "derivation": "An edge puts open-ground food next to tree cover, so many species feed and hide there. Edges do not always hold the most species, but they are busy places."
      },
      "topicId": "wildlife:habitat",
      "tier": "beginner",
      "lessonId": "wildlife-lesson-habitat",
      "taughtConcepts": ["edge", "food", "shelter-cover"],
      "source": {
        "agency": "USDA Forest Service",
        "title": "2.10 Edge Effects of Corridors",
        "url": "https://www.fs.usda.gov/nac/buffers/guidelines/2_biodiversity/10.html"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "USDA Forest Service — 2.10 Edge Effects of Corridors",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "a3a26e97516ed5ad7814baaa094138717be0d21adb4d78eb1b33d9b8f137b289"
    },
  {
      "id": "wildlife:habitat:shelter",
      "group": "7-10",
      "released": false,
      "objective": "After this, a learner can pick shelter for a small animal hiding from a hawk.",
      "standard": "UNVERIFIED",
      "why": "A shadow sweeps over the grass and everything goes quiet.",
      "buildsOn": ["wildlife:habitat:edge"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "A mouse sees a hawk's shadow. Where is it safest?",
        "choices": ["Under a brush pile", "In the middle of short grass", "On top of a fence post"],
        "correct": "Under a brush pile",
        "derivation": "Brush piles are cover: they hide small animals from hunters and weather."
      },
      "topicId": "wildlife:habitat",
      "tier": "beginner",
      "lessonId": "wildlife-lesson-habitat",
      "taughtConcepts": ["shelter-cover"],
      "source": {
        "agency": "Missouri Department of Conservation",
        "title": "Raccoon (field guide)",
        "url": "https://mdc.mo.gov/discover-nature/field-guide/raccoon"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "Missouri Department of Conservation — Raccoon (field guide)",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "7665d9d9f2340088a775eeb7b7d2f3ab3d7e603b1dcc4875a565479a0dc3f55d"
    },
  {
      "id": "wildlife:habitat:water",
      "group": "7-10",
      "released": false,
      "objective": "After this, a learner can say why animals gather near water in dry weather.",
      "standard": "UNVERIFIED",
      "why": "The creek is low and the mud at its edge is full of prints.",
      "buildsOn": ["wildlife:habitat:shelter"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "In a dry month, why do so many animals visit the creek?",
        "choices": ["They like wet feet", "They need drinking water", "Water makes them invisible"],
        "correct": "They need drinking water",
        "derivation": "Every animal needs water, so in dry weather they travel to where water remains."
      },
      "topicId": "wildlife:habitat",
      "tier": "explorer",
      "lessonId": "wildlife-lesson-habitat",
      "taughtConcepts": ["water", "habitat-needs"],
      "source": {
        "agency": "US Fish & Wildlife Service",
        "title": "What We Do — Stone Lakes National Wildlife Refuge",
        "url": "https://www.fws.gov/locations/stone-lakes-national-wildlife-refuge/what-we-do"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "US Fish & Wildlife Service — What We Do — Stone Lakes National Wildlife Refuge",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "fe5406400008d4cffa2035b74d20dbccf399827fcde39042ced55635567f68ad"
    },
  {
      "id": "wildlife:habitat:arrangement",
      "group": "10-18",
      "released": false,
      "objective": "After this, a learner can judge habitat by how close the four needs sit together.",
      "standard": "UNVERIFIED",
      "why": "Two meadows, both green, but only one has everything near.",
      "buildsOn": ["wildlife:habitat:water"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "Meadow A has food, water, shelter and space side by side. Meadow B has the same four, miles apart. Which is better habitat for a rabbit?",
        "choices": ["Meadow B, because rabbits like long trips", "They are equal, because the list is the same", "Neither, rabbits need no shelter", "Meadow A, because the needs are close together"],
        "correct": "Meadow A, because the needs are close together",
        "derivation": "Arrangement matters: needs close together mean less travel and less danger between them."
      },
      "topicId": "wildlife:habitat",
      "tier": "explorer",
      "lessonId": "wildlife-lesson-habitat",
      "taughtConcepts": ["arrangement", "habitat-needs"],
      "source": {
        "agency": "USDA Forest Service",
        "title": "2.10 Edge Effects of Corridors",
        "url": "https://www.fs.usda.gov/nac/buffers/guidelines/2_biodiversity/10.html"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "USDA Forest Service — 2.10 Edge Effects of Corridors",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "a03e00e0d9f5bdeb0749ed6ce77976f1770103d2311b71afe75aae35b197feac"
    },
  {
      "id": "wildlife:habitat:home-range",
      "group": "10-18",
      "released": false,
      "objective": "After this, a learner can define home range.",
      "standard": "UNVERIFIED",
      "why": "A fox crosses the same fields and woods every night.",
      "buildsOn": ["wildlife:habitat:arrangement"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "What is an animal's home range?",
        "choices": ["The whole area it travels to live", "The den where it sleeps", "Only the part it defends", "The place it was born"],
        "correct": "The whole area it travels to live",
        "derivation": "A home range is the full area an animal uses for food, water, shelter and mates."
      },
      "topicId": "wildlife:habitat",
      "tier": "explorer",
      "lessonId": "wildlife-lesson-habitat",
      "taughtConcepts": ["home-range", "space"],
      "source": {
        "agency": "Missouri Department of Conservation",
        "title": "Raccoon (field guide)",
        "url": "https://mdc.mo.gov/discover-nature/field-guide/raccoon"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "Missouri Department of Conservation — Raccoon (field guide)",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "d3deb7ef6e92e7edfe1d91d19eadb44dcd383d88361b14f1f14c9f70d8ddcb92"
    },
  {
      "id": "wildlife:habitat:territory",
      "group": "10-18",
      "released": false,
      "objective": "After this, a learner can separate territory from home range.",
      "standard": "UNVERIFIED",
      "why": "A songbird sings from the same fence posts every morning.",
      "buildsOn": ["wildlife:habitat:home-range"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "A bird chases rivals away from one corner of the area it travels. That defended corner is its…",
        "choices": ["Home range", "Territory", "Habitat", "Migration route"],
        "correct": "Territory",
        "derivation": "A territory is the defended part of a home range; the home range is the whole travelled area."
      },
      "topicId": "wildlife:habitat",
      "tier": "field-ready",
      "lessonId": "wildlife-lesson-habitat",
      "taughtConcepts": ["territory", "home-range"],
      "source": {
        "agency": "US Fish & Wildlife Service",
        "title": "What We Do — Stone Lakes National Wildlife Refuge",
        "url": "https://www.fws.gov/locations/stone-lakes-national-wildlife-refuge/what-we-do"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "US Fish & Wildlife Service — What We Do — Stone Lakes National Wildlife Refuge",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "dcfa7f7beb60cf39b6efeab0026a9230ae2eedd1717ebb7bf31e67a09620111f"
    },
  {
      "id": "wildlife:habitat:missing-need",
      "group": "10-18",
      "released": false,
      "objective": "After this, a learner can spot the missing habitat need in a field scene.",
      "standard": "UNVERIFIED",
      "why": "Tall grass, brush piles and seeds everywhere — but the ground is dry.",
      "buildsOn": ["wildlife:habitat:territory"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "A field has food, brush shelter and plenty of space, yet rabbits keep leaving in summer. What is most likely missing?",
        "choices": ["More space", "Taller grass", "Water", "More brush"],
        "correct": "Water",
        "derivation": "Check the four needs: food, shelter and space are present, so water is the missing need."
      },
      "topicId": "wildlife:habitat",
      "tier": "field-ready",
      "lessonId": "wildlife-lesson-habitat",
      "taughtConcepts": ["habitat-needs", "water", "arrangement"],
      "source": {
        "agency": "USDA Forest Service",
        "title": "2.10 Edge Effects of Corridors",
        "url": "https://www.fs.usda.gov/nac/buffers/guidelines/2_biodiversity/10.html"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "USDA Forest Service — 2.10 Edge Effects of Corridors",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "0e028fb3c2cb0e4a65ce5f72f0ca96ca1951f55029db15b8909f683c1b6f1d92"
    },
  {
      "id": "wildlife:habitat:edge-tradeoff",
      "group": "10-18",
      "released": false,
      "objective": "After this, a learner can weigh an edge benefit against a cost.",
      "standard": "UNVERIFIED",
      "why": "A new path cuts the woods and sunlight spills in.",
      "buildsOn": ["wildlife:habitat:missing-need"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "Cutting a wide path through deep forest creates new edge. Who may lose out?",
        "choices": ["Animals that feed along edges", "Plants that like sunlight", "No animal is affected", "Animals that need deep, quiet forest interior"],
        "correct": "Animals that need deep, quiet forest interior",
        "derivation": "Edge helps edge species but shrinks interior habitat; forest-interior animals can lose."
      },
      "topicId": "wildlife:habitat",
      "tier": "master",
      "lessonId": "wildlife-lesson-habitat",
      "taughtConcepts": ["edge", "shelter-cover"],
      "source": {
        "agency": "Missouri Department of Conservation",
        "title": "Raccoon (field guide)",
        "url": "https://mdc.mo.gov/discover-nature/field-guide/raccoon"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "Missouri Department of Conservation — Raccoon (field guide)",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "0161fd9f4754ddd57be876a8e20fd0fce4ddaa76ebbf90272630d157e5b79d48"
    },
  {
      "id": "wildlife:habitat:plan-tradeoff",
      "group": "18+",
      "released": false,
      "objective": "After this, a learner can choose a habitat plan weighing needs and trade-offs.",
      "standard": "UNVERIFIED",
      "why": "A farm corner could become pond, prairie or brush — not all three.",
      "buildsOn": ["wildlife:habitat:edge-tradeoff"],
      "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
      "answer": {
        "prompt": "A landowner can restore one corner: a pond far from cover, or brush and grass beside the existing creek. Which better serves the most wildlife, and why?",
        "choices": ["Brush and grass by the creek, because needs sit close together", "The far pond, because water alone is enough", "Either, arrangement does not matter", "Neither, farms cannot help wildlife"],
        "correct": "Brush and grass by the creek, because needs sit close together",
        "derivation": "Needs arranged close together serve more species; a lone pond far from cover leaves shelter and food distant."
      },
      "topicId": "wildlife:habitat",
      "tier": "master",
      "lessonId": "wildlife-lesson-habitat",
      "taughtConcepts": ["arrangement", "edge", "habitat-needs"],
      "source": {
        "agency": "US Fish & Wildlife Service",
        "title": "What We Do — Stone Lakes National Wildlife Refuge",
        "url": "https://www.fws.gov/locations/stone-lakes-national-wildlife-refuge/what-we-do"
      },
      "educatorVerdict": "UNVERIFIED",
      "provenance": {
        "source": "US Fish & Wildlife Service — What We Do — Stone Lakes National Wildlife Refuge",
        "verifiedOn": "2026-12-27"
      },
      "media": [],
      "leadPolicy": "answer-not-in-lead",
      "contentHash": "8aecc7879bfc5fc731259e6d07a710597f2504a11cdb3df506a64f59620a3e5a"
    }
];
