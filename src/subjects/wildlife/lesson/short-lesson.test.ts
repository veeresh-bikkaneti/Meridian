/**
 * Wildlife short lessons — the default version teaches alone:
 * key point first, brief one-idea points, every quizzed
 * concept covered, and the quiz-critical facts stated in the
 * short text itself (not only under "Read more").
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { WILDLIFE_LESSONS } from "../lessons.ts";
import { WILDLIFE_SHORT_LESSONS, shortNarrationParagraphs } from "./short-lesson.ts";

const words = (text: string) => text.trim().split(/\s+/).length;
const shortText = (lessonId: string) => {
  const short = WILDLIFE_SHORT_LESSONS[lessonId]!;
  return [short.keyPoint, ...short.points.map((p) => `${p.heading} ${p.text}`)]
    .join(" ")
    .toLowerCase();
};

/** Facts the topic's puzzles ask for, in the short text's words. */
const QUIZ_FACTS: Record<string, string[]> = {
  "wildlife-lesson-habitat": [
    "food, water, shelter and space",
    "arrangement",
    "edge",
    "forest-interior",
    "home range",
    "territory",
  ],
  "wildlife-lesson-signs": [
    "five long toes",
    "raccoon",
    "round pellets",
    "never touch",
    "buck",
    "bed",
    "weak evidence",
    "top print was made last",
    "set routes",
  ],
  "wildlife-lesson-id": [
    "field marks",
    "two opposite",
    "flat ridged",
    "dog family",
    "retract claws",
    "webbed feet",
    "camouflage",
    "judge distance",
  ],
  "wildlife-lesson-food-webs": [
    "producers",
    "consumers",
    "grass, then mouse, then owl",
    "decomposers",
    "soil nutrients",
    "food web",
    "cascade",
    "otters vanish",
  ],
  "wildlife-lesson-populations": [
    "limiting factor",
    "carrying capacity",
    "density",
    "given area",
    "trend, not exact",
    "mark-recapture",
    "tagged share",
  ],
  "wildlife-lesson-migration": [
    "atlantic, mississippi, central and pacific",
    "stopover",
    "fragmentation",
    "corridor",
    "grasses, then shrubs",
    "weakest",
  ],
  "wildlife-lesson-management": [
    "inventory",
    "buffer",
    "invasive",
    "introduced, not invasive",
    "in danger of extinction now",
    "likely to become endangered",
    "monitor",
  ],
};

describe("wildlife short lessons", () => {
  it("covers all 7 topics, key point first, brief points", () => {
    assert.deepEqual(
      Object.keys(WILDLIFE_SHORT_LESSONS).sort(),
      WILDLIFE_LESSONS.map((l) => l.id).sort(),
    );
    for (const lesson of WILDLIFE_LESSONS) {
      const short = WILDLIFE_SHORT_LESSONS[lesson.id]!;
      assert.ok(words(short.keyPoint) <= 20, `${lesson.id} key point`);
      assert.ok(short.points.length >= 6, lesson.id);
      assert.ok(short.points.length <= 8, lesson.id);
      const headings = new Set<string>();
      for (const point of short.points) {
        assert.ok(point.heading.length > 0, lesson.id);
        assert.ok(!headings.has(point.heading), point.heading);
        headings.add(point.heading);
        // One idea at a time: no point is a paragraph.
        assert.ok(words(point.text) <= 22, `${lesson.id}: ${point.heading}`);
      }
      const total = words(short.keyPoint) + short.points.reduce((n, p) => n + words(p.text), 0);
      assert.ok(total <= 150, `${lesson.id} short total ${total}`);
    }
  });

  it("teaches every concept the lesson covers, so quizzes answer from short", () => {
    for (const lesson of WILDLIFE_LESSONS) {
      const short = WILDLIFE_SHORT_LESSONS[lesson.id]!;
      for (const concept of lesson.covers) {
        assert.ok(short.concepts.includes(concept), `${lesson.id} short misses ${concept}`);
      }
      const text = shortText(lesson.id);
      for (const fact of QUIZ_FACTS[lesson.id]!) {
        assert.ok(text.includes(fact), `${lesson.id} short misses "${fact}"`);
      }
    }
  });

  it("derives read-along paragraphs: key point, then one per point", () => {
    for (const lesson of WILDLIFE_LESSONS) {
      const short = WILDLIFE_SHORT_LESSONS[lesson.id]!;
      const paragraphs = shortNarrationParagraphs(short);
      assert.equal(paragraphs.length, short.points.length + 1, lesson.id);
      assert.deepEqual(paragraphs[0], {
        label: "Key point",
        text: short.keyPoint,
      });
      paragraphs.slice(1).forEach((paragraph, i) => {
        assert.equal(paragraph.label, short.points[i]!.heading);
        assert.ok(paragraph.text.startsWith(`${short.points[i]!.heading}. `), paragraph.text);
      });
    }
  });
});
