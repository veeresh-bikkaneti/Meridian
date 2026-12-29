/**
 * One board model (owner direction 2026-12-29, spec v2).
 * Field ownership: curated data owns plainTitle/why/scope/owner/rank;
 * live layer owns PR/head/checks; status is derived, never stored.
 * Done counts only when live-visible with a blackbox pass on the
 * exact head. Merged-not-live is Must ship, never Done.
 */
export type Scope = "must-ship" | "nice-polish" | "after-launch";
export interface Claim { seat: string; claimedAt: string; eta: string; baseSha: string }
export interface Story {
  id: string; num: string | null; lane: string; plainTitle: string;
  why: string; scope: Scope; scopeVerified: boolean; owner: string | null;
  rank: number; tasksDone: number; tasksTotal: number; column: string;
  liveTrace: string; claim: Claim | null;
  liveVisible?: boolean; blackboxPass?: boolean;
  pr?: number | null; head?: string | null; checks?: string | null;
  blockedReason?: string | null; blockedSince?: string | null;
}
export interface BoardData {
  schemaVersion: 3; asOf: string;
  baseline: { frozenAt: string; denominator: number; note: string };
  endGoal: string[]; worksToday: { label: string; evidenceAt: string }[];
  stories: Story[];
}
export const isDone = (s: Story) => s.liveVisible === true && s.blackboxPass === true;
export function counts(stories: Story[]) {
  return {
    done: stories.filter(isDone).length,
    mustShip: stories.filter((s) => !isDone(s) && s.scope === "must-ship").length,
    nicePolish: stories.filter((s) => !isDone(s) && s.scope === "nice-polish").length,
    afterLaunch: stories.filter((s) => !isDone(s) && s.scope === "after-launch").length,
    blocked: stories.filter((s) => s.column === "Blocked").length,
  };
}
/** % against the frozen baseline denominator; re-scoping cannot raise it. */
export function percentDelivered(data: BoardData) {
  const done = counts(data.stories).done;
  const pct = data.baseline.denominator === 0 ? 0 : Math.round((done / data.baseline.denominator) * 100);
  const withParked = data.stories.length === 0 ? 0 : Math.round((done / data.stories.length) * 100);
  return { pct, withParked, done, denominator: data.baseline.denominator };
}
export const rankedBacklog = (stories: Story[]) =>
  stories.filter((s) => !isDone(s) && !s.claim && !s.owner).sort((a, b) => a.rank - b.rank);
export const whatsNext = (stories: Story[]) => rankedBacklog(stories).slice(0, 3);
/** Freshness is the oldest layer shown; a fresh fetch never blesses stale data. */
export function freshness(layers: { name: string; asOf: string | null }[]) {
  const known = layers.filter((l) => l.asOf);
  if (known.length === 0) return { oldest: null as string | null, failed: layers.map((l) => l.name) };
  const oldest = known.reduce((a, b) => (a.asOf! < b.asOf! ? a : b));
  return { oldest: oldest.asOf, failed: layers.filter((l) => !l.asOf).map((l) => l.name) };
}
/** Claim: first write wins; expired claim returns to unclaimed backlog. */
export function claimStory(story: Story, claim: Claim, now: string): { ok: boolean; story: Story; reason?: string } {
  if (story.claim && story.claim.eta >= now) return { ok: false, story, reason: `claimed by ${story.claim.seat}` };
  return { ok: true, story: { ...story, claim, owner: claim.seat } };
}
export function expireClaim(story: Story, now: string): Story {
  return story.claim && story.claim.eta < now ? { ...story, claim: null, owner: null } : story;
}
const JARGON = ["refactor", "middleware", "idempotent", "hydration", "memoize"];
export function validate(data: BoardData): string[] {
  const errs: string[] = [];
  if (data.baseline.denominator !== data.stories.length) errs.push("baseline denominator drift");
  for (const s of data.stories) {
    if (!s.plainTitle || s.plainTitle.length > 90) errs.push(`${s.id}: plainTitle`);
    if (JARGON.some((j) => s.plainTitle.toLowerCase().includes(j))) errs.push(`${s.id}: jargon title`);
    if (!s.why) errs.push(`${s.id}: why missing`);
    if (!s.scope) errs.push(`${s.id}: scope missing`);
  }
  return errs;
}
