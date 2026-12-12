/**
 * Water & Watershed answers — the pure computation module
 * (LAYER option A, with one documented adjustment).
 *
 * The four pure functions below are the single source of
 * computed truth for the subject: stream order, downhill
 * drainage, reading classification and detective tracing.
 * They import nothing and read no records: the records in
 * ./items.ts store their answers as literals and never call
 * these functions, so there is no import cycle — items.ts
 * never imports this file. validate.ts and the tests import
 * both files and check every stored answer against the
 * computed one, so a typed answer that disagrees with its
 * own computation fails loudly instead of reaching a child.
 *
 * Adjustment to option A as briefed: this file also carries
 * the thin answerFor projection (importing ./items.ts, the
 * way chemistry and soil-lab do) so lint:subjects and the
 * case flow can read answers. The pure functions themselves
 * stay standalone — the projection is the only import, and
 * it runs after the functions, never inside them.
 *
 * Sources for the rules (see SOURCES.md): Strahler order
 * per the USGS National Hydrography Dataset help, quoted
 * by NOAA Fisheries; drainage follows the lowest neighbour
 * (USGS watersheds page: water runs downslope to the
 * outlet); reading classes per USGS Water Science School
 * and EPA Volunteer Stream Monitoring 5.9; detective
 * land-use mapping per EPA's nonpoint-source fact sheet.
 */
import { WATER_WATERSHED_RECORDS, toAnswerEntry } from "./items.ts";
import type { AnswerEntry } from "../kit/answer.ts";

export type WaterWatershedAnswerEntry = AnswerEntry;

export const WATER_WATERSHED_ANSWERS: Record<string, WaterWatershedAnswerEntry> =
  Object.fromEntries(
    WATER_WATERSHED_RECORDS.map((record) => [record.id, toAnswerEntry(record)]),
  );

export const answerFor = (itemId: string): WaterWatershedAnswerEntry | null =>
  WATER_WATERSHED_ANSWERS[itemId] ?? null;

// --- Part A: pure computation ---

/** A stream network: each link lists its immediate upstream
 *  link ids. A link with no upstream links is a headwater. */
export type StreamNetwork = {
  links: Record<string, readonly string[]>;
  outlet: string;
};

const MAX_ORDER = 12;

/**
 * The Strahler order of a network's outlet. Headwaters are
 * order 1; two streams of the same order joining make one
 * order higher; different orders joining keep the higher.
 * Throws a RangeError on an unknown link, a missing outlet
 * or a cycle — a bad network is a bug, not an order.
 */
export const strahlerOrder = (network: StreamNetwork): number => {
  const { links, outlet } = network;
  if (!(outlet in links)) {
    throw new RangeError(`strahlerOrder: unknown outlet link "${outlet}"`);
  }
  const memo = new Map<string, number>();
  const visiting = new Set<string>();
  const orderOf = (id: string): number => {
    const cached = memo.get(id);
    if (cached !== undefined) return cached;
    if (visiting.has(id)) {
      throw new RangeError(`strahlerOrder: cycle at link "${id}"`);
    }
    const upstream = links[id];
    if (upstream === undefined) {
      throw new RangeError(`strahlerOrder: unknown link "${id}"`);
    }
    visiting.add(id);
    let order: number;
    if (upstream.length === 0) {
      order = 1;
    } else {
      const orders = upstream.map(orderOf);
      const highest = Math.max(...orders);
      const countHighest = orders.filter((o) => o === highest).length;
      order = countHighest >= 2 ? highest + 1 : highest;
    }
    visiting.delete(id);
    memo.set(id, order);
    return order;
  };
  const order = orderOf(outlet);
  if (order > MAX_ORDER) {
    throw new RangeError(`strahlerOrder: order ${order} exceeds ${MAX_ORDER}`);
  }
  return order;
};

/** A height grid: rows of equal length, heights in any unit. */
export type ElevationGrid = {
  rows: readonly (readonly number[])[];
};

/** One grid cell, zero-based from the top-left corner. */
export type GridCell = {
  row: number;
  col: number;
};

const NEIGHBOUR_STEPS: readonly (readonly [number, number])[] = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
];

const cellKey = (cell: GridCell): string => `${cell.row},${cell.col}`;

