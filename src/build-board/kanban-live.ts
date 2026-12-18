/**
 * Build-board live check. GitHub is the source of truth. The
 * browser calls the public API directly — no Worker, no KV, no
 * token — in two tiers, inside a fixed request budget (the
 * unauthenticated limit is 60 requests per hour per IP, shared
 * by every viewer behind that IP):
 *
 *  Fast tier, every refresh (3 calls): the newest pulls page,
 *  the branches page, and the open `bug` issues page. The pulls
 *  sort is `updated` desc, so any PR whose state changed since
 *  the last refresh is on page 1.
 *  Deep tier, rarely (at most 4 calls per hour): pulls pages
 *  2..5, cached 60 minutes in localStorage and shared across
 *  tabs, merged by PR number with the fast tier winning.
 *  Together they cover 500 PRs; the ledger's oldest `closes`
 *  PR is #543, so every ledger PR is covered today.
 *
 * A non-array payload, a 403, a 429, or a network failure on
 * the pulls or branches call fails the whole check and the
 * view keeps kanban.json. The issues call is the one
 * exception: its failure leaves the board live with the bug
 * list marked unavailable. A failed deep page keeps the
 * previous cached deep pages and does not fail the check.
 * Overlapping callers share one in-flight sequence. A
 * 5-minute session cache (key v11) makes a repeat free; it
 * answers only while younger than the TTL minus the 5 s tick
 * slack, the same window the refetch decision uses. The
 * board polls every 5 minutes while it is visible (paused
 * while hidden), plus a re-check on focus/visibility once
 * the cache expires; after a rate-limited answer the poller
 * backs off for 60 minutes. A network error is retried once;
 * an HTTP status is not.
 */
import { resolveLocal, resolveSession } from "../game/storage-slot.ts";
import { getJson, getRaw } from "../platform/transport/browser-transport.ts";
import {
  TransportError,
  type SchemaLike,
} from "../platform/transport/transport.ts";
import {
  issueHtmlUrl,
  loadSnapshot,
  statusReportsFromComments,
  type IssueInfo,
  type PullInfo,
  type Snapshot,
  type StatusReport,
} from "./kanban-data.ts";
import { isSeatKey, MAX_STATUS_REPORTS, seatKeyOf, STATUS_FUTURE_SKEW_MS } from "./kanban-status.ts";
import {
  parseReviewVerdicts,
  parseWorkflowRuns,
  type ReviewVerdict,
  type WorkflowRun,
} from "./kanban-desk.ts";

/* ------------------------------------------------------------------ */
/* The per-deploy public snapshot                                      */
/* ------------------------------------------------------------------ */

/**
 * The URL of the snapshot the build published for this deploy:
 * public/build-board.json, written by scripts/board/publish-
 * kanban.mjs during prebuild and copied into the deploy by vite.
 * The base mirrors src/board/board-data.ts — the app deploys
 * under import.meta.env.BASE_URL ("/Meridian/" on Pages); under
 * the node test runner import.meta.env is undefined and the
 * server root stands in.
 */
export function buildBoardUrl(): string {
  const base = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/";
  return `${base}build-board.json`;
}

/** The v2 envelope as a transport schema: loadSnapshot is the parse. */
const snapshotSchema: SchemaLike<Snapshot> = { parse: (input) => loadSnapshot(input) };

/**
 * Fetch the per-deploy snapshot through the transport port and
 * validate it as a v2 envelope. ANY failure — offline, a non-200
 * status, a body that is not a valid snapshot — resolves null,
 * and the caller keeps the bundled kanban.json: a deploy whose
 * public file is missing or stale-shaped must never blank the
 * board. The live GitHub overlay applies on top of whichever
 * snapshot this returns (or the bundled one).
 */
