/**
 * Read-only desk over the live board. Seat counts come from the
 * same cards the lanes render. GitHub stays the source of truth.
 */
import type { Column, PullInfo } from "./kanban-data.ts";
import { commentIsTrusted, isSeatKey, seatKeyOf, seatLabelOf, stripQuotedText } from "./kanban-status.ts";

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
  /** GitHub login on the comment. The claimed seat is not the author. */
  reporter: string;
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
  prs: readonly number[];
  /** False for a subtask with no seat: counted, but only
   * reachable inside its story, never as a lane card. */
  visible?: boolean;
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

export function parseReviewVerdicts(comments: readonly VerdictComment[], now = Date.now()): ReviewVerdict[] {
  const out: ReviewVerdict[] = [];
  for (const comment of comments) {
    if (!commentIsTrusted(comment)) continue;
    if (!Number.isInteger(comment.issueNumber) || comment.issueNumber <= 0) continue;
    const updatedMs = Date.parse(comment.updatedAt);
    if (!Number.isFinite(updatedMs) || updatedMs > now + 2 * 60_000) continue;
    const line = /^\s*\[review\]\s+(APPROVE|REQUEST CHANGES)\b/i.exec(comment.body);
    if (!line) continue;
    const kind = line[1].toUpperCase() === "APPROVE" ? "APPROVE" : "REQUEST CHANGES";
    // Quoted or fenced text is somebody else's words: it must
    // never supply the seat claim or the head.
    const own = stripQuotedText(comment.body);
    const head = /\bhead\s+([0-9a-f]{7,40})\b/i.exec(own)?.[1] ?? "";
    const seat = claimedSeat(own);
    out.push({
      pr: comment.issueNumber,
      kind,
      head,
      seat,
      reporter: comment.login.trim() || "unknown",
      updated: comment.updatedAt,
      commentId: comment.id,
    });
  }
  return out;
}

/**
 * The seat named before the word "seat", read as the maximal
 * token before it. Only an ordinary space, tab, or line break
 * ends the token, so a hidden separator, a dash variant, or
 * punctuation inside the token can never restart the match
 * and mint a truncated fake seat. The whole token must be
 * letters, marks, and inner hyphens, and must fold to the one
 * seat shape; anything else reads unnamed and fails closed.
 * Only plain boundary punctuation may wrap the token.
 */
