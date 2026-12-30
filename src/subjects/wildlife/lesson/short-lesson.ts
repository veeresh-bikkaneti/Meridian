/**
 * Wildlife short lessons — the default, ADHD-shaped version of
 * every topic: the key point first, then brief scannable
 * points, one idea at a time. Each short lesson teaches alone:
 * every concept the topic's puzzles quiz (see `concepts`, kept
 * in step with the lesson's `covers` list by test) is stated
 * here in plain words, so the full version under "Read more"
 * is enrichment, never a requirement. The recorded narration
 * reads the full prose, so the short version is read aloud by
 * the device voice from these same paragraphs — labelled as
 * such where it renders, never passed off as the recording.
 */
export interface ShortLessonPoint {
  heading: string;
  text: string;
}

export interface ShortLesson {
  /** Key point, shown and read first. */
  keyPoint: string;
  points: ShortLessonPoint[];
  /** Quiz concepts this short version teaches on its own. */
  concepts: string[];
}

const p = (heading: string, text: string): ShortLessonPoint => ({
  heading,
  text,
});

export const WILDLIFE_SHORT_LESSONS: Record<string, ShortLesson> = {
  "wildlife-lesson-habitat": {
    keyPoint: "A habitat gives four needs close together: food, water, shelter and space.",
    points: [
      p(
        "Four needs",
        "Food, water, shelter (cover to hide and rest in), space. Missing one? Travel or leave.",
      ),
      p(
        "Close together wins",
        "Same four side by side beat miles apart. Arrangement matters: less travel, less danger.",
      ),
      p(
        "Edge",
        "Where two habitats meet, like field and forest. Food and cover, one short trip apart.",
      ),
      p(
        "Edge has a cost",
        "New edge shrinks deep, quiet forest. Forest-interior animals can lose out.",
      ),
      p("Home range", "The whole area an animal travels to live."),
      p("Territory", "The part of the home range it defends from rivals."),
      p(
        "Habitat, not just home",
        "A nest is a home. Habitat is the whole place supplying all four needs.",
      ),
    ],
    concepts: [
      "habitat-needs",
      "food",
      "water",
      "shelter-cover",
      "space",
      "home-range",
      "territory",
      "edge",
      "habitat-vs-home",
      "arrangement",
    ],
  },
  "wildlife-lesson-signs": {
    keyPoint: "Sign is evidence an animal was here. Read it with your eyes, never your hands.",
    points: [
      p(
        "Tracks",
        "Footprints in mud, dust or snow. Check shape, size, pattern. Hand-like, five long toes: raccoon.",
      ),
      p(
        "Scat and pellets",
        "Scat is droppings; pellets are small and round. Deer scatter small round pellets. Never touch — germs.",
      ),
      p("Rubs and scrapes", "A buck rubs antlers on a sapling, paws earth to mark the area."),
      p(
        "Feeding sign and beds",
        "Cut or chewed stems show feeding. Grass pressed flat in an oval is a bed.",
      ),
      p("Trails", "Shared narrow paths: the easiest, safest route between food, water, shelter."),
      p(
        "Two clues beat one",
        "One sign can mislead — pellets alone are weak evidence. Find a second clue. Top print was made last.",
      ),
      p(
        "Survey safely",
        "Walk set routes, photograph sign, touch nothing. Wildlife stays undisturbed.",
      ),
    ],
    concepts: [
      "tracks",
      "scat-pellets",
      "rubs-scrapes",
      "feeding-sign",
      "beds",
      "safe-observing",
      "sign-vs-sighting",
      "trails",
    ],
  },
  "wildlife-lesson-id": {
    keyPoint:
      "Field marks first, then a dichotomous key: two opposite choices each step, until one name remains.",
    points: [
      p("Field marks", "Visible features: size, shape, colour, beak, feet, wings, patterns."),
      p(
        "Dichotomous key",
        "Choose between two opposite statements. Your answer leads to the next pair.",
      ),
      p(
        "Teeth tell diet",
        "Flat ridged back teeth, no fangs: plants. Sharp fangs and shearing teeth: meat.",
      ),
      p(
        "Tracks tell family",
        "Four toes plus claw marks: dog family, claws out. Cats retract claws, usually none show.",
      ),
      p(
        "Soft ground can fool you",
        "Deep mud can register or hide claws. Check more prints first.",
      ),
      p(
        "Adaptations",
        "Features that help survival. Long thin bill probes mud; webbed feet paddle for swimming.",
      ),
      p(
        "Camouflage",
        "Blending with the background — brown moth, brown bark — so hunters overlook you.",
      ),
      p(
        "Nocturnal hunters",
        "Huge owl eyes gather scarce light at night. Forward eyes judge distance to prey.",
      ),
    ],
    concepts: [
      "field-marks",
      "dichotomous-key",
      "skull-teeth",
      "adaptations",
      "camouflage",
      "nocturnal",
      "track-families",
      "beaks-feet",
    ],
  },
  "wildlife-lesson-food-webs": {
    keyPoint:
      "Energy moves food to eater: producers make, consumers eat, decomposers recycle. Every thread pulls.",
    points: [
      p("Producers", "Plants. They make food from sunlight, water and air."),
      p("Consumers", "Animals that eat. A rabbit eating clover eats producers."),
      p(
        "Arrows point to the eater",
        "Grass, then mouse, then owl. Mouse-to-owl arrow: energy flows, owl eats mouse.",
      ),
      p(
        "Decomposers recycle",
        "Fungi and bacteria break dead material into soil nutrients plants reuse.",
      ),
      p(
        "Chain versus web",
        "One food chain is one line. A food web links many chains: most animals eat, and are eaten by, several species.",
      ),
      p(
        "Pull one thread",
        "Owls leave: mice rise first. Then seed pressure rises, fewer plants grow.",
      ),
      p(
        "Cascade",
        "That ripple is a trophic cascade. Otters vanish, urchins multiply, kelp shrinks. Prey without predators overbrowse, then starve.",
      ),
    ],
    concepts: [
      "producers",
      "consumers",
      "decomposers",
      "food-chain",
      "food-web",
      "energy-flow",
      "predator-prey",
      "trophic-cascade",
    ],
  },
  "wildlife-lesson-populations": {
    keyPoint:
      "Populations grow until a limiting factor bites. Carrying capacity: what habitat supports through hard times.",
    points: [
      p("Population", "All animals of one species in one area."),
      p(
        "Limiting factor",
        "What holds numbers back: winter food, water, shelter, disease, predators, weather.",
      ),
      p(
        "Limits ease, numbers grow",
        "Gentle winter, plenty of food: more young survive, herd grows. Until a limit bites.",
      ),
      p(
        "Carrying capacity moves",
        "Set by the hardest season. Summer feeds more deer than winter.",
      ),
      p(
        "Density",
        "How many animals live in a given area. Ten frogs, one small pond: crowded. Ten across a marsh: not.",
      ),
      p(
        "Counting without seeing",
        "Count tracks and sign on set routes. Rising counts show trend, not exact numbers.",
      ),
      p(
        "Mark-recapture",
        "Tag, release, recatch later. Tagged share of the sample mirrors tagged share of the lake.",
      ),
      p(
        "Over the limit",
        "Too many deer browse seedlings away, harming their own habitat. Act on survey evidence.",
      ),
    ],
    concepts: [
      "population",
      "limiting-factors",
      "carrying-capacity",
      "surveys",
      "mark-recapture",
      "density",
      "seasonal-change",
    ],
  },
  "wildlife-lesson-migration": {
    keyPoint:
      "Seasonal round trips: north to breed, south for food and warmth. Every link must hold.",
    points: [
      p(
        "Why travel?",
        "South before winter: food and warmth easier there. Spring: return north to breed.",
      ),
      p(
        "Stopovers",
        "Wetland refuelling stations: rest, food, shelter. Lose them, migrants arrive exhausted.",
      ),
      p(
        "Four flyways",
        "Atlantic, Mississippi, Central and Pacific. Each bird follows one sky-road.",
      ),
      p("Fragmentation", "Habitat split into smaller, separated pieces. Roads cut safe routes."),
      p("Corridors reconnect", "A connected habitat strip, with a safe crossing, mends the split."),
      p(
        "Succession",
        "Old field, left alone: grasses, then shrubs, then young trees, then forest.",
      ),
      p("Weakest link first", "Survey which chain link is weakest before funding any fix."),
    ],
    concepts: ["migration", "flyways", "stopover", "fragmentation", "corridors", "succession"],
  },
  "wildlife-lesson-management": {
    keyPoint:
      "The loop: inventory, protect the best, restore what's missing, monitor, adapt from evidence.",
    points: [
      p(
        "Inventory first",
        "Walk and map existing habitat — creek, brush, wet corner — before changing anything.",
      ),
      p(
        "Protect what stands",
        "Brush already sheltering birds is valuable now. Leave it, watch who uses it.",
      ),
      p(
        "Buffers guard streams",
        "Wide grass-and-tree strip on the bank: shades water, traps soil, gives cover.",
      ),
      p(
        "Invasive versus introduced",
        "Invasive: non-native, thrives, harms, crowds out natives. Harmless non-native: introduced, not invasive.",
      ),
      p(
        "Why invaders win",
        "They may arrive without the insects and diseases that checked them at home.",
      ),
      p(
        "Endangered versus threatened",
        "Endangered: in danger of extinction now. Threatened: likely to become endangered soon.",
      ),
      p(
        "Monitor, then adapt",
        "Return each season: who uses it, what to adjust? Compare, adjust, keep monitoring.",
      ),
    ],
    concepts: [
      "inventory",
      "riparian-buffers",
      "invasive-species",
      "endangered-threatened",
      "monitoring",
      "adaptive-management",
    ],
  },
};

/**
 * Read-along paragraphs for the short version, key point
 * first. The heading leads each point so the device voice
 * announces the idea before its one short explanation.
 */
export function shortNarrationParagraphs(short: ShortLesson): { label: string; text: string }[] {
  return [
    { label: "Key point", text: short.keyPoint },
    ...short.points.map((point) => ({
      label: point.heading,
      text: `${point.heading}. ${point.text}`,
    })),
  ];
}
