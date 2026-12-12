/**
 * Texture triangle stage data — the one drag puzzle in Soil
 * Lab, and the pure logic its board runs on. The stage is a
 * component slotted into the shared case shell (the mental
 * math TicketStage seam): the shell owns the page, header,
 * progress and lose-reveal presentation, and this stage only
 * reports landings through onCorrect / onWrong.
 *
 * The puzzle: the player is given one soil mix and drags a
 * pin onto the texture triangle where the mix belongs. The
 * mix and its class come from the classifier — the stage
 * data holds only the three percents, and the target class
 * is computed from them, so the stage, the item record and
 * the triangle can never disagree.
 *
 * Wrong counting is per landing class: the first distinct
 * wrong region is feedback only, and the second distinct
 * wrong region is the shell's reveal, naming the mix's own
 * class. Landing twice in the same wrong region never
 * reveals — it is the same mistake, not a new one.
 *
 * Imported only by case-config.tsx, which the registry
 * reaches through the subject module's dynamic load() — so
 * the stage rides the lazy subjects chunk, not the entry.
 */
import { classifyTexture, mixToPoint, type SoilMix, type TextureClass, type TriangleVertices } from "../texture.ts";

/** The one mix the stage deals: the triangle's own worked mix. */
export const STAGE_MIX: SoilMix = { sand: 50, silt: 20, clay: 30 };

/** The mix's class, computed — never typed. */
export const STAGE_TARGET: TextureClass = classifyTexture(
  STAGE_MIX.sand,
  STAGE_MIX.silt,
  STAGE_MIX.clay,
);

/** The pin's start: the triangle's middle, no region claimed. */
export const START_MIX: SoilMix = { sand: 33, silt: 33, clay: 34 };

/** The stage triangle's corners in its own SVG frame. */
export const STAGE_TRIANGLE: TriangleVertices = {
  top: { x: 160, y: 24 },
  bottomLeft: { x: 28, y: 212 },
  bottomRight: { x: 292, y: 212 },
};

/** Percent points one arrow-key press moves the pin. */
export const PIN_STEP_PERCENT = 2;

/** Gridline fractions drawn across the triangle, in percent. */
const GRID_FRACTIONS = [20, 40, 60, 80];

/** One drawn gridline segment, in SVG coordinates. */
export type GridSegment = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
};

/** The triangle's gridlines: four lines of constant sand,
 * four of constant silt, four of constant clay. */
export function gridlinesFor(vertices: TriangleVertices): GridSegment[] {
  const segments: GridSegment[] = [];
  for (const fraction of GRID_FRACTIONS) {
    const f = fraction;
    const rest = 100 - f;
    const ends: Array<[SoilMix, SoilMix]> = [
      // Constant clay: from the sand-free edge to the silt-free edge.
      [
        { sand: 0, silt: rest, clay: f },
        { sand: rest, silt: 0, clay: f },
      ],
      // Constant sand: from the silt-free edge to the clay-free edge.
      [
        { sand: f, silt: rest, clay: 0 },
        { sand: f, silt: 0, clay: rest },
      ],
      // Constant silt: from the sand-free edge to the clay-free edge.
      [
        { sand: 0, silt: f, clay: rest },
        { sand: rest, silt: f, clay: 0 },
      ],
    ];
    for (const [first, second] of ends) {
      const a = mixToPoint(first, vertices);
      const b = mixToPoint(second, vertices);
      segments.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y });
    }
  }
  return segments;
}

/** Arrow-key directions on the pin. Left and right trade
 * sand against silt; up and down trade clay against sand. */
export type PinDirection = "left" | "right" | "up" | "down";

/**
 * The pin's mix after one arrow-key press. The move trades
 * one part against another by the step, capped at the edge
 * so the parts always sum to 100 and never leave 0-100.
 */
export function movePin(mix: SoilMix, direction: PinDirection, step = PIN_STEP_PERCENT): SoilMix {
  const trade = (gain: keyof SoilMix, lose: keyof SoilMix): SoilMix => {
    const delta = Math.min(step, mix[lose]);
    return { ...mix, [gain]: mix[gain] + delta, [lose]: mix[lose] - delta };
  };
  switch (direction) {
    case "left":
      return trade("sand", "silt");
    case "right":
      return trade("silt", "sand");
    case "up":
      return trade("clay", "sand");
    case "down":
      return trade("sand", "clay");
  }
}

/** What a landing means: solved, feedback, or the reveal. */
export type LandingOutcome = "correct" | "feedback" | "reveal";

/**
 * The outcome of landing in a region: the target region
 * solves the puzzle; a new wrong region reveals only when
 * one distinct wrong region has already been tried; a
 * repeat of a tried region is feedback only.
 */
export function landingOutcome(
  landed: TextureClass,
  target: TextureClass,
  seenWrong: ReadonlySet<TextureClass>,
): LandingOutcome {
  if (landed === target) return "correct";
  if (seenWrong.has(landed)) return "feedback";
  return seenWrong.size >= 1 ? "reveal" : "feedback";
}

/** The wrong-landing value the shell hears: the region landed in. */
export function wrongKey(landed: TextureClass): string {
  return `soil-lab:triangle:${landed}`;
}

/** The pin's mix as readable text, whole percents. */
export function formatMix(mix: SoilMix): string {
  return `Sand ${Math.round(mix.sand)} · Silt ${Math.round(mix.silt)} · Clay ${Math.round(mix.clay)}`;
}
