/**
 * Wildlife records — Envirothon Wildlife station coursework, dark.
 * Facts are general field natural history sourced in SOURCES.md;
 * every record is UNVERIFIED until educator sign-off. No competition
 * test text is used; questions are original.
 */
import type { AgeGroup, UnitItem } from "../kit/types.ts";
import type { SubjectItem, SubjectAnswer } from "../kit/subject-item.ts";
export { SubjectItemSchema } from "../kit/subject-item.ts";
export type { SubjectItem, SubjectAnswer };
export const WILDLIFE_RECORDS: SubjectItem[] = [
  {
    id: "wildlife:signs:tracks",
    group: "7-10",
    objective:
      "After this, a child can match a five-toed hand-like track to its maker, shown by a muddy print by a stream.",
    standard: "UNVERIFIED",
    why: "Muddy prints by a stream, left by a night visitor.",
    buildsOn: [],
    useElsewhere: ["outdoors: reading who walked here"],
    answer: {
      prompt: "A muddy print looks like a tiny human hand with five long toes. Which animal left it?",
      choices: ["Raccoon", "Deer", "Rabbit"],
      correct: "Raccoon",
      derivation: "Raccoons leave hand-like prints with five long toes on front and back feet.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "wildlife:signs:scat-and-pellets",
    group: "7-10",
    objective:
      "After this, a child can tell that round pellets under a tree are deer sign, shown by a pile on a trail.",
    standard: "UNVERIFIED",
    why: "Small round pellets scattered where an animal rested.",
    buildsOn: ["wildlife:signs:tracks"],
    useElsewhere: ["outdoors: reading animal sign on a trail"],
    answer: {
      prompt: "You find a scatter of small round pellets on a forest trail. Which animal most likely left them?",
      choices: ["Deer", "Fox", "Owl"],
      correct: "Deer",
      derivation: "Deer leave small round pellets, often in a loose pile where they stood or bedded.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "wildlife:habitat:needs",
    group: "7-10",
    objective:
      "After this, a child can name the four things every wild animal needs from its habitat, shown by picking what a pond frog needs.",
    standard: "UNVERIFIED",
    why: "A pond, a meadow and a woodland edge, all in one walk.",
    buildsOn: [],
    useElsewhere: ["outdoors: seeing why animals live where they live"],
    answer: {
      prompt: "Which set lists what every wild animal needs from the place it lives?",
      choices: ["Food, water, shelter and space", "Food and toys", "Only water"],
      correct: "Food, water, shelter and space",
      derivation: "Habitat must supply food, water, shelter or cover, and enough space.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "wildlife:habitat:edge",
    group: "7-10",
    objective:
      "After this, a child can explain why the edge between field and forest holds many kinds of animals, shown by picking the busiest strip.",
    standard: "UNVERIFIED",
    why: "Morning light on the meadow, and the woodland is waking up.",
    buildsOn: ["wildlife:habitat:needs"],
    useElsewhere: ["outdoors: finding where wildlife gathers"],
    answer: {
      prompt: "Where are you most likely to see the most kinds of wild animals?",
      choices: ["Where field meets forest", "In the middle of a bare field", "On a paved lot"],
      correct: "Where field meets forest",
      derivation: "Edges mix food from the open ground with cover from the trees, so many species use them.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "wildlife:id:tracks-claws",
    group: "10-18",
    objective:
      "After this, a learner can separate dog-family tracks from cat-family tracks by claw marks, shown by a print in dust.",
    standard: "UNVERIFIED",
    why: "Two sets of prints cross a dusty road after rain.",
    buildsOn: ["wildlife:signs:tracks"],
    useElsewhere: ["outdoors: tracking with a field key"],
    answer: {
      prompt: "A four-toed print in dust shows clear claw marks ahead of the toes. Which family left it?",
      choices: ["Deer family", "Dog family", "Weasel family", "Cat family"],
      correct: "Dog family",
      derivation: "Dogs, coyotes and foxes walk with claws out, so claw marks show; cats retract their claws and usually leave none.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "wildlife:id:skulls-teeth",
    group: "10-18",
    objective:
      "After this, a learner can read diet from teeth, shown by a skull with flat grinding molars.",
    standard: "UNVERIFIED",
    why: "A found skull on a shelf, teeth worn flat at the back.",
    buildsOn: [],
    useElsewhere: ["science: reading evidence from bones"],
    answer: {
      prompt: "A skull has flat, ridged back teeth and no sharp fangs. What did this animal mostly eat?",
      choices: ["Fish", "Insects", "Plants", "Other animals"],
      correct: "Plants",
      derivation: "Flat grinding molars are for crushing plant material; meat eaters carry shearing teeth and fangs.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "wildlife:ecology:carrying-capacity",
    group: "10-18",
    objective:
      "After this, a learner can explain carrying capacity, shown by a deer herd in a hard winter.",
    standard: "UNVERIFIED",
    why: "A meadow herd grows for years, then a hard winter arrives.",
    buildsOn: ["wildlife:habitat:needs"],
    useElsewhere: ["land care: why herds rise and fall"],
    answer: {
      prompt: "A deer herd outgrows its winter food and many animals weaken. What limit has the herd passed?",
      choices: ["Migration route", "Home range", "Population density", "Carrying capacity"],
      correct: "Carrying capacity",
      derivation: "Carrying capacity is the number the habitat can support through the hardest season.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "wildlife:ecology:food-web",
    group: "10-18",
    objective:
      "After this, a learner can trace a food-web knock-on, shown by removing the owls from a field.",
    standard: "UNVERIFIED",
    why: "Owls hunt the meadow every night; then the old barn falls.",
    buildsOn: ["wildlife:ecology:carrying-capacity"],
    useElsewhere: ["land care: seeing connections before acting"],
    answer: {
      prompt: "If the owls leave a meadow, what most likely happens first to the mice?",
      choices: ["Mouse numbers rise", "Mouse numbers fall", "Grass grows taller because mice eat less", "Nothing changes"],
      correct: "Mouse numbers rise",
      derivation: "With fewer predators, more mice survive and breed, until food or another limit checks them.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "wildlife:management:buffers",
    group: "10-18",
    objective:
      "After this, a learner can pick a streamside buffer as habitat help, shown by choosing a farm practice.",
    standard: "UNVERIFIED",
    why: "A stream runs between two fields, bare to the water's edge.",
    buildsOn: ["wildlife:habitat:edge"],
    useElsewhere: ["land care: helping wildlife on working land"],
    answer: {
      prompt: "Which change helps stream wildlife most?",
      choices: ["Straighten the stream", "Plant a wide strip of grass and trees along the bank", "Plant a narrow strip of mown grass along the bank", "Mow right to the water"],
      correct: "Plant a wide strip of grass and trees along the bank",
      derivation: "A vegetated buffer shades water, traps soil and gives cover and food along the bank.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "wildlife:management:invasives",
    group: "10-18",
    objective:
      "After this, a learner can explain why an introduced species can harm natives, shown by a plant taking over a prairie.",
    standard: "UNVERIFIED",
    why: "A new plant spreads across the prairie faster than anything planted it.",
    buildsOn: [],
    useElsewhere: ["land care: spotting a takeover early"],
    answer: {
      prompt: "Why can an introduced plant take over a prairie?",
      choices: ["Native plants stop growing", "It can only grow in rich, fertilised soil", "It may arrive without the insects and diseases that checked it at home", "It is always taller"],
      correct: "It may arrive without the insects and diseases that checked it at home",
      derivation: "Without its old enemies, an introduced species can spread unchecked and crowd out natives.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "wildlife:signs:rub-and-scrape",
    group: "10-18",
    objective:
      "After this, a learner can read deer rubs and scrapes as sign, shown by a bark-stripped sapling.",
    standard: "UNVERIFIED",
    why: "A sapling stands with its bark rubbed raw at waist height.",
    buildsOn: ["wildlife:signs:scat-and-pellets"],
    useElsewhere: ["outdoors: reading sign in season"],
    answer: {
      prompt: "A sapling with bark rubbed off and bare earth pawed beneath it is sign of what?",
      choices: ["A beaver cutting wood", "A bear climbing", "A porcupine gnawing the bark", "A buck deer marking the area"],
      correct: "A buck deer marking the area",
      derivation: "Bucks rub antlers on saplings and paw scrapes to leave scent and sign.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "wildlife:ecology:succession",
    group: "18+",
    objective:
      "After this, an adult can order habitat succession from bare ground to forest and name who benefits at each stage, shown by an old field.",
    standard: "UNVERIFIED",
    why: "An old field, left alone, changes year by year.",
    buildsOn: ["wildlife:ecology:food-web"],
    useElsewhere: ["land care: planning habitat over decades"],
    answer: {
      prompt: "An old field is left alone for decades. What is the usual order of change?",
      choices: ["Grasses, then shrubs, then young trees, then forest", "Forest first, then grasses", "Shrubs, then grasses, then young trees, then forest", "Shrubs, then bare rock"],
      correct: "Grasses, then shrubs, then young trees, then forest",
      derivation: "Succession moves from grasses and wildflowers to shrubs, then pioneer trees, then mature forest.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "wildlife:management:plan-order",
    group: "18+",
    objective:
      "After this, an adult can order the steps of a habitat management plan, shown by a farm pond project.",
    standard: "UNVERIFIED",
    why: "A landowner wants more wildlife and a working farm, both.",
    buildsOn: ["wildlife:management:buffers"],
    useElsewhere: ["land care: writing a field plan"],
    answer: {
      prompt: "What is the sound first step in a habitat plan for a farm?",
      choices: ["Release animals first", "Walk the land and map what habitat already exists", "Choose which animals to attract before mapping the land", "Buy plants first"],
      correct: "Walk the land and map what habitat already exists",
      derivation: "Inventory first: existing habitat, soils and water decide what to protect, plant or change.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "wildlife:id:key-work",
    group: "18+",
    objective:
      "After this, an adult can use a dichotomous key's paired choices to name an unknown bird from field marks, shown by a marsh bird.",
    standard: "UNVERIFIED",
    why: "A marsh bird stands still just long enough to note its marks.",
    buildsOn: ["wildlife:id:tracks-claws"],
    useElsewhere: ["outdoors: naming species with a key"],
    answer: {
      prompt: "In a dichotomous key, what does each step ask you to do?",
      choices: ["Count every feather", "Compare the specimen with every species picture at once", "Choose between two opposite statements about the specimen", "Guess the name first"],
      correct: "Choose between two opposite statements about the specimen",
      derivation: "A dichotomous key offers paired choices; each answer sends you to the next pair until one name remains.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
];
export const WILDLIFE_IDS: readonly string[] = WILDLIFE_RECORDS.map((r) => r.id);
export function toUnitItem(record: SubjectItem): UnitItem {
  return { id: record.id, group: record.group, objective: record.objective,
    standard: record.standard === "UNVERIFIED" ? "UNVERIFIED" : { code: record.standard.code, source: record.standard.source },
    why: record.why, buildsOn: [...record.buildsOn], useElsewhere: [...record.useElsewhere] };
}
export function toAnswerEntry(record: SubjectItem): SubjectAnswer { return record.answer; }
export function wildlifeUnits(): UnitItem[] { return WILDLIFE_RECORDS.map(toUnitItem); }
export function itemsForGroup(group: AgeGroup): UnitItem[] {
  return wildlifeUnits().filter((item) => item.group === group);
}
