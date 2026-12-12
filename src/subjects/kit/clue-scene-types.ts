/**
 * clue-scene-types.ts — the shape of a clue scene description.
 *
 * A description is DATA (each subject keeps its own, next to its
 * answers): the givens from an item's question, drawn as a scene,
 * plus one label per phase. It never carries the answer, a choice
 * or a pick — the renderer (ClueScene.tsx) receives a description
 * and a phase, nothing else, so a scene cannot give the answer
 * away before the pick. The grouping a solved beat shows is
 * computed by the renderer from the givens at solve time, exactly
 * the derivation the result card then prints.
 *
 * The labels carry no numbers: numbers live in the question only.
 *
 * A description may also carry a SUMMARY (act 3): the narrated
 * walk-through of the solving that plays only after a correct
 * pick. Its script lives here, in the solved-phase data path —
 * the renderer reads it only when the phase is "solved", so no
 * line, clip name or timing is reachable before the pick. Because
 * it plays after the solve, the script may state the answer and
 * the method's numbers; the closing line names the method.
 */
import type { SoilSceneData } from "./clue-scene-soil-types.ts";

export type ClueScenePhase = "setup" | "solved";

/**
 * The counting ticks a solved beat shows, in order — the skip-count
 * jumps for the coin and pencil scenes (5, 10, … / 4, 8, …). Pure
 * arithmetic on the description's givens; the fair-share scene
 * deals instead of counting, so it has no ticks.
 */
export function countingTicks(description: ClueSceneDescription): number[] {
  if (description.kind === "coin-groups") {
    const ticks: number[] = [];
    for (let n = description.groupSize; n <= description.total; n += description.groupSize) {
      ticks.push(n);
    }
    return ticks;
  }
  if (description.kind === "pencil-packs") {
    const ticks: number[] = [];
    for (let g = 1; g <= description.packs; g++) {
      ticks.push(g * description.perPack);
    }
    return ticks;
  }
  return [];
}

/**
 * The dealing order for the fair-share solved beat: which friend
 * each snack goes to, one by one, round and round (0, 1, 2, 3, 0, …)
 * until the plate is empty. Every friend ends with the same count
 * because the total divides by the friends — the item's own givens.
 */
export function dealOrder(description: ClueSceneDescription): number[] {
  if (description.kind !== "fair-share") return [];
  const order: number[] = [];
  for (let i = 0; i < description.total; i++) {
    order.push(i % description.friends);
  }
  return order;
}

/**
 * The counting ticks for the container scenes (bus-boarding,
 * pack-boxes): the running total each time a container fills —
 * the multiples of the container size up to the total. A
 * remainder adds no tick here: the part-full container's tick is
 * the total itself, which the scene appends.
 */
export function groupTicks(total: number, groupSize: number): number[] {
  const ticks: number[] = [];
  for (let n = groupSize; n <= total; n += groupSize) {
    ticks.push(n);
  }
  return ticks;
}

/**
 * The chunking plan for a chunk-share solved beat: the per-share
 * quotient split into place-value chunks (156 → [100, 50, 6]),
 * dealt to every share in turn — the school chunking method, pure
 * arithmetic on the givens. Empty when the givens do not divide
 * evenly (the kind is only written for totals that do).
 */
export function chunkPlan(description: ClueSceneDescription): number[] {
  if (description.kind !== "chunk-share") return [];
  const quotient = description.total / description.shares;
  if (!Number.isInteger(quotient) || quotient <= 0) return [];
  const digits = String(quotient).split("").map(Number);
  const chunks: number[] = [];
  digits.forEach((digit, i) => {
    const place = 10 ** (digits.length - 1 - i);
    if (digit > 0) chunks.push(digit * place);
  });
  return chunks;
}

/**
 * The unit that fits a unit-fit scene's path: the counts the path
 * would take in each unit are pathLength × 1000 (millimetres),
 * × 100 (centimetres) and × 1 (metres); the fitting unit is the
 * largest whose count stays countable (at most 100 steps) — the
 * judgement the item teaches, computed from the given alone.
 */