const checkGrid = (grid: ElevationGrid): void => {
  if (grid.rows.length === 0) {
    throw new RangeError("drainsTo: grid has no rows");
  }
  const width = grid.rows[0].length;
  if (width === 0) {
    throw new RangeError("drainsTo: grid has no columns");
  }
  for (const row of grid.rows) {
    if (row.length !== width) {
      throw new RangeError("drainsTo: grid rows have different lengths");
    }
    for (const height of row) {
      if (!Number.isFinite(height)) {
        throw new RangeError("drainsTo: grid heights must be finite numbers");
      }
    }
  }
};

const checkCell = (grid: ElevationGrid, cell: GridCell): void => {
  if (
    !Number.isInteger(cell.row) ||
    !Number.isInteger(cell.col) ||
    cell.row < 0 ||
    cell.col < 0 ||
    cell.row >= grid.rows.length ||
    cell.col >= grid.rows[0].length
  ) {
    throw new RangeError(`drainsTo: cell ${cellKey(cell)} is outside the grid`);
  }
};

/** The four neighbours of a cell that stay inside the grid. */
export const neighboursOf = (grid: ElevationGrid, cell: GridCell): GridCell[] => {
  checkGrid(grid);
  checkCell(grid, cell);
  const out: GridCell[] = [];
  for (const [dr, dc] of NEIGHBOUR_STEPS) {
    const next = { row: cell.row + dr, col: cell.col + dc };
    if (
      next.row >= 0 &&
      next.row < grid.rows.length &&
      next.col >= 0 &&
      next.col < grid.rows[0].length
    ) {
      out.push(next);
    }
  }
  return out;
};

/**
 * The outlet a drop of rain starting at `cell` reaches by
 * always running to its lowest neighbour. Ties go to the
 * first neighbour in up, right, down, left order. The outlet
 * is the cell with no strictly lower neighbour. Throws a
 * RangeError on a ragged grid, a non-finite height, or a
 * cell outside the grid.
 */
export const drainsTo = (grid: ElevationGrid, cell: GridCell): GridCell => {
  checkGrid(grid);
  checkCell(grid, cell);
  let current = { ...cell };
  // No cycle guard: every step moves to a strictly lower cell, so a
  // cell can never repeat — heights strictly decrease along the path.
  for (;;) {
    const height = grid.rows[current.row][current.col];
    let lowest: GridCell | null = null;
    let lowestHeight = height;
    for (const next of neighboursOf(grid, current)) {
      const nextHeight = grid.rows[next.row][next.col];
      if (nextHeight < lowestHeight) {
        lowest = next;
        lowestHeight = nextHeight;
      }
    }
    if (lowest === null) return current;
    current = lowest;
  }
};

/** The five reading kinds the subject teaches. */
export type ReadingKind = "do" | "turbidity" | "ph" | "conductivity" | "nitrate";

/** What classifyReading can say about a reading. */
export type ReadingClass =
  | "hypoxic"
  | "not hypoxic"
  | "acidic"
  | "neutral"
  | "alkaline"
  | "higher than upstream"
  | "lower than upstream"
  | "same as upstream";

/** Dissolved oxygen below this is hypoxic (USGS Water
 *  Science School: "when oxygen concentrations are less
 *  than 2 mg/L, the water is defined as hypoxic"). */
export const HYPOXIC_DO_MG_L = 2;

/** pH 7 is neutral (USGS Water Science School). */
export const NEUTRAL_PH = 7;

/**
 * Classify one reading. `reference` is the number to compare
 * against: the hypoxic line (2) for dissolved oxygen, the
 * neutral point (7) for pH, and the upstream reading for
 * turbidity, conductivity and nitrate — those three have no
 * sourced pass/fail line, so they are comparisons only, never
 * a verdict. Throws a RangeError on a negative or non-finite
 * value, a pH outside 0–14, or an unknown kind.
 */
export const classifyReading = (
  kind: ReadingKind,
  value: number,
  reference: number,
): ReadingClass => {
  if (!Number.isFinite(value) || !Number.isFinite(reference)) {
    throw new RangeError(`classifyReading: ${kind} value and reference must be finite numbers`);
  }
  if (value < 0 || reference < 0) {
    throw new RangeError(`classifyReading: ${kind} value and reference must not be negative`);
  }
  switch (kind) {
    case "do":
      return value < reference ? "hypoxic" : "not hypoxic";
    case "ph": {
      if (value > 14 || reference > 14) {
        throw new RangeError("classifyReading: pH must be between 0 and 14");
      }
      if (value < reference) return "acidic";
      if (value > reference) return "alkaline";
      return "neutral";
    }
    case "turbidity":
    case "conductivity":
    case "nitrate":
      if (value > reference) return "higher than upstream";
      if (value < reference) return "lower than upstream";
      return "same as upstream";
    default:
      throw new RangeError(`classifyReading: unknown kind "${kind as string}"`);
  }
};

