/**
 * Which GitHub-only extra cards the /kanban board shows
 * (BOARD-1). The live layer derives a card for every pull and
 * branch it can see; rendering all of them buries the ledger
 * under old finished work, stale branches and raw git titles.
 * This module is the one place that decides what is shown,
 * what is hidden (counted, by reason, so the view can say so
 * in plain words), and how a raw pull or branch title reads
 * as a human title. Pure: no React, no I/O.
 */
import type { DerivedCard } from "./kanban-data.ts";

/** Newest unnumbered Done extras shown; older ones are counted, not shown. */
export const RECENT_DONE_EXTRAS_CAP = 10;

export interface HiddenExtras {
  /** Cards with no pull at all: a branch with no PR is not work to review. */
  branchOnly: number;
  /** Cards whose every pull closed without merging. */
  closedUnmerged: number;
  /** Unnumbered Done cards older than the newest RECENT_DONE_EXTRAS_CAP. */
  olderDone: number;
}

export interface VisibleExtras {
  shown: DerivedCard[];
  hidden: HiddenExtras;
}

/**
 * Split derived extra cards into shown and hidden. Branch-only
 * cards hide (GitHub's branch list carries no date, so "stale"
 * cannot be measured); cards whose every pull closed unmerged
 * hide; unnumbered Done cards keep only the newest
 * RECENT_DONE_EXTRAS_CAP (newest = highest PR number on the
 * card). Everything open — In review, In progress, Blocked —
 * always shows, and so does every numbered Done card.
 */
export function selectVisibleExtras(
  extras: readonly DerivedCard[],
  options: { doneCap?: number } = {},
): VisibleExtras {
  const doneCap = options.doneCap ?? RECENT_DONE_EXTRAS_CAP;
  const hidden: HiddenExtras = { branchOnly: 0, closedUnmerged: 0, olderDone: 0 };
  const shown: DerivedCard[] = [];
  const doneExtras: DerivedCard[] = [];
  for (const card of extras) {
    if (card.prs.length === 0) {
      hidden.branchOnly += 1;
    } else if (card.note === "closed unmerged") {
      hidden.closedUnmerged += 1;
    } else if (card.unnumbered && card.col === "Done") {
      doneExtras.push(card);
    } else {
      shown.push(card);
    }
  }
  const newestPr = (card: DerivedCard) => Math.max(...card.prs.map((pr) => pr.number));
  doneExtras.sort((a, b) => newestPr(b) - newestPr(a));
  shown.push(...doneExtras.slice(0, doneCap));
  hidden.olderDone = Math.max(0, doneExtras.length - doneCap);
  return { shown, hidden };
}

const COMMIT_PREFIX = /^[a-z]+(?:\([^)]*\))?!?:\s*/i;
const LEADING_ID = /^(?:TD|FW)-\d{2}(?:\.\d+[a-z]?)?\b[\s:–—-]*/i;
const BRANCH_TYPE_WORDS = new Set(["chore", "feat", "fix", "docs", "test", "refactor"]);

/**
 * A raw pull title or branch name as a person would write it:
 * the Conventional Commit prefix and any leading TD/FW id come
 * off (the id already shows as the number chip), a branch name's
 * separators become spaces and its leading type word drops, and
 * the result is sentence-cased. Never empty.
 */
export function humanTitle(raw: string, prNumber?: number): string {
  let title = raw.trim();
  // Prefix and id can appear in either order; strip until neither matches.
  for (;;) {
    const stripped = title.replace(COMMIT_PREFIX, "").replace(LEADING_ID, "").trim();
    if (stripped === title) break;
    title = stripped;
  }
  if (!title.includes(" ")) {
    // A branch name: the type segment and any id segment drop,
    // the remaining separators become spaces.
    const segments = title.split("/").filter(Boolean);
    if (segments.length > 1 && BRANCH_TYPE_WORDS.has(segments[0].toLowerCase())) segments.shift();
    title = segments.join(" ").replace(LEADING_ID, "").replace(/[-_]+/g, " ");
  }
  title = title.trim();
  if (!title) return prNumber === undefined ? "Pull request" : `Pull request #${prNumber}`;
  return title.charAt(0).toUpperCase() + title.slice(1);
}
