/**
 * Pack shelf: source pins (this repo has no React render harness; the
 * behavioral half rides pack-shelf-data.test.ts and the E2E spec).
 *
 * Pins:
 * - Chips are real buttons with pressed state and a target area above
 *   the 44px floor.
 * - The pick is stored before the next case starts, so the deal path
 *   reads the new deck (slice 1 integration contract).
 * - Both edition screens mount the shelf and hand it their own
 *   next-case handler.
 * - Locked and home surfaces gain no pack shelf: LockedLoop stays
 *   pack-free and game-app.tsx (Track A's card region) is untouched.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const read = (rel: string) => readFileSync(join(here, rel), "utf8");

const shelf = read("ui/pack-shelf.tsx");
const loopScreen = read("../game/loop/LoopScreen.tsx");
const trailScreen = read("../game/coldtrail/TrailScreen.tsx");
const lockedLoop = read("age-profile/LockedLoop.tsx");
const gameApp = read("../routes/-game-app.tsx");

describe("PackShelf chips are real, labelled buttons", () => {
  it("renders buttons with type, pressed state, and test ids", () => {
    assert.ok(shelf.includes("<button"), "chips are <button> elements");
    assert.ok(shelf.includes('type="button"'), "explicit button type");
    assert.ok(shelf.includes("aria-pressed={isSelected}"), "pressed state is exposed");
    assert.ok(shelf.includes("pack-chip-"), "per-deck test ids");
    assert.ok(shelf.includes('data-testid="pack-shelf"'), "shelf test id");
    assert.ok(shelf.includes('aria-label="Case decks"'), "the shelf is a labelled section");
  });

  it("keeps chip targets above the 44px floor", () => {
    assert.ok(shelf.includes("min-h-[58px]"), "chip height 58px");
    assert.ok(shelf.includes("min-w-[44px]"), "chip min width 44px");
  });

  it("reserves its height so a late pack chip shifts nothing", () => {
    assert.ok(shelf.includes("min-h-[58px] flex-wrap"), "chip row reserves one row of height");
    assert.ok(shelf.includes("max-[340px]:min-h-[124px]"), "chip row reserves the wrapped second row at narrow widths");
    assert.ok(shelf.includes("min-h-[20px]"), "status line reserves one line of height");
  });

  it("announces the pick consequence to screen readers", () => {
    assert.ok(shelf.includes('role="status"'), "status line is a live region");
  });
});

describe("PackShelf tap contract", () => {
  it("stores the pick before starting the next case", () => {
    const storeAt = shelf.indexOf("onPickDeck(deckId)");
    const startAt = shelf.indexOf("if (caseFinished) onStartNext()");
    assert.ok(storeAt >= 0 && startAt >= 0, "both halves of the tap handler exist");
    assert.ok(storeAt < startAt, "selection is stored before the deal reads it");
  });

  it("explains a mid-play pick instead of changing the open case", () => {
    assert.ok(
      shelf.includes(
        '? `Your next case comes from ${selectedDeck.label}.`',
      ) &&
        shelf.includes(
          ': `This case is from ${deckLabelForId(activeDeckId)}. Your next case comes from ${selectedDeck.label}.`;',
        ),
      "one status line names the current deck and the next deck (PT-3 AC-3)",
    );
    assert.ok(
      !shelf.includes("pack-shelf-pick-flag"),
      "the Pick the flag text link is gone from the deck area (PT-3 AC-1)",
    );
    assert.ok(
      shelf.includes("pack-shelf-counts-note"),
      "deck counts are explained on screen (PT-3 AC-4)",
    );
    assert.ok(
      shelf.includes("Tap a deck chip to start your next case."),
      "finished case: chips are the start control",
    );
  });
});

describe("screen mounts", () => {
  it("LoopScreen mounts the shelf for GeoDetective with its next-case handler", () => {
    assert.ok(loopScreen.includes("<PackShelf"), "shelf mounted");
    assert.ok(loopScreen.includes('edition="geodetective"'), "edition wired");
    assert.ok(loopScreen.includes("onStartNext={onNextMystery}"), "deals through onNextMystery");
    // The screen frame is the shared PageShell; the shelf sits under
    // its header.
    const headerAt = loopScreen.indexOf("<PageShell");
    const shelfAt = loopScreen.indexOf("<PackShelf");
    assert.ok(headerAt >= 0 && shelfAt > headerAt, "shelf sits under the page shell");
  });

  it("TrailScreen mounts the shelf for Cold Trail with its next-case handler", () => {
    assert.ok(trailScreen.includes("<PackShelf"), "shelf mounted");
    assert.ok(trailScreen.includes('edition="coldtrail"'), "edition wired");
    assert.ok(trailScreen.includes("onStartNext={onNextCase}"), "deals through onNextCase");
    // The screen frame is the shared PageShell; the shelf sits under
    // its header — the same pin LoopScreen carries above.
    const headerAt = trailScreen.indexOf("<PageShell");
    const shelfAt = trailScreen.indexOf("<PackShelf");
    assert.ok(headerAt >= 0 && shelfAt > headerAt, "shelf sits under the page shell");
  });
});

describe("one deck signal on the GeoDetective case screen (#336 owner cure)", () => {
  it("LoopScreen speaks in one plain sentence, not a Deck: header", () => {
    assert.ok(
      loopScreen.includes("This case is from your"),
      "healthy pack case: the sentence names the player's pack deck",
    );
    assert.ok(
      loopScreen.includes("`This case is from ${deckLabelForId(LOOP_CORE_DECK_ID)}.`"),
      "healthy core case: the sentence names the core deck from its one label source",
    );
    assert.ok(
      loopScreen.includes("this case is from ${deckLabelForId(LOOP_CORE_DECK_ID)} instead."),
      "fallback case: the same spot carries the fallback notice instead",
    );
    assert.ok(!loopScreen.includes("All cases"), "the old core deck name is gone");
    assert.ok(!loopScreen.includes("Deck: {"), "the old Deck: header label is gone");
    assert.ok(
      loopScreen.includes('data-testid="case-source-line"'),
      "the sentence has one stable home on the screen",
    );
  });

  it("the shelf line stays quiet while the fallback notice speaks", () => {
    assert.ok(shelf.includes("statusLineSuppressed"), "shelf accepts the suppression prop");
    assert.ok(
      loopScreen.includes("statusLineSuppressed={deckFallbackNotice !== null}"),
      "LoopScreen suppresses the shelf line exactly while a fallback notice is up",
    );
  });
});

describe("surfaces that must stay pack-free", () => {
  it("LockedLoop gains no pack surface", () => {
    assert.ok(!lockedLoop.includes("PackShelf"), "locked tile has no shelf");
    assert.ok(!lockedLoop.includes("pack-shelf"), "locked tile has no shelf import");
  });

  it("game-app.tsx renders no shelf and no doorway", () => {
    // The original slice kept every pack surface out of game-app.
    // Issue #344 ratified ONE home surface — the Capitals & Flags
    // doorway strip (a signpost only from the owner's pick,
    // Veeresh, 2026-11-05: "Option C — signpost only, no buttons")
    // — and the owner then removed even that (Veeresh, 2026-11-05:
    // "card is not clickable. if its not clickable then there is
    // no point of putting it on home page."). Home is pack-free
    // again: game-app renders neither the shelf nor the doorway,
    // and deck switching stays inside the two mode screens.
    assert.ok(!gameApp.includes("<PackShelf"), "no shelf component on the home cards");
    assert.ok(
      !gameApp.includes('from "./pack-shelf"'),
      "no shelf component import in game-app",
    );
    assert.ok(!gameApp.includes("<PackDoorway"), "no doorway component on the home cards");
    assert.ok(
      !gameApp.includes('from "./pack-doorway"'),
      "no doorway component import in game-app",
    );
  });
});
