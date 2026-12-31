/**
 * One-board delivery counting (approved plan 8224038795 as amended
 * 8224324969, rock go-build 8225357003).
 *
 * Single source: GitHub issues read by live/board-github.ts
 * (fetchBoard live, public/board-snapshot.json via parseSnapshot as
 * labelled fallback, never summed). Stories are `story`-labelled
 * issues (buildStories). PRs are Development linkage only and never
 * counted in delivery totals. kanban.json is not read here.
 *
 * M = every story issue, open and closed (no frozen denominator; a
 * new story raises M and the percent can honestly go down).
 * N = Closed stories not flagged (every task/test child closed and
 * at least one child). Remaining = M - N, partitioned by derived
 * state plus closed-early flagged, so the parts sum to M. Blocked
 * and built-not-live are labelled subsets of remaining, never extra
 * slices. Tasks/tests are a separate figure, never mixed into M.
 */
import { developmentFor, type Pull, type Story } from "../live/board-rules.ts";

export interface Delivery {
  total: number;
  delivered: number;
  /** null when total is 0 — never 0% or 100% by default. */
  percent: number | null;
  remaining: number;
  partition: { fresh: number; active: number; resolved: number; qa: number; closedEarly: number };
  /** Subset of remaining: blocked label on story or any child. */
  blocked: number;
  stuckStories: Story[];
  /** Subset of remaining: merged PR linked to a still-open story. */
  builtNotLive: number;
  worksToday: Story[];
  inProgress: Story[];
  whatsNextProduct: Story[];
  whatsNextTech: Story[];
  tasksDone: number;
  tasksTotal: number;
}

export function delivery(stories: Story[], pulls: Pull[]): Delivery {
  const total = stories.length;
  const worksToday = stories.filter((s) => s.state === "Closed" && !s.flagged);
  const delivered = worksToday.length;
  const count = (state: string) => stories.filter((s) => s.state === state).length;
  const partition = {
    fresh: count("New"),
    active: count("Active"),
    resolved: count("Resolved"),
    qa: count("QA"),
    closedEarly: stories.filter((s) => s.state === "Closed" && s.flagged).length,
  };
  const open = stories.filter((s) => s.state !== "Closed");
  const whatsNextTech = stories.filter((s) => s.state === "New" && !s.blocked);
  const kids = stories.flatMap((s) => [...s.tasks, ...s.tests]);
  return {
    total,
    delivered,
    percent: total === 0 ? null : Math.round((delivered / total) * 100),
    remaining: total - delivered,
    partition,
    blocked: open.filter((s) => s.blocked).length,
    stuckStories: open.filter((s) => s.blocked),
    builtNotLive: open.filter((s) =>
      developmentFor(s, pulls).some((d) => d.pull.merged),
    ).length,
    worksToday,
    inProgress: stories.filter((s) => s.state === "Active"),
    // Product What's next excludes the Debt lane; Tech includes it.
    // Tech debt stays in the Tech backlog either way.
    whatsNextProduct: whatsNextTech.filter((s) => s.lane !== "Debt"),
    whatsNextTech,
    tasksDone: kids.filter((k) => k.state === "closed").length,
    tasksTotal: kids.length,
  };
}

/** Plain-language overlay: count-neutral, keyed by issue number. */
export type PlainOverlay = Record<string, { plainTitle: string; why?: string }>;

/** Overlay entries with no matching story — a test fails on these. */
export function overlayOrphans(overlay: PlainOverlay, stories: Story[]): string[] {
  const known = new Set(stories.map((s) => String(s.issue.number)));
  return Object.keys(overlay).filter((k) => !known.has(k));
}

// Rock point 4: the raw issue-title fallback must never leak jargon
// or ids into Product. Existing /board wording rules (status-core
// banned-token + dev-language scans) are the bar: no PR references,
// story codes, file names, SHAs, seat names or dev jargon.
const SEATS = ["chrome", "firefox", "edge", "opera", "cursor", "duckduck", "range", "rock"];
const JARGON =
  /\b(refactor|middleware|idempotent|hydration|memoize|engine|channel|port|spec|registry|mockup|sign-off|release|backend|frontend|api|ci|e2e|lint|typecheck|kanban|backlog|story|stories|task|tasks|epic|lane|seat|seats|agent|agents|branch|merge|merged|deploy|deployed|snapshot|overlay|validator|schema|runtime|bundle|chunk|flag|flags)\b/gi;

export function sanitisePlainTitle(raw: string): string {
  let t = raw
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/\b(?:TD|FW|BOARD)-\d+(?:\.\d+)?\b:?/gi, " ")
    .replace(/\bPR\s?#?\d+\b/gi, " ")
    .replace(/#\d+\b/g, " ")
    .replace(/\b[0-9a-f]{7,40}\b/gi, " ")
    .replace(/\b[\w-]+\.(?:ts|tsx|js|jsx|mjs|json|md|css)\b/gi, " ")
    .replace(/\b[a-z]+(?:-[a-z0-9]+)+\/[a-z0-9]+(?:-[a-z0-9]+)+/g, " ");
  for (const seat of SEATS) t = t.replace(new RegExp(`\\b${seat}\\b:?`, "gi"), " ");
  t = t
    .replace(JARGON, " ")
    .replace(/\s+/g, " ")
    .replace(/^[\s:—–-]+|[\s:—–-]+$/g, "")
    .trim();
  // A title that was all jargon/ids has no plain words left; say so
  // in plain words instead of leaking the raw title.
  if (t.length < 8 || !/[a-z]{3}/i.test(t)) return "Work being made ready";
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export function plainTitleFor(story: Story, overlay: PlainOverlay): string {
  const entry = overlay[String(story.issue.number)];
  if (entry?.plainTitle) return sanitisePlainTitle(entry.plainTitle);
  return sanitisePlainTitle(story.issue.title);
}
