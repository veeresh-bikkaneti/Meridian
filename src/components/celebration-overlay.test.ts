import { describe, it } from "node:test";
import { buildSync } from "esbuild";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import {
  CELEBRATION_CHROME,
  CELEBRATION_COPY,
  CELEBRATION_SFX,
  CELEBRATION_VARIANT_LABEL,
  CHARACTER_CATCHPHRASES,
  PACK_DECK_COMPLETE_COPY,
  celebrationSpec,
  deckCompleteCelebrationSpec,
  type CelebrationMomentKey,
  type CelebrationVariant,
} from "./ui/celebration-copy.ts";

const words = (s: string): number => s.split(/\s+/).filter(Boolean).length;

const MOMENTS: CelebrationMomentKey[] = [
  "difficulty-clear",
  "streak-10",
  "streak-25",
  "streak-50",
  "deck-complete",
  "first-win",
  "first-puzzle-win",
  "region-explored",
  "bullseye",
];

describe("CELEBRATION_COPY — all 9 celebration moments (spec §5)", () => {
  it("has exactly the 9 moments, each fully populated", () => {
    assert.deepEqual(Object.keys(CELEBRATION_COPY).sort(), [...MOMENTS].sort());
    for (const key of MOMENTS) {
      const m = CELEBRATION_COPY[key];
      assert.ok(m.headline.length > 0, `${key}: headline`);
      assert.ok(m.line.length > 0, `${key}: line`);
      assert.ok(m.greeting.length > 0, `${key}: greeting`);
    }
  });

  it("headlines are ≤ 8 words and lines are ≤ 20 words", () => {
    for (const key of MOMENTS) {
      const m = CELEBRATION_COPY[key];
      assert.ok(
        words(m.headline) <= 8,
        `${key}: headline is ${words(m.headline)} words: "${m.headline}"`,
      );
      assert.ok(
        words(m.line) <= 20,
        `${key}: line is ${words(m.line)} words: "${m.line}"`,
      );
    }
  });

  it("every moment is delivered by a real crew member whose catchphrase appears in the greeting", () => {
    for (const key of MOMENTS) {
      const m = CELEBRATION_COPY[key];
      const catchphrase = CHARACTER_CATCHPHRASES[m.character];
      assert.ok(catchphrase, `${key}: unknown character "${m.character}"`);
      // Compare the stem: some greetings continue the catchphrase with an
      // em-dash ("Steady course, explorer — …") instead of ending it with "!".
      const stem = catchphrase.replace(/!$/, "");
      assert.ok(
        m.greeting.includes(stem),
        `${key}: greeting must embed the catchphrase "${catchphrase}"`,
      );
    }
  });
});

describe("CELEBRATION_SFX — variant to sfx.ts recipe mapping", () => {
  it("maps the four overlay variants to the exact recipe names", () => {
    const expected: Record<CelebrationVariant, string | null> = {
      "difficulty-clear": "playMediumApplause",
      "mystery-solved": null, // playWin() already fired for the solve
      "session-milestone": "playSmallCheer",
      "game-complete": "playGrandFanfare",
    };
    assert.deepEqual(CELEBRATION_SFX, expected);
  });

  it("mystery-solved is the only silent variant", () => {
    const variants = Object.keys(CELEBRATION_SFX) as CelebrationVariant[];
    assert.deepEqual(
      variants.filter((v) => CELEBRATION_SFX[v] === null),
      ["mystery-solved"],
    );
  });
});

describe("deckCompleteCelebrationSpec — deck-aware cycle celebration", () => {
  it("keeps the core deck's copy byte-identical to the shipped deck-complete spec", () => {
    const core = celebrationSpec("game-complete", "deck-complete");
    assert.deepEqual(deckCompleteCelebrationSpec("core"), core);
    assert.deepEqual(deckCompleteCelebrationSpec(undefined), core);
    assert.deepEqual(deckCompleteCelebrationSpec(null), core);
    assert.ok(core.body.includes("All 387 case files closed"));
  });

  it("celebrates a Capitals pack cycle with pack-denominated copy", () => {
    const spec = deckCompleteCelebrationSpec("capitals");
    assert.equal(spec.variant, "game-complete");
    assert.ok(spec.body.includes("110"), "names the pack's own count");
    assert.ok(spec.body.includes("Capitals"), "names the pack");
    assert.ok(!spec.body.includes("387"), "never claims the core count");
    assert.equal(spec.title, PACK_DECK_COMPLETE_COPY.capitals!.headline);
    assert.ok(words(spec.title) <= 8, "headline within the spec §5 word cap");
    assert.ok(
      words(PACK_DECK_COMPLETE_COPY.capitals!.line) <= 20,
      "line within the spec §5 word cap",
    );
    const stem = CHARACTER_CATCHPHRASES[spec.character].replace(/!$/, "");
    assert.ok(spec.body.includes(stem), "greeting embeds the character's catchphrase");
  });
});

describe("celebration chrome", () => {
  it("labels every variant and names the dismiss control", () => {
    const variants: CelebrationVariant[] = [
      "difficulty-clear",
      "mystery-solved",
      "session-milestone",
      "game-complete",
    ];
    for (const v of variants) {
      assert.ok(CELEBRATION_VARIANT_LABEL[v].length > 0, v);
    }
    assert.ok(CELEBRATION_CHROME.dismissLabel.length > 0);
    assert.ok(CELEBRATION_CHROME.headingId.length > 0);
  });
});

describe("PT-4 celebration figure placement", () => {
  it("renders the figure in the card's flow above the title, never floating over it", () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const out = join(mkdtempSync(join(tmpdir(), "pt4-celebration-")), "render.cjs");
    const result = buildSync({
      stdin: {
        contents: `
          import { createElement } from "react";
          import { renderToStaticMarkup } from "react-dom/server";
          import { CelebrationOverlay } from "./celebration-overlay.tsx";
          export const render = () =>
            renderToStaticMarkup(createElement(CelebrationOverlay, {
              variant: "mystery-solved", character: "nova",
              title: "Puzzle solved", body: "Well done.",
              label: "Puzzle solved", motionOff: true,
              onDismiss: () => {},
            }));
        `,
        resolveDir: here,
        loader: "tsx",
      },
      bundle: true,
      platform: "node",
      format: "cjs",
      write: false,
      outfile: out,
      alias: { "@": join(here, "..") },
      loader: { ".css": "empty", ".mp3": "empty", ".webp": "empty", ".png": "empty", ".svg": "empty" },
      logLevel: "silent",
    });
    assert.equal(result.errors.length, 0);
    writeFileSync(out, result.outputFiles[0]!.contents);
    const html = (createRequire(import.meta.url)(out) as { render: () => string }).render();

    const figure = html.match(/<div[^>]*data-testid="celebration-figure"[^>]*>/);
    assert.ok(figure, "figure renders");
    assert.doesNotMatch(
      figure[0],
      /\babsolute\b|\btop-/,
      "figure is in flow, not absolutely positioned over the title",
    );
    const cardAt = html.indexOf("pointer-events-auto relative");
    const figureAt = html.indexOf('data-testid="celebration-figure"');
    const titleAt = html.indexOf(`id="${CELEBRATION_CHROME.headingId}"`);
    assert.ok(cardAt >= 0 && figureAt > cardAt, "figure renders inside the card");
    assert.ok(titleAt > figureAt, "figure sits above the card title, in flow");
    assert.match(html, /fixed inset-0/, "overlay centres in the viewport");
    assert.ok(html.includes("Puzzle solved"), "title renders");
    assert.match(html, /min-h-11 min-w-11/, "close target is at least 44x44px");
  });
});
