/**
 * Wildlife lesson pictures — original storybook illustrations,
 * one per key idea, four per topic (28 total), shared by the
 * text and film versions of every lesson so both are
 * picture-rich. Each key idea gets its own distinct picture;
 * no duplicates, no hotlinks: every file is same-origin under
 * public/assets/wildlife/pics/ and small (<30 KB, most <11 KB)
 * so the UI can lazy-load them (loading="lazy") without
 * blocking the lesson text.
 *
 * Rights: every illustration is original hand-authored vector
 * art created for this project (2026-12-30); no third-party,
 * stock or public-domain source art is used, so there are no
 * external rights to clear. Recorded in ../SOURCES.md.
 *
 * Motion: pictures flagged `motion: true` are animated SVG
 * (CSS/SMIL inside the file — birds travelling a flyway, fish
 * swimming, tracks appearing, an owl blinking, flowing water,
 * a monitoring line drawing itself), GIF-style without a GIF's
 * weight. Each animated file honours prefers-reduced-motion
 * internally; a visible pause control is the UI layer's job
 * when these are wired in.
 */
export interface LessonPicture {
  /** Same-origin path under public/, e.g. /assets/wildlife/pics/x.svg */
  src: string;
  /** Screen-reader description of what the picture shows. */
  alt: string;
  /** Short teaching caption shown under the picture. */
  caption: string;
  /** Where the artwork came from. */
  source: string;
  /** Rights status of the artwork. */
  license: string;
  /** True when the SVG is animated (CSS/SMIL inside the file). */
  motion: boolean;
  /** Lesson concept id (see lessons.ts covers) this picture teaches. */
  keyIdea: string;
}

const SOURCE =
  "Original illustration created for the Meridian Wildlife lessons";
const LICENSE =
  "Original artwork, project-owned; no third-party rights";

function pic(
  name: string,
  keyIdea: string,
  motion: boolean,
  alt: string,
  caption: string,
): LessonPicture {
  return {
    src: `/assets/wildlife/pics/${name}.svg`,
    alt,
    caption,
    source: SOURCE,
    license: LICENSE,
    motion,
    keyIdea,
  };
}

