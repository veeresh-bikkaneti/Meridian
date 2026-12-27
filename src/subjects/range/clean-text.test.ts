import { it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { RANGE_LESSONS } from "./lessons.ts";
import { RANGE_STORIES } from "./stories.ts";
import { RANGE_FLOWS } from "./flows.ts";
import { RANGE_FILMS } from "./films.ts";
import { RANGE_PLATES } from "./plates.ts";
import { AUDIT_LEAK, playerStrings } from "./validate.ts";
import { RANGE_RECORDS } from "./items.ts";

const HERE = dirname(fileURLToPath(import.meta.url));

it("player-facing copy has no audit tags or links", () => {
  const blobs = [
    ...RANGE_RECORDS.flatMap(playerStrings),
    ...RANGE_LESSONS.flatMap((lesson) => [lesson.title, lesson.guidedPractice.workedExample, lesson.guidedPractice.tryWithHints, ...lesson.vocabulary.flatMap((term) => [term.term, term.plainMeaning])]),
    ...RANGE_STORIES.flatMap((story) => story.paragraphs.flatMap((paragraph) => [paragraph.heading, paragraph.body])),
    ...RANGE_FLOWS.flatMap((flow) => [flow.title, ...flow.steps.flatMap((step) => [step.title, step.caption]), ...flow.nodes.map((node) => node.label)]),
    ...RANGE_FILMS.flatMap((film) => [film.transcript, ...film.cues.map((cue) => cue.caption), ...film.pauses.flatMap((pause) => [pause.prompt, ...pause.choices])]),
    ...RANGE_PLATES.map((plate) => plate.alt),
  ];
  for (const text of blobs) assert.equal(AUDIT_LEAK.test(text), false, text.slice(0, 80));
});

it("runtime files do not import the packet or the sidecar", () => {
  for (const name of ["index.ts", "items.ts", "lessons.ts", "session.ts", "case-config.tsx", "lesson-screen.tsx"]) {
    const text = readFileSync(join(HERE, name), "utf8");
    assert.equal(text.includes("EDUCATOR-PACKET"), false, name);
    assert.equal(text.includes("verification.json"), false, name);
  }
});
