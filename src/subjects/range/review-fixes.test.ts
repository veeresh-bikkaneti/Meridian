/**
 * One behavior check for each open review note on the Range station.
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { highestMasteredTier, tierUnlocked, type TopicProgress } from "../../game/envirothon/progression.ts";
import { RANGE_LESSONS } from "./lessons.ts";
import { RANGE_RECORDS } from "./items.ts";
import { RANGE_PLATES } from "./plates.ts";
import { RANGE_FLOWS, visibleCause } from "./flows.ts";
import { filmForTopic, filmHookModel, filmLoadRequest } from "./films.ts";
import {
  applyNarrationTime,
  blocksFromParagraphs,
  charOffsetAt,
  driveSpeech,
  emptyNarration,
  emptySpeechEngine,
  noteSpeechBoundary,
  pauseNarration,
  playNarration,
  seekNarration,
  setNarrationRate,
  type SpeechPort,
} from "./narration.ts";
import {
  CORRUPT_PROGRESS_MESSAGE,
  QUIZ_MISS_HINT,
  advanceFilm,
  advanceFlow,
  answerQuiz,
  applyReducedMotion,
  chooseFilmPause,
  continueAfterMiss,
  continueToFilm,
  createSession,
  finishLesson,
  finishPractice,
  firstUnmasteredTier,
  isPrimaryQuizClick,
  leaveRecap,
  lessonKeysMove,
  memoryProgressPort,
  openTopic,
  skipFilm,
  toggleFilm,
  toggleFlow,
  type RangeSession,
  type SessionPorts,
} from "./session.ts";

const HERE = dirname(fileURLToPath(import.meta.url));

function bag(): SessionPorts {
  return { progress: memoryProgressPort() };
}

function atQuiz(ports: SessionPorts = bag()): { ports: SessionPorts; session: RangeSession } {
  let session = leaveRecap(skipFilm(continueToFilm(openTopic(createSession(ports), 0))));
  session = finishPractice(finishLesson(session, ports, 1_700_000_000_000), ports);
  return { ports, session };
}

it("plates draw Pip or Reed, and the called-out alts match the drawing", () => {
  const hashes = new Set<string>();
  for (const plate of RANGE_PLATES) {
    const svg = readFileSync(join(HERE, "plates", plate.file), "utf8");
    hashes.add(createHash("sha256").update(svg).digest("hex"));
    assert.equal(svg.includes("linearGradient"), true, plate.file);
    assert.equal(/id="pip"|id="reed"/.test(svg), true, plate.file);
    assert.equal(svg.includes('fill="#8fd4f2"'), false, plate.file);
  }
  assert.equal(hashes.size, RANGE_PLATES.length);
  const tilled = readFileSync(join(HERE, "plates", "rangeland-basics-05.svg"), "utf8");
  const tilledAlt = RANGE_PLATES.find((plate) => plate.file === "rangeland-basics-05.svg")!;
  assert.equal(tilled.includes('id="tilled"'), true);
  assert.match(tilledAlt.alt, /tilled/i);
  const cows = readFileSync(join(HERE, "plates", "stocking-and-measurement-06.svg"), "utf8");
  const cowAlt = RANGE_PLATES.find((plate) => plate.file === "stocking-and-measurement-06.svg")!;
  assert.equal(cows.match(/class="cow"/g)?.length, 10);
  assert.match(cowAlt.alt, /ten/i);
  const names = readdirSync(join(HERE, "plates")).filter((name) => name.endsWith(".svg"));
  assert.equal(names.length, 70);
});

it("a flow reveals one cause and reduced motion does not advance", () => {
  const flow = RANGE_FLOWS[0]!;
  const first = visibleCause(flow, 0);
  assert.equal(first.caption, flow.steps[0]!.caption);
  assert.equal(first.caption === flow.steps[4]!.caption, false);
  const { session } = atQuiz();
  let playing = toggleFlow({ ...session, phase: "lesson" });
  playing = advanceFlow(playing);
  assert.equal(playing.flow.step, 1);
  const reduced = applyReducedMotion({ ...playing, flow: { ...playing.flow, playing: true } }, true);
  assert.equal(reduced.flow.playing, false);
  assert.equal(advanceFlow({ ...reduced, flow: { ...reduced.flow, playing: true } }).flow.step, reduced.flow.step);
});

it("film play advances, captions and transcript toggle, and media stays lazy", () => {
  const film = filmForTopic("range:rangeland-basics")!;
  let session = continueToFilm(openTopic(createSession(bag()), 0));
  assert.equal(filmLoadRequest(false, false, film.slug), null);
  session = toggleFilm(session);
  const requested = filmLoadRequest(session.film.playing, session.film.mediaRequested, film.slug);
  assert.equal(requested, "/media/range/rangeland-basics.mp4");
  session = advanceFilm(session);
  assert.equal(session.film.step, 1);
  session = advanceFilm(session);
  assert.equal(session.film.pause, "predict");
  const before = session.progress.map((row) => row.streak);
  session = chooseFilmPause(session, film.pauses[0]!.choices[0]!);
  assert.deepEqual(session.progress.map((row) => row.streak), before);
  const shown = filmHookModel(film, session.film, false);
  assert.equal(shown.caption.length > 0, true);
  assert.equal(shown.vtt.includes("WEBVTT"), true);
  const quiet = filmHookModel(film, { ...session.film, captionsOn: false, transcriptOpen: true }, false);
  assert.equal(quiet.caption, "");
  assert.equal(quiet.vtt, "");
  assert.equal(quiet.transcript.includes(film.cues[0]!.caption), true);
  const still = advanceFilm(applyReducedMotion({ ...session, film: { ...session.film, playing: true, pause: null } }, true));
  assert.equal(still.film.playing, false);
  assert.equal(filmHookModel(film, still.film, true).reducedStill, true);
});

it("a double click does not answer the next question", () => {
  const { ports, session } = atQuiz();
  assert.equal(isPrimaryQuizClick(1), true);
  assert.equal(isPrimaryQuizClick(2), false);
  let next = session;
  for (const detail of [1, 2]) {
    if (isPrimaryQuizClick(detail)) next = answerQuiz(next, ports, true, "because");
  }
  assert.equal(next.quizAnswered, 1);
  assert.equal(next.quizTier, "beginner");
});

it("the first miss scores a hint and a later tap does not become correct", () => {
  const { ports, session } = atQuiz();
  const derivation = "Land where woody shrubs cover most of the ground is the shrubland answer.";
  const missed = answerQuiz(session, ports, false, derivation);
  assert.equal(missed.feedback, QUIZ_MISS_HINT);
  assert.equal(missed.feedback?.includes("shrubland"), false);
  assert.equal(missed.quizHold, true);
  assert.equal(missed.progress[0]!.streak, 0);
  const second = answerQuiz(missed, ports, true, derivation);
  assert.equal(second.quizCorrect, 0);
  assert.equal(second.progress[0]!.streak, 0);
  const moved = continueAfterMiss(second, ports);
  assert.equal(moved.quizHold, false);
  assert.equal(moved.quizAnswered, 1);
  assert.equal(moved.feedback, null);
});

it("pause, resume, seek, and speed keep the spoken character", () => {
  const blocks = blocksFromParagraphs([{ step: 0, body: "Rain falls then the soil holds it." }]);
  const block = blocks[0]!;
  const calls: string[] = [];
  const port: SpeechPort = {
    listVoices: () => [],
    onVoicesChanged: () => () => {},
    speak(request) {
      calls.push(`speak:${request.charOffset}:${request.rate}:${request.text.slice(request.charOffset, request.charOffset + 8)}`);
      return { cancel() { calls.push("handle"); } };
    },
    pause() { calls.push("pause"); },
    resume() { calls.push("resume"); },
    cancel() { calls.push("cancel"); },
  };
  let player = applyNarrationTime(playNarration(emptyNarration()), blocks, 0);
  let engine = emptySpeechEngine();
  engine = driveSpeech(port, engine, player, block, "Natural US", {});
  engine = noteSpeechBoundary(engine, 5);
  player = pauseNarration(player);
  engine = driveSpeech(port, engine, player, block, "Natural US", {});
  player = playNarration(player);
  engine = driveSpeech(port, engine, player, block, "Natural US", {});
  const later = block.words[3]!.start;
  player = seekNarration({ ...player, phase: "playing" }, blocks, later);
  engine = driveSpeech(port, engine, player, block, "Natural US", {});
  const at = charOffsetAt(block, later);
  player = setNarrationRate(player, 1.25);
  engine = driveSpeech(port, engine, player, block, "Natural US", {});
  assert.deepEqual(calls, [
    "cancel",
    `speak:0:1:${block.text.slice(0, 8)}`,
    "pause",
    "resume",
    "cancel",
    `speak:${at}:1:${block.text.slice(at, at + 8)}`,
    "cancel",
    `speak:${at}:1.25:${block.text.slice(at, at + 8)}`,
  ]);
  assert.equal(engine.live, at);
  assert.equal(at > 0, true);
});

it("reduced motion follows the preference and stops a playing flow", () => {
  const { session } = atQuiz();
  const playing = toggleFlow({ ...session, phase: "lesson", reducedMotion: false });
  assert.equal(playing.flow.playing, true);
  const reduced = applyReducedMotion(playing, true);
  assert.equal(reduced.reducedMotion, true);
  assert.equal(reduced.flow.playing, false);
  assert.equal(advanceFlow(reduced).flow.step, 0);
});

it("arrow keys from an input do not move the lesson", () => {
  assert.equal(lessonKeysMove({ tagName: "INPUT" } as unknown as EventTarget), false);
  assert.equal(lessonKeysMove({ tagName: "TEXTAREA" } as unknown as EventTarget), false);
  assert.equal(lessonKeysMove({ tagName: "DIV" } as unknown as EventTarget), true);
});

it("corrupt progress is replaced instead of throwing", () => {
  const ports: SessionPorts = {
    progress: {
      load: () => ({ earnedUnlocks: null, tierBest: null } as unknown as TopicProgress),
      save() {},
    },
  };
  const session = createSession(ports);
  assert.equal(session.feedback, CORRUPT_PROGRESS_MESSAGE);
  assert.equal(session.progress[0]!.earnedUnlocks.length, 0);
  assert.doesNotThrow(() => answerQuiz({ ...session, phase: "quiz", topicIndex: 0 }, ports, true, "full derivation"));
});

it("a reload starts at the first tier that is not mastered", () => {
  const ports = bag();
  let { session } = atQuiz(ports);
  for (let n = 0; n < 3; n += 1) session = answerQuiz(session, ports, true, "yes");
  assert.equal(tierUnlocked(session.progress[0]!, "explorer"), true);
  assert.equal(highestMasteredTier(session.progress[0]!), "beginner");
  const again = openTopic(createSession(ports), 0);
  assert.equal(again.quizTier, "explorer");
  assert.equal(firstUnmasteredTier(again.progress[0]!), "explorer");
  const practiced = finishPractice({ ...again, phase: "practice" }, ports);
  assert.equal(practiced.quizTier, "explorer");
});

it("field-ready and master items weigh, measure, or combine, without absurd choices", () => {
  const hard = RANGE_RECORDS.filter((record) => record.tier === "field-ready" || record.tier === "master");
  assert.equal(hard.length, 28);
  const absurd = /fish|sheet of metal|parking lot|tomato greenhouse|horse's nickname|greenhouse heater|paved street|open ocean/i;
  for (const record of hard) {
    const prompt = record.answer.prompt.toLowerCase();
    const serious = /\d/.test(record.answer.prompt) || /both|weigh|leave|compare|than|against|plan|how many|percent|acre|month|trade|together|which share|which label/.test(prompt);
    assert.equal(serious, true, record.id);
    for (const choice of record.answer.choices) assert.equal(absurd.test(choice), false, `${record.id}: ${choice}`);
  }
  const bluestem = RANGE_RECORDS.find((record) => record.id === "range:plant-identification:09")!;
  assert.equal(bluestem.answer.choices.some((choice) => /fish|metal/i.test(choice)), false);
});

it("each lesson has a source and a background check in the packet and the sidecar", () => {
  const packet = readFileSync(join(HERE, "EDUCATOR-PACKET.md"), "utf8");
  const side = JSON.parse(readFileSync(join(HERE, "verification.json"), "utf8")) as {
    lessons: { id: string; source: { url: string }; note: string; tag: string }[];
  };
  assert.equal(side.lessons.length, RANGE_LESSONS.length);
  const sourceLines = packet.split("\n").filter((line) => line.startsWith("- Lesson source:"));
  assert.equal(sourceLines.length, 7);
  for (const lesson of RANGE_LESSONS) {
    const entry = side.lessons.find((row) => row.id === lesson.id);
    assert.ok(entry, lesson.id);
    assert.equal(entry!.source.url, lesson.source.url);
    assert.match(entry!.note, /Background check/);
    assert.match(entry!.tag, /Moderate/);
    assert.equal(sourceLines.some((line) => line.includes(lesson.source.url)), true, lesson.id);
  }
  const backgroundLines = packet.split("\n").filter((line) => line.startsWith("- Lesson background:"));
  assert.equal(backgroundLines.length, 7);
});
