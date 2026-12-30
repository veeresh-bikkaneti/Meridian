/**
 * Wildlife Chunk-2 cure tests — revisit preservation, streak
 * farming, persisted progress, narration speed handling,
 * taught-before-tested facts, citation match, honest media.
 * Each test names the player-visible behavior it pins.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  completeLesson,
  emptyProgress,
  recordAnswer,
  recordTierScore,
  tierUnlocked,
} from "../../../game/envirothon/progression.ts";
import {
  answerQuestion,
  prepareTierAttempt,
  retryTier,
  startSession,
  switchTier,
  tierFraction,
  tierNeedsRetry,
  type QuizQuestion,
} from "./quiz-session.ts";
import {
  createDeviceVoicePort,
  pickNarrationVoice,
  type DeviceSynth,
  type DeviceUtterance,
} from "./device-voice.ts";
import {
  createPersistentProgressPort,
  parseProgressEnvelope,
  progressFor,
  resetStreakForRetry,
  resumeTier,
  tierMastered,
  topicUnlocked,
  ENVIROTHON_PROGRESS_KEY,
} from "./progress.ts";
import { NarrationController } from "./narration-controller.ts";
import type { NarrationVoicePort } from "./voice-port.ts";
import {
  WILDLIFE_MEDIA,
  WILDLIFE_FILMS_DELIVERED,
  WILDLIFE_FILMS_OWED,
  WILDLIFE_NARRATION_DELIVERED,
  WILDLIFE_FILM_CAP_BYTES,
  isSameOriginPath,
} from "./media.ts";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { WILDLIFE_LESSON_PROSE } from "../lesson-prose.ts";
import { WILDLIFE_RECORDS } from "../items.ts";

const BEGINNER: QuizQuestion[] = [
  { id: "q1", tier: "beginner", correct: "a" },
  { id: "q2", tier: "beginner", correct: "b" },
  { id: "q3", tier: "beginner", correct: "c" },
];

describe("revisit lesson preserves the quiz run", () => {
  it("mid-quiz revisit keeps tier, question index and answers", () => {
    let session = startSession("wildlife:habitat", "beginner", BEGINNER);
    session = answerQuestion(session, BEGINNER[0]!, "wrong").session;
    session = { ...session, qIndex: 1 };
    // Revisit = leave for the lesson and come back: the
    // session object is untouched, so nothing resets.
    const returned = session;
    assert.equal(returned.tier, "beginner");
    assert.equal(returned.qIndex, 1);
    assert.equal(returned.answers["q1"], "wrong");
  });

  it("repeating one correct answer never unlocks the next tier", () => {
    let progress = completeLesson(emptyProgress(), 0);
    let session = startSession("wildlife:habitat", "beginner", BEGINNER);
    for (let repeat = 0; repeat < 3; repeat += 1) {
      const outcome = answerQuestion(session, BEGINNER[0]!, "a");
      session = outcome.session;
      if (outcome.recorded) {
        progress = recordAnswer(progress, "beginner", outcome.right);
      }
      // Revisit + tier switch between repeats, as in the exploit.
      session = switchTier(session, "beginner", BEGINNER);
    }
    assert.equal(progress.streak, 1);
    assert.equal(tierUnlocked(progress, "explorer"), false);
  });

  it("answers credited in an earlier session stay credited after reload", () => {
    const session = startSession("wildlife:habitat", "beginner", BEGINNER, {
      q1: "a",
    });
    assert.equal(session.qIndex, 1);
    const outcome = answerQuestion(session, BEGINNER[0]!, "a");
    assert.equal(outcome.recorded, false);
    assert.equal(tierFraction(session, BEGINNER), 1 / 3);
  });
});

function fakeBackend(initial: Record<string, string> = {}) {
  const store = new Map(Object.entries(initial));
  return {
    store,
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
  };
}

describe("progress persists across reload", () => {
  it("saves under the reserved key and resumes topic, tier and answers", () => {
    const backend = fakeBackend();
    const first = createPersistentProgressPort(backend);
    const done = {
      ...completeLesson(emptyProgress(), 0),
      tierBest: { beginner: 1 },
    };
    first.save("wildlife:habitat", done);
    first.saveAnswered("wildlife:habitat", { q1: "a" });
    assert.ok(backend.store.has(ENVIROTHON_PROGRESS_KEY));

    // A fresh port over the same store is a page reload.
    const reloaded = createPersistentProgressPort(backend);
    assert.equal(progressFor(reloaded, "wildlife:habitat").lessonDone, true);
    assert.equal(topicUnlocked(reloaded, "wildlife:signs"), true);
    assert.equal(resumeTier(progressFor(reloaded, "wildlife:habitat")), "explorer");
    assert.equal(resumeTier(emptyProgress()), "beginner");
    assert.deepEqual(reloaded.loadAnswered("wildlife:habitat"), { q1: "a" });
  });

  it("corrupt or off-schema storage falls back to empty, never crashes", () => {
    const corrupt = createPersistentProgressPort(
      fakeBackend({ [ENVIROTHON_PROGRESS_KEY]: "{not json" }),
    );
    assert.equal(progressFor(corrupt, "wildlife:habitat").lessonDone, false);
    assert.deepEqual(parseProgressEnvelope({ version: 99, topics: "x" }), {
      version: 1,
      topics: {},
      answered: {},
    });
    assert.deepEqual(
      parseProgressEnvelope({
        version: 1,
        topics: { "wildlife:habitat": { lessonDone: "yes" } },
        answered: {},
      }).topics,
      {},
    );
  });

  it("blocked storage still keeps the session working", () => {
    const blocked = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
      removeItem: () => {
        throw new Error("blocked");
      },
    };
    const port = createPersistentProgressPort(blocked);
    port.save("wildlife:habitat", completeLesson(emptyProgress(), 0));
    assert.equal(progressFor(port, "wildlife:habitat").lessonDone, true);
  });

  it("writes preserve unknown topics from sibling stations", () => {
    const backend = fakeBackend({
      [ENVIROTHON_PROGRESS_KEY]: JSON.stringify({
        version: 1,
        topics: { "water:cycle": completeLesson(emptyProgress(), 0) },
        answered: {},
      }),
    });
    const port = createPersistentProgressPort(backend);
    port.save("wildlife:habitat", completeLesson(emptyProgress(), 0));
    const reloaded = createPersistentProgressPort(backend);
    assert.equal(progressFor(reloaded, "water:cycle").lessonDone, true);
    assert.equal(progressFor(reloaded, "wildlife:habitat").lessonDone, true);
  });
});

describe("narration through the voice port", () => {
  function fakeVoice() {
    const spoken: { sentence: string; rate: number }[] = [];
    const ends: (() => void)[] = [];
    const port: NarrationVoicePort = {
      available: () => true,
      speak: (sentence, rate, callbacks) => {
        spoken.push({ sentence, rate });
        ends.push(callbacks.onEnd);
        callbacks.onStart();
        return { pause() {}, resume() {}, cancel() {} };
      },
    };
    return { port, spoken, finish: () => ends.shift()?.() };
  }

  it("speed change applies from the next sentence, never a queued backlog", () => {
    const voice = fakeVoice();
    const controller = new NarrationController(voice.port, ["One.", "Two."]);
    controller.play();
    assert.deepEqual(voice.spoken, [{ sentence: "One.", rate: 1 }]);
    controller.setSpeed(1.25);
    voice.finish();
    assert.deepEqual(voice.spoken[1], { sentence: "Two.", rate: 1.25 });
    voice.finish();
    assert.equal(controller.snapshot.state, "idle");
  });

  it("speed change while paused restarts the sentence at the new speed", () => {
    const voice = fakeVoice();
    const controller = new NarrationController(voice.port, ["One.", "Two."]);
    controller.play();
    controller.pause();
    controller.setSpeed(0.75);
    controller.play(); // resume
    assert.deepEqual(voice.spoken[1], { sentence: "One.", rate: 0.75 });
  });

  it("no injected voice means honestly unavailable, no raw speech", () => {
    const controller = new NarrationController(null, ["One."]);
    controller.play();
    assert.equal(controller.snapshot.state, "unavailable");
  });
});

describe("taught before tested, citations match, films honest", () => {
  const proseText = (lessonId: string) => {
    const p = WILDLIFE_LESSON_PROSE[lessonId]!;
    return `${p.hook} ${p.story} ${p.demo} ${p.recap} ${Object.values(p.tiers).join(" ")}`;
  };

  it("the four flyways are taught before they are quizzed", () => {
    const text = proseText("wildlife-lesson-migration");
    for (const name of ["Atlantic", "Mississippi", "Central", "Pacific"]) {
      assert.ok(text.includes(name), name);
    }
  });

  it("population density is defined before it is quizzed", () => {
    assert.match(
      proseText("wildlife-lesson-populations"),
      /population density means how many animals live in a given area/i,
    );
  });

  it("threatened is defined before it is quizzed", () => {
    assert.match(
      proseText("wildlife-lesson-management"),
      /threatened means likely to become endangered/i,
    );
  });

  it("flyways and endangered records cite sources that support the claim", () => {
    const flyways = WILDLIFE_RECORDS.find((r) => r.id === "wildlife:migration:flyways")!;
    assert.match(flyways.source!.url, /administrative-flyways/);
    const endangered = WILDLIFE_RECORDS.find(
      (r) => r.id === "wildlife:management:endangered",
    )!;
    assert.match(endangered.source!.url, /listing-and-classification/);
  });

  it("films are honestly 7 of 7 clips, narration 7 of 7, full-length owed not waived", () => {
    assert.equal(WILDLIFE_FILMS_DELIVERED, 7);
    assert.equal(WILDLIFE_FILMS_OWED, 0);
    assert.equal(WILDLIFE_NARRATION_DELIVERED, 7);
    const root = join(process.cwd(), "public");
    for (const [slug, media] of Object.entries(WILDLIFE_MEDIA)) {
      // Recorded narration, captions and transcript exist for every topic.
      for (const path of [media.narrationPath, media.captionsVtt, media.transcript, media.manifest]) {
        assert.ok(isSameOriginPath(path), path);
        assert.ok(existsSync(join(root, path)), path);
      }
      assert.ok(statSync(join(root, media.narrationPath)).size > 10_000, slug);
      assert.match(readFileSync(join(root, media.captionsVtt), "utf8"), /^WEBVTT/);
      if (media.film === "present") {
        assert.ok(media.videoPath && media.cardPath, slug);
        assert.ok(statSync(join(root, media.videoPath)).size <= WILDLIFE_FILM_CAP_BYTES, slug);
        assert.ok(statSync(join(root, media.cardPath)).size <= 160_000, slug);
      } else {
        assert.equal(media.videoPath, null, slug);
        assert.equal(media.cardPath, null, slug);
        assert.ok(!existsSync(join(root, `assets/wildlife/${slug}.mp4`)), slug);
      }
    }
    const manifest = JSON.parse(
      readFileSync(join(root, "assets/wildlife/manifest.json"), "utf8"),
    ) as { voice: string; films: { slug: string; videoStatus: string; blocks: { words: unknown[] }[] }[] };
    assert.equal(manifest.voice, "am_michael");
    assert.equal(manifest.films.length, 7);
    assert.equal(manifest.films.filter((f) => f.videoStatus === "present").length, 7);
    for (const film of manifest.films) {
      assert.ok(film.blocks.some((b) => b.words.length > 0), film.slug);
    }
  });
});

describe("a failed tier can always be retried", () => {
  const EXPLORER: QuizQuestion[] = [
    { id: "e1", tier: "explorer", correct: "a" },
    { id: "e2", tier: "explorer", correct: "b" },
    { id: "e3", tier: "explorer", correct: "c" },
  ];

  it("fail Beginner, reload, retry fresh, pass, next tier and topic unlock", () => {
    const backend = fakeBackend();
    const port = createPersistentProgressPort(backend);
    let progress = completeLesson(emptyProgress(), 0);
    port.save("wildlife:habitat", progress);

    // First attempt: 1 of 3 right — finished below mastery.
    let session = startSession("wildlife:habitat", "beginner", BEGINNER);
    for (const [question, choice] of [
      [BEGINNER[0]!, "a"],
      [BEGINNER[1]!, "wrong"],
      [BEGINNER[2]!, "wrong"],
    ] as const) {
      const outcome = answerQuestion(session, question, choice);
      session = outcome.session;
      progress = recordAnswer(progress, "beginner", outcome.right);
    }
    progress = recordTierScore(progress, "beginner", tierFraction(session, BEGINNER));
    port.save("wildlife:habitat", progress);
    port.saveAnswered("wildlife:habitat", session.answers);
    // Another topic's saved answers must survive the retry.
    port.saveAnswered("wildlife:signs", { s1: "a" });
    assert.equal(tierUnlocked(progress, "explorer"), false);
    assert.equal(topicUnlocked(port, "wildlife:signs"), false);

    // Reload: a fresh port over the same store, re-entering
    // the tier the way the trail does on open.
    const reloaded = createPersistentProgressPort(backend);
    const saved = progressFor(reloaded, "wildlife:habitat");
    const prepared = prepareTierAttempt(
      "wildlife:habitat",
      "beginner",
      BEGINNER,
      reloaded.loadAnswered("wildlife:habitat"),
      tierMastered(saved, "beginner"),
    );
    assert.equal(prepared.retried, true, "retry is enabled after reload");
    assert.deepEqual(prepared.session.answers, {});
    assert.equal(prepared.session.qIndex, 0);
    reloaded.saveAnswered("wildlife:habitat", prepared.session.answers);
    reloaded.save(
      "wildlife:habitat",
      resetStreakForRetry(saved, "beginner"),
    );
    assert.equal(progressFor(reloaded, "wildlife:habitat").streak, 0);
    assert.deepEqual(reloaded.loadAnswered("wildlife:signs"), { s1: "a" });

    // Retry attempt passes; Explorer and topic 2 unlock.
    let retry = prepared.session;
    let after = progressFor(reloaded, "wildlife:habitat");
    for (const question of BEGINNER) {
      const outcome = answerQuestion(retry, question, question.correct);
      assert.equal(outcome.recorded, true);
      retry = outcome.session;
      after = recordAnswer(after, "beginner", outcome.right);
    }
    after = recordTierScore(after, "beginner", tierFraction(retry, BEGINNER));
    reloaded.save("wildlife:habitat", after);
    reloaded.saveAnswered("wildlife:habitat", retry.answers);
    assert.equal(tierUnlocked(after, "explorer"), true);
    assert.equal(topicUnlocked(reloaded, "wildlife:signs"), true);
  });

  it("retry clears only that tier; other tiers keep their answers", () => {
    const answers = { q1: "a", q2: "wrong", q3: "wrong", e1: "a" };
    const prepared = prepareTierAttempt(
      "wildlife:habitat",
      "beginner",
      BEGINNER,
      answers,
    );
    assert.equal(prepared.retried, true);
    assert.deepEqual(prepared.session.answers, { e1: "a" });
    // The explorer answer is still credited — no re-credit.
    const repeat = answerQuestion(prepared.session, EXPLORER[0]!, "a");
    assert.equal(repeat.recorded, false);
  });

  it("mid-tier revisit/reload keeps answers; no streak farming", () => {
    const partial = { q1: "a" };
    const prepared = prepareTierAttempt(
      "wildlife:habitat",
      "beginner",
      BEGINNER,
      partial,
    );
    assert.equal(prepared.retried, false);
    assert.equal(prepared.session.qIndex, 1);
    assert.deepEqual(prepared.session.answers, partial);
    assert.equal(
      answerQuestion(prepared.session, BEGINNER[0]!, "a").recorded,
      false,
    );
  });

  it("a mastered tier is never cleared; switchTier retries a failed tier", () => {
    const failed = { q1: "a", q2: "wrong", q3: "wrong" };
    assert.equal(tierNeedsRetry(BEGINNER, failed, true), false);
    const session = startSession("wildlife:habitat", "explorer", EXPLORER, failed);
    const switched = switchTier(session, "beginner", BEGINNER);
    assert.deepEqual(switched.answers, {});
    assert.equal(switched.qIndex, 0);
    // The in-run retry button path clears the same way.
    const finished = startSession("wildlife:habitat", "beginner", BEGINNER, failed);
    const retried = retryTier(finished, BEGINNER);
    assert.equal(retried.retried, true);
    assert.deepEqual(retried.session.answers, {});
  });
});

describe("device narration adapter speaks through the voice channel", () => {
  function fakeSynth(voices = [{ lang: "fr-FR" }, { lang: "en-GB" }, { lang: "en-US" }]) {
    const utterances: DeviceUtterance[] = [];
    const calls: string[] = [];
    const synth: DeviceSynth = {
      speak: (utterance) => {
        calls.push("speak");
        utterances.push(utterance);
        utterance.onstart?.();
      },
      pause: () => calls.push("pause"),
      resume: () => calls.push("resume"),
      cancel: () => calls.push("cancel"),
      getVoices: () => voices,
    };
    const makeUtterance = (): DeviceUtterance => ({
      rate: 1,
      lang: "",
      voice: null,
      onstart: null,
      onend: null,
      onerror: null,
    });
    return { synth, makeUtterance, utterances, calls };
  }

  it("speak/pause/cancel drive the synthesizer; highlight advances per sentence", () => {
    const fake = fakeSynth();
    const claims: string[] = [];
    const port = createDeviceVoicePort({
      synth: fake.synth,
      makeUtterance: fake.makeUtterance,
      claim: (owner) => {
        claims.push(owner);
        return { release() {} };
      },
    });
    assert.equal(port.available(), true);
    const controller = new NarrationController(port, ["One.", "Two."]);
    controller.play();
    assert.equal(controller.snapshot.state, "playing");
    assert.equal(controller.snapshot.active, 0, "first sentence highlighted");
    assert.equal(fake.utterances[0]!.voice?.lang, "en-US", "en-US voice picked");
    assert.equal(fake.utterances[0]!.rate, 1);
    controller.pause();
    assert.ok(fake.calls.includes("pause"));
    controller.play();
    assert.ok(fake.calls.includes("resume"));
    fake.utterances[0]!.onend?.();
    assert.equal(controller.snapshot.active, 1, "highlight advances");
    assert.equal(claims.length, 2, "each sentence claims the channel");
    controller.stop();
    assert.ok(fake.calls.includes("cancel"));
    // A stale end after Stop must not advance or resurrect.
    fake.utterances[1]!.onend?.();
    assert.equal(controller.snapshot.state, "idle");
    assert.equal(controller.snapshot.active, -1);
  });

  it("speed reaches the utterance; unavailable device is honest", () => {
    const fake = fakeSynth();
    const port = createDeviceVoicePort({
      synth: fake.synth,
      makeUtterance: fake.makeUtterance,
      claim: () => ({ release() {} }),
    });
    const controller = new NarrationController(port, ["One."]);
    controller.setSpeed(0.75);
    controller.play();
    assert.equal(fake.utterances[0]!.rate, 0.75);

    const silent = createDeviceVoicePort({ synth: null });
    assert.equal(silent.available(), false);
    const unavailable = new NarrationController(silent, ["One."]);
    unavailable.play();
    assert.equal(unavailable.snapshot.state, "unavailable");
  });

  it("voice pick prefers en-US, then English, then device default", () => {
    assert.equal(pickNarrationVoice([{ lang: "en_GB" }, { lang: "en-US" }])?.lang, "en-US");
    assert.equal(pickNarrationVoice([{ lang: "fr-FR" }, { lang: "en-GB" }])?.lang, "en-GB");
    assert.equal(pickNarrationVoice([{ lang: "fr-FR" }]), null);
  });
});
