import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const read = (f: string) => readFileSync(join(here, f), "utf8");
/** Static guards for motion/voice/layout invariants that unit
 * logic cannot see (FW-09.10): walk is legs+knees+feet, never
 * bob-only; reduced motion stills the pair; expedition pair sits
 * in a reserved strip (map shrinks, summary dialog reserves it);
 * one voice via claimVoice. */
describe("pair guards", () => {
  const css = read("../../game/loop/detective/detective.css");
  it("walk cycle swings legs, bends knees, plants feet", () => {
    for (const k of ["pair-leg-swing", "pair-knee", "pair-foot", "pair-arm-swing", "pair-host-walk-in"]) {
      assert.ok(css.includes(k), k);
    }
    assert.ok(css.includes('.pair-motion-walk [data-part="leg-front"] { animation: pair-leg-swing'), "leg-front actually swings");
  });
  it("reduced motion stills pair and walk-in", () => {
    assert.match(css, /prefers-reduced-motion: reduce\) \{\s*\.pair-drawing, \.pair-drawing \[data-part\]/);
    assert.ok(css.includes(".pair-host .pair-host-figures { animation: none !important; }"));
  });
  it("mouth closes in pause keyframes", () => {
    assert.ok(css.includes("scaleY(0.12)"));
  });
  it("expedition strip is reserved space, summary included", () => {
    const play = read("../play-loaded.tsx");
    assert.ok(play.includes('data-testid="pair-strip"'));
    assert.ok(play.includes('run.phase === "summary"'), "summary strip reachable");
    assert.ok(play.includes("bottom-[176px]"), "map/dialog reserve strip height");
  });
  it("one voice via claimVoice, greeting spoken", () => {
    const host = read("./pair-host.tsx");
    assert.ok(host.includes("claimVoice"));
    assert.ok(host.includes("pairShouldAutoSpeak(autoSpeak, displayMoment)"));
  });
});
