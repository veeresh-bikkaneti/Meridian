/** Two lesson versions + picture and diagram data for every
 * topic (owner direction 2026-12-30, items 8-19). Short version
 * is the default: key point first (the topic recap), then one
 * scannable point per covered concept and per flow step, so it
 * teaches on its own and every quiz concept is in it. Full
 * version is the story paragraphs the narration already reads.
 * No new facts: every string is reused from topics.ts, so the
 * fact checks on that text carry over unchanged. Pictures reuse
 * this station's original plates (own origin, no hotlinking);
 * alt text is the plate's scene label, caption is the flow step
 * it sits beside. The diagram is the shared shape from #975
 * ({ id, title, steps: [{ from, to, label, explanation }] });
 * cycle topics close the loop back to the first node. The
 * shared player renders the collapsible control, motion and
 * looping picture treatment; this station owns the data. */
import { CURRENT_ISSUE_TOPICS, type TopicExtra } from "./topics.ts";
import { CURRENT_ISSUE_FILMS } from "../scenes.ts";

export interface LessonPicture {
  scene: string; alt: string; caption: string;
  source: string; license: string;
}
export interface LessonVersions {
  topicId: string;
  short: { keyPoint: string; points: string[] };
  full: { paragraphs: string[] };
  pictures: LessonPicture[];
  diagram: {
    id: string; title: string; cycle: boolean;
    steps: { from: string; to: string; label: string; explanation: string }[];
  };
}

/** Topics whose flow returns to its start (a true cycle). */
const CYCLE_TOPICS = new Set(["current-issue:healthy-soil", "current-issue:living-soil", "current-issue:soil-principles", "current-issue:stewardship-plan", "current-issue:test-measure-improve"]);

function picturesFor(topic: TopicExtra): LessonPicture[] {
  return Object.values(CURRENT_ISSUE_FILMS)
    .filter((f) => f.scene.startsWith(`${topic.slug}-`))
    .map((f, i) => ({
      scene: f.scene,
      alt: f.labelSetup,
      caption: topic.flow[Math.min(i, topic.flow.length - 1)].caption,
      source: "Original storybook plate made for this station",
      license: "Project original art, served from our own origin",
    }));
}

export function lessonVersions(topic: TopicExtra): LessonVersions {
  const cycle = CYCLE_TOPICS.has(topic.topicId);
  const nodes = topic.flow.map((s) => s.title);
  const steps = topic.flow.slice(0, -1).map((s, i) => ({
    from: s.title, to: nodes[i + 1],
    label: `${s.title} leads to ${nodes[i + 1]}`,
    explanation: topic.flow[i + 1].caption,
  }));
  if (cycle) {
    const last = topic.flow[topic.flow.length - 1];
    steps.push({
      from: last.title, to: nodes[0],
      label: `${last.title} leads back to ${nodes[0]}`,
      explanation: topic.flow[0].caption,
    });
  }
  return {
    topicId: topic.topicId,
    short: {
      keyPoint: topic.recap,
      points: [
        ...topic.covers.map((c) => c.label),
        ...topic.flow.map((s) => `${s.title}: ${s.caption}`),
      ],
    },
    full: { paragraphs: [...topic.narration] },
    pictures: picturesFor(topic),
    diagram: { id: `${topic.topicId}:workflow`, title: topic.title, cycle, steps },
  };
}

export const CURRENT_ISSUE_LESSON_VERSIONS: Record<string, LessonVersions> =
  Object.fromEntries(CURRENT_ISSUE_TOPICS.map((t) => [t.topicId, lessonVersions(t)]));
