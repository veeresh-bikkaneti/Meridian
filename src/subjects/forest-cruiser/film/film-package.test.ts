import { it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { FOREST_FILM_PACKAGE } from "./film-package.ts";
import { FOREST_LESSONS } from "../lessons.ts";

const here = new URL(".", import.meta.url);

it("film package covers every lesson, film presence honest", () => {
  assert.equal(FOREST_FILM_PACKAGE.length, FOREST_LESSONS.length);
  for (const film of FOREST_FILM_PACKAGE) {
    assert.equal(
      film.status,
      film.slug === "meet-the-forest" ? "present" : "missing",
      film.slug,
    );
    assert.ok(film.targetSeconds >= 75 && film.targetSeconds <= 90, film.slug);
    const vtt = readFileSync(new URL(`captions/${film.slug}.vtt`, here), "utf8");
    assert.ok(vtt.startsWith("WEBVTT"), film.slug);
    assert.ok(vtt.includes("-->"), film.slug);
  }
});

it("every lesson has a topic plate under the size budget", () => {
  for (const film of FOREST_FILM_PACKAGE) {
    const plate = statSync(new URL(`topic-plates/${film.slug}.webp`, here));
    assert.ok(plate.size >= 10000 && plate.size <= 80000, `${film.slug}: ${plate.size}`);
  }
});

it("present film and card loop fit the size caps", () => {
  const film = statSync(
    new URL("../../../../public/media/forest/meet-the-forest.mp4", here),
  );
  assert.ok(film.size > 0 && film.size <= 3000000, `film: ${film.size}`);
  const loop = statSync(
    new URL(
      "../../../../public/media/forest/meet-the-forest-card-loop.mp4",
      here,
    ),
  );
  assert.ok(loop.size > 0 && loop.size <= 200000, `loop: ${loop.size}`);
});

it("every topic narration is present with audio, timings and captions", () => {
  for (const film of FOREST_FILM_PACKAGE) {
    assert.equal(film.narrationStatus, "present", film.slug);
    const audio = statSync(new URL(`../../../../${film.audioPath}`, here));
    assert.ok(audio.size > 0, `${film.slug} audio: ${audio.size}`);
    const timing = JSON.parse(
      readFileSync(new URL(`../../../../${film.wordTimingsPath}`, here), "utf8"),
    );
    assert.equal(timing.slug, film.slug);
    assert.ok(timing.duration > 0, film.slug);
    assert.ok(timing.blocks.length > 0, film.slug);
    for (const block of timing.blocks) {
      assert.ok(block.end > block.start, `${film.slug}: ${block.text}`);
      assert.equal(
        block.words.map((w: { text: string }) => w.text).join(" "),
        block.text,
        film.slug,
      );
    }
    const spoken = readFileSync(new URL(`captions/${film.slug}.vtt`, here), "utf8")
      .split("\n")
      .filter((l) => l.startsWith("NARRATOR: "))
      .map((l) => l.replace(/^NARRATOR: /, ""))
      .join(" ");
    assert.equal(
      spoken,
      timing.blocks.map((b: { text: string }) => b.text).join(" "),
      film.slug,
    );
  }
});

it("interim sequence pilot is labelled incomplete, film still owed", () => {
  for (const film of FOREST_FILM_PACKAGE) {
    if (film.slug === "tree-height") {
      assert.equal(film.sequenceStatus, "interim");
      assert.equal(film.status, "missing", "interim is not a film pass");
      const seq = statSync(new URL(`../../../../${film.sequencePath}`, here));
      assert.ok(seq.size > 0 && seq.size <= 3000000, `sequence: ${seq.size}`);
      const vtt = readFileSync(new URL(`../../../../${film.sequenceCaptionsPath}`, here), "utf8");
      assert.ok(vtt.startsWith("WEBVTT"));
      assert.ok(vtt.includes("MAYA:") && vtt.includes("FERN:"), "dialogue captions");
    } else {
      assert.equal(film.sequenceStatus, "missing", film.slug);
    }
  }
});
