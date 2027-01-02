import type { SubjectItem } from "../../../kit/subject-item.ts";
/** Soil is alive — 4 tiers, dark, UNVERIFIED under owner beta waiver. */
export const RECORDS_LIVING_SOIL: SubjectItem[] = [
  {
    "id": "current-issue:living-soil:worm-tunnels",
    "group": "7-10",
    "objective": "After this, a learner can answer a beginner living soil question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Leo finds worm tunnels and bits of leaf pulled down into damp soil under a log.",
    "buildsOn": [
      "current-issue:healthy-soil:defend-soil-plan"
    ],
    "useElsewhere": [
      "envirothon: current-issue practice"
    ],
    "answer": {
      "prompt": "What are the worms doing for the soil?",
      "choices": [
        "Eating all the plant roots",
        "Making the soil hard and dry",
        "Turning soil into stone",
        "Mixing leaf bits in and opening tunnels for air and water"
      ],
      "correct": "Mixing leaf bits in and opening tunnels for air and water",
      "derivation": "Great spotting — worms are busy mixers, and their tunnels help air and water move through soil."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "current-issue:living-soil",
    "tier": "beginner",
    "lessonId": "current-issue:living-soil:lesson",
    "taughtConcepts": [
      "earthworms",
      "decomposition"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "e69b3da90dcd442aaf4456f77297d845b242614966079463a9318194a9ec6559"
  },
  {
    "id": "current-issue:living-soil:leaf-to-plant-food",
    "group": "7-10",
    "objective": "After this, a learner can answer a explorer living soil question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Fallen leaves in a moist corner slowly shrink, white threads spread through them, and nearby plants grow greener.",
    "buildsOn": [
      "current-issue:living-soil:worm-tunnels"
    ],
    "useElsewhere": [
      "envirothon: current-issue practice"
    ],
    "answer": {
      "prompt": "Which chain best connects these clues?",
      "choices": [
        "Fungi and microbes break leaves down, releasing food roots can take up",
        "Leaves melt into water that plants drink whole",
        "White threads block roots from all food",
        "Plants grow greener because leaves steal their food"
      ],
      "correct": "Fungi and microbes break leaves down, releasing food roots can take up",
      "derivation": "Nice chain-building — fungi reach into leaves and microbes finish the job, turning old leaves into plant food."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "current-issue:living-soil",
    "tier": "explorer",
    "lessonId": "current-issue:living-soil:lesson",
    "taughtConcepts": [
      "fungi",
      "microbes",
      "decomposition",
      "soil-food-web"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "c947824376c5091f6ab669fd81f06d8b8e87b68a11ad36f9f87e00992ea10c59"
  },
  {
    "id": "current-issue:living-soil:compare-soil-life",
    "group": "10-18",
    "objective": "After this, a learner can answer a field-ready living soil question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Field A has many worms, fast leaf decay, and roots laced with fungal threads; Field B has few worms, leaves that sit unchanged, and sparse roots, though both got the same fertilizer.",
    "buildsOn": [
      "current-issue:living-soil:leaf-to-plant-food"
    ],
    "useElsewhere": [
      "envirothon: current-issue practice"
    ],
    "answer": {
      "prompt": "Which interpretation best fits the evidence?",
      "choices": [
        "Fertilizer alone explains both fields equally",
        "Slow leaf decay proves Field B soil life is stronger",
        "Worm counts have no link to soil function",
        "Field A has a more active soil food web supporting nutrient cycling"
      ],
      "correct": "Field A has a more active soil food web supporting nutrient cycling",
      "derivation": "Careful comparing — several signs of soil life together suggest Field A cycles nutrients through its food web, not fertilizer alone."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "current-issue:living-soil",
    "tier": "field-ready",
    "lessonId": "current-issue:living-soil:lesson",
    "taughtConcepts": [
      "soil-food-web",
      "earthworms",
      "fungi",
      "decomposition"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "71b125e58d74a9416e138004a021c3b0cc50a7d6f835a1230aef0572fe1f8388"
  },
  {
    "id": "current-issue:living-soil:protect-food-web",
    "group": "18+",
    "objective": "After this, a learner can answer a master living soil question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A farmer wants higher yields next season but soil life is declining after years of bare fallow and frequent deep tillage, and the budget allows only gradual change.",
    "buildsOn": [
      "current-issue:living-soil:compare-soil-life"
    ],
    "useElsewhere": [
      "envirothon: current-issue practice"
    ],
    "answer": {
      "prompt": "Which revised plan best rebuilds the soil food web within those limits?",
      "choices": [
        "Keep bare fallow and till deeper to reset the soil",
        "Add cover crops and residues, reduce tillage stepwise, and monitor worms and decay to adjust",
        "Sterilize the soil and rely only on fertilizer",
        "Remove all plant residues so microbes rest"
      ],
      "correct": "Add cover crops and residues, reduce tillage stepwise, and monitor worms and decay to adjust",
      "derivation": "Thoughtful revision — feeding soil life with roots and residues while easing disturbance rebuilds the web without betting the whole budget at once."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "current-issue:living-soil",
    "tier": "master",
    "lessonId": "current-issue:living-soil:lesson",
    "taughtConcepts": [
      "soil-food-web",
      "microbes",
      "decomposition"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "41f961ba1705dab7c8d4265a975e1b2a60806d27a4949d71bcdb3b4b16aa15da"
  }
];
