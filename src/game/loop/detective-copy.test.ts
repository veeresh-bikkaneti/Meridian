import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const read = (rel: string) => readFileSync(join(here, rel), "utf8");

test("clue copy states the starting deal, never one-clue-per-guess alone", () => {
  const loop = read("LoopScreen.tsx");
  assert.match(loop, /detectiveRulesLine\(activeDealConfig,/);
  const shelf = read("../../components/map-games-shelf.tsx");
  assert.match(shelf, /detectiveRulesLine\(geodetectiveConfig\(ageBand\)/);
  assert.doesNotMatch(loop + shelf, /each guess unlocks another/);
});

test("copy spacing rides single strings; the reveal header names the finished case", () => {
  const loop = read("LoopScreen.tsx");
  assert.match(loop, /`Guess \$\{/);
  assert.match(loop, /`Case #\$\{headerCaseNo\}`/);
  assert.match(loop, /`Case #\$\{caseNo\} is on your desk\.`/);
  assert.doesNotMatch(loop, /Guess \{finished/);
});

test("the pity line carries a visible Listen affordance", () => {
  assert.match(read("PityClues.tsx"), /🔊 Listen/);
});

test("the detective map never stretches tiles past their last zoom or crossfades zooms", () => {
  const map = read("../../components/ui/LoopMap.tsx");
  assert.match(map, /maxZoom: 19/);
  assert.equal(map.match(/"raster-fade-duration": 0/g)?.length, 2);
  assert.match(map, /"background-color": "#102a43"/);
});
