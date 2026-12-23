/**
 * Blackbox findings on the nav/shell surfaces (2026-12-17).
 * Negative-first pins: what must never happen again.
 * 1. An unset age profile never reads as a chosen band, and a
 *    GeoDetective case never deals at the silent default band.
 * 2. Start over never leaves difficulty/sound/read-aloud behind,
 *    and never clears high contrast (accessibility persists).
 * 3. The update banner never overlays the page (in flow, not
 *    fixed) and "Later" never resurfaces within the session.
 * 4. /kanban and /board never start blank (skeleton cards).
 * 5. No duplicate "Scout Map" heading, no clipped toggle knob,
 *    no "8.40 coins" run-together answer line.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const read = (...parts: string[]) => readFileSync(join(here, ...parts), "utf8");

describe("age band: one truth on every surface", () => {
  it("picker footer never shows a band nobody picked", () => {
    const picker = read("..", "subjects", "shared", "SubjectPicker.tsx");
    assert.ok(!picker.includes("<Pill>Ages {band}</Pill>"));
    assert.equal(
      picker.split('profileStatus === "unset" ? "Pick your age"').length - 1,
      2,
      "both footer pills (picker + dashboard) guard the unset state",
    );
  });

  it("GeoDetective start always asks first, fresh deal included", () => {
    const frame = read("frame-home.tsx");
    assert.ok(frame.includes("ctx.askAgeFirst(() => {\n      ctx.openGeoDetective();"));
    assert.ok(
      !frame.includes("peekLoopProgress().inProgress"),
      "no ungated fresh-deal path remains",
    );
  });
});

describe("start over: fully fresh, accessibility kept", () => {
  it("preferences step clears difficulty, sound, read-aloud — never palette", () => {
    const reset = read("..", "game", "reset-history.ts");
    for (const key of [
      "meridian.difficulty",
      "meridian.difficulty.byModule",
      "meridian.sound",
      "meridian.readAloudPref.v1",
    ]) {
      assert.ok(reset.includes(`"${key}"`), key);
    }
    const prefs = reset.slice(reset.indexOf("PREFERENCE_KEYS"), reset.indexOf("function clearPreferences"));
    assert.ok(!prefs.includes("meridian.palette"), "high contrast must persist");
    assert.ok(!prefs.includes("map-mode"), "device map mode must persist");
  });

  it("confirm copy names what resets and what stays", () => {
    const control = read("ui", "reset-history-control.tsx");
    assert.ok(control.includes("your age pick, and your difficulty, sound and read-aloud choices"));
    assert.ok(control.includes("Your badges and high-contrast setting stay."));
    assert.ok(!control.includes("Your grown-up choices stay."));
  });

  it("in-memory difficulty follows the wipe to the default", () => {
    const hook = read("use-difficulty-choice.ts");
    assert.equal(hook.split('"meridian:history-reset"').length - 1, 4);
  });
});

describe("update banner: no overlap, Later sticks", () => {
  const root = read("..", "routes", "__root.tsx");
  it("banner is in flow, never fixed over hero or cards", () => {
    assert.ok(root.includes('data-testid="pwa-update-banner"'));
    assert.ok(!root.includes("fixed inset-x-4 bottom-4"));
  });
  it("dismissal persists for the session across routes/reloads", () => {
    assert.ok(read("..", "platform", "storage", "keys.ts").includes('key: "meridian.pwaUpdateDismissed"'));
    assert.ok(root.includes("setSessionStorageItem(STORAGE_KEYS.pwaUpdateDismissed"));
    assert.ok(root.includes("useState(readUpdateDismissed)"));
  });
  it("banner buttons keep the 44px touch floor", () => {
    assert.equal(root.split("min-h-11 rounded-full").length - 1, 3);
  });
});

describe("board surfaces never start blank", () => {
  it("/kanban chunk load and pending check show skeleton cards", () => {
    assert.ok(read("..", "routes", "kanban.tsx").includes('data-testid="kanban-skeleton"'));
    const view = read("..", "build-board", "live", "board-view.tsx");
    assert.ok(view.includes("counts UNKNOWN until live or snapshot data arrives"));
    assert.ok(!view.includes('<div className="kb-empty">Checking GitHub…</div>'));
  });
  it("/board load shows skeleton cards, not a lone line", () => {
    const board = read("..", "routes", "board.tsx");
    assert.ok(board.includes('data-testid="board-skeleton"'));
    assert.ok(board.includes("v3-skeleton-card"));
  });
});

describe("small polish", () => {
  it("popover heading does not duplicate the Scout Map pill", () => {
    const toggle = read("map-mode-toggle.tsx");
    assert.ok(toggle.includes('<p className="text-sm font-semibold">Map mode</p>'));
  });
  it("answer line keeps its space: never '8.40 coins'", () => {
    const subjectCase = read("..", "subjects", "shared", "SubjectCase.tsx");
    assert.ok(subjectCase.includes('The answer is <strong>{answer.correct}</strong>.{" "}{answer.derivation}'));
  });
  it("calm switch knob fits inside its pill; contrast pill has edge padding", () => {
    const boardCss = read("..", "board", "board.css");
    assert.ok(boardCss.includes(".v3-switch-knob { width: 18px; height: 18px;"));
    assert.ok(read("..", "styles.css").includes("padding-inline: 12px;"));
  });
});