export function fittingUnit(description: ClueSceneDescription): "mm" | "cm" | "m" | null {
  if (description.kind !== "unit-fit") return null;
  if (description.pathLength * 1000 <= 100) return "mm";
  if (description.pathLength * 100 <= 100) return "cm";
  if (description.pathLength <= 100) return "m";
  return null;
}

/** Minutes between a clock-arc scene's two clock times. */
export function elapsedMinutes(description: ClueSceneDescription): number {
  if (description.kind !== "clock-arc") return 0;
  const start = description.startHour * 60 + description.startMinute;
  const end = description.endHour * 60 + description.endMinute;
  return end - start;
}

/** The place-value columns of a whole number: [hundreds, tens, ones]
 * for the numbers the place kinds draw (0–999). */
export function placeColumns(value: number): [number, number, number] {
  return [Math.floor(value / 100) % 10, Math.floor(value / 10) % 10, value % 10];
}

/** One line of a scene summary's narration. */
export interface ClueSceneSummaryLine {
  /** The spoken line, word for word the caption shown for its step. */
  text: string;
  /** Seconds into the clip where this line starts (measured when
   * the clip was rendered; the caption steps and the re-paced
   * solved beat both read these offsets). */
  at: number;
}

/**
 * A scene's narrated solved summary: one clip, its script, and
 * the beat map that paces the solved animation to the narration.
 * `beats` runs parallel to `lines`: how many animation steps
 * begin inside that line — groups for the coin scene, packs for
 * the pencil scene, single snacks for the fair-share scene. The
 * opening line usually carries 0 (the stage rests) and the
 * closing line 0 (the finished picture rests).
 */
export interface ClueSceneSummary {
  /** Narration clip file name, served from public/audio/subjects/.
   * A plain name — no path, and no digits: a file name must never
   * be able to leak an answer before the pick. */
  clip: string;
  /** The clip's whole length in seconds (measured at render). */
  duration: number;
  /** The script, in order: one line per solving step, then a
   * closing line that names the method. */
  lines: ClueSceneSummaryLine[];
  /** Animation steps beginning in each line, parallel to lines. */
  beats: number[];
}

/**
 * A summary line as the caption shows it. The closing line splices
 * the answer's wording in after "so", which can leave a capital
 * mid-sentence ("so The valley road", "needs About 80"); words that
 * are never names drop to lower case after a lower-case word.
 */
export function captionText(text: string): string {
  // No regex lookbehind: Safari before 16.4 cannot parse it, and this
  // module ships in the client clue chunk. Match the word itself and
  // check the two preceding characters instead of consuming the prefix
  // — a consumed prefix would swallow the next match's lookbehind
  // character, so consecutive hits ("visit, The About page") would
  // only fix the first. The group is non-capturing so the callback's
  // second argument is the match offset.
  return text.replace(/\b(?:The|About)\b/g, (word, off: number) =>
    off >= 2 && /[a-z,] /.test(text.slice(off - 2, off)) ? word.toLowerCase() : word,
  );
}

/** How many animation steps a summary paces in total. */
export function summaryStepCount(summary: ClueSceneSummary): number {
  return summary.beats.reduce((a, b) => a + b, 0);
}

/**
 * The line a given animation step belongs to, and the step's
 * index inside that line — the map the renderer uses to re-pace
 * the solved beat to the narration. Steps beyond the beat map
 * clamp to the closing line.
 */
export function summaryStepLine(
  summary: ClueSceneSummary,
  step: number,
): { line: number; indexInLine: number } {
  let acc = 0;
  for (let li = 0; li < summary.beats.length; li++) {
    const count = summary.beats[li] ?? 0;
    if (step < acc + count) return { line: li, indexInLine: step - acc };
    acc += count;
  }
  return { line: summary.beats.length - 1, indexInLine: 0 };
}

