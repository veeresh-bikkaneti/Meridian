/** Per-topic workflow step data for the shared animated diagram
 * (owner direction 2026-12-29). Chrome builds the one shared
 * component on #975; this station only prepares its step data:
 * order, label and text equivalent come from the topic flow in
 * topics.ts (single source), motion and the narration paragraph
 * each step follows are authored here. No diagram dependency
 * and no second component in this station; the current diagram
 * keeps working until the shared component lands, then this
 * data switches over to it. */
import { FIELD_PLAN_TOPICS, type TopicExtra } from "./topics.ts";

export interface WorkflowStep {
  order: number; id: string; label: string;
  textEquivalent: string; motion: string;
  narrationParagraph: number;
}

/** Authored motion + narration mapping, keyed by topic, in flow order. */
const FIELD_PLAN_WORKFLOW_MOTION: Record<string, { motion: string; narrationParagraph: number }[]> = {
  "field-plan:state-problem": [
    { motion: "Footprints trace a path around the puddle as the team walks the place.", narrationParagraph: 0 },
    { motion: "Faces of affected people light up one by one beside the puddle.", narrationParagraph: 0 },
    { motion: "A map pin drops on the gate and a clock hand sweeps to the rainy morning.", narrationParagraph: 1 },
    { motion: "An arrow draws from the slope down to the pooled water, linking cause to effect.", narrationParagraph: 1 },
    { motion: "Words assemble left to right into one clear problem sentence under the scene.", narrationParagraph: 2 },
  ],
  "field-plan:gather-evidence": [
    { motion: "A magnifier sweeps the beds and detail callouts pop up where it passes.", narrationParagraph: 0 },
    { motion: "A probe slides into the soil and a number counter climbs to the reading.", narrationParagraph: 0 },
    { motion: "Source cards flip over showing who made each claim and how.", narrationParagraph: 1 },
    { motion: "The probe dips again in both beds; matching readings stack as checkmarks.", narrationParagraph: 1 },
    { motion: "Evidence cards that fit the claim slide into a row; the odd one fades out.", narrationParagraph: 2 },
  ],
  "field-plan:compare-alternatives": [
    { motion: "Fence, bin, and hedge icons rise in a row on the table.", narrationParagraph: 0 },
    { motion: "A plus badge blooms above each option in turn.", narrationParagraph: 0 },
    { motion: "A minus badge drops below each option in turn.", narrationParagraph: 1 },
    { motion: "Criteria scales appear and each option is weighed against the same rules.", narrationParagraph: 1 },
    { motion: "The chosen hedge lifts forward while its trade-off label stays attached and visible.", narrationParagraph: 2 },
  ],
  "field-plan:budget-timeline": [
    { motion: "Price tags flip onto plants, mulch, and tools one by one.", narrationParagraph: 0 },
    { motion: "Numbers add up in a column and the total lands with a bounce.", narrationParagraph: 0 },
    { motion: "Week blocks slide into order along a timeline arrow.", narrationParagraph: 1 },
    { motion: "A spare coin pouch tucks beside the total as the buffer.", narrationParagraph: 1 },
    { motion: "A pretend purse opens and the total fits inside with the buffer still visible.", narrationParagraph: 2 },
  ],
  "field-plan:team-talk": [
    { motion: "Role badges pin onto each teammate in turn; nobody is left blank.", narrationParagraph: 0 },
    { motion: "Speakers line up in speaking order along a path.", narrationParagraph: 0 },
    { motion: "Signpost cards flip up: first, next, finally, as the token passes each one.", narrationParagraph: 1 },
    { motion: "A baton token passes hand to hand, each handoff naming the next speaker.", narrationParagraph: 1 },
    { motion: "All four speakers stand together and one shared message banner unfurls above them.", narrationParagraph: 2 },
  ],
  "field-plan:present-clearly": [
    { motion: "A muddy shoe steps into frame and the problem headline fades in beside it.", narrationParagraph: 0 },
    { motion: "Long words shrink and swap into short plain words on the board.", narrationParagraph: 0 },
    { motion: "A cluttered chart clears into three big bars that grow in sequence.", narrationParagraph: 1 },
    { motion: "A metronome hand steadies and speech bubbles appear at an even pace.", narrationParagraph: 1 },
    { motion: "An open hand extends toward the audience as the closing ask banner rises.", narrationParagraph: 2 },
  ],
  "field-plan:judges-limits": [
    { motion: "A question bubble travels from the judges and the team leans in to listen.", narrationParagraph: 0 },
    { motion: "The answer bubble goes straight back, short and direct, with no detour.", narrationParagraph: 0 },
    { motion: "An honest shrug: an empty test slot is shown openly instead of hidden.", narrationParagraph: 1 },
    { motion: "A next-step arrow draws from the empty slot to a calendar check after frost.", narrationParagraph: 1 },
    { motion: "Shoulders relax, smiles return, and the team stands steady together.", narrationParagraph: 2 },
  ],
};

export function fieldPlanWorkflowSteps(topic: TopicExtra): WorkflowStep[] {
  const authored = FIELD_PLAN_WORKFLOW_MOTION[topic.topicId];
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

export const FIELD_PLAN_WORKFLOW_STEPS: Record<string, WorkflowStep[]> =
  Object.fromEntries(FIELD_PLAN_TOPICS.map((t) => [t.topicId, fieldPlanWorkflowSteps(t)]));
