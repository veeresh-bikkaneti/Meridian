/**
 * Azure board model (phase 1): a pure projection of the checked-in
 * ledger (stories + subtasks) onto Azure DevOps board policies —
 * states New/Active/Resolved/Closed with Blocked as a tag, seat
 * swimlanes, work lanes, dashboard metrics and move rules.
 *
 * Honest data model: the ledger JSON is still the source of truth
 * in phase 1. The migration path is story -> issue (label `story`),
 * subtask -> sub-issue, owner -> assignee seat, column -> state
 * label; this module is the mapping that migration must preserve,
 * pinned by azure-board.test.ts. Nothing here fetches or writes.
 */
import type { Column, Story, Subtask } from "./kanban-data";

export type AzureState = "New" | "Active" | "Resolved" | "Closed";
export const AZURE_STATES: AzureState[] = ["New", "Active", "Resolved", "Closed"];

/** Blocked is a tag on an Active card, never a column. */
export function azureStateOf(col: Column): { state: AzureState; blocked: boolean } {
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

export type Seat = string;

/**
 * Seat registry, derived from the ledger itself: a seat exists
 * when a claim story (`<seat>-builds` / `<seat>-reviews`) names
 * it. Owner-approved agents with no claim story yet get their
 * lane the moment they claim; a checked-in registry is carded
 * as follow-up TD-22.3. Generic owners never mint a lane.
 */
export function seatRegistry(stories: Story[]): string[] {
  const seats = new Set<string>();
  for (const story of stories) {
    const m = /^([a-z]+)-(?:builds|reviews)$/.exec(story.id);
    if (m) seats.add(m[1]);
  }
  return [...seats].sort();
}

/** Seat swimlane for a card: registered owner, else unassigned. */
export function seatOf(owner: string | null | undefined, registry: string[]): Seat {
  const key = (owner ?? "").trim().toLowerCase();
  return registry.includes(key) ? key : "unassigned";
}

export interface AzureCard {
  num: string;
  title: string;
  storyNum: string;
  workLane: WorkLane;
  seat: Seat;
  state: AzureState;
  blocked: boolean;
  hasPr: boolean;
  closesPr: boolean;
}

export function azureCards(stories: Story[], subtasks: Subtask[]): AzureCard[] {
  const storyById = new Map(stories.map((s) => [s.id, s]));
  const registry = seatRegistry(stories);
  return subtasks.map((sub) => {
    const story = storyById.get(sub.story);
    const { state, blocked } = azureStateOf(sub.col);
    return {
      num: sub.num,
      title: sub.title,
      storyNum: story?.num ?? sub.story,
      workLane: story ? workLaneOf(story) : "Debt",
      seat: seatOf(sub.owner, registry),
      state,
      blocked: blocked || Boolean(sub.blockedBy),
      hasPr: sub.prs.length > 0,
      closesPr: sub.prs.some((pr) => pr.role === "closes"),
    };
  });
}

/** Seat swimlanes x Azure states; registry seats + unassigned. */
export function taskboard(
  cards: AzureCard[],
  registry: string[],
): Map<Seat, Map<AzureState, AzureCard[]>> {
  const board = new Map<Seat, Map<AzureState, AzureCard[]>>();
  for (const seat of [...registry, "unassigned"]) {
    board.set(seat, new Map(AZURE_STATES.map((s) => [s, []])));
  }
  for (const card of cards) board.get(card.seat)?.get(card.state)?.push(card);
  return board;
}

export interface Dashboard {
  total: number;
  byState: Record<AzureState, number>;
  blocked: number;
  unassigned: number;
  /** Cumulative flow snapshot: cards at or past each state. */
  cumulativeFlow: { state: AzureState; count: number }[];
  /** Remaining work for the burndown: everything not Closed. */
  burndownRemaining: number;
  /** Share of started work that reached Closed (cycle proxy). */
  cycleCompletionPct: number;
  /** Share of all work Closed (lead proxy). */
  leadCompletionPct: number;
}

export function dashboard(cards: AzureCard[]): Dashboard {
  const byState: Record<AzureState, number> = { New: 0, Active: 0, Resolved: 0, Closed: 0 };
  for (const card of cards) byState[card.state] += 1;
  const total = cards.length;
  const started = total - byState.New;
  let running = 0;
  const cumulativeFlow = AZURE_STATES.map((state) => {
    running += byState[state];
    return { state, count: running };
  });
  const pct = (n: number, d: number) => (d === 0 ? 0 : Math.round((n / d) * 100));
  return {
    total,
    byState,
    blocked: cards.filter((c) => c.blocked).length,
    unassigned: cards.filter((c) => c.seat === "unassigned").length,
    cumulativeFlow,
    burndownRemaining: total - byState.Closed,
    cycleCompletionPct: pct(byState.Closed, started),
    leadCompletionPct: pct(byState.Closed, total),
  };
}

export const WIP_LIMITS: Partial<Record<AzureState, number>> = { Active: 4, Resolved: 3 };

export interface MoveVerdict {
  allowed: boolean;
  rule: string;
}

/**
 * Board rules, enforced identically in the UI move checker and the
 * board-rules workflow: claim before Active, WIP limits per seat,
 * review gate before Resolved, auto-close only via a closing PR.
 */
export function evaluateMove(
  card: AzureCard,
  to: AzureState,
  cards: AzureCard[],
): MoveVerdict {
  if (to === card.state) return { allowed: true, rule: "no-op move" };
  if (to === "Active" && card.seat === "unassigned") {
    return { allowed: false, rule: "claim-before-build: an owner seat is required for Active" };
  }
  const limit = WIP_LIMITS[to];
  if (limit !== undefined) {
    const inState = cards.filter((c) => c.seat === card.seat && c.state === to).length;
    if (inState >= limit) {
      return { allowed: false, rule: `WIP limit: ${card.seat} already has ${limit} ${to} cards` };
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
  cards: AzureCard[],
): { stories: number; tasks: number; projected: number; lost: string[] } {
  const projected = new Set(cards.map((c) => c.num));
  return {
    stories: stories.length,
    tasks: subtasks.length,
    projected: cards.length,
    lost: subtasks.filter((s) => !projected.has(s.num)).map((s) => s.num),
  };
}
