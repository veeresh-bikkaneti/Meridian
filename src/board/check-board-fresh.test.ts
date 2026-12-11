import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { boardFreshnessProblems } from "../../scripts/board/check-board-fresh.mjs";
import { buildPublished, type Curation } from "./status-core.ts";

const curation: Curation = {
  epics: [
    {
      id: "subjects",
      name: "Subjects",
      color: "#000",
      features: [
        {
          id: "maths",
          name: "Maths",
          promise: "Number games.",
          anim: "sum",
          stories: [
            {
              sourceId: "math/one",
              slug: "one",
              title: "One game",
              records: [364],
              carriedStatus: "not-started",
            },
          ],
        },
      ],
    },
  ],
  waits: [],
};
const states = new Map([[364, { merged: false, open: false }]]);
const committed = buildPublished(curation, states, {
  source: "generated",
  updatedAt: "2026-12-11T00:00:00.000Z",
});

describe("check-board-fresh (BOARD-1)", () => {
  it("passes when the committed file matches curation + record states", () => {
    assert.deepEqual(
      boardFreshnessProblems(
        { curation, recordStates: states, committed, kanbanAsOf: "2026-12-11" },
        buildPublished,
      ),
      [],
    );
  });

  it("fails when a record state goes stale (closed PR marked open again)", () => {
    const stale = new Map([[364, { merged: false, open: true }]]);
    const problems = boardFreshnessProblems(
      { curation, recordStates: stale, committed, kanbanAsOf: "2026-12-11" },
      buildPublished,
    );
    assert.ok(problems.some((p) => p.includes("differ")), problems.join("\n"));
  });

  it("fails when a linked record has no refreshed state", () => {
    const problems = boardFreshnessProblems(
      { curation, recordStates: new Map(), committed, kanbanAsOf: "2026-12-11" },
      buildPublished,
    );
    assert.ok(problems.some((p) => p.includes("364")), problems.join("\n"));
  });

  it("fails when kanban asOf is not an ISO date", () => {
    const problems = boardFreshnessProblems(
      { curation, recordStates: states, committed, kanbanAsOf: "last Tuesday" },
      buildPublished,
    );
    assert.ok(problems.some((p) => p.includes("asOf")), problems.join("\n"));
  });
});