/** One creek site: the land beside one stretch, and the
 *  readings taken at the end of that stretch, upstream to
 *  downstream order. */
export type CreekSite = {
  landUse: string;
  nitrate: number;
  conductivity: number;
  turbidity: number;
};

/** A detective case: sites in downstream order. */
export type CreekCase = {
  sites: readonly CreekSite[];
};

/** Which reading each land use moves, per the EPA
 *  nonpoint-source fact sheet: fields move nitrate,
 *  roads move conductivity (road salt), bare slopes
 *  move turbidity (sediment). */
const LAND_USE_READING: Record<string, keyof CreekSite> = {
  "fertilised field": "nitrate",
  road: "conductivity",
  "construction slope": "turbidity",
};

/**
 * The land use that polluted the creek: the first stretch
 * whose own reading rises against the stretch above it.
 * Returns null when no mapped reading rises anywhere —
 * a clean creek has no culprit. Throws a RangeError on
 * fewer than two sites, a missing land use, or a missing
 * or non-finite reading.
 */
export const traceSource = (caseData: CreekCase): string | null => {
  const { sites } = caseData;
  if (sites.length < 2) {
    throw new RangeError("traceSource: a case needs at least two sites");
  }
  for (const [index, site] of sites.entries()) {
    if (typeof site.landUse !== "string" || site.landUse.length === 0) {
      throw new RangeError(`traceSource: site ${index} has no land use`);
    }
    for (const key of ["nitrate", "conductivity", "turbidity"] as const) {
      if (!Number.isFinite(site[key])) {
        throw new RangeError(`traceSource: site ${index} has no finite ${key} reading`);
      }
    }
  }
  for (let index = 1; index < sites.length; index += 1) {
    const site = sites[index];
    const reading = LAND_USE_READING[site.landUse];
    if (reading === undefined) continue;
    if (site[reading] > sites[index - 1][reading]) return site.landUse;
  }
  return null;
};

// --- Per-item inputs (typed once, here) ---

/** The three-level network the stream-order:three-level item
 *  checks against: A+B join, C+D join, the two pairs join,
 *  then E joins. */
export const THREE_LEVEL_NETWORK: StreamNetwork = {
  links: {
    a: [],
    b: [],
    c: ["a", "b"],
    d: [],
    e: [],
    f: ["d", "e"],
    g: ["c", "f"],
    h: [],
    outlet: ["g", "h"],
  },
  outlet: "outlet",
};

/** The unequal-join network the stream-order:unequal item
 *  checks against: two pairs join into an order-3 stream,
 *  then a headwater joins it — the joined stream keeps
 *  order 3. Its own network, not the three-level one: the
 *  item asks about one join, so it is checked against one. */
export const UNEQUAL_NETWORK: StreamNetwork = {
  links: {
    p: [],
    q: [],
    r: ["p", "q"],
    s: [],
    t: [],
    u: ["s", "t"],
    v: ["r", "u"],
    w: [],
    outlet: ["v", "w"],
  },
  outlet: "outlet",
};

/** The height grid the two-outlets item and its stage
 *  share. The ridge runs between the first and second
 *  columns: the left column drains to the west outlet,
 *  everything else drains to the east outlet. */
export const OUTLET_GRID: ElevationGrid = {
  rows: [
    [8, 9, 9, 8],
    [7, 6, 5, 6],
    [5, 4, 3, 4],
    [2, 3, 2, 1],
  ],
};

/** The ridge cell the rain starts on. */
export const OUTLET_START: GridCell = { row: 0, col: 1 };

/** The two outlets, by cell. */
export const WEST_OUTLET: GridCell = { row: 3, col: 0 };
export const EAST_OUTLET: GridCell = { row: 3, col: 3 };

/** Outlet cells by "row,col", named as the choices name them. */
export const OUTLET_NAMES: Record<string, string> = {
  [cellKey(WEST_OUTLET)]: "The west outlet",
  [cellKey(EAST_OUTLET)]: "The east outlet",
};

/** The name of the outlet a cell drains to, or null when
 *  the cell drains to no named outlet. */
export const outletNameFor = (cell: GridCell): string | null =>
  OUTLET_NAMES[cellKey(cell)] ?? null;

/** The detective cases, keyed by item id. Each case has
 *  exactly one rise: the culprit's own reading climbs
 *  after its stretch, every other reading stays flat. */
