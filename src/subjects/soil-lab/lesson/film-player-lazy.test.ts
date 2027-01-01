import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

// Rock review 2026-12-31 (#975): the clip effect called load() on
// first mount, requesting the first clip despite preload="none"
// (up to ~6 MB before Play), and each clip replaced the <video>,
// resetting captions and dropping keyboard focus. The blackbox
// network check measures zero .mp4 requests before Play; this
// guard keeps the shape that makes that true.
describe("SoilFilmPlayer lazy loading", () => {
  const player = readFileSync(new URL("./SoilFilmPlayer.tsx", import.meta.url), "utf8");

  it("never loads a clip on mount — load() only after a learner clip move", () => {
    const guard = player.indexOf("if (!autoPlayNext.current) return;");
    const load = player.indexOf("el.load();");
    assert.ok(guard >= 0 && load > guard, "load() must sit behind the autoPlayNext guard");
    assert.equal(player.match(/\.load\(\)/g)?.length, 1, "exactly one load() call site");
  });

  it("chapter seek skips earlier pauses and re-arms later ones", () => {
    assert.ok(player.includes("pauses.filter((p) => p.atSeconds <= seconds)"),
      "seek marks pauses at/before the target as already passed");
    assert.ok(player.indexOf("firedPauses.current = new Set(") <
      player.indexOf("setPausedAt(null);", player.indexOf("const seek")),
      "pause state is reset before the seek plays");
  });

  it("pending chapter seek applies on loadedmetadata, never right after load()", () => {
    assert.ok(player.includes("onLoadedMetadata={onLoadedMetadata}"),
      "preview video wires the metadata handler");
    const handler = player.slice(player.indexOf("const onLoadedMetadata"), player.indexOf("const onEnded"));
    assert.ok(handler.includes("el.currentTime = pendingSeek.current"),
      "seek is applied inside the metadata handler");
    assert.ok(!player.includes("el.load();\n    if (pendingSeek.current"),
      "no synchronous seek immediately after load()");
  });

  it("keeps one video element across clips so focus and captions survive", () => {
    assert.ok(player.includes("<video key={topicId}"), "video keyed by topic, not by clip");
    assert.ok(!player.includes("key={clips ?"), "per-clip key replaces the element");
    assert.ok(
      player.includes('track.mode = captionsOn ? "showing" : "hidden"'),
      "captions choice re-applied on clip change",
    );
  });
});
