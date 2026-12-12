/**
 * Water & Watershed computation tests — every branch of the
 * four pure functions in ./answers.ts, plus the invalid-input
 * rejection at each function boundary. Plain Node test runner,
 * relative imports only.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  strahlerOrder,
  drainsTo,
  classifyReading,
  traceSource,
  correctNextCells,
  THREE_LEVEL_NETWORK,
  UNEQUAL_NETWORK,
  OUTLET_GRID,
  OUTLET_START,
  EAST_OUTLET,
  WEST_OUTLET,
  DETECTIVE_CASES,
  type CreekCase,
  type StreamNetwork,
  type ElevationGrid,
} from "./answers.ts";

describe("strahlerOrder", () => {
  it("gives headwaters order 1", () => {
    const network: StreamNetwork = { links: { a: [] }, outlet: "a" };
    assert.equal(strahlerOrder(network), 1);
  });

  it("raises equal joins by one (1+1→2, 2+2→3)", () => {
    const pair: StreamNetwork = { links: { a: [], b: [], c: ["a", "b"] }, outlet: "c" };
    assert.equal(strahlerOrder(pair), 2);
    assert.equal(strahlerOrder(THREE_LEVEL_NETWORK), 3);
  });

  it("keeps the higher order on unequal joins (3+1→3)", () => {
    // UNEQUAL_NETWORK is the unequal item's own network: an order-3
    // stream meets a headwater, and the joined stream keeps order 3.
    assert.equal(strahlerOrder(UNEQUAL_NETWORK), 3);
    const unequal: StreamNetwork = {
      links: { a: [], b: [], c: ["a", "b"], d: [], e: ["c", "d"] },
      outlet: "e",
    };
    assert.equal(strahlerOrder(unequal), 2);
  });

  it("rejects an unknown outlet, an unknown link and a cycle", () => {
    assert.throws(
      () => strahlerOrder({ links: { a: [] }, outlet: "nope" }),
      /unknown outlet/,
    );
    assert.throws(
      () => strahlerOrder({ links: { a: ["ghost"] }, outlet: "a" }),
      /unknown link/,
    );
    assert.throws(
      () => strahlerOrder({ links: { a: ["b"], b: ["a"] }, outlet: "a" }),
      /cycle/,
    );
  });
});

describe("drainsTo", () => {
  it("follows the lowest neighbour to the east outlet from the ridge start", () => {
    assert.deepEqual(drainsTo(OUTLET_GRID, OUTLET_START), EAST_OUTLET);
  });

  it("sends the two sides of the ridge to different outlets", () => {
    assert.deepEqual(drainsTo(OUTLET_GRID, { row: 0, col: 0 }), WEST_OUTLET);
    assert.deepEqual(drainsTo(OUTLET_GRID, { row: 0, col: 3 }), EAST_OUTLET);
  });

  it("breaks a lowest-neighbour tie toward the right first", () => {
    // Cell (2,1) has two lowest neighbours at height 3: (2,2)
    // to the right and (3,1) below. Right wins, so the drop
    // drains east.
    assert.deepEqual(drainsTo(OUTLET_GRID, { row: 2, col: 1 }), EAST_OUTLET);
    const tieGrid: ElevationGrid = {
      rows: [
        [5, 4],
        [4, 3],
      ],
    };
    assert.deepEqual(drainsTo(tieGrid, { row: 0, col: 0 }), { row: 1, col: 1 });
  });

  it("rejects a cell outside the grid, a ragged grid and a non-finite height", () => {
    assert.throws(() => drainsTo(OUTLET_GRID, { row: 4, col: 0 }), /outside the grid/);
    assert.throws(() => drainsTo(OUTLET_GRID, { row: 0, col: -1 }), /outside the grid/);
    assert.throws(
      () => drainsTo({ rows: [[3, 2], [1]] }, { row: 0, col: 0 }),
      /different lengths/,
    );
    assert.throws(
      () => drainsTo({ rows: [[3, Number.NaN]] }, { row: 0, col: 0 }),
      /finite/,
    );
  });
});

describe("classifyReading", () => {
  it("calls dissolved oxygen below 2 mg/L hypoxic, and 2 itself not hypoxic", () => {
    assert.equal(classifyReading("do", 1.5, 2), "hypoxic");
    assert.equal(classifyReading("do", 1.9, 2), "hypoxic");
    assert.equal(classifyReading("do", 2, 2), "not hypoxic");
    assert.equal(classifyReading("do", 9, 2), "not hypoxic");
  });

  it("calls pH below 7 acidic, 7 neutral and above 7 alkaline", () => {
    assert.equal(classifyReading("ph", 5, 7), "acidic");
    assert.equal(classifyReading("ph", 7, 7), "neutral");
    assert.equal(classifyReading("ph", 9, 7), "alkaline");
  });

  it("compares turbidity, conductivity and nitrate against upstream only", () => {
    assert.equal(classifyReading("turbidity", 60, 4), "higher than upstream");
    assert.equal(classifyReading("turbidity", 4, 4), "same as upstream");
    assert.equal(classifyReading("turbidity", 2, 4), "lower than upstream");
    assert.equal(classifyReading("conductivity", 900, 110), "higher than upstream");
    assert.equal(classifyReading("conductivity", 110, 110), "same as upstream");
    assert.equal(classifyReading("nitrate", 9, 1), "higher than upstream");
    assert.equal(classifyReading("nitrate", 1, 9), "lower than upstream");
  });

  it("rejects negative and non-finite values, a pH outside 0–14 and an unknown kind", () => {
    assert.throws(() => classifyReading("do", -1, 2), /must not be negative/);
    assert.throws(() => classifyReading("do", Number.NaN, 2), /finite/);
    assert.throws(() => classifyReading("ph", 15, 7), /between 0 and 14/);
    assert.throws(
      () => classifyReading("salinity" as never, 5, 5),
      /unknown kind/,
    );
  });
});

describe("traceSource", () => {
  it("names the field, the road and the construction slope", () => {
    assert.equal(
      traceSource(DETECTIVE_CASES["water-watershed:detective:field"]),
      "fertilised field",
    );
    assert.equal(
      traceSource(DETECTIVE_CASES["water-watershed:detective:road"]),
      "road",
    );
    assert.equal(
      traceSource(DETECTIVE_CASES["water-watershed:detective:construction"]),
      "construction slope",
    );
  });

  it("returns null when no mapped reading rises anywhere", () => {
    const clean: CreekCase = {
      sites: [
        { landUse: "wood", nitrate: 1, conductivity: 110, turbidity: 4 },
        { landUse: "meadow", nitrate: 1, conductivity: 110, turbidity: 4 },
      ],
    };
    assert.equal(traceSource(clean), null);
  });

  it("ignores a rise in a reading a land use does not move", () => {
    // Turbidity rises after the field, but the field moves
    // nitrate, not turbidity: no culprit.
    const misleading: CreekCase = {
      sites: [
        { landUse: "wood", nitrate: 1, conductivity: 110, turbidity: 4 },
        { landUse: "fertilised field", nitrate: 1, conductivity: 110, turbidity: 40 },
      ],
    };
    assert.equal(traceSource(misleading), null);
  });

  it("rejects fewer than two sites, a missing land use and a missing reading", () => {
    assert.throws(
      () =>
        traceSource({
          sites: [{ landUse: "wood", nitrate: 1, conductivity: 110, turbidity: 4 }],
        }),
      /at least two sites/,
    );
    assert.throws(
      () =>
        traceSource({
          sites: [
            { landUse: "", nitrate: 1, conductivity: 110, turbidity: 4 },
            { landUse: "road", nitrate: 1, conductivity: 110, turbidity: 4 },
          ],
        }),
      /no land use/,
    );
    assert.throws(
      () =>
        traceSource({
          sites: [
            { landUse: "wood", nitrate: 1, conductivity: 110, turbidity: 4 },
            { landUse: "road", nitrate: 1, conductivity: Number.NaN, turbidity: 4 },
          ],
        }),
      /no finite/,
    );
  });
});

describe("correctNextCells", () => {
  it("allows only the downhill neighbour that still drains east from the start", () => {
    assert.deepEqual(correctNextCells(OUTLET_GRID, OUTLET_START, EAST_OUTLET), [
      { row: 1, col: 1 },
    ]);
  });

  it("allows either downhill fork at the middle of the east path", () => {
    assert.deepEqual(correctNextCells(OUTLET_GRID, { row: 1, col: 1 }, EAST_OUTLET), [
      { row: 1, col: 2 },
      { row: 2, col: 1 },
    ]);
  });

  it("allows nothing once the outlet is reached", () => {
    assert.deepEqual(correctNextCells(OUTLET_GRID, EAST_OUTLET, EAST_OUTLET), []);
  });
});
