/** Claim-specific citations (rock inline cure): no boilerplate
 * source pair per topic, every citation has a primary USDA NRCS
 * URL plus a section/page locator and what it supports. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { citationProblems } from "./educator/citation-guard.ts";

const sidecar = JSON.parse(
  readFileSync(new URL("./educator/verification.json", import.meta.url), "utf8"));

describe("soil claim citations", () => {
  it("70 records, each with claim-specific located citations", () => {
    assert.equal(sidecar.records.length, 70);
    assert.deepEqual(citationProblems(sidecar.records), []);
    const topics = new Map<string, Set<string>>();
    for (const row of sidecar.records) {
      const pair = row.sources.map((s: { url: string; locator: string }) =>
        `${s.url}|${s.locator}`).sort().join(" + ");
      topics.set(row.topicId, (topics.get(row.topicId) ?? new Set()).add(pair));
    }
    for (const [topicId, pairs] of topics)
      assert.ok(pairs.size >= 5, `${topicId}: only ${pairs.size} distinct citation pairs`);
  });
  it("lesson claims cite the new curriculum concepts", () => {
    const concepts = sidecar.lessons.flatMap(
      (l: { claims: { concept: string }[] }) => l.claims.map((c) => c.concept));
    for (const concept of ["soil-orders", "npk-nutrients", "nitrogen-cycle",
      "carbon-cycle", "cation-exchange", "roman-classes"])
      assert.ok(concepts.includes(concept), concept);
  });
  it("SABOTAGE: boilerplate pair, missing locator, non-primary URL fail", () => {
    const boiler = sidecar.records.map((r: object) => ({
      ...r,
      sources: [
        { url: "https://www.nrcs.usda.gov/a.pdf", locator: "p. 1, Intro", supports: "supports the claim in general terms" },
        { url: "https://www.nrcs.usda.gov/b.pdf", locator: "p. 2, Basics", supports: "supports the claim in general terms" },
      ],
    }));
    assert.ok(citationProblems(boiler).some((x: string) => x.includes("boilerplate")));
    const noLocator = [{ id: "x", topicId: "t", sources: [
      { url: "https://www.nrcs.usda.gov/a.pdf", locator: "", supports: "supports the claim in general terms" },
      { url: "https://example.com/b.pdf", locator: "p. 2", supports: "supports the claim in general terms" },
    ] }];
    const problems = citationProblems(noLocator);
    assert.ok(problems.some((x: string) => x.includes("locator")));
    assert.ok(problems.some((x: string) => x.includes("primary")));
  });
});
