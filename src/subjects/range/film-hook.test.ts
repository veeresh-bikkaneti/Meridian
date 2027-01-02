import { it } from "node:test";
import assert from "node:assert/strict";
import { RANGE_LESSONS } from "./lessons.ts";
import { RANGE_FILMS, captionWordCount, filmWebVtt } from "./films.ts";
import { continueToFilm, createSession, filmStep, memoryProgressPort, openTopic, skipFilm, toggleFilm } from "./session.ts";

it("seven scripts exist and no lesson invents a film file", () => {
  assert.equal(RANGE_FILMS.length, 7);
  assert.equal(RANGE_FILMS.every((film) => film.status === "owed" && film.pauses.length === 2), true);
  assert.equal(RANGE_LESSONS.every((lesson) => lesson.film === undefined), true);
  for (const film of RANGE_FILMS) {
    for (const cue of film.cues) {
      const words = captionWordCount(cue.caption);
      assert.ok(words >= 5 && words <= 7, cue.caption);
    }
    assert.equal(filmWebVtt(film).includes("WEBVTT"), true);
    assert.equal(film.transcript.includes(film.cues[0]!.caption), true);
  }
});

it("film play, pause, skip recap, and reduced motion stay manual", () => {
  const bag = { progress: memoryProgressPort() };
  let session = continueToFilm(openTopic(createSession(bag), 0));
  session = toggleFilm(session);
  assert.equal(session.film.playing, true);
  session = toggleFilm(session);
  assert.equal(session.film.playing, false);
  session = filmStep(session, 2);
  assert.equal(session.film.pause, "predict");
  const skipped = skipFilm(session);
  assert.equal(skipped.phase, "film-recap");
  const reduced = toggleFilm({ ...session, phase: "film", reducedMotion: true });
  assert.equal(reduced.film.playing, false);
});
