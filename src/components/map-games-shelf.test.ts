/**
 * PT-3 source pins (no React render harness in this repo; behavior
 * rides the data tests and the browser pass):
 * - AC-1 Pick the flag card on the shelf, linking to /flags.
 * - AC-2 Capitals & Flags card preselects the pack deck, then opens
 *   GeoDetective through the same onLoop the GeoDetective card uses.
 * - AC-5 Storyteller mounted (lazy) on the shelf, not on Home.
 * - AC-6 Subject puzzles use the puzzle first-win line, and the
 *   tour prompt no longer calls the map move the only move.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { celebrationSpec } from "./ui/celebration-copy.ts";
import { MAP_GAME_NAMES, MAP_GAMES_LINE } from "./map-games-shelf-title.ts";

const here = dirname(fileURLToPath(import.meta.url));
const read = (rel: string) => readFileSync(join(here, rel), "utf8");

const shelf = read("map-games-shelf.tsx");
const choose = read("choose.tsx");
const subjectCase = read("../subjects/shared/SubjectCase.tsx");
const tutorial = read("tutorial-overlay.tsx");

describe("PT-3 shelf cards", () => {
  it("AC-1: Pick the flag card opens /flags", () => {
    assert.ok(shelf.includes('data-testid="shelf-pick-flag"'), "card exists");
    assert.ok(shelf.includes('to="/flags"'), "card links to /flags");
    assert.ok(shelf.includes("Pick the flag"), "card is named Pick the flag");
  });

  it("AC-2: Capitals & Flags card preselects the deck before opening GeoDetective", () => {
    assert.ok(shelf.includes('data-testid="shelf-capitals"'), "card exists");
    const preselectAt = shelf.indexOf("setActiveDeck(");
    const openAt = shelf.indexOf("onLoop(e)", preselectAt);
    assert.ok(preselectAt >= 0 && openAt > preselectAt, "deck is picked before the game opens");
    assert.ok(shelf.includes("FIRST_PACK_ID"), "the Capitals & Flags pack is the pick");
    assert.ok(shelf.includes("writeLoopStoreV2("), "the pick lands in the loop store");
  });

  it("AC-5: storyteller lives on the shelf, lazy, and not on Home", () => {
    assert.ok(
      shelf.includes('lazy(() => import("./storyteller-home"))'),
      "storyteller host is lazy on the shelf",
    );
    assert.ok(shelf.includes("<StorytellerHost greetingHeld={storytellerGreetingHeld} />"), "storyteller mounts on the shelf, greeting held behind the first-visit queue (PT-4)");
    assert.ok(!choose.includes("StorytellerHomeHost"), "Home no longer mounts the storyteller");
    assert.ok(!choose.includes("storyteller-home"), "Home no longer imports the storyteller");
  });

  it("AC-6: subject puzzles celebrate without map words; tour prompt fits the site", () => {
    const spec = celebrationSpec("mystery-solved", "first-puzzle-win");
    assert.ok(!/map|pin/i.test(spec.body), `puzzle line has no map words: ${spec.body}`);
    assert.ok(
      subjectCase.includes('"first-puzzle-win"'),
      "subject puzzles use the puzzle first-win moment",
    );
    assert.ok(
      !subjectCase.includes('celebrationSpec("mystery-solved", "first-win")'),
      "subject puzzles no longer use the map first-win moment",
    );
    assert.ok(!tutorial.includes("only move in the game"), "tour prompt drops the map-only claim");
  });

  it("Home card and shelf share one games list (no drift)", () => {
    assert.equal(MAP_GAME_NAMES.length, 6, "six map games");
    assert.ok(MAP_GAMES_LINE.includes("Pick the flag"), "Pick the flag listed");
    assert.ok(MAP_GAMES_LINE.includes("Capitals & Flags"), "Capitals & Flags listed");
    for (const [name, src] of [["Home", choose], ["shelf", shelf]] as const) {
      assert.ok(src.includes("MAP_GAMES_LINE"), `${name} renders the shared line`);
      assert.ok(
        !src.includes("Expeditions Map · GeoDetective"),
        `${name} keeps no second hard-coded list`,
      );
    }
    assert.ok(
      choose.includes("numberWord(MAP_GAME_NAMES.length)"),
      "Home count derives from the shared list",
    );
    assert.ok(!choose.includes("Four map games"), "stale four-games label gone");
  });
});