export const WILDLIFE_PICTURES: Record<string, readonly LessonPicture[]> = {
  "wildlife-lesson-habitat": [
    pic(
      "habitat-four-needs",
      "habitat-needs",
      true,
      "A frog sits on a lily pad in a pond, with reeds for shelter, insects to eat, water all around and open space beyond.",
      "A habitat gives an animal four things: food, water, shelter and space.",
    ),
    pic(
      "habitat-edge",
      "edge",
      false,
      "A deer stands where a sunny flower meadow meets a dark forest.",
      "Edge is where two habitats meet — food from the field, cover from the forest.",
    ),
    pic(
      "habitat-home-range",
      "home-range",
      true,
      "A dotted loop circles a rabbit's meadow, burrow, brush and creek.",
      "A home range is all the room an animal travels to meet its needs.",
    ),
    pic(
      "habitat-shelter",
      "shelter-cover",
      false,
      "A brush pile, a nest in a tree, a hollow log and a rabbit show different kinds of shelter.",
      "Shelter is a safe place to hide, rest and raise young.",
    ),
  ],
  "wildlife-lesson-signs": [
    pic(
      "signs-raccoon-track",
      "tracks",
      true,
      "Hand-like raccoon tracks with five long toes appear one by one in mud beside a stream.",
      "Five long toes in a hand shape: a raccoon walked here.",
    ),
    pic(
      "signs-deer-rub-scrape",
      "rubs-scrapes",
      false,
      "A young tree with bark rubbed pale, a patch of pawed bare earth and small round pellets.",
      "A rub, a scrape and pellets together say a deer was here.",
    ),
    pic(
      "signs-feeding-sign",
      "feeding-sign",
      true,
      "Chewed pine cones, empty acorn caps and a nibbled twig lie on the forest floor under a bird.",
      "Chewed food left behind is feeding sign — a story of a meal.",
    ),
    pic(
      "signs-bed-trail",
      "beds",
      false,
      "A flattened grass bed and a worn trail cross a meadow while a watcher with binoculars stays far from a deer.",
      "Read the sign, and watch animals from far away so they feel safe.",
    ),
  ],
  "wildlife-lesson-id": [
    pic(
      "id-dichotomous-key",
      "dichotomous-key",
      false,
      "A question, 'Which bill?', branches to a flat-billed duck and a pointed-billed heron.",
      "A dichotomous key asks paired choices that lead to a name.",
    ),
    pic(
      "id-skull-teeth",
      "skull-teeth",
      false,
      "Two skulls side by side: one with flat ridged molars, one with sharp fangs.",
      "Teeth are tools: flat molars grind plants, sharp teeth slice meat.",
    ),
    pic(
      "id-camouflage-night",
      "camouflage",
      true,
      "Under a crescent moon, an owl blinks on a branch and a mottled moth rests almost invisible on a tree trunk.",
      "Camouflage hides animals by day; some hunt by night instead.",
    ),
    pic(
      "id-beaks-feet",
      "beaks-feet",
      true,
      "A heron with a dagger bill and long toes wades while a duck with a flat bill paddles nearby.",
      "Beaks and feet are adaptations — body parts fitted to the job.",
    ),
  ],
  "wildlife-lesson-food-webs": [
    pic(
      "food-producers",
      "producers",
      true,
      "Sunbeams fall on swaying green grass and flowers in a meadow.",
      "Producers are plants: they make food from sunlight for everyone else.",
    ),
    pic(
      "food-chain-owl-mouse",
      "food-chain",
      true,
      "Arrows lead from grass seeds to a mouse, then from the mouse to an owl in a tree.",
      "Arrows point from food to eater: grass to mouse to owl.",
    ),
    pic(
      "food-decomposers",
      "decomposers",
      false,
      "Mushrooms, a beetle and fallen leaves break down a dead log while a new sprout grows beside it.",
      "Decomposers break down dead things and feed new life.",
    ),
    pic(
      "food-trophic-cascade",
      "trophic-cascade",
      false,
      "A crossed-out hawk, many mice, nibbled-short grass and one protected patch of tall grass.",
      "Fewer hunters can mean more mice — and much less grass.",
    ),
  ],
  "wildlife-lesson-populations": [
    pic(
      "populations-carrying-capacity",
      "carrying-capacity",
      false,
      "A deer herd searches for food among a few bare shrubs in deep snow.",
      "Carrying capacity is set by hard times: scarce winter food limits the herd.",
    ),
    pic(
      "populations-mark-recapture",
      "mark-recapture",
      true,
      "Fish swim in a pond, two of them marked with a red tag.",
      "Catch, tag, release, count again — that estimates a whole population.",
    ),
    pic(
      "populations-survey-density",
      "surveys",
      false,
      "A meadow divided into eight sample squares, with a rabbit counted in five of them.",
      "Scientists count a sample of squares to estimate how dense a population is.",
    ),
    pic(
      "populations-limiting-factors",
      "limiting-factors",
      false,
      "Rain fills a pond with frogs on one side; drought cracks the mud and one frog remains on the other.",
      "A limiting factor, like water, can hold a population back.",
    ),
  ],
  "wildlife-lesson-migration": [
    pic(
      "migration-flyway",
      "flyways",
      true,
      "Birds travel a dotted route from snowy northern pines toward a sunny southern meadow.",
      "Flyways are the great highways birds follow between breeding and wintering grounds.",
    ),
    pic(
      "migration-stopover",
      "stopover",
      true,
      "Ducks and a small warbler rest and feed among reeds at a wetland.",
      "Stopover wetlands let migrants rest and refuel on the journey.",
    ),
    pic(
      "migration-corridor",
      "corridors",
      false,
      "A road splits two woods, and a deer crosses safely through a green underpass corridor.",
      "Corridors connect habitat that roads and fields have split apart.",
    ),
    pic(
      "migration-succession",
      "succession",
      false,
      "Four stages in a row: bare ground, grass and flowers, shrubs, then tall forest.",
      "Succession is habitat changing slowly, stage by stage, over years.",
    ),
  ],
  "wildlife-lesson-management": [
    pic(
      "management-inventory",
      "inventory",
      false,
      "A clipboard map shows a creek, woods, a field and a wet corner, with a pencil beside it.",
      "Inventory first: map the habitat that already exists before changing anything.",
    ),
    pic(
      "management-riparian-buffer",
      "riparian-buffers",
      true,
      "Trees and shrubs line both banks of a stream between a ploughed field and the woods, and a duck swims in the clear water.",
      "A streamside buffer filters runoff and shades the water for wildlife.",
    ),
    pic(
      "management-invasive",
      "invasive-species",
      true,
      "Tall purple invader flowers spread thickly while small native wildflowers shrink at the edges.",
      "An invasive species thrives, spreads and crowds out natives.",
    ),
    pic(
      "management-monitoring",
      "monitoring",
      true,
      "A chart line climbs across five years of repeated counts, with a bird at the highest point.",
      "Monitoring means counting again and again to see if a plan works.",
    ),
  ],
};

/** Pictures for one lesson, in teaching order; empty if unknown. */
export function picturesForLesson(
  lessonId: string,
): readonly LessonPicture[] {
  return WILDLIFE_PICTURES[lessonId] ?? [];
}

/** Total pictures across all topics (28: four per topic). */
export const WILDLIFE_PICTURE_COUNT = Object.values(
  WILDLIFE_PICTURES,
).reduce((sum, pictures) => sum + pictures.length, 0);

/** How many of the pictures are animated SVG. */
export const WILDLIFE_MOTION_PICTURE_COUNT = Object.values(
  WILDLIFE_PICTURES,
).reduce(
  (sum, pictures) => sum + pictures.filter((p) => p.motion).length,
  0,
);
