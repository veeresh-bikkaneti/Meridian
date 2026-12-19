/**
 * Project management board model: a pure projection of the
 * checked-in ledger (stories + tasks) onto board states
 * New/Active/Resolved/Closed with Blocked as a tag. Kanban is
 * stories across columns; the taskboard is the tasks inside a
 * story, each with its own assignee. Agent is a filter, never
 * a swimlane grouping. Nothing here fetches or writes.
 *
 * The ledger JSON is still the source of truth. The migration
 * path is story -> issue (label `story`), task -> sub-issue,
 * owner -> assignee, column -> state label; this module is the
 * mapping that migration must preserve (TD-22.3).
 */
import type { Column, Story, Subtask } from "./kanban-data";
import { compositionBadge, rollupColumn } from "./story-rollup.ts";

export type BoardState = "New" | "Active" | "Resolved" | "Closed";
export const BOARD_STATES: BoardState[] = ["New", "Active", "Resolved", "Closed"];

/** Column labels that read at a glance: state plus plain words. */
export const STATE_LABELS: Record<BoardState, string> = {
  New: "New — backlog",
  Active: "Active — in progress",
  Resolved: "Resolved — in review",
  Closed: "Closed — done",
};

/** Blocked is a tag on an Active card, never a column. */
export function boardStateOf(col: Column): { state: BoardState; blocked: boolean } {
  switch (col) {
    case "Backlog":
      return { state: "New", blocked: false };
    case "Blocked":
      return { state: "Active", blocked: true };
    case "In progress":
      return { state: "Active", blocked: false };
    case "In review":
      return { state: "Resolved", blocked: false };
    case "Done":
      return { state: "Closed", blocked: false };
  }
}

export const WORK_LANES = ["Game", "Journal", "Platform", "Debt", "Docs"] as const;
export type WorkLane = (typeof WORK_LANES)[number];

/** Owner-approved work lanes, derived from story identity. */
export function workLaneOf(story: Pick<Story, "id" | "lane" | "title">): WorkLane {
  const text = `${story.id} ${story.title}`.toLowerCase();
  if (/journal|story|movie|video|narration/.test(text)) return "Journal";
  if (/doc|handover|handbook|readme/.test(text)) return "Docs";
  if (story.lane === "architecture") return "Platform";
  if (/game|detective|geo|map|quiz|play/.test(text)) return "Game";
  if (story.lane === "product") return "Game";
  return "Debt";
}

/**
 * Agent registry, derived from the ledger itself: an agent
 * exists when a claim story (`<agent>-builds` / `-reviews`)
 * names it OR a task owner is a single lowercase token.
 * Renaming or deleting a claim story therefore cannot
 * silently unassign that agent while their tasks remain.
 * Generic or human owners ("agent (prompt 09)", "Veeresh") never mint
 * an agent. A checked-in registry is carded as TD-22.3.
 */
export function agentRegistry(stories: Story[], subtasks: Subtask[] = []): string[] {
  const agents = new Set<string>();
  for (const story of stories) {
    const m = /^([a-z]+)-(?:builds|reviews)$/.exec(story.id);
    if (m) agents.add(m[1]);
  }
  for (const sub of subtasks) {
    const owner = (sub.owner ?? "").trim().toLowerCase();
    if (/^[a-z]+$/.test(owner) && owner !== "unassigned" && owner !== "agent" && owner !== "veeresh") {
      agents.add(owner);
    }
  }
  return [...agents].sort();
}

/** Assignee for a card: registered owner, else unassigned. */
export function assigneeOf(owner: string | null | undefined, registry: string[]): string {
  const key = (owner ?? "").trim().toLowerCase();
  return registry.includes(key) ? key : "unassigned";
}

export interface TaskCard {
  num: string;
  title: string;
  storyNum: string;
  workLane: WorkLane;
  assignee: string;
  state: BoardState;
  blocked: boolean;
  hasPr: boolean;
  closesPr: boolean;
}

