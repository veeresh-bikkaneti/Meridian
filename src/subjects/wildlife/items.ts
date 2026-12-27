/**
 * Wildlife records — Envirothon Wildlife station coursework, dark.
 * 70 original puzzles across 7 teach-first topics (10 each,
 * beginner/explorer/field-ready/master 3/3/2/2), every record
 * explicitly released: false. Facts background-verified against
 * official primary sources under the owner beta waiver
 * (2026-12-27); educatorVerdict stays UNVERIFIED until a human
 * educator signs — see EDUCATOR-PACKET.md. No competition test
 * text is used; questions are original.
 * contentHash: sha256 of the canonical record (JSON, sorted keys,
 * no spaces) excluding contentHash itself; hash.ts recomputes it.
 */
import type { AgeGroup, UnitItem } from "../kit/types.ts";
import { toUnitItem } from "../kit/subject-item.ts";
import type { SubjectItem, SubjectAnswer } from "../kit/subject-item.ts";
export { SubjectItemSchema, toAnswerEntry, toUnitItem } from "../kit/subject-item.ts";
export type { SubjectItem, SubjectAnswer };
export const WILDLIFE_RECORDS: SubjectItem[] = [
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
  },
  {
    "id": "wildlife:signs:tracks",
    "group": "7-10",
    "released": false,
    "objective": "After this, a learner can match a five-toed hand-like track to its maker.",
    "standard": "UNVERIFIED",
    "why": "Muddy prints by a stream, left by a night visitor.",
    "buildsOn": ["wildlife:habitat:plan-tradeoff"],
    "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
    "answer": {
      "prompt": "A muddy print looks like a tiny human hand with five long toes. Which animal left it?",
      "choices": ["Deer", "Rabbit", "Raccoon"],
      "correct": "Raccoon",
      "derivation": "Raccoons leave hand-like prints with five long toes on front and back feet."
    },
    "topicId": "wildlife:signs",
    "tier": "beginner",
    "lessonId": "wildlife-lesson-signs",
    "taughtConcepts": ["tracks"],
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
    "contentHash": "bd5a7871b9b27b4b02a8a28d3d08eddcabc67e8a0f727017d4784c1e08885cae"
  },
  {
    "id": "wildlife:signs:scat-and-pellets",
    "group": "7-10",
    "released": false,
    "objective": "After this, a learner can tell that round pellets on a trail are likely deer sign.",
    "standard": "UNVERIFIED",
    "why": "Small round pellets scattered where an animal rested.",
    "buildsOn": ["wildlife:signs:tracks"],
    "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
    "answer": {
      "prompt": "You find a scatter of small round pellets on a forest trail. Which animal most likely left them?",
      "choices": ["Deer", "Fox", "Owl"],
      "correct": "Deer",
      "derivation": "Deer often leave small round pellets in a loose scatter. Pellet shape alone is weak evidence, so trackers look for tracks or beds nearby too."
    },
    "topicId": "wildlife:signs",
    "tier": "beginner",
    "lessonId": "wildlife-lesson-signs",
    "taughtConcepts": ["scat-pellets"],
    "source": {
      "agency": "Indiana Department of Natural Resources",
      "title": "Deer Scouting Basics",
      "url": "https://www.in.gov/dnr/fish-and-wildlife/wildlife-resources/animals/white-tailed-deer/deer-scouting-basics"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": {
      "source": "Indiana Department of Natural Resources — Deer Scouting Basics",
      "verifiedOn": "2026-12-27"
    },
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "d8227284f5d3f2fca660c5ac906a59379d1e071d5244fdf2c29d7689e88a40b1"
  },
  {
    "id": "wildlife:signs:bed",
    "group": "7-10",
    "released": false,
    "objective": "After this, a learner can recognise a flattened grass bed as animal sign.",
    "standard": "UNVERIFIED",
    "why": "An oval of flattened grass in the middle of the meadow.",
    "buildsOn": ["wildlife:signs:scat-and-pellets"],
    "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
    "answer": {
      "prompt": "An oval patch of grass is pressed flat where something rested. This is an example of…",
      "choices": ["A nest of eggs", "Animal sign", "A burrow entrance"],
      "correct": "Animal sign",
      "derivation": "Beds — flattened resting spots — are sign: evidence an animal was there."
    },
    "topicId": "wildlife:signs",
    "tier": "beginner",
    "lessonId": "wildlife-lesson-signs",
    "taughtConcepts": ["beds", "sign-vs-sighting"],
    "source": {
      "agency": "USDA Forest Service",
      "title": "Intermountain Region Wildlife Safety",
      "url": "https://www.fs.usda.gov/r04/safety-ethics/wildlife-safety"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": {
      "source": "USDA Forest Service — Intermountain Region Wildlife Safety",
      "verifiedOn": "2026-12-27"
    },
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "b27ab447f6c7a71fc305af59cb46c5c36025df075f284501c1aca0bd87e5440d"
  },
  {
    "id": "wildlife:signs:safe-look",
    "group": "7-10",
    "released": false,
    "objective": "After this, a learner can observe sign safely without handling it.",
    "standard": "UNVERIFIED",
    "why": "Something interesting lies on the trail ahead.",
    "buildsOn": ["wildlife:signs:bed"],
    "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
    "answer": {
      "prompt": "You find droppings on a trail. What is the safe way to study them?",
      "choices": ["Pick them up to check the shape", "Carry them home in a pocket", "Look closely without touching"],
      "correct": "Look closely without touching",
      "derivation": "Scat can carry germs. Look, sketch or photograph, and leave it where it lies."
    },
    "topicId": "wildlife:signs",
    "tier": "explorer",
    "lessonId": "wildlife-lesson-signs",
    "taughtConcepts": ["safe-observing", "scat-pellets"],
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
    "contentHash": "9301398e949cecab02330a55bcc64d23251dd83012cc3976b9dcbd7a35d94e3c"
  },
  {
    "id": "wildlife:signs:rub-and-scrape",
    "group": "10-18",
    "released": false,
    "objective": "After this, a learner can read deer rubs and scrapes as sign.",
    "standard": "UNVERIFIED",
    "why": "A sapling stands with its bark rubbed raw at waist height.",
    "buildsOn": ["wildlife:signs:safe-look"],
    "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
    "answer": {
      "prompt": "A sapling with bark rubbed off and bare earth pawed beneath it is sign of what?",
      "choices": ["A beaver cutting wood", "A buck deer marking the area", "A bear climbing", "A porcupine gnawing the bark"],
      "correct": "A buck deer marking the area",
      "derivation": "Bucks rub antlers on saplings and paw scrapes to leave scent and sign."
    },
    "topicId": "wildlife:signs",
    "tier": "explorer",
    "lessonId": "wildlife-lesson-signs",
    "taughtConcepts": ["rubs-scrapes"],
    "source": {
      "agency": "Indiana Department of Natural Resources",
      "title": "Deer Scouting Basics",
      "url": "https://www.in.gov/dnr/fish-and-wildlife/wildlife-resources/animals/white-tailed-deer/deer-scouting-basics"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": {
      "source": "Indiana Department of Natural Resources — Deer Scouting Basics",
      "verifiedOn": "2026-12-27"
    },
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "193d84abfe2749294e84ef25e9b45bf69c8097c10d1701ebfe72a761ac43010e"
  },
  {
    "id": "wildlife:signs:feeding",
    "group": "10-18",
    "released": false,
    "objective": "After this, a learner can combine feeding sign with tracks.",
    "standard": "UNVERIFIED",
    "why": "Chewed stems and prints crowd the pond edge.",
    "buildsOn": ["wildlife:signs:rub-and-scrape"],
    "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
    "answer": {
      "prompt": "Stems are cut at an angle near a pond, with wide flat tracks in the mud. The best next step is…",
      "choices": ["Name the animal from the stems alone", "Ignore the tracks", "Check both clues together before naming the animal", "Wait to grab the animal"],
      "correct": "Check both clues together before naming the animal",
      "derivation": "Two clues together — feeding sign plus tracks — name the maker more surely than either alone."
    },
    "topicId": "wildlife:signs",
    "tier": "explorer",
    "lessonId": "wildlife-lesson-signs",
    "taughtConcepts": ["feeding-sign", "tracks"],
    "source": {
      "agency": "USDA Forest Service",
      "title": "Intermountain Region Wildlife Safety",
      "url": "https://www.fs.usda.gov/r04/safety-ethics/wildlife-safety"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": {
      "source": "USDA Forest Service — Intermountain Region Wildlife Safety",
      "verifiedOn": "2026-12-27"
    },
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "f21bd11fee78fe45f3047a3c2128912daa2322d7b9c4f88861513d0455a037ac"
  },
  {
    "id": "wildlife:signs:trail",
    "group": "10-18",
    "released": false,
    "objective": "After this, a learner can explain why animals reuse trails.",
    "standard": "UNVERIFIED",
    "why": "A narrow path threads the brush, worn smooth.",
    "buildsOn": ["wildlife:signs:feeding"],
    "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
    "answer": {
      "prompt": "Why do many animals use the same narrow trail through brush?",
      "choices": ["Trails are built by people for animals", "Animals cannot make new paths", "The trail hides their smell completely", "It is the easiest, safest route between needs"],
      "correct": "It is the easiest, safest route between needs",
      "derivation": "Trails link food, water and shelter by the easiest route, so many species share them."
    },
    "topicId": "wildlife:signs",
    "tier": "field-ready",
    "lessonId": "wildlife-lesson-signs",
    "taughtConcepts": ["trails", "sign-vs-sighting"],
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
    "contentHash": "a4e6d08153b956d989425422f0a32c414cb087a2bd349867de4e3a8af3a80de3"
  },
  {
    "id": "wildlife:signs:two-clues",
    "group": "10-18",
    "released": false,
    "objective": "After this, a learner can judge how sure a sign identification is.",
    "standard": "UNVERIFIED",
    "why": "Pellets on the trail, but the ground is too hard for prints.",
    "buildsOn": ["wildlife:signs:trail"],
    "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
    "answer": {
      "prompt": "Round pellets are the only sign, with no tracks nearby. How sure can you be a deer left them?",
      "choices": ["Only fairly sure; pellet shape alone is weak evidence", "Completely sure", "Not at all; pellets mean nothing", "Sure it was a rabbit"],
      "correct": "Only fairly sure; pellet shape alone is weak evidence",
      "derivation": "Pellet shape alone is weak evidence. A second clue, like tracks or a bed, makes the call surer."
    },
    "topicId": "wildlife:signs",
    "tier": "master",
    "lessonId": "wildlife-lesson-signs",
    "taughtConcepts": ["tracks", "scat-pellets", "sign-vs-sighting"],
    "source": {
      "agency": "Indiana Department of Natural Resources",
      "title": "Deer Scouting Basics",
      "url": "https://www.in.gov/dnr/fish-and-wildlife/wildlife-resources/animals/white-tailed-deer/deer-scouting-basics"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": {
      "source": "Indiana Department of Natural Resources — Deer Scouting Basics",
      "verifiedOn": "2026-12-27"
    },
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "1934320b49483dc187b92b04180042e19c72de66904e83a5922515e44572da9a"
  },
  {
    "id": "wildlife:signs:order",
    "group": "10-18",
    "released": false,
    "objective": "After this, a learner can read the order of events from overlapping tracks.",
    "standard": "UNVERIFIED",
    "why": "One set of prints crosses over another in the mud.",
    "buildsOn": ["wildlife:signs:two-clues"],
    "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
    "answer": {
      "prompt": "Rabbit prints are pressed on top of fox prints in wet mud. Which animal passed later?",
      "choices": ["The fox", "The rabbit", "Both at once", "You can never tell"],
      "correct": "The rabbit",
      "derivation": "The print on top was made last, so the rabbit crossed after the fox."
    },
    "topicId": "wildlife:signs",
    "tier": "field-ready",
    "lessonId": "wildlife-lesson-signs",
    "taughtConcepts": ["tracks", "trails"],
    "source": {
      "agency": "USDA Forest Service",
      "title": "Intermountain Region Wildlife Safety",
      "url": "https://www.fs.usda.gov/r04/safety-ethics/wildlife-safety"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": {
      "source": "USDA Forest Service — Intermountain Region Wildlife Safety",
      "verifiedOn": "2026-12-27"
    },
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "d639f5c4da811e5629b142b7633db36e4fab8e27aa59df41faf7846305443950"
  },
  {
    "id": "wildlife:signs:survey-plan",
    "group": "18+",
    "released": false,
    "objective": "After this, a learner can plan a sign survey that disturbs nothing.",
    "standard": "UNVERIFIED",
    "why": "A class wants to know who uses the school woods.",
    "buildsOn": ["wildlife:signs:order"],
    "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
    "answer": {
      "prompt": "Which plan best surveys wildlife sign without disturbing animals?",
      "choices": ["Collect scat samples by hand", "Bait trails with food to draw animals in", "Walk set routes, record sign with photos, touch nothing", "Follow fresh tracks until you find the animal"],
      "correct": "Walk set routes, record sign with photos, touch nothing",
      "derivation": "Set routes, photo records and no handling give evidence while keeping animals and students safe."
    },
    "topicId": "wildlife:signs",
    "tier": "master",
    "lessonId": "wildlife-lesson-signs",
    "taughtConcepts": ["sign-vs-sighting", "safe-observing", "trails"],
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
    "contentHash": "30b89e3d805241fa372339e751164849c0d366e5ca64475ad4e6380a1756b608"
  },
  {
    "id": "wildlife:id:beak",
    "group": "7-10",
    "released": false,
    "objective": "After this, a learner can match a long probing beak to feeding in mud.",
    "standard": "UNVERIFIED",
    "why": "A shore bird stitches the mudflat with its bill.",
    "buildsOn": ["wildlife:signs:survey-plan"],
    "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
    "answer": {
      "prompt": "A bird with a long, thin bill probes deep in mud. Its bill is shaped for…",
      "choices": ["Cracking big seeds", "Tearing meat", "Finding food hidden in mud"],
      "correct": "Finding food hidden in mud",
      "derivation": "Long thin bills probe mud for hidden invertebrates; shape matches the job."
    },
    "topicId": "wildlife:id",
    "tier": "beginner",
    "lessonId": "wildlife-lesson-id",
    "taughtConcepts": ["beaks-feet", "adaptations"],
    "source": {
      "agency": "Missouri Department of Conservation",
      "title": "Mountain Lion Signs",
      "url": "https://mdc.mo.gov/wildlife/report-wildlife-sightings/mountain-lion-reports/mountain-lion-signs"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": {
      "source": "Missouri Department of Conservation — Mountain Lion Signs",
      "verifiedOn": "2026-12-27"
    },
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "644ff5c70ccc37d154ed582c24b42506fc283e72e3ac580befee2b7d9e3ff729"
  },
  {
    "id": "wildlife:id:camouflage",
    "group": "7-10",
    "released": false,
    "objective": "After this, a learner can explain camouflage as an adaptation.",
    "standard": "UNVERIFIED",
    "why": "Something in the leaf litter is watching, perfectly still.",
    "buildsOn": ["wildlife:id:beak"],
    "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
    "answer": {
      "prompt": "A brown moth rests on brown bark and vanishes. This hiding trick is called…",
      "choices": ["Camouflage", "Migration", "Hibernation"],
      "correct": "Camouflage",
      "derivation": "Camouflage blends an animal with its background so hunters overlook it."
    },
    "topicId": "wildlife:id",
    "tier": "beginner",
    "lessonId": "wildlife-lesson-id",
    "taughtConcepts": ["camouflage", "adaptations"],
    "source": {
      "agency": "Alaska Department of Fish and Game",
      "title": "Become a Skull Detective",
      "url": "https://www.adfg.alaska.gov/index.cfm?adfg=wildlifenews.view_article&articles_id=1049"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": {
      "source": "Alaska Department of Fish and Game — Become a Skull Detective",
      "verifiedOn": "2026-12-27"
    },
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "f8fcff5dfbd96c843c12ba687fe72e8140c27ce5c1ac9cb4bc7fe07697046e81"
  },
  {
    "id": "wildlife:id:webbed-feet",
    "group": "7-10",
    "released": false,
    "objective": "After this, a learner can match webbed feet to swimming.",
    "standard": "UNVERIFIED",
    "why": "Ripples spread across the pond at dawn.",
    "buildsOn": ["wildlife:id:camouflage"],
    "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
    "answer": {
      "prompt": "Which feet belong to a strong swimmer?",
      "choices": ["Sharp talons", "Webbed feet", "Long running toes"],
      "correct": "Webbed feet",
      "derivation": "Webbing pushes water like a paddle, so webbed feet suit swimming birds."
    },
    "topicId": "wildlife:id",
    "tier": "beginner",
    "lessonId": "wildlife-lesson-id",
    "taughtConcepts": ["beaks-feet", "adaptations"],
    "source": {
      "agency": "US Fish & Wildlife Service",
      "title": "Leaf Litter Investigation Lesson Plan",
      "url": "https://www.fws.gov/sites/default/files/documents/2024-09/leaf-litter-investigation-final_final.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": {
      "source": "US Fish & Wildlife Service — Leaf Litter Investigation Lesson Plan",
      "verifiedOn": "2026-12-27"
    },
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "5967a01db25a0fbfe8a5b970abf8c764b60b452ea5b33cba978a42f50c081f8a"
  },
  {
    "id": "wildlife:id:big-eyes",
    "group": "7-10",
    "released": false,
    "objective": "After this, a learner can match big eyes to night activity.",
    "standard": "UNVERIFIED",
    "why": "Dusk falls and the woods begin to stir.",
    "buildsOn": ["wildlife:id:webbed-feet"],
    "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
    "answer": {
      "prompt": "An owl's very large eyes help it most by…",
      "choices": ["Seeing colours at noon", "Spotting things behind it", "Gathering light to hunt at night"],
      "correct": "Gathering light to hunt at night",
      "derivation": "Large eyes gather scarce light, an adaptation for nocturnal hunting."
    },
    "topicId": "wildlife:id",
    "tier": "explorer",
    "lessonId": "wildlife-lesson-id",
    "taughtConcepts": ["nocturnal", "adaptations"],
    "source": {
      "agency": "US Fish & Wildlife Service",
      "title": "Bird of the Month – Eastern Screech-Owl",
      "url": "https://www.fws.gov/story/2024-08/september-2024-bird-month-eastern-screech-owl?page=178"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": {
      "source": "US Fish & Wildlife Service — Bird of the Month – Eastern Screech-Owl",
      "verifiedOn": "2026-12-27"
    },
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "14a1a4cb430f4a9fa531226d923b756e06713eb6f373a03460fc96f7e0736ecc"
  },
  {
    "id": "wildlife:id:tracks-claws",
    "group": "10-18",
    "released": false,
    "objective": "After this, a learner can separate dog-family tracks from cat-family tracks by claw marks.",
    "standard": "UNVERIFIED",
    "why": "Two sets of prints cross a dusty road after rain.",
    "buildsOn": ["wildlife:id:big-eyes"],
    "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
    "answer": {
      "prompt": "A four-toed print in dust shows clear claw marks ahead of the toes. Which family left it?",
      "choices": ["Deer family", "Weasel family", "Dog family", "Cat family"],
      "correct": "Dog family",
      "derivation": "Dogs, coyotes and foxes walk with claws out, so claw marks often show; cats retract claws and usually leave none. Soft or deep ground can change what registers, so check more prints."
    },
    "topicId": "wildlife:id",
    "tier": "explorer",
    "lessonId": "wildlife-lesson-id",
    "taughtConcepts": ["track-families", "field-marks"],
    "source": {
      "agency": "Missouri Department of Conservation",
      "title": "Mountain Lion Signs",
      "url": "https://mdc.mo.gov/wildlife/report-wildlife-sightings/mountain-lion-reports/mountain-lion-signs"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": {
      "source": "Missouri Department of Conservation — Mountain Lion Signs",
      "verifiedOn": "2026-12-27"
    },
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "85c06673bed6f263d5bc73815b7c15796e7f14e2d1a33b39c612a23fac3f2143"
  },
  {
    "id": "wildlife:id:skulls-teeth",
    "group": "10-18",
    "released": false,
    "objective": "After this, a learner can read diet from teeth in a skull.",
    "standard": "UNVERIFIED",
    "why": "A found skull on a shelf, teeth worn flat at the back.",
    "buildsOn": ["wildlife:id:tracks-claws"],
    "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
    "answer": {
      "prompt": "A skull has flat, ridged back teeth and no sharp fangs. What did this animal mostly eat?",
      "choices": ["Fish", "Insects", "Other animals", "Plants"],
      "correct": "Plants",
      "derivation": "Flat grinding molars crush plant material; meat eaters carry shearing teeth and fangs."
    },
    "topicId": "wildlife:id",
    "tier": "explorer",
    "lessonId": "wildlife-lesson-id",
    "taughtConcepts": ["skull-teeth", "adaptations"],
    "source": {
      "agency": "Alaska Department of Fish and Game",
      "title": "Become a Skull Detective",
      "url": "https://www.adfg.alaska.gov/index.cfm?adfg=wildlifenews.view_article&articles_id=1049"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": {
      "source": "Alaska Department of Fish and Game — Become a Skull Detective",
      "verifiedOn": "2026-12-27"
    },
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "9ca898f5cc52789ca4bb8dceaea95cd35ab21163d03911a2e54bbf27bf94a68f"
  },
  {
    "id": "wildlife:id:eyes-forward",
    "group": "10-18",
    "released": false,
    "objective": "After this, a learner can link forward-facing eyes to hunting.",
    "standard": "UNVERIFIED",
    "why": "Two faces in the woods: one stares, one glances sideways.",
    "buildsOn": ["wildlife:id:skulls-teeth"],
    "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
    "answer": {
      "prompt": "Forward-facing eyes, like an owl's or a fox's, mainly help a hunter by…",
      "choices": ["Judging distance to prey", "Watching for danger on all sides", "Seeing in bright sun", "Finding plants"],
      "correct": "Judging distance to prey",
      "derivation": "Eyes facing forward overlap their view, giving depth judgement for striking prey. Prey animals often have side eyes for a wide warning view."
    },
    "topicId": "wildlife:id",
    "tier": "field-ready",
    "lessonId": "wildlife-lesson-id",
    "taughtConcepts": ["adaptations", "field-marks"],
    "source": {
      "agency": "US Fish & Wildlife Service",
      "title": "Leaf Litter Investigation Lesson Plan",
      "url": "https://www.fws.gov/sites/default/files/documents/2024-09/leaf-litter-investigation-final_final.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": {
      "source": "US Fish & Wildlife Service — Leaf Litter Investigation Lesson Plan",
      "verifiedOn": "2026-12-27"
    },
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "c76ff95cbf3acbe904101f3bdb99f9f4c9fae9744a2b70e77894d86104a8c40e"
  },
  {
    "id": "wildlife:id:key-step",
    "group": "10-18",
    "released": false,
    "objective": "After this, a learner can use one key step with field marks.",
    "standard": "UNVERIFIED",
    "why": "A marsh bird stands still just long enough to note its marks.",
    "buildsOn": ["wildlife:id:eyes-forward"],
    "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
    "answer": {
      "prompt": "Your key asks: legs long and bill pointed, or legs short and bill flat? The bird has long legs and a pointed bill. You should…",
      "choices": ["Start the key over", "Follow the long-legs choice to the next pair", "Pick the name you like best", "Skip to the last page"],
      "correct": "Follow the long-legs choice to the next pair",
      "derivation": "Each key step is a paired choice; your answer sends you to the next pair until one name remains."
    },
    "topicId": "wildlife:id",
    "tier": "field-ready",
    "lessonId": "wildlife-lesson-id",
    "taughtConcepts": ["dichotomous-key", "field-marks"],
    "source": {
      "agency": "US Fish & Wildlife Service",
      "title": "Bird of the Month – Eastern Screech-Owl",
      "url": "https://www.fws.gov/story/2024-08/september-2024-bird-month-eastern-screech-owl?page=178"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": {
      "source": "US Fish & Wildlife Service — Bird of the Month – Eastern Screech-Owl",
      "verifiedOn": "2026-12-27"
    },
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "427e1216fbd18f2b631e469da640513742e095ef92cf70b2b9a54b25cbf1cd16"
  },
  {
    "id": "wildlife:id:conflicting",
    "group": "10-18",
    "released": false,
    "objective": "After this, a learner can judge a track with conflicting clues.",
    "standard": "UNVERIFIED",
    "why": "Round print, four toes — but faint claw dots in soft mud.",
    "buildsOn": ["wildlife:id:key-step"],
    "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
    "answer": {
      "prompt": "A round four-toed print in soft mud shows faint claw dots. The careful conclusion is…",
      "choices": ["It must be a cat", "It must be a dog", "Check more prints; soft ground can register claws or hide them", "Tracks cannot be identified"],
      "correct": "Check more prints; soft ground can register claws or hide them",
      "derivation": "Claw marks vary with substrate. Several prints on firmer ground give a surer family call."
    },
    "topicId": "wildlife:id",
    "tier": "master",
    "lessonId": "wildlife-lesson-id",
    "taughtConcepts": ["track-families", "field-marks"],
    "source": {
      "agency": "Missouri Department of Conservation",
      "title": "Mountain Lion Signs",
      "url": "https://mdc.mo.gov/wildlife/report-wildlife-sightings/mountain-lion-reports/mountain-lion-signs"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": {
      "source": "Missouri Department of Conservation — Mountain Lion Signs",
      "verifiedOn": "2026-12-27"
    },
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "53f98983e162d61353482c7717161f6ca0d38e8c7d42d14838bcfeaa40e75717"
  },
  {
    "id": "wildlife:id:key-work",
    "group": "18+",
    "released": false,
    "objective": "After this, a learner can use a dichotomous key's paired choices to name an unknown bird.",
    "standard": "UNVERIFIED",
    "why": "A marsh bird stands still just long enough to note its marks.",
    "buildsOn": ["wildlife:id:conflicting"],
    "useElsewhere": ["outdoors: reading wildlife and habitat in the field"],
    "answer": {
      "prompt": "In a dichotomous key, what does each step ask you to do?",
      "choices": ["Count every feather", "Compare the specimen with every species picture at once", "Guess the name first", "Choose between two opposite statements about the specimen"],
      "correct": "Choose between two opposite statements about the specimen",
      "derivation": "A dichotomous key offers paired choices; each answer sends you to the next pair until one name remains."
    },
    "topicId": "wildlife:id",
    "tier": "master",
    "lessonId": "wildlife-lesson-id",
    "taughtConcepts": ["dichotomous-key"],
    "source": {
      "agency": "Alaska Department of Fish and Game",
      "title": "Become a Skull Detective",
      "url": "https://www.adfg.alaska.gov/index.cfm?adfg=wildlifenews.view_article&articles_id=1049"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": {
      "source": "Alaska Department of Fish and Game — Become a Skull Detective",
      "verifiedOn": "2026-12-27"
    },
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "1a03531b1df405412d1b77bca03785cca5e099c19cef7918bf3b5e91331fc9aa"
  },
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
  },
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
  },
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
  },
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
export const WILDLIFE_IDS: readonly string[] = WILDLIFE_RECORDS.map((r) => r.id);
export function wildlifeUnits(): UnitItem[] { return WILDLIFE_RECORDS.map(toUnitItem); }
export function itemsForGroup(group: AgeGroup): UnitItem[] {
  return wildlifeUnits().filter((item) => item.group === group);
}
