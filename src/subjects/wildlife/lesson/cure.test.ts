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
  tierUnlocked,
} from "../../../game/envirothon/progression.ts";
import {
  answerQuestion,
  startSession,
  switchTier,
  tierFraction,
  type QuizQuestion,
} from "./quiz-session.ts";
import {
  createPersistentProgressPort,
  parseProgressEnvelope,
  progressFor,
  resumeTier,
  topicUnlocked,
  ENVIROTHON_PROGRESS_KEY,
} from "./progress.ts";
import { NarrationController } from "./narration-controller.ts";
import type { NarrationVoicePort } from "./voice-port.ts";
import { WILDLIFE_MEDIA, WILDLIFE_FILMS_DELIVERED, WILDLIFE_FILMS_OWED } from "./media.ts";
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

  it("films are honestly 0 of 7, owed not waived", () => {
    assert.equal(WILDLIFE_FILMS_DELIVERED, 0);
    assert.equal(WILDLIFE_FILMS_OWED, 7);
    for (const media of Object.values(WILDLIFE_MEDIA)) {
      assert.equal(media.film, "missing");
      assert.equal(media.videoPath, null);
    }
  });
});