function claimedSeat(body: string): string {
  const raw = /([^ \t\r\n]+)[ \t\r\n]+seat(?![A-Za-z0-9_])/u.exec(body)?.[1] ?? "";
  const token = raw
    .replace(/^[([{<"'\u201c\u201d\u2018\u2019\u2013\u2014-]+/u, "")
    .replace(/[)\]}>"'\u201c\u201d\u2018\u2019\u2013\u2014:;,.]+$/u, "");
  if (!token || token.length > 48) return "unnamed";
  if (!/^[\p{L}\p{M}-]+$/u.test(token)) return "unnamed";
  if (!isSeatKey(seatKeyOf(token))) return "unnamed";
  return seatLabelOf(token);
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
  const a = recorded.toLowerCase();
  const b = current.toLowerCase();
  if (!/^[0-9a-f]{7,40}$/.test(a) || !/^[0-9a-f]{7,40}$/.test(b)) return false;
  return b.startsWith(a) || a.startsWith(b);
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

/**
 * Every seat that built the pull: each `C:<Seat>` label, else a
 * `[seat]` title prefix. With two builder labels both seats
 * are builders, so neither one's verdict counts as review.
 */
export function builderSeatKeys(info: PullInfo | undefined): string[] {
  if (!info) return [];
  const keys: string[] = [];
  for (const label of info.labels ?? []) {
    if (!/^c:/i.test(label)) continue;
    const key = seatKeyOf(label.slice(2));
    if (isSeatKey(key) && !keys.includes(key)) keys.push(key);
  }
  if (keys.length > 0) return keys;
  const head = /^\s*(?:\[[^\]]{1,40}\]\s*)+/.exec(info.title ?? "")?.[0] ?? "";
  for (const match of head.matchAll(/\[([^\]]{1,40})\]/g)) {
    const key = seatKeyOf(match[1].trim().split(/\s+/)[0]);
    if (isSeatKey(key) && !keys.includes(key)) keys.push(key);
  }
  return keys;
}

/**
 * A verdict discharges reviewer-owed only when it matches the
 * current head, names a seat, the builder is known, and the two
 * differ. Stale, headless, unnamed, unknown-builder, and
 * own-seat verdicts leave the pull owed.
 */
export function verdictCounts(verdict: ReviewVerdict, info: PullInfo | undefined): boolean {
  if (verdictIsStale(verdict, info)) return false;
  const builders = builderSeatKeys(info);
  const seat = seatKeyOf(verdict.seat);
  // Fail closed: an unnamed reviewer or an unknown builder can
  // never prove the verdict came from a different seat.
  if (builders.length === 0 || !isSeatKey(seat)) return false;
  return !builders.includes(seat);
}

export type MainHealth = "red" | "green" | "running" | "unknown" | "unavailable";

/** Latest run per workflow on main; health is the worst of those. */
function latestMainRuns(runs: readonly WorkflowRun[]): WorkflowRun[] {
  const byName = new Map<string, WorkflowRun>();
  for (const run of runs) {
    if (run.branch !== "main") continue;
    const prev = byName.get(run.name);
    if (!prev || Date.parse(run.updatedAt) > Date.parse(prev.updatedAt)) byName.set(run.name, run);
  }
  return [...byName.values()];
}

export function mainHealth(runs: readonly WorkflowRun[], unavailable: boolean): MainHealth {
  if (unavailable) return "unavailable";
  const latest = latestMainRuns(runs);
  if (latest.length === 0) return "unknown";
  if (latest.some((run) => run.conclusion === "failure" || run.conclusion === "timed_out")) return "red";
  if (latest.some((run) => RUNNING.has(run.status))) return "running";
  if (latest.every((run) => run.conclusion !== null && GREEN.has(run.conclusion))) return "green";
  return "unknown";
}

/** Calendar day in `timeZone` (`YYYY-MM-DD`), or null when `ms` is not a time. */
export function localDayKey(ms: number, timeZone: string): string | null {
  if (!Number.isFinite(ms)) return null;
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date(ms));
    const year = parts.find((part) => part.type === "year")?.value;
    const month = parts.find((part) => part.type === "month")?.value;
    const day = parts.find((part) => part.type === "day")?.value;
    if (!year || !month || !day) return null;
    return `${year}-${month}-${day}`;
  } catch {
    return null;
  }
}

export interface MainAlert {
  workflow: string;
  url: string;
  sha: string;
  updatedSince: { number: number; title: string }[];
  updatedSinceMore: number;
}

export function mainAlert(
  runs: readonly WorkflowRun[],
  pulls: ReadonlyMap<number, PullInfo>,
  scope?: ReadonlySet<number>,
): MainAlert | null {
  const failing = latestMainRuns(runs)
    .filter((run) => run.conclusion === "failure" || run.conclusion === "timed_out")
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  const latest = failing[0];
  if (!latest) return null;
  const at = Date.parse(latest.updatedAt);
  const updatedSince: { number: number; title: string; at: number }[] = [];
  for (const [number, info] of pulls) {
    if (scope && !scope.has(number)) continue;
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
    updatedSinceMore: Math.max(0, updatedSince.length - DESK_LIST_CAP),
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
      const verdict = verdicts.get(pr.number);
      return Boolean(info && info.state === "open" && info.draft && verdict && verdictCounts(verdict, info));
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
  const verdict = input.prs
    .map((pr) => ({ info: live.pulls.get(pr.number), row: live.verdicts.get(pr.number) }))
    .find((row) => row.info?.state === "open" && row.row && verdictCounts(row.row, row.info));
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
    reviewer: open.length === 0 ? null : verdict?.row ? `${verdict.row.seat} · ${verdict.row.reporter}` : "nobody yet",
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

export function seatCounts(cards: readonly Pick<DeskCard, "seatKey" | "seatLabel" | "col">[]): SeatCount[] {
  const rows = new Map<string, SeatCount>();
  for (const card of cards) {
    const key = card.seatKey || "";
    const row = rows.get(key) ?? {
      seat: key ? card.seatLabel : "Default",
      building: 0,
      reviewing: 0,
      blocked: 0,
      done: 0,
      queued: 0,
    };
    if (card.col === "In progress") row.building += 1;
    else if (card.col === "In review") row.reviewing += 1;
    else if (card.col === "Blocked") row.blocked += 1;
    else if (card.col === "Done") row.done += 1;
    else row.queued += 1;
    rows.set(key, row);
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
  reporter: string;
  stale: boolean;
  /** True only when this verdict discharges reviewer-owed. */
  current: boolean;
}

export interface DeskModel {
  alert: MainAlert | null;
  health: MainHealth;
  seats: SeatCount[];
  reviewerOwed: { number: number; title: string }[];
  reviewerOwedMore: number;
  verdicts: VerdictRow[];
  verdictsMore: number;
  blocked: { number: number; reason: string }[];
  blockedMore: number;
  doneToday: number;
  doneWeek: number;
  storyDone: number;
  storyTotal: number;
  stale: { number: number; title: string }[];
  staleMore: number;
  runsUnavailable: boolean;
  stateCounts: Record<DeskFilter, number>;
  /** Blocked subtasks with no seat, so no lane card shows them. */
  unseatedBlocked: number;
  /** Status-only cards the board cap held back. */
  statusOnlyHidden: number;
  /** Seat labels past the lane cap: counted work, no lane. Named, never silent. */
  hiddenSeats: string[];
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
  statusOnlyHidden?: number;
  hiddenSeats?: readonly string[];
  /** IANA zone for "merged today". Defaults to the runtime local zone. */
  timeZone?: string;
}): DeskModel {
  const zone = input.timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  const scope = new Set<number>();
  for (const card of input.cards) for (const number of card.prs) scope.add(number);
  const owed: { number: number; title: string; at: number }[] = [];
  const blocked: { number: number; reason: string }[] = [];
  const stale: { number: number; title: string; at: number }[] = [];
  let doneToday = 0;
  let doneWeek = 0;
  const todayKey = localDayKey(input.now, zone);
  const weekStart = input.now - WEEK_MS;
  for (const [number, info] of input.pulls) {
    if (!scope.has(number)) continue;
    if (info.merged && info.mergedAt) {
      const at = Date.parse(info.mergedAt);
      if (Number.isFinite(at) && at <= input.now) {
        if (at >= weekStart) doneWeek += 1;
        if (todayKey && localDayKey(at, zone) === todayKey) doneToday += 1;
      }
    }
    if (info.state !== "open") continue;
    const title = info.title ?? `#${number}`;
    const verdict = input.verdicts.get(number);
    if (!verdict || !verdictCounts(verdict, info)) {
      owed.push({ number, title, at: Date.parse(info.updatedAt ?? "") || 0 });
    }
    const ci = ciForSha(input.runs, info.headSha);
    const reason = openBlocker(info, ci);
    if (reason) blocked.push({ number, reason });
    const updated = Date.parse(info.updatedAt ?? "");
    if (Number.isFinite(updated) && updated <= input.now && input.now - updated > STALE_AFTER_MS) {
      stale.push({ number, title, at: updated });
    }
  }
  owed.sort((a, b) => a.at - b.at);
  stale.sort((a, b) => a.at - b.at);
  const verdictRows = [...input.verdicts.values()]
    .filter((verdict) => scope.has(verdict.pr))
    .sort((a, b) => Date.parse(b.updated) - Date.parse(a.updated));
  const alert = mainAlert(input.runs, input.pulls, scope);
  return {
    alert,
    health: mainHealth(input.runs, input.runsUnavailable),
    seats: seatCounts(input.cards),
    reviewerOwed: owed.slice(0, DESK_LIST_CAP).map(({ number, title }) => ({ number, title })),
    reviewerOwedMore: Math.max(0, owed.length - DESK_LIST_CAP),
    verdicts: verdictRows.slice(0, DESK_LIST_CAP).map((verdict) => {
      const info = input.pulls.get(verdict.pr);
      return {
        pr: verdict.pr,
        kind: verdict.kind,
        head: verdict.head || "unknown head",
        seat: verdict.seat,
        reporter: verdict.reporter,
        stale: verdictIsStale(verdict, info),
        current: verdictCounts(verdict, info),
      };
    }),
    verdictsMore: Math.max(0, verdictRows.length - DESK_LIST_CAP),
    blocked: blocked.slice(0, DESK_LIST_CAP),
    blockedMore: Math.max(0, blocked.length - DESK_LIST_CAP),
    doneToday,
    doneWeek,
    storyDone: input.storyDone,
    storyTotal: input.storyTotal,
    stale: stale.slice(0, DESK_LIST_CAP).map(({ number, title }) => ({ number, title })),
    staleMore: Math.max(0, stale.length - DESK_LIST_CAP),
    runsUnavailable: input.runsUnavailable,
    stateCounts: countStates(input.cards),
    unseatedBlocked: input.cards.filter(
      (card) => card.visible === false && card.col === "Blocked",
    ).length,
    statusOnlyHidden: Math.max(0, input.statusOnlyHidden ?? 0),
    hiddenSeats: [...(input.hiddenSeats ?? [])],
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

/**
 * Hidden-seat labels scoped to the seat filter: unfiltered, every
 * hidden seat is counted in the desk above; filtered to one seat,
 * only that seat's hidden note stays true, the rest would claim
 * cards are counted when the filter excluded them.
 */
export function scopeHiddenSeats(
  hiddenSeats: readonly string[],
  seatFilter: string,
): string[] {
  if (seatFilter === "all") return [...hiddenSeats];
  return hiddenSeats.filter((label) => seatKeyOf(label) === seatFilter);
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

/**
 * Desk counting unit is the work item: every subtask in scope,
 * plus extra, status-only, and bug cards. Stories are containers
 * and never counted here; the story rollup is labelled separately.
 */
export function assembleDeskCards(input: {
  live: boolean;
  subs: readonly { id: string; seat?: string; col: Column; prs?: readonly { number: number }[] }[];
  extras: readonly { id: string; seat?: string; col: Column; lane: string; prs?: readonly { number: number }[] }[];
  lane: string;
  only: readonly { num: string; seat: string; col: Column }[];
  bugs: readonly { id: string; col: Column; lane: string }[];
}): DeskCard[] {
  if (!input.live) return [];
  const cards: DeskCard[] = [];
  const prNums = (prs?: readonly { number: number }[]) => (prs ?? []).map((pr) => pr.number);
  for (const sub of input.subs) {
    const key = seatKeyOf(sub.seat);
    cards.push({
      id: sub.id,
      seatLabel: key ? seatLabelOf(sub.seat) : "Default",
      seatKey: key,
      col: sub.col,
      prs: prNums(sub.prs),
      visible: key !== "",
    });
  }
  for (const item of input.extras) {
    if (input.lane !== "all" && item.lane !== input.lane) continue;
    const key = seatKeyOf(item.seat);
    cards.push({
      id: item.id,
      seatLabel: key ? seatLabelOf(item.seat) : "Default",
      seatKey: key,
      col: item.col,
      prs: prNums(item.prs),
      visible: true,
    });
  }
  for (const card of input.only) {
    const key = seatKeyOf(card.seat);
    cards.push({
      id: card.num,
      seatLabel: key ? seatLabelOf(card.seat) : "Default",
      seatKey: key,
      col: card.col,
      prs: [],
      visible: true,
    });
  }
  for (const bug of input.bugs) {
    if (input.lane !== "all" && bug.lane !== input.lane) continue;
    cards.push({ id: bug.id, seatLabel: "Default", seatKey: "", col: bug.col, prs: [], visible: true });
  }
  return cards;
}
