/**
 * Wildlife clue scenes — one picture per question, built only
 * from that question's own givens (owner order 2026-12-20:
 * "This question would help a lot with a picture... this
 * should have a picture"). The hand-like print is drawn, the
 * pellets are drawn, the rubbed sapling is drawn — the child
 * sees the sign the words describe. Answer-blind: no animal
 * that is a choice is drawn as the maker, labels carry no
 * digits and no choice text. Module-owned descriptions in
 * the Water & Watershed pattern; film/WildlifeFilm.tsx draws
 * them through the case config's scene hook (lazy chunk).
 */
type FilmLabels = { labelSetup: string; labelSolved: string };

export type WildlifeFilmDescription = (
  | { scene: "hand-print" }
  | { scene: "pellets" }
  | { scene: "habitat-needs" }
  | { scene: "edge" }
  | { scene: "claw-print" }
  | { scene: "skull-teeth" }
  | { scene: "carrying" }
  | { scene: "food-web" }
  | { scene: "buffer" }
  | { scene: "invasives" }
  | { scene: "rub-scrape" }
  | { scene: "succession" }
  | { scene: "plan-order" }
  | { scene: "key-work" }
) &
  FilmLabels;

export const WILDLIFE_FILMS: Record<string, WildlifeFilmDescription> = {
  "wildlife:signs:tracks": {
    scene: "hand-print",
    labelSetup: "A muddy print with five long toes beside a stream",
    labelSolved: "The print rests in the mud",
  },
  "wildlife:signs:scat-and-pellets": {
    scene: "pellets",
    labelSetup: "Small round pellets scattered on a forest trail",
    labelSolved: "The pellets rest on the trail",
  },
  "wildlife:habitat:needs": {
    scene: "habitat-needs",
    labelSetup: "A pond, a meadow and trees in one place",
    labelSolved: "The pond ripples under the trees",
  },
  "wildlife:habitat:edge": {
    scene: "edge",
    labelSetup: "A meadow meeting a forest in a long border",
    labelSolved: "Birds cross the border",
  },
  "wildlife:id:tracks-claws": {
    scene: "claw-print",
    labelSetup: "A four-toed print with claw marks in the dust",
    labelSolved: "The print rests in the dust",
  },
  "wildlife:id:skulls-teeth": {
    scene: "skull-teeth",
    labelSetup: "A skull with flat ridged back teeth",
    labelSolved: "The skull rests in the light",
  },
  "wildlife:ecology:carrying-capacity": {
    scene: "carrying",
    labelSetup: "Many deer and very little winter food left",
    labelSolved: "Snow drifts over the bare ground",
  },
  "wildlife:ecology:food-web": {
    scene: "food-web",
    labelSetup: "An owl leaving a meadow of mice",
    labelSolved: "The owl flies away over the grass",
  },
  "wildlife:management:buffers": {
    scene: "buffer",
    labelSetup: "A stream with a bank, a field and trees nearby",
    labelSolved: "The stream flows past the bank",
  },
  "wildlife:management:invasives": {
    scene: "invasives",
    labelSetup: "One new plant spreading seeds across a prairie",
    labelSolved: "Seeds drift over the prairie",
  },
  "wildlife:signs:rub-and-scrape": {
    scene: "rub-scrape",
    labelSetup: "A sapling with bark rubbed off and bare earth beneath",
    labelSolved: "The sapling stands over the bare earth",
  },
  "wildlife:ecology:succession": {
    scene: "succession",
    labelSetup: "An old field changing over many years",
    labelSolved: "The field grows taller",
  },
  "wildlife:management:plan-order": {
    scene: "plan-order",
    labelSetup: "A farm seen from above, ready to be studied",
    labelSolved: "The farm map fills in",
  },
  "wildlife:id:key-work": {
    scene: "key-work",
    labelSetup: "A marsh bird and a path that forks in two",
    labelSolved: "The path forks again",
  },
};

export const clueSceneFor = (itemId: string): WildlifeFilmDescription | null =>
  WILDLIFE_FILMS[itemId] ?? null;
