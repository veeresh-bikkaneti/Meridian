/**
 * Journals clue scenes — one scene description per item, in
 * data, next to the answers in answers.ts (the math, physics,
 * chemistry, general-knowledge and social-studies scenes.ts
 * pattern). The renderer (src/components/ui/clue-scene/
 * ClueScene.tsx) reads these; a later item needs only a new
 * description here, never new code.
 *
 * Answer-blindness is structural, as in the other subjects: a
 * description carries only the givens from the item's own
 * question. The renderer receives a description and a phase
 * ("setup" | "solved") — never the answer, a choice, or a
 * pick — so the setup film can only set the scene. The two
 * place items carry no givens at all: their kinds draw the
 * globe's lines / the cable's crossing with nothing marked,
 * and the mark is the solved beat. Labels carry no digits
 * and name no choice.
 *
 * Coverage (issue #692, phase 2): all sixteen items — the
 * eight ages 7-10 items, all seven ages 10-18 items and the
 * ages 18+ item — completing Journals at 16/16. The
 * descriptions are ANIMATION-ONLY: no summary, because audio
 * is optional per the owner's ruling and no narration clips
 * were fabricated for them; the caption lead stays as the
 * readable fallback beside the film.
 *
 * Kinds: timeline-line carries the four year items (the two
 * fixed gaps from the records, the two year-gap items built
 * at play time below); split-product carries the three
 * two-equal-parts and floor-rows products, each row split
 * into a round part and the rest exactly as the math items
 * split theirs; tile-grid, measure-trace and right-triangle
 * are reused outright. Three kinds are new with this slice
 * (clue-scene-kinds-g.tsx): equal-parts for the counts too
 * large to draw one by one (a full turn shared among hours,
 * cable miles shared among days, a fiftieth of the Earth
 * scaled to the whole, a road network measured off in days),
 * and the two place kinds, zero-line and cable-landing.
 *
 * The two year-gap items are the runtime-built descriptions,
 * the general-knowledge opera pattern: their answers are
 * year gaps resolved at play time (answers.ts builds them
 * from the anchor years), so their scenes are built the same
 * way — yearGapSceneForYear is pure, so tests can pin the
 * clock, and clueSceneFor resolves it with the device's
 * current year. No line or label ever carries a baked-in
 * year count; the film's decade hops are computed from the
 * year at play time.
 */
import type { ClueSceneDescription } from "../kit/clue-scene-types.ts";
import { currentYear } from "../kit/years.ts";
import { YEAR_GAP_ANCHORS } from "./answers.ts";

export type { ClueSceneDescription };
export {
  countingTicks,
  dealOrder,
  summaryStepCount,
  summaryStepLine,
  summaryStepStart,
} from "../kit/clue-scene-types.ts";

/** The setup/solved labels of the two year-gap items. */
const YEAR_GAP_LABELS: Record<string, { labelSetup: string; labelSolved: string }> = {
  "technology:first-phone": {
    labelSetup: "A telephone waits at one end of a long line of years.",
    labelSolved: "The years are counted off along the line in tens.",
  },
  "modern-world:liverpool-manchester": {
    labelSetup: "A steam railway waits at one end of a long line of years.",
    labelSolved: "The years are counted off along the line in tens.",
  },
};

/** One year-gap item's scene for a given current year. */
export function yearGapSceneForYear(itemId: string, year: number): ClueSceneDescription | null {
  const anchorYear = YEAR_GAP_ANCHORS[itemId];
  const labels = YEAR_GAP_LABELS[itemId];
  if (anchorYear === undefined || !labels) return null;
  return {
    kind: "timeline-line",
    startYear: anchorYear,
    endYear: year,
    countGap: true,
    labelSetup: labels.labelSetup,
    labelSolved: labels.labelSolved,
  };
}

