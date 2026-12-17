/**
 * Read-only desk over the live board. Seat counts come from the
 * same cards the lanes render. GitHub stays the source of truth.
 */
import type { Column, PullInfo } from "./kanban-data.ts";
import { commentIsTrusted, foldSeatName } from "./kanban-status.ts";

export const DAY_MS = 24 * 60 * 60 * 1000;
export const WEEK_MS = 7 * DAY_MS;
export const STALE_AFTER_MS = DAY_MS;
export const DESK_LIST_CAP = 8;

export type CiState = "green" | "red" | "running" | "unknown";
export type DeskFilter = "all" | "building" | "reviewing" | "blocked" | "done";

export interface ReviewVerdict {
  pr: number;
  kind: "APPROVE" | "REQUEST CHANGES";
  head: string;
  seat: string;
  updated: string;
  commentId: number;
}

export interface VerdictComment {
  id: number;
  body: string;
  updatedAt: string;
  login: string;
  association: string;
  issueNumber: number;
}

export interface WorkflowRun {
  name: string;
  branch: string;
  sha: string;
  status: string;
  conclusion: string | null;
  htmlUrl: string;
  updatedAt: string;
}

export interface DeskCard {
  id: string;
  seatLabel: string;
  seatKey: string;
  col: Column;
}

export interface CardFace {
  owner: string;
  reporter: string | null;
  reviewer: string | null;
  draft: boolean;
  ci: CiState;
  updatedLabel: string | null;
  stale: boolean;
  blocker: string | null;
}

export interface FaceInput {
  num: string | null;
  col: Column;
  columnFrom?: "github" | "seat";
  seat?: string;
  owner?: string;
  note?: string;
  blockedBy?: string | null;
  reporter?: string | null;
  prs: readonly { number: number }[];
}

const RUNNING = new Set(["queued", "in_progress", "waiting", "pending", "requested"]);
const RED = new Set(["failure", "timed_out", "cancelled"]);
const GREEN = new Set(["success", "skipped", "neutral"]);

export function columnMatchesState(col: Column, state: DeskFilter): boolean {
  if (state === "all") return true;
  if (state === "building") return col === "In progress";
  if (state === "reviewing") return col === "In review";
  if (state === "blocked") return col === "Blocked";
  return col === "Done";
}

export function acceptSeat(seatKey: string, seatFilter: string): boolean {
  return seatFilter === "all" || seatFilter === seatKey;
}

export function parseReviewVerdicts(comments: readonly VerdictComment[]): ReviewVerdict[] {
  const out: ReviewVerdict[] = [];
  for (const comment of comments) {
    if (!commentIsTrusted(comment)) continue;
    if (!Number.isInteger(comment.issueNumber) || comment.issueNumber <= 0) continue;
    const line = /^\s*\[review\]\s+(APPROVE|REQUEST CHANGES)\b/i.exec(comment.body);
    if (!line) continue;
    const kind = line[1].toUpperCase() === "APPROVE" ? "APPROVE" : "REQUEST CHANGES";
    const head = /\bhead\s+([0-9a-f]{7,40})\b/i.exec(comment.body)?.[1] ?? "";
    const seatRaw = /\b([A-Za-z][A-Za-z0-9_-]{0,39})\s+seat\b/.exec(comment.body)?.[1] ?? "";
    const seat = foldSeatName(seatRaw).trim() || "unnamed";
    out.push({
      pr: comment.issueNumber,
      kind,
      head,
      seat,
      updated: comment.updatedAt,
      commentId: comment.id,
    });
  }
  return out;
}

export function latestVerdictByPr(verdicts: readonly ReviewVerdict[]): Map<number, ReviewVerdict> {
  const out = new Map<number, ReviewVerdict>();
  for (const verdict of verdicts) {
    const prev = out.get(verdict.pr);
    if (!prev || verdictIsNewer(verdict, prev)) out.set(verdict.pr, verdict);
  }
  return out;
}

function verdictIsNewer(next: ReviewVerdict, prev: ReviewVerdict): boolean {
  const delta = Date.parse(next.updated) - Date.parse(prev.updated);
  if (delta !== 0) return delta > 0;
  return next.commentId > prev.commentId;
}

