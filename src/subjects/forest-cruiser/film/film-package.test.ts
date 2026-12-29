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
