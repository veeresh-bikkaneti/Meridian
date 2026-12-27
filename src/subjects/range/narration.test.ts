import { it } from "node:test";
import assert from "node:assert/strict";
import {
  applyNarrationTime,
  blocksFromParagraphs,
  emptyNarration,
  manifestMatchesVisible,
  markBlockHighlight,
  normalizeNarrationText,
  pauseNarration,
  pickUsVoice,
  playNarration,
  stopNarration,
  wordIndexAt,
  wordIndexFromChar,
} from "./narration.ts";
import { startNarration, stopSessionNarration, tickNarration, toggleFilm, createSession, memoryProgressPort, openTopic, continueToFilm, leaveRecap } from "./session.ts";

it("highlight follows the word time and pause keeps it", () => {
  const blocks = blocksFromParagraphs([{ step: 1, body: "Rain is 40% of the year & more." }]);
  const manifest = {
    slug: "demo",
    voice: "local",
    accent: "en-US" as const,
    duration: blocks.at(-1)!.end,
    contentHash: "abc",
    blocks: blocks.map((block) => ({ ...block, text: normalizeNarrationText("Rain is 40 percent of the year and more.") })),
  };
  assert.equal(normalizeNarrationText("40% &"), "40 percent and");
  const visible = ["Rain is 40% of the year & more."];
  const aligned = { ...manifest, blocks: [{ ...blocks[0]!, text: visible[0]! }] };
  assert.equal(manifestMatchesVisible(visible, aligned), true);
  let player = playNarration(emptyNarration());
  player = applyNarrationTime(player, blocks, 0.5);
  assert.equal(player.wordIndex, wordIndexAt(blocks[0]!.words, 0.5));
  const paused = pauseNarration(player);
  assert.equal(paused.phase, "paused");
  assert.equal(paused.wordIndex, player.wordIndex);
  assert.equal(stopNarration(paused).phase, "idle");
  assert.equal(markBlockHighlight(player).highlight, "block");
  assert.equal(wordIndexFromChar("Rain is 40 percent", 5), 1);
  const session = leaveRecap(continueToFilm(openTopic(createSession({ progress: memoryProgressPort() }), 0)));
  const playing = startNarration(session);
  const ticked = tickNarration(playing, blocks, 0.5);
  assert.equal(ticked.narration.wordIndex, player.wordIndex);
  assert.equal(tickNarration(playing, blocks, blocks[0]!.end).narration.phase, "ended");
});

it("picks a local US voice and refuses a remote one", () => {
  const picked = pickUsVoice([
    { name: "Remote", lang: "en-US", localService: false },
    { name: "Natural US", lang: "en-US", localService: true },
    { name: "UK", lang: "en-GB", localService: true },
  ]);
  assert.equal(picked?.name, "Natural US");
  assert.equal(pickUsVoice([{ name: "Remote only", lang: "en-US", localService: false }]), null);
});

it("starting narration stops the film", () => {
  const bag = { progress: memoryProgressPort() };
  let session = continueToFilm(openTopic(createSession(bag), 0));
  session = toggleFilm(session);
  assert.equal(session.audioOwner, "film");
  session = startNarration(session);
  assert.equal(session.audioOwner, "narration");
  assert.equal(session.film.playing, false);
  session = stopSessionNarration(session);
  assert.equal(session.narration.phase, "idle");
});