export const JOURNALS_CLUE_SCENES: Record<string, ClueSceneDescription> = {
  "great-leaders:lincoln-memorial": {
    kind: "timeline-line",
    startYear: 1914,
    endYear: 1922,
    countGap: true,
    labelSetup: "A memorial waits at one end of a line of years, its dedication at the other.",
    labelSolved: "The years between the start and the dedication are counted off.",
  },
  "technology:eniac": {
    kind: "split-product",
    rows: 30,
    perRow: 50,
    splitHigh: 40,
    splitLow: 10,
    labelSetup: "Rows of floor wait inside a basement room, ready to be counted.",
    labelSolved: "Each row is split into its round part and the rest, and the rows are totalled.",
  },
  "modern-world:greenwich-zero": {
    kind: "zero-line",
    labelSetup: "A globe turns with its lines of longitude, every line drawn the same.",
    labelSolved: "One line stands out in brass, with an observatory dome upon it.",
  },
  "modern-world:hearts-content-cable": {
    kind: "cable-landing",
    labelSetup: "A cable leaves one shore and dives under the sea toward a far shore.",
    labelSolved: "The cable runs on under the waves and comes ashore at its landing.",
  },
  "people-places:pont-du-gard": {
    kind: "tile-grid",
    rows: 5,
    cols: 7,
    brick: true,
    labelSetup: "A row of arch stones waits, ready to be counted in groups.",
    labelSolved: "The arch stones are counted group by group.",
  },
  "people-places:akashi-span": {
    kind: "split-product",
    rows: 2,
    perRow: 960,
    splitHigh: 900,
    splitLow: 60,
    labelSetup: "Two equal bridge spans wait side by side.",
    labelSolved: "Each span is split into its round part and the rest, and the spans are totalled.",
  },
  "technology:mobile-phone": {
    kind: "timeline-line",
    startYear: 1876,
    endYear: 1973,
    countGap: true,
    labelSetup: "A wired telephone waits at one end of a line of years, a handheld phone at the other.",
    labelSolved: "The years between the two phones are counted off in tens.",
  },
  "great-leaders:lincoln-memorial:stretch": {
    kind: "measure-trace",
    mode: "bars",
    length: 19,
    width: 44,
    labelSetup: "A seated statue's bar and a column's bar wait, aligned at one end.",
    labelSolved: "Both bars are traced, and the gap between their ends is bracketed.",
  },
  "modern-world:greenwich-zero:stretch": {
    kind: "equal-parts",
    find: "part",
    total: 360,
    parts: 24,
    labelSetup: "A full turn waits as one long bar, ready to be shared among the hours.",
    labelSolved: "The bar is cut into equal hour parts, and one part is measured.",
  },
  "modern-world:liverpool-manchester:stretch": {
    kind: "split-product",
    rows: 2,
    perRow: 36,
    splitHigh: 30,
    splitLow: 6,
    labelSetup: "Two equal hour-long stretches of track wait side by side.",
    labelSolved: "Each stretch is split into its round part and the rest, and the stretches are totalled.",
  },
  "modern-world:hearts-content-cable:stretch": {
    kind: "equal-parts",
    find: "part",
    total: 1852,
    parts: 14,
    labelSetup: "A long cable waits as one bar, ready to be shared among the days it took to lay.",
    labelSolved: "The bar is cut into equal day parts, and one part is measured.",
  },
  "people-places:eratosthenes-earth": {
    kind: "equal-parts",
    find: "total",
    partValue: 5000,
    parts: 50,
    labelSetup: "One measured stretch of the Earth's circle waits, a fiftieth part of the whole.",
    labelSolved: "The measured part is laid around the whole circle, part after part.",
  },
  "people-places:andean-roads": {
    kind: "equal-parts",
    find: "parts",
    total: 30000,
    partValue: 100,
    labelSetup: "A long road network waits as one bar, ready to be measured off in days of walking.",
    labelSolved: "The bar is measured off one day at a time until the network is covered.",
  },
  "people-places:aconcagua-height": {
    kind: "right-triangle",
    find: "opposite",
    adjacent: 100,
    angleDeg: 45,
    labelSetup: "A practice triangle's corner waits on the ground, its slope not yet drawn.",
    labelSolved: "The ground side and the angle complete the triangle, and its height is measured.",
  },
};

export function clueSceneFor(itemId: string): ClueSceneDescription | null {
  return yearGapSceneForYear(itemId, currentYear()) ?? JOURNALS_CLUE_SCENES[itemId] ?? null;
}
