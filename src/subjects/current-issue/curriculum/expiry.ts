/**
 * Current Issue yearly re-verification gate. The annual theme is
 * re-checked against the official guide every year; when the
 * verification expires (or is missing/malformed) the station fails
 * closed with a friendly updating message and never deletes
 * progress. The audit date itself never reaches learner text.
 */
import verification from "../educator/verification.json" with { type: "json" };

export interface VerificationRecord {
  competitionYear?: unknown;
  annualGuide?: unknown;
  verifiedOn?: unknown;
  expiresOn?: unknown;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Parse YYYY-MM-DD as a UTC calendar date; null when malformed. */
export function parseDateOnly(value: unknown): Date | null {
  if (typeof value !== "string" || !DATE_RE.test(value)) return null;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  // Reject overflow dates (2027-02-30 rolls into March).
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) {
    return null;
  }
  return date;
}

/**
 * Expired when the current date is on or after expiresOn.
 * Missing/malformed expiresOn fails closed (treated as expired).
 * `now` is injected so tests drive the clock.
 */
export function isVerificationExpired(
  record: VerificationRecord | null | undefined,
  now: Date,
): boolean {
  const expires = parseDateOnly(record?.expiresOn);
  if (!expires) return true;
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return today >= expires.getTime();
}

export const CURRENT_ISSUE_VERIFICATION: VerificationRecord = verification;

export const EXPIRED_MESSAGE = "This adventure is being updated. Come back soon!";

export function currentIssueAvailable(now: Date = new Date()): boolean {
  return !isVerificationExpired(CURRENT_ISSUE_VERIFICATION, now);
}

/** Fail-closed dealing gate: expired verification deals nothing. */
export function gatedItems<T>(items: readonly T[], now: Date = new Date()): T[] {
  return currentIssueAvailable(now) ? [...items] : [];
}

/**
 * The expired sentinel: one placeholder item dealt instead of any
 * question, so the shell renders the stage (which shows
 * EXPIRED_MESSAGE) instead of its empty-band line. The placeholder
 * answer exists only so the shell's item+answer check passes; the
 * stage never renders it. Saved progress is untouched.
 */
export const EXPIRED_ITEM_ID = "current-issue:expired";

export function expiredSentinel(group: "7-10" | "10-18" | "18+") {
  return {
    id: EXPIRED_ITEM_ID,
    group,
    objective: "Station updating",
    standard: "UNVERIFIED" as const,
    why: EXPIRED_MESSAGE,
    buildsOn: [] as string[],
    useElsewhere: [] as string[],
  };
}

export const EXPIRED_ANSWER = {
  prompt: EXPIRED_MESSAGE,
  choices: [EXPIRED_MESSAGE],
  correct: EXPIRED_MESSAGE,
  derivation: EXPIRED_MESSAGE,
};

/** Deal questions while verified; deal only the sentinel once expired. */
export function dealItems<T extends { group: "7-10" | "10-18" | "18+" }>(
  items: readonly T[],
  group: "7-10" | "10-18" | "18+",
  now: Date = new Date(),
): (T | ReturnType<typeof expiredSentinel>)[] {
  return currentIssueAvailable(now) ? [...items] : [expiredSentinel(group)];
}
