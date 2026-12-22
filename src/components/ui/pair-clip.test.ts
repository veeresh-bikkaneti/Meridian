import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  PAIR_CLIPS, pairClipAutoSound, pairClipEligible, pairClipMomentFor,
} from "./pair-clip-line.ts";

describe("pair dialogue clips", () => {
  it("maps every case moment to its clip with the exact caption", () => {
    assert.equal(pairClipMomentFor("open"), "greet");
    assert.equal(pairClipMomentFor("question"), "question");
    assert.equal(pairClipMomentFor("correct"), "celebrate");
    assert.equal(pairClipMomentFor("wrong"), "cheer-up");
    assert.equal(pairClipMomentFor("unsolved"), "cheer-up");
    assert.equal(pairClipMomentFor("finished"), "finished");
    assert.equal(PAIR_CLIPS.greet.caption, "Hello! Let's solve the case together!");
    assert.equal(PAIR_CLIPS.question.caption, "Hmm... what do you think?");
    assert.equal(PAIR_CLIPS.celebrate.caption, "Brilliant work!");
    assert.equal(PAIR_CLIPS["cheer-up"].caption, "Good try. Let's look at the clues together.");
    assert.equal(PAIR_CLIPS.finished.caption, "Case solved. Well done!");
    for (const clip of Object.values(PAIR_CLIPS)) {
      assert.match(clip.file, /^pair-clip-[a-z-]+\.webm$/);
    }
  });

  it("falls back to the painted pair on reduced motion, no VP9-alpha, or Save-Data", () => {
    const ok = { reducedMotion: false, vp9Alpha: true, saveData: false };
    assert.equal(pairClipEligible(ok), true);
    assert.equal(pairClipEligible({ ...ok, reducedMotion: true }), false);
    assert.equal(pairClipEligible({ ...ok, vp9Alpha: false }), false);
    assert.equal(pairClipEligible({ ...ok, saveData: true }), false);
  });

  it("auto sound needs prefs on, unmuted, and a prior user gesture", () => {
    const ok = {
      soundOn: true, prefAllowsAuto: true, muted: false,
      hasUserActivation: true, saveData: false,
    };
    assert.equal(pairClipAutoSound(ok), true);
    assert.equal(pairClipAutoSound({ ...ok, soundOn: false }), false);
    assert.equal(pairClipAutoSound({ ...ok, prefAllowsAuto: false }), false);
    assert.equal(pairClipAutoSound({ ...ok, muted: true }), false);
    assert.equal(pairClipAutoSound({ ...ok, hasUserActivation: false }), false);
    assert.equal(pairClipAutoSound({ ...ok, saveData: true }), false);
  });

  it("clip plays once, lazy, one voice, caption in the DOM", () => {
    const source = readFileSync(new URL("./pair-clip.tsx", import.meta.url), "utf8");
    assert.ok(source.includes('preload="none"'));
    assert.ok(!/\bloop(\s|=|\})/.test(source), "no loop attribute/prop");
    assert.ok(source.includes('claimVoice("pair-clip"'));
    assert.ok(source.includes('data-testid="pair-clip-caption"'));
    assert.ok(source.includes("pair-holmes.webp") && source.includes("pair-watson.webp"),
      "painted fallback figures");
  });

  it("home Map Games card carries no pair figures or label", () => {
    const choose = readFileSync(new URL("../choose.tsx", import.meta.url), "utf8");
    assert.ok(!choose.includes("mg-pair"));
    assert.ok(!choose.includes("pair-holmes.webp"));
    assert.ok(!choose.includes("Holmes &amp; Watson</span>"));
    assert.ok(choose.includes("geodetectiveFilm.stillUrl"), "GeoDetective still kept");
  });
});