export async function loadPublicSnapshot(
  options: { url?: string } = {},
): Promise<Snapshot | null> {
  try {
    return await getJson(options.url ?? buildBoardUrl(), snapshotSchema, { retries: 0 });
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Endpoints                                                           */
/* ------------------------------------------------------------------ */

export const GITHUB_REPO_API = "https://api.github.com/repos/veeresh-bikkaneti/Meridian";
export const GITHUB_BRANCHES_URL = `${GITHUB_REPO_API}/branches?per_page=100`;
export const GITHUB_RECENT_PULLS_URL =
  `${GITHUB_REPO_API}/pulls?state=all&sort=updated&direction=desc&per_page=100`;
export const GITHUB_ISSUES_URL =
  `${GITHUB_REPO_API}/issues?labels=bug&state=open&per_page=100`;
/**
 * Recent issue comments, newest first. STATUS reports and
 * verdicts are parsed from these. Page 1 always; page 2 only
 * when page 1 is full, so a busy hour cannot evict a trusted
 * report with one extra call at most. Bound: newest 200.
 */
export const GITHUB_ISSUE_COMMENTS_URL =
  `${GITHUB_REPO_API}/issues/comments?per_page=100&sort=updated&direction=desc`;
export const GITHUB_ISSUE_COMMENTS_PAGE2_URL = `${GITHUB_ISSUE_COMMENTS_URL}&page=2`;
export const COMMENTS_PAGE_SIZE = 100;
/** Recent workflow runs, newest 30. One call. A failure leaves the board live. */
export const GITHUB_RUNS_URL = `${GITHUB_REPO_API}/actions/runs?per_page=30`;

/** The pulls list URL for one deep-tier page (pages 2..5). */
export function githubPullsPageUrl(page: number): string {
  return `${GITHUB_RECENT_PULLS_URL}&page=${page}`;
}

/* ------------------------------------------------------------------ */
/* GitHub payloads (defensive parsing, live-feed's shapes)             */
/* ------------------------------------------------------------------ */

/**
 * Parse ONE pull payload (the pulls/{n} shape) into the slice
 * applyOverlay reads. Returns null on anything malformed — the
 * fetch sequence treats an unparseable needed pull as a failed
 * check, never as a guess.
 */
export function parseGithubPull(
  payload: unknown,
): { number: number; info: PullInfo } | null {
  if (typeof payload !== "object" || payload === null) return null;
  const o = payload as Record<string, unknown>;
  if (typeof o.number !== "number" || (o.state !== "open" && o.state !== "closed")) {
    return null;
  }
  const head = o.head;
  const headRef =
    typeof head === "object" && head !== null && typeof (head as { ref?: unknown }).ref === "string"
      ? (head as { ref: string }).ref
      : undefined;
  const headSha =
    typeof head === "object" && head !== null && typeof (head as { sha?: unknown }).sha === "string"
      ? (head as { sha: string }).sha
      : undefined;
  const info: PullInfo = {
    state: o.state,
    draft: o.draft === true,
    merged: typeof o.merged_at === "string" && o.merged_at.length > 0,
  };
  if (typeof o.merged_at === "string" && o.merged_at.length > 0) info.mergedAt = o.merged_at;
  if (typeof o.closed_at === "string" && o.closed_at.length > 0) info.closedAt = o.closed_at;
  if (typeof o.title === "string") info.title = o.title;
  if (headRef !== undefined) info.headRef = headRef;
  if (headSha !== undefined && headSha.length > 0) info.headSha = headSha;
  if (typeof o.updated_at === "string" && o.updated_at.length > 0) info.updatedAt = o.updated_at;
  if (typeof o.mergeable_state === "string" && o.mergeable_state.length > 0) {
    info.mergeableState = o.mergeable_state;
  }
  const labels = parseLabelNames(o.labels);
  if (labels !== undefined) info.labels = labels;
  return { number: o.number, info };
}

/** Label names from a pulls payload. Strings or `{ name }` objects. Absent when `labels` is not an array. */
export function parseLabelNames(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const names: string[] = [];
  for (const item of value) {
    if (typeof item === "string" && item.length > 0) {
      names.push(item);
      continue;
    }
    if (typeof item === "object" && item !== null && typeof (item as { name?: unknown }).name === "string") {
      const name = (item as { name: string }).name;
      if (name.length > 0) names.push(name);
    }
  }
  return names;
}

/** Parse the pulls LIST payload into the same slice, keyed by number. */
export function parseGithubPulls(payload: unknown): Map<number, PullInfo> {
  const out = new Map<number, PullInfo>();
  if (!Array.isArray(payload)) return out;
  for (const item of payload) {
    const parsed = parseGithubPull(item);
    if (parsed) out.set(parsed.number, parsed.info);
  }
  return out;
}

/**
 * Parse one issues LIST row into an IssueInfo. Rows carrying a
 * `pull_request` key are pulls, not issues, and are skipped.
 */
export function parseGithubIssue(row: unknown): { number: number; info: IssueInfo } | null {
  if (!row || typeof row !== "object") return null;
  const o = row as Record<string, unknown>;
  if ("pull_request" in o) return null;
  if (typeof o.number !== "number") return null;
  if (typeof o.title !== "string") return null;
  const info: IssueInfo = {
    number: o.number,
    title: o.title,
    htmlUrl: issueHtmlUrl(o.number, o.html_url),
  };
  const labels = parseLabelNames(o.labels);
  if (labels !== undefined) info.labels = labels;
  return { number: o.number, info };
}

/** Parse the issues LIST payload into IssueInfos, keyed by number. Pull rows are skipped. */
export function parseGithubIssues(payload: unknown): Map<number, IssueInfo> {
  const out = new Map<number, IssueInfo>();
  if (!Array.isArray(payload)) return out;
  for (const item of payload) {
    const parsed = parseGithubIssue(item);
    if (parsed) out.set(parsed.number, parsed.info);
  }
  return out;
}

/** One issue-comment row the STATUS parser can read. Rows without a body or server time are skipped. */
export interface IssueCommentRow {
  id: number;
  body: string;
  updatedAt: string;
  login: string;
  association: string;
  /** Pull or issue number from `issue_url`. 0 when the URL is missing. */
  issueNumber: number;
}

function issueNumberFromUrl(value: unknown): number {
  if (typeof value !== "string") return 0;
  const match = /\/(?:issues|pulls)\/(\d+)\s*$/.exec(value);
  if (!match) return 0;
  return Number(match[1]);
}

export function parseIssueComments(payload: unknown): IssueCommentRow[] {
  if (!Array.isArray(payload)) return [];
  const out: IssueCommentRow[] = [];
  for (const row of payload) {
    if (!row || typeof row !== "object") continue;
    const o = row as Record<string, unknown>;
    if (typeof o.id !== "number" || typeof o.body !== "string" || o.body.length === 0) continue;
    if (typeof o.updated_at !== "string" || o.updated_at.length === 0) continue;
    const user = o.user;
    const login =
      typeof user === "object" && user !== null && typeof (user as { login?: unknown }).login === "string"
        ? (user as { login: string }).login
        : "";
    const association = typeof o.author_association === "string" ? o.author_association : "";
    out.push({
      id: o.id,
      body: o.body,
      updatedAt: o.updated_at,
      login,
      association,
      issueNumber: issueNumberFromUrl(o.issue_url),
    });
  }
  return out;
}

/** Parse the GitHub branches payload into the set of branch names. */
export function parseGithubBranches(payload: unknown): Set<string> {
  const out = new Set<string>();
  if (!Array.isArray(payload)) return out;
  for (const item of payload) {
    if (typeof item !== "object" || item === null) continue;
    const o = item as Record<string, unknown>;
    if (typeof o.name === "string" && o.name.length > 0) out.add(o.name);
  }
  return out;
}



/* ------------------------------------------------------------------ */
/* Session cache (sessionStorage, 5 minutes)                           */
/* ------------------------------------------------------------------ */

export const KANBAN_LIVE_CACHE_KEY = "meridian-kanban-live:v11";
export const KANBAN_LIVE_CACHE_TTL_MS = 5 * 60_000;
/** Cache array caps: one page window each, never a flood. A
 * cache past a cap, or stamped in the future, is dropped whole
 * and refetched instead of served. */
export const MAX_CACHE_PULLS = 500;
export const MAX_CACHE_BRANCHES = 100;
export const MAX_CACHE_ISSUES = 100;
export const MAX_CACHE_VERDICTS = 200;
export const MAX_CACHE_RUNS = 30;

/* ------------------------------------------------------------------ */
/* Deep-tier cache (localStorage, 60 minutes, shared across tabs)      */
/* ------------------------------------------------------------------ */

/** Deep pages cache key. The shape is versioned separately: v1. */
export const KANBAN_DEEP_CACHE_KEY = "meridian-kanban-live:deep:v1";
export const KANBAN_DEEP_CACHE_TTL_MS = 60 * 60_000;
/** Deep tier reads pulls pages 2..this cap: 500 PRs with page 1. */
export const KANBAN_DEEP_PAGE_CAP = 5;

interface DeepCache {
  fetchedAt: number;
  pulls: [number, PullInfo][];
}

function safeDeepStorage(
  storage: KeyValueStorage | null | undefined,
): KeyValueStorage | null {
  if (storage) return storage;
  try {
    return resolveLocal() ?? null;
  } catch {
    return null;
  }
}

function readDeepCache(
  storage: KeyValueStorage | null | undefined,
  now: number,
): { fetchedAt: number; pulls: Map<number, PullInfo> } | null {
  const store = safeDeepStorage(storage);
  if (!store) return null;
  try {
    const raw = store.getItem(KANBAN_DEEP_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DeepCache>;
    if (
      typeof parsed.fetchedAt !== "number" ||
      !Number.isFinite(parsed.fetchedAt) ||
      parsed.fetchedAt > now + STATUS_FUTURE_SKEW_MS ||
      !Array.isArray(parsed.pulls) ||
      parsed.pulls.length > MAX_CACHE_PULLS
    ) {
      return null;
    }
    for (const entry of parsed.pulls) {
      if (!Array.isArray(entry) || typeof entry[0] !== "number" || !isPullInfo(entry[1])) {
        return null;
      }
    }
    return { fetchedAt: parsed.fetchedAt, pulls: new Map(parsed.pulls) };
  } catch {
    return null;
  }
}

function writeDeepCache(
  storage: KeyValueStorage | null | undefined,
  fetchedAt: number,
  pulls: ReadonlyMap<number, PullInfo>,
): void {
  const store = safeDeepStorage(storage);
  if (!store) return;
  try {
    const cache: DeepCache = { fetchedAt, pulls: [...pulls.entries()] };
    store.setItem(KANBAN_DEEP_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Quota or private mode: caching is best-effort, never fatal.
  }
}

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function safeStorage(storage: KeyValueStorage | null | undefined): KeyValueStorage | null {
  if (storage) return storage;
  try {
    return resolveSession() ?? null;
  } catch {
    return null;
  }
}

export interface KanbanLiveState {
  pulls: ReadonlyMap<number, PullInfo>;
  branches: ReadonlySet<string>;
  issues: ReadonlyMap<number, IssueInfo>;
  /** The issues call failed: the board is live, the bug list is not. */
  issuesUnavailable: boolean;
  /** Newest STATUS report per num. Empty when the comment fetch failed or none parsed. */
  statuses: StatusReport[];
  /** The comment call failed: the board is live, seat reports are not. */
  statusesUnavailable: boolean;
  /** [review] verdicts from the same comment page. */
  verdicts: ReviewVerdict[];
  /** Recent workflow runs. Empty when that call failed. */
  runs: WorkflowRun[];
  /** The workflow call failed. Widgets stay up and say so. */
  runsUnavailable: boolean;
  fetchedAt: number;
}

interface LiveCache {
  fetchedAt: number;
  pulls: [number, PullInfo][];
  branches: string[];
  issues: [number, IssueInfo][];
  issuesUnavailable: boolean;
  statuses: StatusReport[];
  statusesUnavailable: boolean;
  verdicts: ReviewVerdict[];
  runs: WorkflowRun[];
  runsUnavailable: boolean;
}

function isIssueInfo(value: unknown): value is IssueInfo {
  if (!value || typeof value !== "object") return false;
  const p = value as IssueInfo;
  if (typeof p.number !== "number") return false;
  if (typeof p.title !== "string") return false;
  if (typeof p.htmlUrl !== "string") return false;
  if (
    p.labels !== undefined &&
    !(Array.isArray(p.labels) && p.labels.every((label) => typeof label === "string"))
  ) {
    return false;
  }
  return true;
}

function isStatusReport(value: unknown, now: number): value is StatusReport {
  if (!value || typeof value !== "object") return false;
  const p = value as StatusReport;
  if (typeof p.num !== "string" || typeof p.seat !== "string" || typeof p.seatKey !== "string") {
    return false;
  }
  if (
    p.status !== "in-progress" &&
    p.status !== "blocked" &&
    p.status !== "review" &&
    p.status !== "done"
  ) {
    return false;
  }
  if (typeof p.updated !== "string" || !Number.isFinite(Date.parse(p.updated))) return false;
  if (Date.parse(p.updated) > now + STATUS_FUTURE_SKEW_MS) return false;
  if (!Number.isInteger(p.commentId) || p.commentId < 0) return false;
  if (typeof p.author !== "string" || p.author.length === 0 || p.authorTrusted !== true) return false;
  // Invariants, not just shape: a forged cache row whose seat
  // key disagrees with its seat, or whose num is malformed,
  // is rejected whole rather than trusted.
  if (!/^[A-Z][A-Z0-9]*-\d{2}(?:\.\d+[a-z]?)?$/.test(p.num)) return false;
  if (!isSeatKey(p.seatKey) || p.seatKey !== seatKeyOf(p.seat)) return false;
  if (p.note !== undefined && (typeof p.note !== "string" || p.note.length > 240)) return false;
  return true;
}

function isReviewVerdict(value: unknown, now: number): value is ReviewVerdict {
  if (!value || typeof value !== "object") return false;
  const row = value as ReviewVerdict;
  if (typeof row.pr !== "number" || typeof row.head !== "string" || typeof row.seat !== "string") return false;
  if (row.kind !== "APPROVE" && row.kind !== "REQUEST CHANGES") return false;
  if (typeof row.updated !== "string" || !Number.isFinite(Date.parse(row.updated))) return false;
  if (Date.parse(row.updated) > now + STATUS_FUTURE_SKEW_MS) return false;
  if (!Number.isInteger(row.pr) || row.pr <= 0) return false;
  if (!Number.isInteger(row.commentId) || row.commentId < 0) return false;
  if (row.head !== "" && !/^[0-9a-f]{7,40}$/i.test(row.head)) return false;
  if (row.seat !== "unnamed" && !isSeatKey(seatKeyOf(row.seat))) return false;
  if (typeof row.reporter !== "string" || row.reporter.length === 0) return false;
  return true;
}

function isWorkflowRun(value: unknown): value is WorkflowRun {
  if (!value || typeof value !== "object") return false;
  const row = value as WorkflowRun;
  if (typeof row.name !== "string" || typeof row.branch !== "string" || typeof row.sha !== "string") return false;
  if (typeof row.status !== "string" || typeof row.htmlUrl !== "string" || typeof row.updatedAt !== "string") {
    return false;
  }
  if (row.conclusion !== null && typeof row.conclusion !== "string") return false;
  if (!/^[0-9a-f]{7,40}$/i.test(row.sha)) return false;
  if (!Number.isFinite(Date.parse(row.updatedAt))) return false;
  return true;
}

function isPullInfo(value: unknown): value is PullInfo {
  if (!value || typeof value !== "object") return false;
  const p = value as PullInfo;
  if (
    !(
      (p.state === "open" || p.state === "closed") &&
      typeof p.draft === "boolean" &&
      typeof p.merged === "boolean"
    )
  ) {
    return false;
  }
  if (p.title !== undefined && typeof p.title !== "string") return false;
  if (p.headRef !== undefined && typeof p.headRef !== "string") return false;
  if (p.mergedAt !== undefined && typeof p.mergedAt !== "string") return false;
  if (p.closedAt !== undefined && typeof p.closedAt !== "string") return false;
  if (p.headSha !== undefined && typeof p.headSha !== "string") return false;
  if (p.updatedAt !== undefined && typeof p.updatedAt !== "string") return false;
  if (p.mergeableState !== undefined && typeof p.mergeableState !== "string") return false;
  if (
    p.labels !== undefined &&
    !(Array.isArray(p.labels) && p.labels.every((label) => typeof label === "string"))
  ) {
    return false;
  }
  return true;
}

function readLiveCache(
  storage: KeyValueStorage | null | undefined,
  now: number,
): KanbanLiveState | null {
  const store = safeStorage(storage);
  if (!store) return null;
  try {
    const raw = store.getItem(KANBAN_LIVE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LiveCache>;
    // One freshness rule, shared with the refetch decision:
    // the cache answers only while younger than the TTL minus
    // the tick slack, so a tick the decision sends to refetch
    // is never answered from the cache instead.
    if (
      typeof parsed.fetchedAt !== "number" ||
      !Number.isFinite(parsed.fetchedAt) ||
      parsed.fetchedAt > now + STATUS_FUTURE_SKEW_MS ||
      now - parsed.fetchedAt >= KANBAN_LIVE_CACHE_TTL_MS - KANBAN_TICK_SLACK_MS
    ) {
      return null;
    }
    if (
      !Array.isArray(parsed.pulls) ||
      parsed.pulls.length > MAX_CACHE_PULLS ||
      !Array.isArray(parsed.branches) ||
      parsed.branches.length > MAX_CACHE_BRANCHES
    ) {
      return null;
    }
    for (const entry of parsed.pulls) {
      if (!Array.isArray(entry) || typeof entry[0] !== "number" || !isPullInfo(entry[1])) {
        return null;
      }
    }
    if (!parsed.branches.every((b) => typeof b === "string")) return null;
    if (!Array.isArray(parsed.issues) || parsed.issues.length > MAX_CACHE_ISSUES) return null;
    for (const entry of parsed.issues) {
      if (!Array.isArray(entry) || typeof entry[0] !== "number" || !isIssueInfo(entry[1])) {
        return null;
      }
    }
    if (typeof parsed.issuesUnavailable !== "boolean") return null;
    if (
      !Array.isArray(parsed.statuses) ||
      parsed.statuses.length > MAX_STATUS_REPORTS ||
      !parsed.statuses.every((row) => isStatusReport(row, now))
    ) {
      return null;
    }
    if (typeof parsed.statusesUnavailable !== "boolean") return null;
    if (
      !Array.isArray(parsed.verdicts) ||
      parsed.verdicts.length > MAX_CACHE_VERDICTS ||
      !parsed.verdicts.every((row) => isReviewVerdict(row, now))
    ) {
      return null;
    }
    if (
      !Array.isArray(parsed.runs) ||
      parsed.runs.length > MAX_CACHE_RUNS ||
      !parsed.runs.every(isWorkflowRun)
    ) {
      return null;
    }
    if (typeof parsed.runsUnavailable !== "boolean") return null;
    return {
      pulls: new Map(parsed.pulls),
      branches: new Set(parsed.branches),
      issues: new Map(parsed.issues),
      issuesUnavailable: parsed.issuesUnavailable,
      statuses: parsed.statuses,
      statusesUnavailable: parsed.statusesUnavailable,
      verdicts: parsed.verdicts,
      runs: parsed.runs,
      runsUnavailable: parsed.runsUnavailable,
      fetchedAt: parsed.fetchedAt,
    };
  } catch {
    return null;
  }
}

function writeLiveCache(storage: KeyValueStorage | null | undefined, state: KanbanLiveState): void {
  const store = safeStorage(storage);
  if (!store) return;
  try {
    const cache: LiveCache = {
      fetchedAt: state.fetchedAt,
      pulls: [...state.pulls.entries()],
      branches: [...state.branches],
      issues: [...state.issues.entries()],
      issuesUnavailable: state.issuesUnavailable,
      statuses: state.statuses,
      statusesUnavailable: state.statusesUnavailable,
      verdicts: state.verdicts,
      runs: state.runs,
      runsUnavailable: state.runsUnavailable,
    };
    store.setItem(KANBAN_LIVE_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Quota or private mode: caching is best-effort, never fatal.
  }
}

/** The poll interval is the cache TTL: one value, no drift. */
export const KANBAN_POLL_INTERVAL_MS = KANBAN_LIVE_CACHE_TTL_MS;

/** How early a poll tick may refetch: the cache-fresh window
 * ends this far before the TTL, so a tick landing just short
 * of the TTL still refetches instead of silently becoming a
 * 10-minute gap. One constant, shared by the refetch decision
 * and the cache read — the two must never disagree. */
export const KANBAN_TICK_SLACK_MS = 5_000;

/** How long the poller stays quiet after a rate-limited answer. */
export const KANBAN_RATE_LIMIT_BACKOFF_MS = 60 * 60_000;

/**
 * Focus, visibility and poll-tick refresh. Hidden never
 * refetches. A missing cache refetches. A cache younger than
 * the TTL does not — except on a tick, which allows ~5 s of
 * slack so a tick landing just short of the TTL still
 * refetches instead of silently becoming a 10-minute gap.
 */
export function shouldRefetchKanbanLive(input: {
  event: "focus" | "visible" | "hidden" | "tick";
  cacheFetchedAt: number | null;
  now: number;
}): boolean {
  if (input.event === "hidden") return false;
  if (input.cacheFetchedAt === null) return true;
  if (input.cacheFetchedAt > input.now + STATUS_FUTURE_SKEW_MS) return true;
  const age = input.now - input.cacheFetchedAt;
  if (input.event === "tick") return age >= KANBAN_POLL_INTERVAL_MS - KANBAN_TICK_SLACK_MS;
  return age >= KANBAN_LIVE_CACHE_TTL_MS;
}

/**
 * Poll GitHub on an interval while the board is visible. The
 * poller is React-free: the view hands it an `apply` that runs
 * one refresh and reports the outcome, and an `isHidden` check.
 * Ticks while hidden are skipped, ticks while a refresh is
 * already in flight are skipped, and after a rate-limited
 * answer no tick applies until the back-off has passed. The
 * returned stop function clears the timer; the view calls it
 * on unmount. Timers and the clock are injectable for tests.
 */
export function startKanbanPolling(options: {
  apply: () => Promise<KanbanRefresh>;
  isHidden: () => boolean;
  now?: () => number;
  intervalMs?: number;
  backoffMs?: number;
  setIntervalFn?: typeof setInterval;
  clearIntervalFn?: typeof clearInterval;
}): () => void {
  const intervalMs = options.intervalMs ?? KANBAN_POLL_INTERVAL_MS;
  const backoffMs = options.backoffMs ?? KANBAN_RATE_LIMIT_BACKOFF_MS;
  const now = options.now ?? Date.now;
  const setIntervalFn = options.setIntervalFn ?? setInterval;
  const clearIntervalFn = options.clearIntervalFn ?? clearInterval;
  let backoffUntil = 0;
  let inFlight = false;
  const timer = setIntervalFn(async () => {
    if (options.isHidden() || inFlight || now() < backoffUntil) return;
    inFlight = true;
    try {
      const result = await options.apply();
      if (result.action === "fallback" && result.rateLimited) {
        backoffUntil = now() + backoffMs;
      }
    } finally {
      inFlight = false;
    }
  }, intervalMs);
  return () => clearIntervalFn(timer);
}

/* ------------------------------------------------------------------ */
/* The fetch sequence — fast tier every refresh, deep tier rarely     */
/* ------------------------------------------------------------------ */

/** An HTTP status from GitHub, carrying the status for the rate-limit signal. */
class GithubHttpError extends Error {
  readonly status: number;
  constructor(status: number, url: string) {
    super(`GitHub returned ${status} for ${url}`);
    this.name = "GithubHttpError";
    this.status = status;
  }
}

/**
 * One fetch through the transport port. getRaw never throws for a
 * failure status and is asked for no retries of its own, so a
 * network or timeout failure is retried exactly once here, an HTTP
 * status never is, and a body that is not JSON fails without retry.
 */
async function fetchViaPort(url: string): Promise<unknown> {
  const headers = { accept: "application/vnd.github+json" };
  let outcome: Awaited<ReturnType<typeof getRaw>>;
  try {
    outcome = await getRaw(url, { headers, retries: 0 });
  } catch (err) {
    if (err instanceof TransportError && (err.kind === "network" || err.kind === "timeout")) {
      outcome = await getRaw(url, { headers, retries: 0 });
    } else {
      throw err;
    }
  }
  if (!outcome.ok) throw new GithubHttpError(outcome.status, url);
  return outcome.json;
}

export interface FetchKanbanLiveOptions {
  storage?: KeyValueStorage | null;
  /** Deep-tier cache storage; localStorage when omitted. */
  deepStorage?: KeyValueStorage | null;
  now?: number;
  recentPullsUrl?: string;
  branchesUrl?: string;
  issuesUrl?: string;
  /** Recent issue comments. Defaults to GITHUB_ISSUE_COMMENTS_URL. */
  commentsUrl?: string;
  /** Recent workflow runs. Defaults to GITHUB_RUNS_URL. */
  runsUrl?: string;
}

/** The detailed outcome of one fetch sequence, for the rate-limit signal. */
type KanbanFetchOutcome =
  | { kind: "live"; state: KanbanLiveState }
  | { kind: "rateLimited" }
  | { kind: "failed" };

let inflight: Promise<KanbanFetchOutcome> | null = null;

/**
 * Deep-tier pages 2..cap, merged by PR number. Pages stop early
 * on a short page. A failure on any page ends the tier: a 403
 * or 429 is rate-limiting, anything else (a bad status, a
 * non-array payload, a network error after its retry) is a
 * plain failure. Pages fetched before the failure are kept
 * and marked partial, so the board never drops data it
 * already has; only a failure on the first deep page yields
 * nothing. The caller records the attempt either way, so a
 * failed deep tier is not retried until the hour is up.
 */
type DeepPagesResult =
  | { kind: "ok"; pulls: Map<number, PullInfo> }
  | { kind: "partial"; pulls: Map<number, PullInfo> }
  | { kind: "failed" }
  | { kind: "rateLimited"; pulls: Map<number, PullInfo> };

async function fetchDeepPages(
  options: FetchKanbanLiveOptions,
): Promise<DeepPagesResult> {
  const merged = new Map<number, PullInfo>();
  let fetchedPage = false;
  for (let page = 2; page <= KANBAN_DEEP_PAGE_CAP; page++) {
    let payload: unknown;
    try {
      payload = await fetchViaPort(githubPullsPageUrl(page));
    } catch (err) {
      if (err instanceof GithubHttpError && (err.status === 403 || err.status === 429)) {
        return { kind: "rateLimited", pulls: merged };
      }
      return fetchedPage ? { kind: "partial", pulls: merged } : { kind: "failed" };
    }
    if (!Array.isArray(payload)) {
      return fetchedPage ? { kind: "partial", pulls: merged } : { kind: "failed" };
    }
    fetchedPage = true;
    for (const [number, info] of parseGithubPulls(payload)) {
      merged.set(number, info);
    }
    if (payload.length < 100) break;
  }
  return { kind: "ok", pulls: merged };
}

/**
 * The deep rows to merge into this refresh: the fresh cache when
 * it is fresh, else a re-fetch that replaces the cache on
 * success. A partial result merges the pages it fetched over
 * the previous rows, so data already held is never dropped.
 * On failure the previous rows are kept, but the attempt
 * timestamp is still recorded, so the next deep try waits
 * the full hour: a failing deep tier must not be retried on
 * every refresh. A 403/429 on a deep page is rate-limiting,
 * reported so the whole check backs off.
 */
async function deepPullsForRefresh(
  options: FetchKanbanLiveOptions,
  now: number,
): Promise<{ pulls: Map<number, PullInfo>; rateLimited: boolean }> {
  const entry = readDeepCache(options.deepStorage, now);
  if (entry !== null && now - entry.fetchedAt < KANBAN_DEEP_CACHE_TTL_MS) {
    return { pulls: entry.pulls, rateLimited: false };
  }
  const previous = entry?.pulls ?? new Map<number, PullInfo>();
  const refreshed = await fetchDeepPages(options);
  if (refreshed.kind === "failed") {
    // Nothing new was fetched: keep the previous rows, but
    // record the attempt so the tier waits out the hour.
    writeDeepCache(options.deepStorage, now, previous);
    return { pulls: previous, rateLimited: false };
  }
  // Success replaces the cache; a partial (or rate-limited)
  // result merges the pages it fetched over the previous
  // rows, so data already held is never dropped.
  const merged =
    refreshed.kind === "ok" ? refreshed.pulls : new Map([...previous, ...refreshed.pulls]);
  writeDeepCache(options.deepStorage, now, merged);
  return { pulls: merged, rateLimited: refreshed.kind === "rateLimited" };
}

/**
 * The open `bug` issues, or an empty map with `unavailable`
 * when the call fails in any way. The issues call never fails
 * the check: the board renders live and the note line says the
 * bug list is unavailable.
 */
async function fetchIssues(
  options: FetchKanbanLiveOptions,
): Promise<{ issues: Map<number, IssueInfo>; unavailable: boolean }> {
  try {
    const payload = await fetchViaPort(options.issuesUrl ?? GITHUB_ISSUES_URL);
    if (!Array.isArray(payload)) return { issues: new Map(), unavailable: true };
    return { issues: parseGithubIssues(payload), unavailable: false };
  } catch {
    return { issues: new Map(), unavailable: true };
  }
}

/**
 * Newest STATUS reports from the recent comment page. A failure
 * never fails the live check: the board renders and seat
 * reports stay empty until the next poll.
 */
async function fetchStatusComments(
  options: FetchKanbanLiveOptions,
  now: number,
): Promise<{ statuses: StatusReport[]; verdicts: ReviewVerdict[]; unavailable: boolean }> {
  try {
    const payload = await fetchViaPort(options.commentsUrl ?? GITHUB_ISSUE_COMMENTS_URL);
    if (!Array.isArray(payload)) return { statuses: [], verdicts: [], unavailable: true };
    let all: unknown[] = payload;
    const looksLikeComments = payload.some(
      (row) => row !== null && typeof row === "object" && typeof (row as { body?: unknown }).body === "string",
    );
    if (!options.commentsUrl && looksLikeComments && payload.length >= COMMENTS_PAGE_SIZE) {
      try {
        const page2 = await fetchViaPort(GITHUB_ISSUE_COMMENTS_PAGE2_URL);
        if (Array.isArray(page2)) all = [...payload, ...page2];
      } catch {
        // Page 2 is best-effort: page 1 alone still renders.
      }
    }
    const rows = parseIssueComments(all);
    return {
      statuses: statusReportsFromComments(rows, now),
      verdicts: parseReviewVerdicts(rows, now),
      unavailable: false,
    };
  } catch {
    return { statuses: [], verdicts: [], unavailable: true };
  }
}

async function fetchWorkflowRuns(
  options: FetchKanbanLiveOptions,
): Promise<{ runs: WorkflowRun[]; unavailable: boolean }> {
  try {
    const payload = await fetchViaPort(options.runsUrl ?? GITHUB_RUNS_URL);
    const runs = parseWorkflowRuns(payload);
    if (!payload || typeof payload !== "object" || !Array.isArray((payload as { workflow_runs?: unknown }).workflow_runs)) {
      return { runs: [], unavailable: true };
    }
    return { runs, unavailable: false };
  } catch {
    return { runs: [], unavailable: true };
  }
}

/**
 * The live check, in two tiers: the fast tier (the newest pulls
 * page, the branches page, and the open `bug` issues page) must
 * succeed on pulls and branches or the whole check fails; the
 * deep tier (older pulls pages) only runs when page 1 is full
 * — a short first page means there is nothing older — and its
 * failures keep the previous deep rows while recording the
 * attempt, so the tier is retried at most hourly. A 403/429 on
 * a deep page reports rateLimited like the fast tier.
 * Overlapping callers share one in-flight sequence.
 */
async function fetchKanbanLiveOutcome(
  options: FetchKanbanLiveOptions,
): Promise<KanbanFetchOutcome> {
  const now = options.now ?? Date.now();
  const cached = readLiveCache(options.storage, now);
  if (cached) return { kind: "live", state: cached };
  if (inflight) return inflight;

  const pending = (async (): Promise<KanbanFetchOutcome> => {
    try {
      const recentPayload = await fetchViaPort(options.recentPullsUrl ?? GITHUB_RECENT_PULLS_URL);
      if (!Array.isArray(recentPayload)) return { kind: "failed" };
      const fastPulls = parseGithubPulls(recentPayload);

      const branchesPayload = await fetchViaPort(options.branchesUrl ?? GITHUB_BRANCHES_URL);
      if (!Array.isArray(branchesPayload)) return { kind: "failed" };

      const { issues, unavailable: issuesUnavailable } = await fetchIssues(options);
      const { statuses, verdicts, unavailable: statusesUnavailable } = await fetchStatusComments(options, now);

      let pulls = fastPulls;
      if (recentPayload.length >= 100) {
        const deep = await deepPullsForRefresh(options, now);
        if (deep.rateLimited) return { kind: "rateLimited" };
        pulls = new Map([...deep.pulls, ...fastPulls]);
      }
      const { runs, unavailable: runsUnavailable } = await fetchWorkflowRuns(options);

      const state: KanbanLiveState = {
        pulls,
        branches: parseGithubBranches(branchesPayload),
        issues,
        issuesUnavailable,
        statuses,
        statusesUnavailable,
        verdicts,
        runs,
        runsUnavailable,
        fetchedAt: now,
      };
      writeLiveCache(options.storage, state);
      return { kind: "live", state };
    } catch (err) {
      if (
        err instanceof GithubHttpError &&
        (err.status === 403 || err.status === 429)
      ) {
        return { kind: "rateLimited" };
      }
      return { kind: "failed" };
    }
  })().finally(() => {
    if (inflight === pending) inflight = null;
  });
  inflight = pending;
  return pending;
}

/**
 * The live check: the merged pulls, branches and open `bug`
 * issues, or null. A non-array payload, a 403, a 429, or a
 * network failure on pulls or branches fails the whole check;
 * an issues failure leaves the state live with the bug list
 * marked unavailable.
 */
export async function fetchKanbanLive(
  options: FetchKanbanLiveOptions = {},
): Promise<KanbanLiveState | null> {
  const outcome = await fetchKanbanLiveOutcome(options);
  return outcome.kind === "live" ? outcome.state : null;
}

export type KanbanRefresh =
  | { action: "skip" }
  | { action: "live"; state: KanbanLiveState }
  | { action: "fallback"; rateLimited?: boolean };

/**
 * Mount always checks GitHub (the session cache may answer with
 * zero calls). Focus and visibility check only after the cache
 * expires. Hidden does nothing. A 403/429 on the fast tier
 * reports `rateLimited` so the poller can back off.
 */
export async function refreshKanbanLive(
  options: FetchKanbanLiveOptions & {
    event: "mount" | "focus" | "visible" | "hidden" | "tick";
  },
): Promise<KanbanRefresh> {
  const now = options.now ?? Date.now();
  if (options.event !== "mount") {
    const cached = readLiveCache(options.storage, now);
    if (
      !shouldRefetchKanbanLive({
        event: options.event,
        cacheFetchedAt: cached?.fetchedAt ?? null,
        now,
      })
    ) {
      return { action: "skip" };
    }
  }
  const outcome = await fetchKanbanLiveOutcome({ ...options, now });
  if (outcome.kind === "live") return { action: "live", state: outcome.state };
  if (outcome.kind === "rateLimited") return { action: "fallback", rateLimited: true };
  return { action: "fallback" };
}

/**
 * Load the live check. Concurrent callers share the in-flight
 * promise. Once it settles, a later call may run again — the
 * session cache keeps that free until the TTL expires.
 */
export function loadKanbanLive(
  options: FetchKanbanLiveOptions = {},
): Promise<KanbanLiveState | null> {
  return fetchKanbanLive(options);
}