export function taskCards(stories: Story[], subtasks: Subtask[]): TaskCard[] {
  const storyById = new Map(stories.map((s) => [s.id, s]));
  const registry = agentRegistry(stories, subtasks);
  return subtasks.map((sub) => {
    const story = storyById.get(sub.story);
    const { state, blocked } = boardStateOf(sub.col);
    return {
      num: sub.num,
      title: sub.title,
      storyNum: story?.num ?? sub.story,
      workLane: story ? workLaneOf(story) : "Debt",
      assignee: assigneeOf(sub.owner, registry),
      state,
      blocked: blocked || Boolean(sub.blockedBy),
      hasPr: sub.prs.length > 0,
      closesPr: sub.prs.some((pr) => pr.role === "closes"),
    };
  });
}

export interface Dashboard {
  total: number;
  byState: Record<BoardState, number>;
  blocked: number;
  unassigned: number;
  /** Cumulative flow snapshot: cards at or past each state. */
  cumulativeFlow: { state: BoardState; count: number }[];
  /** Remaining work for the burndown: everything not Closed. */
  burndownRemaining: number;
  /** Share of started work that reached Closed (cycle proxy). */
  cycleCompletionPct: number;
  /** Share of all work Closed (lead proxy). */
  leadCompletionPct: number;
}

export function dashboard(cards: TaskCard[]): Dashboard {
  const byState: Record<BoardState, number> = { New: 0, Active: 0, Resolved: 0, Closed: 0 };
  for (const card of cards) byState[card.state] += 1;
  const total = cards.length;
  const started = total - byState.New;
  let running = 0;
  const cumulativeFlow = BOARD_STATES.map((state) => {
    running += byState[state];
    return { state, count: running };
  });
  const pct = (n: number, d: number) => (d === 0 ? 0 : Math.round((n / d) * 100));
  return {
    total,
    byState,
    blocked: cards.filter((c) => c.blocked).length,
    unassigned: cards.filter((c) => c.assignee === "unassigned").length,
    cumulativeFlow,
    burndownRemaining: total - byState.Closed,
    cycleCompletionPct: pct(byState.Closed, started),
    leadCompletionPct: pct(byState.Closed, total),
  };
}

export const WIP_LIMITS: Partial<Record<BoardState, number>> = { Active: 4, Resolved: 3 };

export interface MoveVerdict {
  allowed: boolean;
  rule: string;
}

/**
 * Board rules, enforced identically in the UI move checker and the
 * board-rules workflow: claim before Active, WIP limits per agent,
 * review gate before Resolved, auto-close only via a closing PR.
 */
export function evaluateMove(
  card: TaskCard,
  to: BoardState,
  cards: TaskCard[],
): MoveVerdict {
  if (to === card.state) return { allowed: true, rule: "no-op move" };
  if (to === "Active" && card.assignee === "unassigned") {
    return { allowed: false, rule: "claim-before-build: an assignee is required for Active" };
  }
  const limit = WIP_LIMITS[to];
  if (limit !== undefined) {
    const inState = cards.filter((c) => c.assignee === card.assignee && c.state === to).length;
    if (inState >= limit) {
      return { allowed: false, rule: `WIP limit: ${card.assignee} already has ${limit} ${to} cards` };
    }
  }
  if (to === "Resolved" && !card.hasPr) {
    return { allowed: false, rule: "review gate: Resolved needs a linked pull request" };
  }
  if (to === "Closed" && !card.closesPr) {
    return { allowed: false, rule: "auto-close: Closed only via a merged closing pull request" };
  }
  return { allowed: true, rule: "allowed" };
}