export function parseWorkflowRuns(payload: unknown): WorkflowRun[] {
  if (!payload || typeof payload !== "object") return [];
  const runs = (payload as { workflow_runs?: unknown }).workflow_runs;
  if (!Array.isArray(runs)) return [];
  const out: WorkflowRun[] = [];
  for (const row of runs) {
    if (!row || typeof row !== "object") continue;
    const o = row as Record<string, unknown>;
    if (typeof o.head_sha !== "string" || typeof o.updated_at !== "string") continue;
    out.push({
      name: typeof o.name === "string" && o.name.length > 0 ? o.name : "workflow",
      branch: typeof o.head_branch === "string" ? o.head_branch : "",
      sha: o.head_sha,
      status: typeof o.status === "string" ? o.status : "unknown",
      conclusion: typeof o.conclusion === "string" ? o.conclusion : null,
      htmlUrl: typeof o.html_url === "string" ? o.html_url : "",
      updatedAt: o.updated_at,
    });
  }
  return out;
}

export function shaMatches(recorded: string, current: string): boolean {
  if (!recorded || !current) return false;
  return current.startsWith(recorded) || recorded.startsWith(current);
}

export function ciForSha(runs: readonly WorkflowRun[], sha: string | undefined): CiState {
  if (!sha) return "unknown";
  const mine = runs.filter((run) => shaMatches(run.sha, sha));
  if (mine.length === 0) return "unknown";
  if (mine.some((run) => RUNNING.has(run.status))) return "running";
  if (mine.some((run) => run.conclusion !== null && RED.has(run.conclusion))) return "red";
  if (mine.every((run) => run.conclusion !== null && GREEN.has(run.conclusion))) return "green";
  return "unknown";
}

export function worstCi(states: readonly CiState[]): CiState {
  if (states.some((state) => state === "red")) return "red";
  if (states.some((state) => state === "running")) return "running";
  if (states.some((state) => state === "unknown") || states.length === 0) return "unknown";
  return "green";
}

export function verdictIsStale(verdict: ReviewVerdict, info: PullInfo | undefined): boolean {
  if (!info?.headSha || !verdict.head) return true;
  return !shaMatches(verdict.head, info.headSha);
}

export interface MainAlert {
  workflow: string;
  url: string;
  sha: string;
  updatedSince: { number: number; title: string }[];
}

export function mainAlert(
  runs: readonly WorkflowRun[],
  pulls: ReadonlyMap<number, PullInfo>,
): MainAlert | null {
  const mainRuns = runs.filter((run) => run.branch === "main");
  if (mainRuns.length === 0) return null;
  const latest = [...mainRuns].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))[0];
  if (latest.conclusion !== "failure" && latest.conclusion !== "timed_out") return null;
  const at = Date.parse(latest.updatedAt);
  const updatedSince: { number: number; title: string; at: number }[] = [];
  for (const [number, info] of pulls) {
    if (info.state !== "open" || !info.updatedAt) continue;
    const updated = Date.parse(info.updatedAt);
    if (!Number.isFinite(updated) || updated <= at) continue;
    updatedSince.push({ number, title: info.title ?? `#${number}`, at: updated });
  }
  updatedSince.sort((a, b) => b.at - a.at);
  return {
    workflow: latest.name,
    url: latest.htmlUrl,
    sha: latest.sha.slice(0, 7),
    updatedSince: updatedSince.slice(0, DESK_LIST_CAP).map(({ number, title }) => ({ number, title })),
  };
}

export function nudgeDraftColumns<
  T extends { col: Column; columnFrom?: "github" | "seat"; prs: readonly { number: number }[] },
>(
  items: readonly T[],
  pulls: ReadonlyMap<number, PullInfo>,
  verdicts: ReadonlyMap<number, ReviewVerdict>,
): T[] {
  return items.map((item) => {
    if (item.columnFrom === "seat" || item.col !== "In progress") return item;
    const open = item.prs
      .map((pr) => pulls.get(pr.number))
      .filter((info): info is PullInfo => info !== undefined && info.state === "open");
    if (open.length === 0 || open.some((info) => !info.draft)) return item;
    const reviewed = item.prs.some((pr) => {
      const info = pulls.get(pr.number);
      return Boolean(info && info.state === "open" && info.draft && verdicts.has(pr.number));
    });
    if (!reviewed) return item;
    return { ...item, col: "In review" as Column };
  });
}

export function blockerLine(
  col: Column,
  note: string | undefined,
  infos: readonly PullInfo[],
  ci: CiState,
  blockedBy?: string | null,
): string | null {
  if (col !== "Blocked") return null;
  const parts: string[] = [];
  if (blockedBy && blockedBy.trim()) parts.push(blockedBy.trim());
  if (note && note !== "not verified live" && note.trim()) parts.push(note.trim());
  if (infos.some((info) => info.mergeableState === "dirty")) parts.push("conflicts with main");
  if (infos.some((info) => info.mergeableState === "behind")) parts.push("behind main");
  if (ci === "red" || infos.some((info) => info.mergeableState === "unstable")) parts.push("CI red");
  if (parts.length === 0) parts.push("blocked");
  return parts.join("; ").slice(0, 160);
}

