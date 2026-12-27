import { it } from "node:test";
import assert from "node:assert/strict";
import { RANGE_FLOWS } from "./flows.ts";
import { advanceFlow, continueToFilm, createSession, finishLesson, flowDelta, leaveRecap, memoryProgressPort, openTopic, replayFlow, skipFilm, toggleFlow } from "./session.ts";

it("every lesson has a five-step flow", () => {
  assert.equal(RANGE_FLOWS.length, 7);
  assert.equal(RANGE_FLOWS.every((flow) => flow.steps.length === 5), true);
});

it("play steps forward, stops at the end, and reduced motion stays still", () => {
  const bag = { progress: memoryProgressPort() };
  let session = leaveRecap(skipFilm(continueToFilm(openTopic(createSession(bag), 0))));
  session = finishLesson(session, bag, 10);
  assert.equal(session.phase, "practice");
  session = { ...session, phase: "lesson" };
  session = toggleFlow(session);
  session = advanceFlow(session);
  assert.equal(session.flow.step, 1);
  session = replayFlow(session);
  assert.equal(session.flow.step, 0);
  session = flowDelta(session, 99);
  assert.equal(session.flow.step, session.flow.stepCount - 1);
  const reduced = advanceFlow(toggleFlow({ ...session, reducedMotion: true, flow: { ...session.flow, step: 0, playing: true } }));
  assert.equal(reduced.flow.playing, false);
  assert.equal(reduced.flow.step, 0);
});
