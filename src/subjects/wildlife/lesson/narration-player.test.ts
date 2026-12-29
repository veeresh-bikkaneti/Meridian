/**
 * Wildlife narration player tests — resumable position,
 * read-from-paragraph, fast-forward, measured word
 * highlighting, one voice at a time, dark-preview honesty,
 * and the single mastery threshold. Each test names the
 * player-visible behavior it pins.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { claimVoice } from "../../../game/audio/voice-channel.ts";
import { emptyProgress } from "../../../game/envirothon/progression.ts";
import {
  paragraphStart,
  resumePosition,
  skipTarget,
  wordAtTime,
} from "./narration-player.ts";
import { WILDLIFE_NARRATION_TIMINGS } from "./narration-timings.ts";
import { NarrationController } from "./narration-controller.ts";
import type {
  NarrationVoiceCallbacks,
  NarrationVoicePort,
} from "./voice-port.ts";
import {
  createPersistentProgressPort,
  tierMastered,
} from "./progress.ts";
import { TIER_MASTERY_FRACTION } from "./quiz-session.ts";
import { WILDLIFE_FILM_PREVIEW_NOTE, WILDLIFE_MEDIA } from "./media.ts";
import { WILDLIFE_LESSON_PROSE } from "../lesson-prose.ts";

const HABITAT = WILDLIFE_NARRATION_TIMINGS["wildlife-lesson-habitat"]!;

describe("measured word highlighting", () => {
  it("lights the word being spoken and marks its paragraph", () => {
    // Second paragraph starts at its first measured word.
    const start = paragraphStart(HABITAT, 1);
    assert.deepEqual(wordAtTime(HABITAT, start + 0.01), {
      paragraph: 1,
      word: 0,
    });
    // A later paragraph resolves to that paragraph, not the first.
    const recap = paragraphStart(HABITAT, 3);
    assert.equal(wordAtTime(HABITAT, recap + 0.01)?.paragraph, 3);
  });

  it("keeps the previous word lit in a gap, clears after the end", () => {
    // The Wonder sentence ends, then a measured pause before Story.
    const wonderLast = HABITAT[0]!.words.at(-1)!;
    const inGap = (wonderLast.end + paragraphStart(HABITAT, 1)) / 2;
    assert.deepEqual(wordAtTime(HABITAT, inGap), {
      paragraph: 0,
      word: HABITAT[0]!.words.length - 1,
    });
    const last = HABITAT.at(-1)!.words.at(-1)!;
    assert.equal(wordAtTime(HABITAT, last.end + 10), null);
  });

  it("timings cover every topic paragraph in reading order", () => {
    for (const [lessonId, prose] of Object.entries(WILDLIFE_LESSON_PROSE)) {
      const paragraphs = WILDLIFE_NARRATION_TIMINGS[lessonId];
      assert.ok(paragraphs, lessonId);
      assert.deepEqual(
        paragraphs.map((p) => p.label),
        ["Wonder", "Story", "Try it", "Recap"],
        lessonId,
      );
      const spoken = paragraphs
        .flatMap((p) => p.words.map((w) => w.text))
        .join(" ");
      const written = `${prose.hook} ${prose.story} ${prose.demo} ${prose.recap}`;
      assert.equal(spoken, written, lessonId);
      let previous = 0;
      for (const paragraph of paragraphs) {
        for (const word of paragraph.words) {
          assert.ok(word.start >= previous, `${lessonId} ${word.text}`);
          assert.ok(word.end >= word.start, `${lessonId} ${word.text}`);
          previous = word.start;
        }
      }
    }
  });

  it("player timings match the asset manifest word for word", () => {
    const manifest = JSON.parse(
      readFileSync(
        join(process.cwd(), "public/assets/wildlife/manifest.json"),
        "utf8",
      ),
    ) as {
      timingNote: string;
      films: {
        slug: string;
        filmKind: string;
        videoWidth: number;
        blocks: { words: { text: string; start: number; end: number }[] }[];
      }[];
    };
    assert.match(
      manifest.timingNote,
      /all 801 spoken words measured, 0 interpolated/,
    );
    for (const film of manifest.films) {
      assert.equal(film.filmKind, "dark-preview", film.slug);
      const manifestWords = film.blocks.flatMap((b) => b.words);
      const playerWords = WILDLIFE_NARRATION_TIMINGS[film.slug]!.flatMap(
        (p) => p.words,
      );
      assert.deepEqual(
        playerWords.map((w) => [w.text, w.start, w.end]),
        manifestWords.map((w) => [w.text, w.start, w.end]),
        film.slug,
      );
    }
    // The three downsized previews are HD again in the manifest.
    for (const slug of [
      "wildlife-lesson-habitat",
      "wildlife-lesson-id",
      "wildlife-lesson-populations",
    ]) {
      assert.equal(
        manifest.films.find((f) => f.slug === slug)?.videoWidth,
        854,
        slug,
      );
    }
  });
});

describe("resume, read-from-here and fast-forward", () => {
  it("resumes mid-lesson, restarts at the edges", () => {
    assert.equal(resumePosition(24.5, 52), 24.5);
    assert.equal(resumePosition(null, 52), 0);
    assert.equal(resumePosition(0.5, 52), 0);
    assert.equal(resumePosition(51.5, 52), 0);
    assert.equal(resumePosition(Number.NaN, 52), 0);
  });

  it("fast-forward skips ahead and clamps at the end", () => {
    assert.equal(skipTarget(10, 52), 20);
    assert.equal(skipTarget(48, 52), 52);
    assert.equal(skipTarget(10, 0), 10);
  });

  it("listening position persists per topic across reload", () => {
    const store = new Map<string, string>();
    const backend = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
      removeItem: (key: string) => {
        store.delete(key);
      },
    };
    const first = createPersistentProgressPort(backend);
    first.saveNarrationPosition("wildlife:habitat", 24.5);
    first.saveNarrationPosition("wildlife:signs", 7);
    const reloaded = createPersistentProgressPort(backend);
    assert.equal(reloaded.loadNarrationPosition("wildlife:habitat"), 24.5);
    assert.equal(reloaded.loadNarrationPosition("wildlife:signs"), 7);
    assert.equal(reloaded.loadNarrationPosition("wildlife:id"), null);
    // Saving a position never clobbers progress or answers.
    reloaded.saveAnswered("wildlife:habitat", { q1: "a" });
    const again = createPersistentProgressPort(backend);
    assert.equal(again.loadNarrationPosition("wildlife:habitat"), 24.5);
    assert.deepEqual(again.loadAnswered("wildlife:habitat"), { q1: "a" });
  });
});

function fakeVoice() {
  const spoken: string[] = [];
  let callbacks: NarrationVoiceCallbacks | null = null;
  const port: NarrationVoicePort = {
    available: () => true,
    speak(sentence, _rate, cb) {
      spoken.push(sentence);
      callbacks = cb;
      cb.onStart();
      return { pause() {}, resume() {}, cancel() {} };
    },
  };
  return { port, spoken, fire: () => callbacks };
}

describe("device narration fallback controls", () => {
  it("read-from-here starts at the chosen sentence", () => {
    const voice = fakeVoice();
    const controller = new NarrationController(voice.port, ["One.", "Two.", "Three."]);
    controller.playFrom(1);
    assert.deepEqual(voice.spoken, ["Two."]);
    assert.equal(controller.snapshot.active, 1);
    assert.equal(controller.snapshot.state, "playing");
  });

  it("fast-forward jumps ahead and keeps reading", () => {
    const voice = fakeVoice();
    const controller = new NarrationController(
      voice.port,
      ["One.", "Two.", "Three.", "Four.", "Five."],
    );
    controller.play();
    controller.skipForward();
    assert.deepEqual(voice.spoken, ["One.", "Four."]);
  });

  it("another voice taking the channel pauses, never advances", () => {
    const voice = fakeVoice();
    const controller = new NarrationController(voice.port, ["One.", "Two."]);
    controller.play();
    voice.fire()?.onInterrupted?.();
    assert.equal(controller.snapshot.state, "paused");
    assert.equal(controller.snapshot.active, 0);
    controller.play();
    assert.deepEqual(voice.spoken, ["One.", "One."]);
  });
});

describe("one narration source at a time", () => {
  it("the film claiming the channel pauses narration and vice versa", () => {
    const stopped: string[] = [];
    const narration = claimVoice(
      "wildlife-narration",
      () => stopped.push("narration"),
      { userInitiated: true },
    );
    assert.ok(narration);
    const film = claimVoice(
      "wildlife-film-preview",
      () => stopped.push("film"),
      { userInitiated: true },
    );
    assert.deepEqual(stopped, ["narration"]);
    const again = claimVoice(
      "wildlife-narration",
      () => stopped.push("narration"),
      { userInitiated: true },
    );
    assert.deepEqual(stopped, ["narration", "film"]);
    again?.release();
    film?.release();
  });
});

describe("dark previews and the mastery threshold", () => {
  it("every wired film is labelled a dark preview, not a film", () => {
    for (const media of Object.values(WILDLIFE_MEDIA)) {
      assert.equal(media.filmKind, "dark-preview");
    }
    assert.match(WILDLIFE_FILM_PREVIEW_NOTE, /preview/i);
    assert.match(WILDLIFE_FILM_PREVIEW_NOTE, /loops/);
    assert.ok(
      existsSync(
        join(process.cwd(), "public/assets/wildlife/wildlife-lesson-habitat.mp4"),
      ),
    );
  });

  it("mastery uses the single shared threshold at its boundary", () => {
    const progress = {
      ...emptyProgress(),
      lessonDone: true,
      tierBest: { beginner: TIER_MASTERY_FRACTION },
    };
    assert.equal(tierMastered(progress, "beginner"), true);
    const below = {
      ...progress,
      tierBest: { beginner: TIER_MASTERY_FRACTION - 0.01 },
    };
    assert.equal(tierMastered(below, "beginner"), false);
  });
});