export function cardFace(
  input: FaceInput,
  live: {
    pulls: ReadonlyMap<number, PullInfo>;
    verdicts: ReadonlyMap<number, ReviewVerdict>;
    runs: readonly WorkflowRun[];
    now: number;
  },
): CardFace {
  const infos = input.prs
    .map((pr) => live.pulls.get(pr.number))
    .filter((info): info is PullInfo => Boolean(info));
  const open = infos.filter((info) => info.state === "open");
  const verdict = input.prs.map((pr) => live.verdicts.get(pr.number)).find((row) => Boolean(row));
  const ci = worstCi(open.map((info) => ciForSha(live.runs, info.headSha)));
  const times = open.map((info) => info.updatedAt).filter((value): value is string => Boolean(value));
  const updated = latestIso(times);
  const stale =
    open.length > 0 &&
    updated !== null &&
    Number.isFinite(Date.parse(updated)) &&
    live.now - Date.parse(updated) > STALE_AFTER_MS;
  const owner =
    input.owner && input.owner !== "unassigned" ? input.owner : input.seat?.trim() || "unassigned";
  return {
    owner,
    reporter: input.reporter ?? null,
    reviewer: open.length === 0 ? null : verdict?.seat || "nobody yet",
    draft: open.some((info) => info.draft),
    ci,
    updatedLabel: updated ? updated.slice(0, 10) : null,
    stale,
    blocker: blockerLine(input.col, input.note, infos, ci, input.blockedBy),
  };
}

function latestIso(values: readonly string[]): string | null {
  let best: string | null = null;
  let bestMs = -Infinity;
  for (const value of values) {
    const ms = Date.parse(value);
    if (!Number.isFinite(ms) || ms <= bestMs) continue;
    bestMs = ms;
    best = value;
  }
  return best;
}

export interface SeatCount {
  seat: string;
  building: number;
  reviewing: number;
  blocked: number;
  done: number;
  queued: number;
}

export function seatCounts(cards: readonly Pick<DeskCard, "seatLabel" | "col">[]): SeatCount[] {
  const rows = new Map<string, SeatCount>();
  for (const card of cards) {
    const seat = card.seatLabel || "Default";
    const row = rows.get(seat) ?? { seat, building: 0, reviewing: 0, blocked: 0, done: 0, queued: 0 };
    if (card.col === "In progress") row.building += 1;
    else if (card.col === "In review") row.reviewing += 1;
    else if (card.col === "Blocked") row.blocked += 1;
    else if (card.col === "Done") row.done += 1;
    else row.queued += 1;
    rows.set(seat, row);
  }
  return [...rows.values()].sort((a, b) => {
    if (a.seat === "Default") return -1;
    if (b.seat === "Default") return 1;
    return a.seat.localeCompare(b.seat);
  });
}

export function countStates(cards: readonly Pick<DeskCard, "col">[]): Record<DeskFilter, number> {
  const counts: Record<DeskFilter, number> = {
    all: cards.length,
    building: 0,
    reviewing: 0,
    blocked: 0,
    done: 0,
  };
  for (const card of cards) {
    if (card.col === "In progress") counts.building += 1;
    else if (card.col === "In review") counts.reviewing += 1;
    else if (card.col === "Blocked") counts.blocked += 1;
    else if (card.col === "Done") counts.done += 1;
  }
  return counts;
}

export interface VerdictRow {
  pr: number;
  kind: ReviewVerdict["kind"];
  head: string;
  seat: string;
  stale: boolean;
}

export interface DeskModel {
  alert: MainAlert | null;
  seats: SeatCount[];
  reviewerOwed: { number: number; title: string }[];
  verdicts: VerdictRow[];
  blocked: { number: number; reason: string }[];
  doneToday: number;
  doneWeek: number;
  storyDone: number;
  storyTotal: number;
  stale: { number: number; title: string }[];
  runsUnavailable: boolean;
  stateCounts: Record<DeskFilter, number>;
}

