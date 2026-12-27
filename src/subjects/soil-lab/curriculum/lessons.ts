/** Schema-v1 lesson records derived from the one lesson text module
 * (topics.ts): story/demo stay in that typed module because the strict
 * LessonSchema has no field for them. No film descriptor is attached
 * while motion films are pending — never a fake film. */
import type { Lesson } from "../../kit/lesson-schema.ts";
import { SOIL_LESSONS } from "./topics.ts";

const VOCAB_CONCEPT: Record<string, string> = {
  horizon: "horizon-order", "parent material": "parent-material", profile: "profile-reading",
  texture: "particle-sizes", ribbon: "ribbon-test", loam: "texture-class",
  structure: "structure-peds", Munsell: "munsell", "drainage class": "drainage-classes",
  pH: "ph-scale", lime: "lime", fertility: "nutrients",
  erosion: "erosion-types", runoff: "runoff-energy", buffer: "buffer-strips",
  "capability class": "capability-classes", "limiting factor": "limiting-factor", suitability: "suitability",
  "soil survey": "soil-survey", "map unit": "map-units", "site evaluation": "site-evaluation",
};

export const SOIL_LESSON_RECORDS: Lesson[] = SOIL_LESSONS.map((lesson) => ({
  id: `soil-lesson:${lesson.topicId.replace("soil:", "")}`,
  station: "soil",
  topicId: lesson.topicId as Lesson["topicId"],
  title: lesson.title,
  covers: lesson.covers.map((c) => c.concept),
  vocabulary: lesson.vocabulary.map((v) => ({
    conceptId: VOCAB_CONCEPT[v.term] ?? lesson.covers[0]!.concept,
    term: v.term,
    plainMeaning: v.plain,
  })),
  guidedPractice: {
    workedExample: lesson.workedExample,
    tryWithHints: `${lesson.guidedPractice.prompt} Hint: ${lesson.guidedPractice.hint}`,
  },
  source: lesson.source,
  educatorVerdict: "UNVERIFIED",
}));
