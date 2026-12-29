/** Clue scenes — one answer-blind plate per question (plates are
 * reused across the topic ladder until unique plates land; see PR
 * Open list). Alt/label text never reveals the answer. */
export type FilmDescription = { scene: string; labelSetup: string; labelSolved: string };
export const FIELD_PLAN_FILMS: Record<string, FilmDescription> = {
  "field-plan:state-problem:name-the-problem": {
    "scene": "state-problem-name-the-problem",
    "labelSetup": "A team stands at a muddy bank with a blank notebook.",
    "labelSolved": "A painted storybook scene for state problem practice."
  },
  "field-plan:state-problem:puddle-slope": {
    "scene": "state-problem-puddle-slope",
    "labelSetup": "A team stares at a puddle below a grassy slope after rain.",
    "labelSolved": "A painted storybook scene for state problem practice."
  },
  "field-plan:state-problem:scope-choice": {
    "scene": "state-problem-scope-choice",
    "labelSetup": "Two teams compare a single muddy gate with flooding across a whole park.",
    "labelSolved": "A painted storybook scene for state problem practice."
  },
  "field-plan:state-problem:defend-mud": {
    "scene": "state-problem-defend-mud",
    "labelSetup": "A pretend judge presses a team on whether mud or water is the real problem.",
    "labelSolved": "A painted storybook scene for state problem practice."
  },
  "field-plan:data:count-first": {
    "scene": "gather-evidence-count-first",
    "labelSetup": "A team stands at a pond with notebooks closed.",
    "labelSolved": "A painted storybook scene for data practice."
  },
  "field-plan:present:use-data": {
    "scene": "gather-evidence-use-data",
    "labelSetup": "Two draft openings sit side by side on a desk.",
    "labelSolved": "A painted storybook scene for present practice."
  },
  "field-plan:gather-evidence:photo-vs-measures": {
    "scene": "gather-evidence-photo-vs-measures",
    "labelSetup": "A team weighs one sunny photo against repeated soil readings.",
    "labelSolved": "A painted storybook scene for gather evidence practice."
  },
  "field-plan:gather-evidence:odd-reading": {
    "scene": "gather-evidence-odd-reading",
    "labelSetup": "A pretend judge spots one soil reading that disagrees with a team's claim.",
    "labelSolved": "A painted storybook scene for gather evidence practice."
  },
  "field-plan:plan:alternatives": {
    "scene": "compare-alternatives-two-sketches",
    "labelSetup": "Two sketches show different fixes for one bank.",
    "labelSolved": "A painted storybook scene for plan practice."
  },
  "field-plan:compare-alternatives:bins-hedge": {
    "scene": "compare-alternatives-bins-hedge",
    "labelSetup": "A team lists bins and a hedge as ways to stop litter reaching a creek.",
    "labelSolved": "A painted storybook scene for compare alternatives practice."
  },
  "field-plan:compare-alternatives:criteria-pick": {
    "scene": "compare-alternatives-criteria-pick",
    "labelSetup": "A team scores a fence, bins, and a hedge on cost, care, and wildlife.",
    "labelSolved": "A painted storybook scene for compare alternatives practice."
  },
  "field-plan:compare-alternatives:cheaper-challenge": {
    "scene": "compare-alternatives-cheaper-challenge",
    "labelSetup": "A pretend judge challenges a team with a cheaper option than their pick.",
    "labelSolved": "A painted storybook scene for compare alternatives practice."
  },
  "field-plan:budget-timeline:add-costs": {
    "scene": "budget-timeline-add-costs",
    "labelSetup": "A team prices plants and mulch for a pretend rain garden.",
    "labelSolved": "A painted storybook scene for budget timeline practice."
  },
  "field-plan:plan:who-pays": {
    "scene": "budget-timeline-who-pays",
    "labelSetup": "A planting plan names no caretaker at all.",
    "labelSolved": "A painted storybook scene for plan practice."
  },
  "field-plan:budget-timeline:buffer-safety": {
    "scene": "budget-timeline-buffer-safety",
    "labelSetup": "Two pretend plans both total 60 coins, but only one keeps a buffer.",
    "labelSolved": "A painted storybook scene for budget timeline practice."
  },
  "field-plan:budget-timeline:budget-cut": {
    "scene": "budget-timeline-budget-cut",
    "labelSetup": "A pretend judge cuts a team's pretend budget from 60 to 45 coins.",
    "labelSolved": "A painted storybook scene for budget timeline practice."
  },
  "field-plan:steps:order": {
    "scene": "team-talk-steps-order",
    "labelSetup": "Three cards lie on a table out of order.",
    "labelSolved": "A painted storybook scene for steps practice."
  },
  "field-plan:present:everyone-speaks": {
    "scene": "team-talk-everyone-speaks",
    "labelSetup": "A rehearsal roster lists one name again and again.",
    "labelSolved": "A painted storybook scene for present practice."
  },
  "field-plan:team-talk:shared-vs-solo": {
    "scene": "team-talk-shared-vs-solo",
    "labelSetup": "A team compares one speaker doing everything with everyone taking a part.",
    "labelSolved": "A painted storybook scene for team talk practice."
  },
  "field-plan:team-talk:absent-member": {
    "scene": "team-talk-absent-member",
    "labelSetup": "A pretend judge asks what happens if the evidence speaker is absent on practice day.",
    "labelSolved": "A painted storybook scene for team talk practice."
  },
  "field-plan:present-clearly:plain-words": {
    "scene": "present-clearly-plain-words",
    "labelSetup": "A team turns a tangled sentence into words everyone can follow.",
    "labelSolved": "A painted storybook scene for present clearly practice."
  },
  "field-plan:present-clearly:chart-and-sentence": {
    "scene": "present-clearly-chart-and-sentence",
    "labelSetup": "A team pairs a three-bar chart with one spoken sentence.",
    "labelSolved": "A painted storybook scene for present clearly practice."
  },
  "field-plan:present-clearly:retell-test": {
    "scene": "present-clearly-retell-test",
    "labelSetup": "Two practice talks are tested by asking a new listener to retell the plan.",
    "labelSolved": "A painted storybook scene for present clearly practice."
  },
  "field-plan:present-clearly:simple-chart": {
    "scene": "present-clearly-simple-chart",
    "labelSetup": "A pretend judge calls a team's chart too simple and asks for proof.",
    "labelSolved": "A painted storybook scene for present clearly practice."
  },
  "field-plan:judge:questions": {
    "scene": "judges-limits-rehearse-answers",
    "labelSetup": "A team rehearses answers the night before judging.",
    "labelSolved": "A painted storybook scene for judge practice."
  },
  "field-plan:judge:limits": {
    "scene": "judges-limits-solves-everything",
    "labelSetup": "A closing slide claims a fix solves everything.",
    "labelSolved": "A painted storybook scene for judge practice."
  },
  "field-plan:judges-limits:guess-vs-admit": {
    "scene": "judges-limits-guess-vs-admit",
    "labelSetup": "A team decides between guessing and admitting a limit to pretend judges.",
    "labelSolved": "A painted storybook scene for judges limits practice."
  },
  "field-plan:judges-limits:hard-constraint": {
    "scene": "judges-limits-hard-constraint",
    "labelSetup": "Pretend judges halve a team's pretend budget and ask for a live revision.",
    "labelSolved": "A painted storybook scene for judges limits practice."
  }
};
export function clueSceneFor(itemId: string) { return FIELD_PLAN_FILMS[itemId] ?? null; }