export function buildDesk(input: {
  cards: readonly DeskCard[];
  pulls: ReadonlyMap<number, PullInfo>;
  verdicts: ReadonlyMap<number, ReviewVerdict>;
  runs: readonly WorkflowRun[];
  now: number;
  storyDone: number;
  storyTotal: number;
  runsUnavailable: boolean;
}): DeskModel {
  const owed: { number: number; title: string; at: number }[] = [];
  const blocked: { number: number; reason: string }[] = [];
  const stale: { number: number; title: string; at: number }[] = [];
  let doneToday = 0;
  let doneWeek = 0;
  const today = new Date(input.now).toISOString().slice(0, 10);
  const weekStart = input.now - WEEK_MS;
  for (const [number, info] of input.pulls) {
    if (info.merged && info.mergedAt) {
      const at = Date.parse(info.mergedAt);
      if (Number.isFinite(at) && at >= weekStart && at <= input.now) doneWeek += 1;
      if (info.mergedAt.slice(0, 10) === today) doneToday += 1;
    }
    if (info.state !== "open") continue;
    const title = info.title ?? `#${number}`;
    if (!input.verdicts.has(number)) {
      owed.push({ number, title, at: Date.parse(info.updatedAt ?? "") || 0 });
    }
    const ci = ciForSha(input.runs, info.headSha);
    const reason = openBlocker(info, ci);
    if (reason) blocked.push({ number, reason });
    if (info.updatedAt && input.now - Date.parse(info.updatedAt) > STALE_AFTER_MS) {
      stale.push({ number, title, at: Date.parse(info.updatedAt) });
    }
  }
  owed.sort((a, b) => a.at - b.at);
  stale.sort((a, b) => a.at - b.at);
  const verdicts: VerdictRow[] = [...input.verdicts.values()]
    .sort((a, b) => Date.parse(b.updated) - Date.parse(a.updated))
    .slice(0, DESK_LIST_CAP)
    .map((verdict) => ({
      pr: verdict.pr,
      kind: verdict.kind,
      head: verdict.head || "unknown head",
      seat: verdict.seat,
      stale: verdictIsStale(verdict, input.pulls.get(verdict.pr)),
    }));
  return {
    alert: mainAlert(input.runs, input.pulls),
    seats: seatCounts(input.cards),
    reviewerOwed: owed.slice(0, DESK_LIST_CAP).map(({ number, title }) => ({ number, title })),
    verdicts,
    blocked: blocked.slice(0, DESK_LIST_CAP),
    doneToday,
    doneWeek,
    storyDone: input.storyDone,
    storyTotal: input.storyTotal,
    stale: stale.slice(0, DESK_LIST_CAP).map(({ number, title }) => ({ number, title })),
    runsUnavailable: input.runsUnavailable,
    stateCounts: countStates(input.cards),
  };
}

function openBlocker(info: PullInfo, ci: CiState): string | null {
  const parts: string[] = [];
  if (info.mergeableState === "dirty") parts.push("conflicts with main");
  if (info.mergeableState === "behind") parts.push("behind main");
  if (info.mergeableState === "unstable" || ci === "red") parts.push("CI red");
  if (parts.length === 0) return null;
  return parts.join("; ");
}

export function visibleCards(
  cards: readonly DeskCard[],
  seatFilter: string,
  stateFilter: DeskFilter,
): DeskCard[] {
  return cards.filter(
    (card) => acceptSeat(card.seatKey, seatFilter) && columnMatchesState(card.col, stateFilter),
  );
}

export function assembleDeskCards(input: {
  live: boolean;
  stories: readonly { id: string; col: Column }[];
  subs: readonly { id: string; seat?: string; col: Column }[];
  extras: readonly { id: string; seat?: string; col: Column; lane: string }[];
  lane: string;
  only: readonly { num: string; seat: string; col: Column }[];
  bugs: readonly { id: string; col: Column; lane: string }[];
}): DeskCard[] {
  if (!input.live) return [];
  const cards: DeskCard[] = [];
  for (const story of input.stories) {
    cards.push({ id: story.id, seatLabel: "Default", seatKey: "", col: story.col });
  }
  for (const sub of input.subs) {
    const seat = sub.seat?.trim() || "";
    cards.push({
      id: sub.id,
      seatLabel: seat || "Default",
      seatKey: seat.toLowerCase(),
      col: sub.col,
    });
  }
  for (const item of input.extras) {
    if (input.lane !== "all" && item.lane !== input.lane) continue;
    const seat = item.seat?.trim() || "";
    cards.push({
      id: item.id,
      seatLabel: seat || "Default",
      seatKey: seat.toLowerCase(),
      col: item.col,
    });
  }
  for (const card of input.only) {
    cards.push({
      id: card.num,
      seatLabel: card.seat,
      seatKey: card.seat.trim().toLowerCase(),
      col: card.col,
    });
  }
  for (const bug of input.bugs) {
    if (input.lane !== "all" && bug.lane !== input.lane) continue;
    cards.push({ id: bug.id, seatLabel: "Default", seatKey: "", col: bug.col });
  }
  return cards;
}