export const DETECTIVE_CASES: Record<string, CreekCase> = {
  "water-watershed:detective:field": {
    sites: [
      { landUse: "wood", nitrate: 1, conductivity: 120, turbidity: 4 },
      { landUse: "fertilised field", nitrate: 9, conductivity: 120, turbidity: 4 },
      { landUse: "car park", nitrate: 9, conductivity: 120, turbidity: 4 },
    ],
  },
  "water-watershed:detective:road": {
    sites: [
      { landUse: "meadow", nitrate: 1, conductivity: 110, turbidity: 4 },
      { landUse: "road", nitrate: 1, conductivity: 900, turbidity: 4 },
      { landUse: "wood", nitrate: 1, conductivity: 900, turbidity: 4 },
    ],
  },
  "water-watershed:detective:construction": {
    sites: [
      { landUse: "wood", nitrate: 1, conductivity: 110, turbidity: 6 },
      { landUse: "construction slope", nitrate: 1, conductivity: 110, turbidity: 80 },
      { landUse: "meadow", nitrate: 1, conductivity: 110, turbidity: 80 },
    ],
  },
};

// --- Computed-answer inputs, keyed by item id ---

/** The inputs validate.ts recomputes from. `expected`
 *  is never stored here: the validator compares the
 *  computed value against the record's stored answer. */
export type ComputedInput =
  | { kind: "strahler"; network: StreamNetwork }
  | { kind: "drains"; grid: ElevationGrid; cell: GridCell }
  | { kind: "reading"; reading: ReadingKind; value: number; reference: number }
  | { kind: "trace"; creek: CreekCase };

export const COMPUTED_INPUTS: Record<string, ComputedInput> = {
  "water-watershed:stream-order:first": {
    kind: "strahler",
    network: { links: { a: [], b: [], c: ["a", "b"] }, outlet: "c" },
  },
  "water-watershed:stream-order:unequal": {
    kind: "strahler",
    network: UNEQUAL_NETWORK,
  },
  "water-watershed:stream-order:three-level": {
    kind: "strahler",
    network: THREE_LEVEL_NETWORK,
  },
  "water-watershed:watershed:two-outlets": {
    kind: "drains",
    grid: OUTLET_GRID,
    cell: OUTLET_START,
  },
  "water-watershed:readings:cloudy": {
    kind: "reading",
    reading: "turbidity",
    value: 60,
    reference: 4,
  },
  "water-watershed:readings:ph": {
    kind: "reading",
    reading: "ph",
    value: 5,
    reference: NEUTRAL_PH,
  },
  "water-watershed:readings:oxygen": {
    kind: "reading",
    reading: "do",
    value: 1.5,
    reference: HYPOXIC_DO_MG_L,
  },
  "water-watershed:detective:field": {
    kind: "trace",
    creek: DETECTIVE_CASES["water-watershed:detective:field"],
  },
  "water-watershed:detective:road": {
    kind: "trace",
    creek: DETECTIVE_CASES["water-watershed:detective:road"],
  },
  "water-watershed:detective:construction": {
    kind: "trace",
    creek: DETECTIVE_CASES["water-watershed:detective:construction"],
  },
};

/**
 * The computed answer for one item: the strahler order as
 * "Order N", the outlet name, the reading class, or the
 * culprit land use — each in the same words the record's
 * correct choice uses, so the validator can compare them
 * directly. Returns null for an item with no computation.
 */
export const computedAnswerFor = (itemId: string): string | null => {
  const input = COMPUTED_INPUTS[itemId];
  if (input === undefined) return null;
  switch (input.kind) {
    case "strahler":
      return `Order ${strahlerOrder(input.network)}`;
    case "drains": {
      const outlet = drainsTo(input.grid, input.cell);
      return outletNameFor(outlet);
    }
    case "reading":
      return classifyReading(input.reading, input.value, input.reference);
    case "trace":
      return traceSource(input.creek);
  }
};

/** The correct next cells from `current` on a downhill
 *  trace to `target`: strictly lower neighbours that still
 *  drain to the target. The stage owns the rounds; this
 *  is its one rule, shared with the tests. */
export const correctNextCells = (
  grid: ElevationGrid,
  current: GridCell,
  target: GridCell,
): GridCell[] => {
  const height = grid.rows[current.row][current.col];
  return neighboursOf(grid, current).filter((next) => {
    if (grid.rows[next.row][next.col] >= height) return false;
    const outlet = drainsTo(grid, next);
    return outlet.row === target.row && outlet.col === target.col;
  });
};
