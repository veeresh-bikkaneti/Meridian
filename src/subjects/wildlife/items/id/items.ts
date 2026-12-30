/**
 * Wildlife records — id topic (10 puzzles, dark,
 * released: false, educatorVerdict UNVERIFIED under the
 * owner beta waiver). Split from items.ts by topic; record
 * content, order and contentHash values are unchanged —
 * items.ts aggregates every topic in trail order.
 */
import type { SubjectItem } from "../../../kit/subject-item.ts";

export const ID_RECORDS: SubjectItem[] = [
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
    }
];
