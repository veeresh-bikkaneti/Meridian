/** Per-topic workflow step data for the shared animated diagram
 * (owner direction 2026-12-29). Chrome builds the one shared
 * component on #975; this station only prepares its step data:
 * order, label and text equivalent come from the topic flow in
 * topics.ts (single source), motion and the narration paragraph
 * each step follows are authored here. No diagram dependency
 * and no second component in this station; the current diagram
 * keeps working until the shared component lands, then this
 * data switches over to it. */
import { CURRENT_ISSUE_TOPICS, type TopicExtra } from "./topics.ts";

export interface WorkflowStep {
  order: number; id: string; label: string;
  textEquivalent: string; motion: string;
  narrationParagraph: number;
}

/** Authored motion + narration mapping, keyed by topic, in flow order. */
const CURRENT_ISSUE_WORKFLOW_MOTION: Record<string, { motion: string; narrationParagraph: number }[]> = {
  "current-issue:healthy-soil": [
    { motion: "A green shoot rises and leaves unfurl; a token drops from the leaves toward the soil line.", narrationParagraph: 0 },
    { motion: "Leaf bits sink and darken into organic matter as the connector fills downward.", narrationParagraph: 0 },
    { motion: "Soil particles gather into soft crumbs, leaving visible air gaps between them.", narrationParagraph: 1 },
    { motion: "Rain drops fall, soak into the crumbs, and blue water fills the lower gaps while air bubbles remain above.", narrationParagraph: 1 },
    { motion: "Roots branch downward through the crumbs toward the stored water; the token rests at the root tips.", narrationParagraph: 2 },
  ],
  "current-issue:living-soil": [
    { motion: "Leaves flutter down and settle in a layer on the soil surface.", narrationParagraph: 0 },
    { motion: "A worm pulls a leaf bit into its tunnel, dragging the token underground with it.", narrationParagraph: 0 },
    { motion: "White fungal threads spread outward from the leaf bit, branching like roots.", narrationParagraph: 1 },
    { motion: "Microbe dots swarm the bits and shrink them into dark specks of plant food.", narrationParagraph: 1 },
    { motion: "Food specks travel up the fungal threads into the roots; leaves above brighten.", narrationParagraph: 2 },
  ],
  "current-issue:water-nutrients-runoff": [
    { motion: "Rain streaks fall across the whole field; a droplet token forms at the top of the slope.", narrationParagraph: 0 },
    { motion: "The path forks: on covered soil the droplet sinks in, on bare soil it slides across the surface.", narrationParagraph: 0 },
    { motion: "The sliding droplet speeds downhill, picking up brown soil and nutrient dots as it grows muddy.", narrationParagraph: 1 },
    { motion: "A grass buffer strip rises in its path; mud dots drop out and water slows and sinks.", narrationParagraph: 1 },
    { motion: "A clear stream flows at the bottom with only a few specks left; the token settles in clean water.", narrationParagraph: 2 },
  ],
  "current-issue:soil-principles": [
    { motion: "Plants and mulch spread across the surface until no bare soil shows.", narrationParagraph: 0 },
    { motion: "Living roots grow down and pulse food dots to microbes around them.", narrationParagraph: 0 },
    { motion: "A plow icon fades out; crumbs and worm tunnels stay whole and connected.", narrationParagraph: 1 },
    { motion: "Different plant shapes and root depths appear side by side, filling different spaces.", narrationParagraph: 1 },
    { motion: "Crumbs, roots, and water level all rise together; the token completes the loop to the cover.", narrationParagraph: 2 },
  ],
  "current-issue:cover-crops-tillage": [
    { motion: "Harvested stalks fade, leaving open ground under a pale sky.", narrationParagraph: 0 },
    { motion: "Cover seeds scatter and sprout in rows across the empty field.", narrationParagraph: 0 },
    { motion: "Roots knit downward and hold soil clumps while rain splashes off the leaves.", narrationParagraph: 1 },
    { motion: "Cover leaves shade the ground; small weed sprouts shrink in the shadow.", narrationParagraph: 1 },
    { motion: "A planter slot opens through the cover residue and the next crop sprouts with soil undisturbed around it.", narrationParagraph: 2 },
  ],
  "current-issue:stewardship-plan": [
    { motion: "A goal flag plants on the farm map and a soft ring highlights the whole farm.", narrationParagraph: 0 },
    { motion: "Creek, hill, and flat fields draw themselves onto the map in sequence.", narrationParagraph: 0 },
    { motion: "Practice icons slide to their matching places: grass to the creek edge, cover to flat fields.", narrationParagraph: 1 },
    { motion: "A balance scale tips between gains and costs, then settles level.", narrationParagraph: 1 },
    { motion: "A checkmark sweep crosses the map and one practice icon adjusts position; the token returns to the goal flag.", narrationParagraph: 2 },
  ],
  "current-issue:test-measure-improve": [
    { motion: "Scoop markers pop up across the field and pour into one mixing bucket.", narrationParagraph: 0 },
    { motion: "The mixed sample travels to a test vial; nutrient bars rise inside it.", narrationParagraph: 0 },
    { motion: "Bars settle at low, enough, and too-much marks with labels lighting in turn.", narrationParagraph: 1 },
    { motion: "Only the low bar gets a top-up; the others stay untouched.", narrationParagraph: 1 },
    { motion: "A second vial appears beside the first and its bars compare, showing the change over time.", narrationParagraph: 2 },
  ],
};

export function currentIssueWorkflowSteps(topic: TopicExtra): WorkflowStep[] {
  const authored = CURRENT_ISSUE_WORKFLOW_MOTION[topic.topicId];
  if (!authored || authored.length !== topic.flow.length) {
    throw new Error(`workflow step data missing for ${topic.topicId}`);
  }
  return topic.flow.map((step, index) => ({
    order: index + 1,
    id: `${topic.topicId}:step-${index + 1}`,
    label: step.title,
    textEquivalent: step.caption,
    motion: authored[index].motion,
    narrationParagraph: authored[index].narrationParagraph,
  }));
}

export const CURRENT_ISSUE_WORKFLOW_STEPS: Record<string, WorkflowStep[]> =
  Object.fromEntries(CURRENT_ISSUE_TOPICS.map((t) => [t.topicId, currentIssueWorkflowSteps(t)]));