/** Reconcile the projection against the ledger it came from. */
export function reconcile(
  stories: Story[],
  subtasks: Subtask[],
  cards: TaskCard[],
): {
  stories: number;
  tasks: number;
  projected: number;
  lost: string[];
  duplicates: string[];
  orphans: string[];
} {
  const projected = new Set(cards.map((c) => c.num));
  const seen = new Set<string>();
  const duplicates: string[] = [];
  for (const sub of subtasks) {
    if (seen.has(sub.num) && !duplicates.includes(sub.num)) duplicates.push(sub.num);
    seen.add(sub.num);
  }
  const storyIds = new Set(stories.map((s) => s.id));
  const listed = new Set(stories.flatMap((s) => s.subtasks));
  const orphans = subtasks
    .filter((s) => !storyIds.has(s.story) || !listed.has(s.id))
    .map((s) => s.num);
  return {
    stories: stories.length,
    tasks: subtasks.length,
    projected: cards.length,
    lost: subtasks.filter((s) => !projected.has(s.num)).map((s) => s.num),
    duplicates,
    orphans,
  };
}

export interface StoryCard {
  id: string;
  lane: Story["lane"];
  num: string;
  title: string;
  workLane: WorkLane;
  state: BoardState;
  blocked: boolean;
  /** Distinct task assignees, first-seen order — shown on the card. */
  assignees: string[];
  tasks: TaskCard[];
  done: number;
  total: number;
  /** e.g. "2 Done · 1 Blocked"; "no tasks" when empty. */
  composition: string;
}

/** Every story, in ledger order, with its tasks and assignees. */
export function storyCards(stories: Story[], subtasks: Subtask[]): StoryCard[] {
  const byId = new Map(subtasks.map((s) => [s.id, s]));
  const tasks = new Map(taskCards(stories, subtasks).map((t) => [t.num, t]));
  return stories.map((story) => {
    const subs = story.subtasks
      .map((id) => byId.get(id))
      .filter((s): s is Subtask => Boolean(s));
    // A blockedBy note is remaining blocked work even when the
    // filed column says otherwise: it counts in the rollup and
    // the composition, so a Closed story never carries the flag.
    const effective = subs.map((s) => (s.blockedBy ? "Blocked" : s.col));
    const { state, blocked } = boardStateOf(rollupColumn(effective));
    const storyTasks = subs
      .map((s) => tasks.get(s.num))
      .filter((t): t is TaskCard => Boolean(t));
    const assignees = [...new Set(storyTasks.map((t) => t.assignee))];
    return {
      id: story.id,
      lane: story.lane,
      num: story.num,
      title: story.title,
      workLane: workLaneOf(story),
      state,
      blocked: blocked || storyTasks.some((t) => t.blocked),
      // Assignee on every card: an empty story is unassigned,
      // visible to the unassigned filter, never blank.
      assignees: assignees.length > 0 ? assignees : ["unassigned"],
      tasks: storyTasks,
      done: subs.filter((s) => s.col === "Done").length,
      total: subs.length,
      composition: compositionBadge(effective),
    };
  });
}

export type StateFilter = "all" | BoardState | "Blocked";

/**
 * The two board filters. State picks a column (or Blocked-tagged
 * stories); agent picks stories that agent has a task in. The
 * default, all/all, is every story with no grouping by agent.
 */
export function filterStories(
  cards: StoryCard[],
  state: StateFilter,
  agent: string,
): StoryCard[] {
  return cards.filter(
    (card) =>
      (state === "all" || (state === "Blocked" ? card.blocked : card.state === state)) &&
      (agent === "all" || card.assignees.includes(agent)),
  );
}

export interface StoryDashboard {
  total: number;
  byState: Record<BoardState, number>;
  /** Stories delivered: every task Done, story Closed. */
  delivered: number;
  /** Stories remaining to product delivered. */
  remaining: number;
  /** Story progression: delivered share of all stories. */
  progressionPct: number;
  blocked: number;
}

export function storyDashboard(cards: StoryCard[]): StoryDashboard {
  const byState: Record<BoardState, number> = { New: 0, Active: 0, Resolved: 0, Closed: 0 };
  for (const card of cards) byState[card.state] += 1;
  const total = cards.length;
  return {
    total,
    byState,
    delivered: byState.Closed,
    remaining: total - byState.Closed,
    progressionPct: total === 0 ? 0 : Math.round((byState.Closed / total) * 100),
    blocked: cards.filter((c) => c.blocked).length,
  };
}
