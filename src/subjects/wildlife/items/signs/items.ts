/**
 * Wildlife records — signs topic (10 puzzles, dark,
 * released: false, educatorVerdict UNVERIFIED under the
 * owner beta waiver). Split from items.ts by topic; record
 * content, order and contentHash values are unchanged —
 * items.ts aggregates every topic in trail order.
 */
import type { SubjectItem } from "../../../kit/subject-item.ts";

export const SIGNS_RECORDS: SubjectItem[] = [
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
    }
];