/**
 * When an animation step starts in a summary performance: its
 * line's offset in the clip, a small lead-in, then the step's
 * stagger inside the line (the stagger is the scene kind's own —
 * groups land slower than single snacks).
 */
export function summaryStepStart(
  summary: ClueSceneSummary,
  step: number,
  stagger: number,
): number {
  const { line, indexInLine } = summaryStepLine(summary, step);
  return (summary.lines[line]?.at ?? 0) + 0.12 + indexInLine * stagger;
}

export type ClueSceneDescription =
  | {
      kind: "coin-groups";
      /** Coins on the table — a given from the question. */
      total: number;
      /** Coins per group — a given from the question. */
      groupSize: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "pencil-packs";
      /** Packs on the shelf — a given from the question. */
      packs: number;
      /** Pencils in each pack — a given from the question. */
      perPack: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "fair-share";
      /** Snacks on the plate — a given from the question. */
      total: number;
      /** Friends sharing them — a given from the question. */
      friends: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "bus-boarding";
      /** Children waiting — a given from the question. */
      total: number;
      /** Seats on each bus — a given from the question. */
      seats: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "pack-boxes";
      /** Pencils to pack — a given from the question. */
      total: number;
      /** Pencils in each box — a given from the question. */
      perBox: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "place-value";
      /** Hundreds in the amount — a given from the question. */
      hundreds: number;
      /** Tens in the amount — a given from the question. */
      tens: number;
      /** Ones in the amount — a given from the question. */
      ones: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "place-compare";
      /** One route's length in steps — a given from the question. */
      left: number;
      /** The other route's length — a given from the question. */
      right: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "rounding-line";
      /** The number to round — a given from the question. */
      value: number;
      /** The hundred below it — a given from the question. */
      low: number;
      /** The hundred above it — a given from the question. */
      high: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "digit-shift";
      /** The starting number — a given from the question. */
      value: number;
      /** The stretch factor — a given from the question. */
      factor: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "split-product";
      /** Rows of chairs — a given from the question. */
      rows: number;
      /** Chairs in each row — a given from the question. */
      perRow: number;
      /** The round part of a row — split from the question's number. */
      splitHigh: number;
      /** The leftover part of a row — split from the question's number. */
      splitLow: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "chunk-share";
      /** Books to share — a given from the question. */
      total: number;
      /** Shelves sharing them — a given from the question. */
      shares: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "tile-grid";
      /** Rows in the rectangle — a given from the question. */
      rows: number;
      /** Tiles in each row — a given from the question. */
      cols: number;
      /** Brick glyph + row guides for the arrays item. */
      brick?: boolean;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "measure-trace";
      /** "loop": trace every side of a length × width rectangle.
       * "bars": trace two aligned lengths and bracket the gap. */
      mode: "loop" | "bars";
      /** Loop: the long side. Bars: the shorter length. */
      length: number;
      /** Loop: the short side. Bars: the longer length. */
      width: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "fraction-slice";
      /** Equal parts the first whole is cut into — a given. */
      parts: number;
      /** Parts taken from the first whole — a given. */
      taken: number;
      /** A second whole's parts (the equivalence item). */
      parts2?: number;
      /** Parts taken from the second whole. */
      taken2?: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "fraction-fill";
      /** First bottle's fill: numerator of denominator — givens. */
      numerator: number;
      denominator: number;
      /** Second bottle's fill — givens from the question. */
      otherNumerator: number;
      otherDenominator: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "clock-arc";
      /** Start time — givens from the question. */
      startHour: number;
      startMinute: number;
      /** End time — givens from the question. */
      endHour: number;
      endMinute: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "unit-fit";
      /** The path's length in metres — the staging given the fit
       * judgement is computed from (see fittingUnit). */
      pathLength: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "array-grid";
      /** Rows in the array — a given from the question. */
      rows: number;
      /** Tiles in each row — a given from the question. */
      perRow: number;
      /** True variant (wave 9, social studies): a SECOND field
       * of this many rows stands beside the first (the two
       * fields of the area-by-squares item); the solved beat
       * counts both fields and stands the difference as its
       * final tick. Absent, the renderer runs the Math path
       * unchanged. */
      secondRows?: number;
      /** The round part of a row — split from the question's number. */
      splitHigh: number;
      /** The leftover part of a row — split from the question's number. */
      splitLow: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "scale-line";
      /** The length in kilometres — a given from the question. */
      kilometres: number;
      /** Metres in one kilometre — a given from the question. */
      metresPerKm: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "percent-bar";
      /** The whole price — a given from the question. */
      total: number;
      /** The percent taken off — a given from the question. */
      percentOff: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "map-scale";
      /** Centimetres on the map — a given from the question. */
      mapCm: number;
      /** Kilometres each centimetre stands for — a given. */
      kmPerCm: number;
      /** Segment width in px (wave 9, social studies): a long
       * trail (7 cm) needs narrower segments to stay in frame.
       * Absent, the renderer uses the Math width unchanged. */
      segmentPx?: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "fraction-bar";
      /** Shaded parts of the bar — a given from the question. */
      numerator: number;
      /** Equal parts the bar is split into — a given. */
      denominator: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "fraction-measure";
      /** The whole roll's length — a given from the question. */
      total: number;
      /** The piece length's numerator — a given from the question. */
      pieceNumerator: number;
      /** The piece length's denominator — a given from the question. */
      pieceDenominator: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "rate-bars";
      /** Metres at the first stall — a given from the question. */
      firstMetres: number;
      /** Coins for them at the first stall — a given. */
      firstCoins: number;
      /** Metres at the second stall — a given from the question. */
      secondMetres: number;
      /** Coins for them at the second stall — a given. */
      secondCoins: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "journey-line";
      /** The whole journey's length — a given from the question. */
      totalKm: number;
      /** Hours the known stretch took (steady-pace items). */
      hours?: number;
      /** The longer path to time (steady-pace items). */
      targetKm?: number;
      /** Kilometres still ahead (part-walked items). */
      aheadKm?: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "spend-then-group";
      /** The whole budget — a given from the question. */
      total: number;
      /** The one-off charge — a given from the question. */
      fixedCost: number;
      /** Coins per cup — a given from the question. */
      perGroup: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "bearing-diagram";
      /** Kilometres east — a given from the question. */
      eastKm: number;
      /** Kilometres north — a given from the question. */
      northKm: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "share-bar";
      /** The whole bill — a given from the question. */
      total: number;
      /** The first share's numerator — a given from the question. */
      firstNumerator: number;
      /** The first share's denominator — a given from the question. */
      firstDenominator: number;
      /** The second share's numerator — a given from the question. */
      secondNumerator: number;
      /** The second share's denominator — a given from the question. */
      secondDenominator: number;
      /** The percent taken off one remaining share — a given. */
      discountPercent: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "timeline-line";
      /** The earlier year on the line — a given from the question. */
      startYear: number;
      /** The later year on the line — a given (for the year-gap
       * item, the device's current year, resolved at play time). */
      endYear: number;
      /** True when the solved beat counts the gap off in decades
       * (the year-gap item); false when it compares the two years
       * and rings the earlier one (the older-landmark item). */
      countGap: boolean;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "tower-measure";
      /** The tower's first height — a given from the question. */
      oldHeight: number;
      /** The tower's height today — a given from the question. */
      newHeight: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "push-duel";
      /** The left push's strength — a given from the question
       * (drawn as that arrow's length; a relative scale, never
       * the answer: the setup film draws both arrows and the
       * block does not move). */
      leftPower: number;
      /** The right push's strength — a given from the question. */
      rightPower: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "tile-steps";
      /** Tiles the lead box or cart covers each step — a given
       * from the question. */
      tilesPerStep: number;
      /** Steps (pushes) taken — a given from the question. */
      hops: number;
      /** Tiles the second cart covers each step — a given from
       * the question (two-cart race items only; absent for the
       * single-box counting items). */
      rivalTilesPerStep?: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "slide-stop";
      /** Floor segments the crate slides before the mark — the
       * scene's spatial layout of the question's own slide (the
       * question states no number; the mark itself is a given). */
      slideTiles: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "cup-shove";
      /** How far the slower ball's hit slides the cup — the
       * scene's spatial layout, spent only in the solved phase
       * (the setup film never shows a slide at all). */
      slowSlide: number;
      /** How far the faster ball's hit slides the cup — spent
       * only in the solved phase, like slowSlide. */
      fastSlide: number;
      /** True for the wave-6 transfer item: ONE ball rolls in,
       * stops dead against the cup, and the cup slides
       * slowSlide on its own (fastSlide unused, 0). Absent, the
       * renderer runs the wave-4 two-ball path unchanged. */
      stopsDead?: boolean;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "seesaw-lift";
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "magnet-pair";
      /** True for the wave-6 closer item: TWO pairs rest at
       * different gaps (the question's givens) and the closer
       * pair snaps together in the solved beat. Absent, the
       * renderer runs the wave-5 cabinet path unchanged. */
      twoPairs?: boolean;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "drop-fall";
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "wind-up";
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "light-path";
      /** True when a card the light cannot pass waits at the
       * side and slides between the book and the eye in the
       * solved beat (the blocking item); false when the ray
       * simply traces lamp to book to eye (the mirror item).
       * A given from the question, drawn only as an object in
       * the setup film — no ray path is drawn before the pick. */
      withCard: boolean;
      /** True for the wave-6 three-ways item: the lamp faces
       * three materials (dark cloth, clear sheet, mirror)
       * instead of the book and eye; the solved beat shows the
       * light absorbed, passed through, and reflected.
       * `withCard` is false for that item. Absent, the
       * renderer runs the wave-5 paths unchanged. */
      threeMaterials?: boolean;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "rate-race";
      /** Metres the first cart covers — a given from the question. */
      firstMetres: number;
      /** Seconds it takes — a given from the question. */
      firstSeconds: number;
      /** Metres the second cart covers — a given from the question. */
      secondMetres: number;
      /** Seconds it takes — a given from the question. */
      secondSeconds: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "slope-pair";
      /** The first ramp's rise — a given from the question. */
      firstRise: number;
      /** The first ramp's run — a given from the question. */
      firstRun: number;
      /** The second ramp's rise — a given from the question. */
      secondRise: number;
      /** The second ramp's run — a given from the question. */
      secondRun: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "same-push";
      /** Boxes loaded on the left cart — a given from the question. */
      leftBoxes: number;
      /** Boxes loaded on the right cart — a given from the question. */
      rightBoxes: number;
      /** The left push's strength (arrow length scale) — a given. */
      leftForce: number;
      /** The right push's strength (arrow length scale) — a given. */
      rightForce: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "hill-carts";
      /** The lower cart's height step on the hill — the scene's
       * spatial layout of the question's "one higher" given. */
      lowStep: number;
      /** The higher cart's height step — spent as layout only;
       * the setup film shows the heights themselves (the
       * question's givens) and no store difference at all. */
      highStep: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "sound-path";
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "energy-ledger";
      /** How much the stored energy rose — a given from the question. */
      change: number;
      /** How much energy went out — a given from the question. */
      out: number;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "melt-freeze";
      /** True for the freeze-direction item: an open puddle
       * (the question's given) skins over with ice in the
       * solved beat. Absent/false, the renderer runs the melt
       * direction: a whole ice pop, no drips before the pick,
       * slumps and drips in the solved beat. The direction is
       * the item's own data, never a second kind. */
      freeze?: boolean;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "bend-test";
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "magnet-sort";
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "rebuild-pieces";
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "salt-melt";
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "dissolve";
      /** True for the identify item: THREE unmarked blocks
       * beside three glasses (the question's givens); the
       * solved beat drops one block into each glass and one
       * dissolves while the others stay whole. Absent, the
       * renderer runs the single-glass path: crystals whole
       * in the glass break into tiny dots in the solved beat. */
      threeBlocks?: boolean;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "particle-states";
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "water-cycle";
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "scale-balance";
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "bubble-reaction";
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "rust-change";
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "glow-rate";
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "atom-tally";
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "column-cousins";
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. */
      summary?: ClueSceneSummary;
    }
  | {
      kind: "compass-walk";
      /** Steps east — a given from the question. */
      eastSteps: number;
      /** Steps north — a given from the question. */
      northSteps: number;
      labelSetup: string;
      labelSolved: string;
      summary?: ClueSceneSummary;
    }
  | {
      kind: "density-towns";
      /** Square kilometres the first town's crowd fills — a given. */
      firstArea: number;
      /** Square kilometres the second town's crowd fills — a given. */
      secondArea: number;
      labelSetup: string;
      labelSolved: string;
      summary?: ClueSceneSummary;
    }
  | {
      kind: "two-roads";
      /** The pass road's length — a given from the question. */
      passKm: number;
      /** Speed on the pass — a given from the question. */
      passSpeed: number;
      /** The valley road's length — a given from the question. */
      valleyKm: number;
      /** Speed on the valley road — a given from the question. */
      valleySpeed: number;
      labelSetup: string;
      labelSolved: string;
      summary?: ClueSceneSummary;
    }
  | {
      kind: "zone-clocks";
      /** The hour here, on a twelve-hour clock — a given. */
      hereHour: number;
      /** Time zones the far place is east — a given. */
      zonesAhead: number;
      labelSetup: string;
      labelSolved: string;
      summary?: ClueSceneSummary;
    }
  | {
      kind: "globe-vs-map";
      labelSetup: string;
      labelSolved: string;
      summary?: ClueSceneSummary;
    }
  | {
      kind: "great-circle";
      /** "south-west": the pins sit north-east to south-west (a
       * peak and a falls across the equator), so the arc crosses
       * the globe's face; omitted: the path bends toward the pole. */
      route?: "south-west";
      labelSetup: string;
      labelSolved: string;
      summary?: ClueSceneSummary;
    }
  | {
      kind: "stack-drops";
      /** One falls drop's height — a given from the question. */
      dropHeight: number;
      /** The peak's height — a given from the question. */
      peakHeight: number;
      labelSetup: string;
      labelSolved: string;
      summary?: ClueSceneSummary;
    }
  | {
      kind: "angle-sight";
      /** Feet from the observer to the tower — a given. */
      distanceFt: number;
      /** Degrees the sight line climbs — a given. */
      angleDeg: number;
      labelSetup: string;
      labelSolved: string;
      summary?: ClueSceneSummary;
    }
  | {
      kind: "flow-counter";
      /** Litres over the falls each minute — a given. */
      perMinute: number;
      /** Minutes in a day — a given from the question. */
      minutesPerDay: number;
      labelSetup: string;
      labelSolved: string;
      summary?: ClueSceneSummary;
    }
  | {
      kind: "cost-compare";
      /** Fuel cost on the toll road — a given from the question. */
      tollFuel: number;
      /** The toll itself — a given from the question. */
      tollFee: number;
      /** Fuel cost on the free road — a given from the question. */
      freeFuel: number;
      labelSetup: string;
      labelSolved: string;
      summary?: ClueSceneSummary;
    }
  | {
      kind: "place-shift";
      /** The starting number — a given from the question. */
      value: number;
      /** The stretch factor — a given from the question. */
      factor: number;
      labelSetup: string;
      labelSolved: string;
      summary?: ClueSceneSummary;
    }
  | {
      kind: "stack-groups";
      /** The whole pile — a given from the question. */
      total: number;
      /** How many fill one group — a given from the question. */
      perGroup: number;
      labelSetup: string;
      labelSolved: string;
      summary?: ClueSceneSummary;
    }
  | {
      kind: "fraction-add";
      /** First part: numerator of denominator — givens. */
      numerator: number;
      denominator: number;
      /** Second part, added to the first — givens. */
      otherNumerator: number;
      otherDenominator: number;
      labelSetup: string;
      labelSolved: string;
      summary?: ClueSceneSummary;
    }
  | {
      kind: "drain-steps";
      /** The starting amount — a given from the question. */
      total: number;
      /** The amount lost at each step — a given. */
      step: number;
      labelSetup: string;
      labelSolved: string;
      summary?: ClueSceneSummary;
    }
  | {
      kind: "right-triangle";
      /** Which quantity the question asks for; the rest are givens. */
      find: "hypotenuse" | "opposite" | "angle" | "ratio";
      /** The ground side, when the question states it. */
      adjacent?: number;
      /** The upright side, when the question states it. */
      opposite?: number;
      /** The sloping side, when the question states it. */
      hypotenuse?: number;
      /** The ground angle in degrees, when stated. */
      angleDeg?: number;
      labelSetup: string;
      labelSolved: string;
      summary?: ClueSceneSummary;
    }
  | {
      kind: "coordinate-grid";
      /** The first point's grid numbers — givens. */
      firstX: number;
      firstY: number;
      /** The second point's grid numbers — givens. */
      secondX: number;
      secondY: number;
      labelSetup: string;
      labelSolved: string;
      summary?: ClueSceneSummary;
    }
  | {
      kind: "box-volume";
      shape?: undefined;
      /** Cubes along the front — a given from the question. */
      length: number;
      /** Cubes along the side — a given from the question. */
      width: number;
      /** Cubes high — a given from the question. */
      height: number;
      labelSetup: string;
      labelSolved: string;
      summary?: ClueSceneSummary;
    }
  | {
      kind: "box-volume";
      shape: "cylinder";
      /** The round top's radius — a given from the question. */
      radius: number;
      /** Discs high — a given from the question. */
      height: number;
      /** The circle number the question says to use — a given. */
      pi: number;
      labelSetup: string;
      labelSolved: string;
      summary?: ClueSceneSummary;
    }
  | {
      kind: "triangle-area";
      /** One side of the panel — a given from the question. */
      firstSide: number;
      /** The other side, meeting the first at the angle. */
      secondSide: number;
      /** The angle between the sides, in degrees — a given. */
      angleDeg: number;
      /** The angle's sine, as the question states it. */
      sine: number;
      labelSetup: string;
      labelSolved: string;
      summary?: ClueSceneSummary;
    }
  | {
      kind: "equal-parts";
      /** Which quantity the question asks for; the other two
       * are givens. For counts too large to draw one by one
       * (a whole circle in stadia, a road network in days):
       * the bar is drawn in proportion, never counted out. */
      find: "total" | "part" | "parts";
      /** The whole amount, when the question states it. */
      total?: number;
      /** One equal part's amount, when stated. */
      partValue?: number;
      /** How many equal parts, when stated. */
      parts?: number;
      labelSetup: string;
      labelSolved: string;
      summary?: ClueSceneSummary;
    }
  | {
      kind: "zero-line";
      labelSetup: string;
      labelSolved: string;
      summary?: ClueSceneSummary;
    }
  | {
      kind: "cable-landing";
      labelSetup: string;
      labelSolved: string;
      summary?: ClueSceneSummary;
    }
  | {
      kind: "tape-check";
      labelSetup: string;
      labelSolved: string;
      summary?: ClueSceneSummary;
    }
  | {
      kind: "soil-scene";
      /** Which soil drawing, and the givens-as-layout it spends only in the solved phase. */
      data: SoilSceneData;
      labelSetup: string;
      labelSolved: string;
      /** Narrated solved summary (act 3); solved phase only. Soil Lab ships none in its first wave. */
      summary?: ClueSceneSummary;
    };
