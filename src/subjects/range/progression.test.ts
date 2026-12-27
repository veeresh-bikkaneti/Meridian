import { it } from "node:test";
import assert from "node:assert/strict";
import { highestMasteredTier, tierUnlocked } from "../../game/envirothon/progression.ts";
import {
  answerPractice,
  answerQuiz,
  continueToFilm,
  createSession,
  finishLesson,
  finishPractice,
  leaveRecap,
  memoryProgressPort,
  openTopic,
  skipFilm,
  stationMastered,
  topicUnlocked,
} from "./session.ts";

function ports() {
  return { progress: memoryProgressPort() };
}

it("topics open in order and practice does not score", () => {
  const bag = ports();
  let session = createSession(bag);
  assert.equal(topicUnlocked(session.progress, 1), false);
  session = openTopic(session, 0);
  session = continueToFilm(session);
  session = skipFilm(session);
  assert.equal(session.phase, "film-recap");
  session = skipFilm({ ...session, phase: "film" });
  session = finishLesson(session, bag, 1_700_000_000_000);
  const before = session.progress[0]!.tierBest.beginner;
  session = answerPractice(session);
  assert.equal(session.progress[0]!.tierBest.beginner, before);
  assert.equal(session.feedback, "Practice stays off the score.");
  session = finishPractice(session, bag);
  assert.equal(tierUnlocked(session.progress[0]!, "beginner"), true);
  assert.equal(tierUnlocked(session.progress[0]!, "explorer"), false);
});

it("a passing tier unlocks the next and a later miss does not re-lock it", () => {
  const bag = ports();
  let session = leaveRecap(skipFilm(continueToFilm(openTopic(createSession(bag), 0))));
  session = finishPractice(finishLesson(session, bag, 1_700_000_000_000), bag);
  for (let n = 0; n < 3; n += 1) session = answerQuiz(session, bag, true, "yes");
  assert.equal(tierUnlocked(session.progress[0]!, "explorer"), true);
  session = answerQuiz(session, bag, false, "hint");
  session = answerQuiz(session, bag, false, "miss");
  assert.equal(tierUnlocked(session.progress[0]!, "explorer"), true);
  assert.equal(highestMasteredTier(session.progress[0]!), "beginner");
});

it("the next topic stays shut until the previous one is mastered", () => {
  const bag = ports();
  const session = createSession(bag);
  assert.equal(topicUnlocked(session.progress, 1), false);
  assert.equal(stationMastered(session.progress), false);
  assert.equal(openTopic(session, 1).phase, "map");
});
