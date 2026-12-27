/**
 * Wildlife lesson prose sidecar — hook, story, demo, recap,
 * tier teaching segments and flow-diagram steps, keyed by
 * lesson id. Player-facing text only: no verification tags,
 * source URLs or audit metadata ever render from here.
 */
export interface DiagramStep { title: string; nodes: string[]; caption: string }
export interface LessonProse {
  hook: string; story: string; demo: string; recap: string;
  tiers: Record<string, string>; diagram: DiagramStep[];
}
export const WILDLIFE_LESSON_PROSE: Record<string, LessonProse> = {
  "wildlife-lesson-habitat": {
    "hook": "Every wild animal carries a shopping list it can never put down.",
    "story": "Mina the field mouse wakes under a brush pile. Breakfast is seeds in the meadow. A drink waits at the creek. When a shadow passes overhead, the brush pile hides her. Her whole world — food, water, shelter and space close together — is her habitat.",
    "demo": "Walk a trail in your mind and check the four needs one by one. Where food, water, shelter and space sit close together, animals can live. Where one is missing, they must travel or leave.",
    "recap": "Habitat means food, water, shelter and space together. An edge is where two habitats meet. A home range is the area an animal travels; a territory is the part it defends.",
    "tiers": {
      "beginner": "Start with the four needs: food, water, shelter and space. Every habitat question begins by checking those four.",
      "explorer": "Now compare places. An edge mixes two habitats, and the arrangement — how close the needs sit — matters as much as the list.",
      "field-ready": "Read a real place like a detective: which need is missing, and what would an animal have to do about it?",
      "master": "Weigh trade-offs: helping one species or one need can hurt another. Good answers name the cost as well as the gain."
    },
    "diagram": [
      {
        "title": "Sun and plants grow food",
        "nodes": ["sun", "plants"],
        "caption": "Sunlight grows plants, and plants are food and shelter."
      },
      {
        "title": "Water nearby",
        "nodes": ["water"],
        "caption": "A creek or pond gives drinking water and a home for water animals."
      },
      {
        "title": "Shelter to hide in",
        "nodes": ["shelter"],
        "caption": "Brush, reeds and burrows keep animals safe from weather and hunters."
      },
      {
        "title": "Space to roam",
        "nodes": ["space"],
        "caption": "Room to move lets animals find food and mates without crowding."
      },
      {
        "title": "All four together",
        "nodes": ["sun", "plants", "water", "shelter", "space"],
        "caption": "Food, water, shelter and space close together make a habitat."
      }
    ]
  },
  "wildlife-lesson-signs": {
    "hook": "Animals write their diary on the ground, if you know how to read it.",
    "story": "After rain, the trail is a storybook. Hand-like prints by the creek, pellets under the oak, a rubbed sapling at the bend. Nobody saw the animals, yet the whole night is written there.",
    "demo": "Good trackers check three things: shape, size and pattern. Then they look for a second clue nearby before naming the maker.",
    "recap": "Tracks, scat, pellets, rubs, scrapes, beds and feeding sign all tell who was here. Look with your eyes, keep your distance, and never handle scat.",
    "tiers": {
      "beginner": "Recognise one clear sign at a time: a hand-like print, round pellets, a rubbed sapling.",
      "explorer": "Combine clues. One sign alone can mislead; two signs together tell a surer story.",
      "field-ready": "Interpret a scene: what happened here, in what order, and how sure can you be?",
      "master": "Weigh weak evidence honestly. Some sign only narrows the list; saying so is good science."
    },
    "diagram": [
      {
        "title": "Rain softens the trail",
        "nodes": ["trail"],
        "caption": "Wet mud and dust record footprints clearly."
      },
      {
        "title": "Prints appear",
        "nodes": ["prints"],
        "caption": "Shape, size and pattern of prints hint at the maker."
      },
      {
        "title": "More sign nearby",
        "nodes": ["pellets", "rub"],
        "caption": "Pellets, rubs and feeding sign add a second clue."
      },
      {
        "title": "Name the visitor",
        "nodes": ["prints", "pellets", "rub"],
        "caption": "Together the clues name who passed, without seeing it."
      },
      {
        "title": "Leave it as found",
        "nodes": ["trail"],
        "caption": "Look, photograph, and leave sign and animals undisturbed."
      }
    ]
  },
  "wildlife-lesson-id": {
    "hook": "Every animal carries its name tag in its teeth, toes and feathers.",
    "story": "On the nature shelf sit a skull, a feather and a plaster track. Each one is a name tag. Read the teeth, count the toes, note the marks — and the unknown animal steps forward.",
    "demo": "Identifiers list field marks first, then use a key: two opposite choices at each step, until one name remains.",
    "recap": "Field marks plus a dichotomous key name a species. Teeth reveal diet, tracks reveal family, and adaptations explain how an animal lives.",
    "tiers": {
      "beginner": "Spot one clear mark at a time: teeth shape, toe count, colour pattern.",
      "explorer": "Compare two similar animals and find the mark that separates them.",
      "field-ready": "Work a key with real, imperfect evidence and say how sure you are.",
      "master": "Judge conflicting marks and choose the identification the evidence best supports."
    },
    "diagram": [
      {
        "title": "Notice the animal",
        "nodes": ["bird"],
        "caption": "Watch quietly and note size, shape and colour."
      },
      {
        "title": "List field marks",
        "nodes": ["marks"],
        "caption": "Beak, feet, wings and patterns are clues."
      },
      {
        "title": "Open the key",
        "nodes": ["key"],
        "caption": "A key offers two opposite choices at each step."
      },
      {
        "title": "Choose and follow",
        "nodes": ["key", "marks"],
        "caption": "Each answer sends you to the next pair of choices."
      },
      {
        "title": "One name remains",
        "nodes": ["bird", "marks"],
        "caption": "The key ends with a single species name."
      }
    ]
  },
  "wildlife-lesson-food-webs": {
    "hook": "Every meadow is a web of dinners, and every thread pulls on another.",
    "story": "At dusk the owl leaves the barn. Below, mice nibble seeds, grass drinks sunlight, and fungi quietly recycle last year's leaves. Pull one thread — the owl — and the whole web trembles.",
    "demo": "Draw energy arrows from food to consumer. Sun to plants, plants to mice, mice to owls, and decomposers returning nutrients to the soil.",
    "recap": "Producers make food, consumers eat, decomposers recycle. A food web links many chains, so removing one species can cascade through the rest.",
    "tiers": {
      "beginner": "Follow one chain: sun, plant, plant-eater, hunter.",
      "explorer": "Link chains into a web and predict a first knock-on effect.",
      "field-ready": "Trace a cascade through three steps and name who gains and who loses.",
      "master": "Weigh a management choice inside a web, including effects nobody intended."
    },
    "diagram": [
      {
        "title": "Sunlight feeds plants",
        "nodes": ["sun", "plants"],
        "caption": "Plants capture sunlight and grow."
      },
      {
        "title": "Mice eat seeds",
        "nodes": ["plants", "mice"],
        "caption": "Energy moves from food to consumer: plants to mice."
      },
      {
        "title": "Owls hunt mice",
        "nodes": ["mice", "owls"],
        "caption": "Mice pass energy on to owls."
      },
      {
        "title": "Decomposers recycle",
        "nodes": ["decomposers"],
        "caption": "Fungi and bacteria break down dead material into soil nutrients."
      },
      {
        "title": "Fewer owls, more mice",
        "nodes": ["owls", "mice", "plants"],
        "caption": "Remove owls and mice rise, then plants feel the pressure — a cascade."
      }
    ]
  },
  "wildlife-lesson-populations": {
    "hook": "No meadow feeds an endless herd; every population meets its limit.",
    "story": "Year by year the deer herd grows, until the winter browse is stripped bare. The meadow has not changed its mind — it simply cannot carry more. Scientists call that ceiling carrying capacity, and it moves with the seasons.",
    "demo": "List what could limit a population: food, water, shelter, disease, predators, weather. Then ask which one bites first, and in which season. Scientists also measure population density — how many animals live in a given area. Ten frogs in one small pond are crowded; ten frogs spread over a whole marsh are not, even though the count is the same.",
    "recap": "Populations are held by limiting factors. Population density means how many animals live in a given area, so crowding depends on space as well as count. Carrying capacity changes with resources and season. Surveys — counts, sign and mark-recapture — estimate numbers honestly.",
    "tiers": {
      "beginner": "Recognise a population and one thing that limits it.",
      "explorer": "Compare limits and explain why capacity changes with season.",
      "field-ready": "Interpret survey evidence and say what it can and cannot prove.",
      "master": "Weigh a population decision with trade-offs for habitat and animals."
    },
    "diagram": [
      {
        "title": "Population grows",
        "nodes": ["deer"],
        "caption": "With plenty of food, numbers climb."
      },
      {
        "title": "Food becomes limiting",
        "nodes": ["food"],
        "caption": "Winter browse runs short — a limiting factor bites."
      },
      {
        "title": "Growth slows",
        "nodes": ["deer", "food"],
        "caption": "Fewer young survive; growth slows or reverses."
      },
      {
        "title": "Capacity shifts by season",
        "nodes": ["seasons"],
        "caption": "A kind year raises capacity; a hard winter lowers it."
      },
      {
        "title": "Balance, not a fixed number",
        "nodes": ["deer", "seasons"],
        "caption": "Carrying capacity moves with resources and season."
      }
    ]
  },
  "wildlife-lesson-migration": {
    "hook": "Twice a year, the sky becomes a highway with rest stops.",
    "story": "At dawn the marsh empties upward: hundreds of birds bound along an ancient flyway. They will rest at wetlands strung like beads, breed in the north, and return when the light changes. North America has four great flyways — the Atlantic, Mississippi, Central and Pacific — and each bird follows one of these sky-roads. An old field below slowly turns to forest as they pass.",
    "demo": "Trace the journey: breeding habitat, stopover sites, wintering habitat. Then cut the chain with a road, and mend it with a corridor.",
    "recap": "Migration links breeding, stopover and wintering habitat along the four flyways: Atlantic, Mississippi, Central and Pacific. Fragmentation breaks the chain; corridors reconnect it. Succession slowly remakes habitat over years.",
    "tiers": {
      "beginner": "Recognise migration and why animals travel with the seasons.",
      "explorer": "Name the four flyways — Atlantic, Mississippi, Central and Pacific — and their stopovers, and order succession stages.",
      "field-ready": "Interpret a broken journey: which link failed, and what would mend it?",
      "master": "Weigh corridor and habitat choices across a whole landscape."
    },
    "diagram": [
      {
        "title": "Breeding habitat",
        "nodes": ["north"],
        "caption": "Birds raise young where summer food is rich."
      },
      {
        "title": "Stopover wetlands",
        "nodes": ["stopover"],
        "caption": "Travellers rest and refuel at wetlands along the flyway."
      },
      {
        "title": "Wintering habitat",
        "nodes": ["south"],
        "caption": "Mild wintering grounds carry birds through the cold."
      },
      {
        "title": "A road splits habitat",
        "nodes": ["road"],
        "caption": "Fragmentation cuts safe routes and stopovers."
      },
      {
        "title": "A corridor reconnects",
        "nodes": ["corridor"],
        "caption": "A connected strip restores safe passage."
      }
    ]
  },
  "wildlife-lesson-management": {
    "hook": "Good wildlife work starts with a walk, a map and honest notes.",
    "story": "The landowner wants wildlife and a working farm, both. So first she walks: creek, brush line, wet corner. Then she plants a buffer, watches what returns, and adjusts. Inventory, action, monitoring — the manager's loop.",
    "demo": "Follow the loop: inventory what exists, protect the best, restore what is missing, monitor results, and adapt the plan. Some species need legal protection: under the Endangered Species Act, an endangered species is in danger of extinction now, while a threatened species is likely to become endangered in the foreseeable future — threatened is the earlier warning level.",
    "recap": "Inventory first, buffers guard streams, invasive means introduced and harmful, endangered means in danger of extinction now and threatened means likely to become endangered in the foreseeable future, and monitoring drives adaptive management.",
    "tiers": {
      "beginner": "Recognise helpful actions: buffers, planting, leaving habitat standing.",
      "explorer": "Separate invasive from merely introduced, and endangered from threatened.",
      "field-ready": "Interpret monitoring evidence and decide the next management step.",
      "master": "Weigh a full plan: inventory, action, monitoring and trade-offs."
    },
    "diagram": [
      {
        "title": "Inventory the land",
        "nodes": ["map"],
        "caption": "Walk and map existing habitat before changing anything."
      },
      {
        "title": "Protect the best",
        "nodes": ["habitat"],
        "caption": "Keep good habitat standing; it is cheapest to save."
      },
      {
        "title": "Restore what is missing",
        "nodes": ["buffer"],
        "caption": "Plant buffers and reconnect missing pieces."
      },
      {
        "title": "Monitor the results",
        "nodes": ["watch"],
        "caption": "Repeated checks show whether wildlife responds."
      },
      {
        "title": "Adapt the plan",
        "nodes": ["loop"],
        "caption": "Adjust actions from evidence — adaptive management."
      }
    ]
  }
};
