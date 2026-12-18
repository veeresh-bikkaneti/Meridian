/**
 * STATUS comments → seat + column.
 *
 * A report is accepted only from a GitHub OWNER, MEMBER, or
 * COLLABORATOR (or an allowlisted login). Ordering uses the
 * comment's server `updated_at`, never the JSON `updated`
 * field. A future server time is dropped. Seat "Default" is
 * reserved for the unseated lane.
 */
import type { Column, DerivedCard, PullInfo } from "./kanban-data.ts";

export const AGENT_STATUS_KINDS = ["in-progress", "blocked", "review", "done"] as const;
export type AgentStatusKind = (typeof AGENT_STATUS_KINDS)[number];

export const STATUS_VERSION = 1;
export const MAX_STATUS_PER_COMMENT = 8;
export const MAX_STATUS_REPORTS = 40;
export const MAX_SEAT_LANES = 12;
export const MAX_STATUS_ONLY = 20;
/** Clock skew allowed before a server timestamp is "future". */
export const STATUS_FUTURE_SKEW_MS = 2 * 60_000;
/** Unclosed `STATUS:{` markers walked before the scanner stops. */
export const MAX_STATUS_SCAN_ATTEMPTS = 32;
/** Bytes one object scan may walk. A flood cannot rescan the whole comment. */
export const MAX_STATUS_OBJECT_BYTES = 4_000;

export const TRUSTED_ASSOCIATIONS = ["OWNER", "MEMBER", "COLLABORATOR"] as const;
export const STATUS_LOGIN_ALLOWLIST = ["veeresh-bikkaneti"] as const;

export interface StatusReport {
  /** Normalized num (`TD-08.1`). */
  num: string;
  /** Display seat, trimmed, from the winning comment. */
  seat: string;
  /** Swimlane key: seat trimmed and lowercased. */
  seatKey: string;
  status: AgentStatusKind;
  note?: string;
  /** GitHub comment `updated_at`. The JSON `updated` field is ignored. */
  updated: string;
  /** GitHub comment id. 0 when the report was parsed without one. */
  commentId: number;
  /** Login that GitHub recorded on the comment. */
  author: string;
  /**
   * Always true, and only this: the comment author was trusted
   * (OWNER/MEMBER/COLLABORATOR or allowlisted). The seat inside
   * the JSON is still claimed free text, never author-verified.
   */
  authorTrusted: true;
}

export interface StatusComment {
  id: number;
  body: string;
  /** GitHub `updated_at`. Required. */
  updatedAt: string;
  login: string;
  association: string;
}

export const DEFAULT_SEAT_LABEL = "Default";

const STATUS_NUM = /^[A-Za-z][A-Za-z0-9]*-\d{2}(?:\.\d+[a-z]?)?$/;
const SEAT_STRIP =
  /[\u0000-\u001F\u007F-\u009F\u00AD\u0300-\u036F\u061C\u115F\u1160\u17B4\u17B5\u180B-\u180E\u200B-\u200F\u2028-\u202E\u2060-\u206F\u3164\uFE00-\uFE0F\uFEFF\uFFA0]/g;
const TAG_CHARS = /\uDB40[\uDC00-\uDFFF]/g;
/** Letters that look like Latin and would otherwise split one seat into many lanes. */
const SEAT_FOLD: Record<string, string> = {
  "\u0430": "a",
  "\u0410": "A",
  "\u0435": "e",
  "\u0415": "E",
  "\u043E": "o",
  "\u041E": "O",
  "\u0440": "p",
  "\u0420": "P",
  "\u0441": "c",
  "\u0421": "C",
  "\u0445": "x",
  "\u0425": "X",
  "\u0443": "y",
  "\u0423": "Y",
  "\u0456": "i",
  "\u0406": "I",
  "\u043C": "m",
  "\u041C": "M",
  "\u043A": "k",
  "\u041A": "K",
  "\u0442": "t",
  "\u0422": "T",
  "\u043D": "h",
  "\u041D": "H",
  "\u0432": "b",
  "\u0412": "B",
  "\u0455": "s",
  "\u0405": "S",
  "\u0391": "A",
  "\u03B1": "a",
  "\u0392": "B",
  "\u03B2": "b",
  "\u0395": "E",
  "\u03B5": "e",
  "\u0396": "Z",
  "\u03B6": "z",
  "\u0397": "H",
  "\u03B7": "h",
  "\u0399": "I",
  "\u03B9": "i",
  "\u039A": "K",
  "\u03BA": "k",
  "\u039C": "M",
  "\u03BC": "m",
  "\u039D": "N",
  "\u03BD": "n",
  "\u039F": "O",
  "\u03BF": "o",
  "\u03A1": "P",
  "\u03C1": "p",
  "\u03A4": "T",
  "\u03C4": "t",
  "\u03A5": "Y",
  "\u03C5": "y",
  "\u03A7": "X",
  "\u03C7": "x",
  "\u1D00": "a",
  "\u0299": "b",
  "\u1D04": "c",
  "\u1D05": "d",
  "\u1D07": "e",
  "\uA730": "f",
  "\u0262": "g",
  "\u029C": "h",
  "\u026A": "i",
  "\u1D0A": "j",
  "\u1D0B": "k",
  "\u029F": "l",
  "\u1D0D": "m",
  "\u0274": "n",
  "\u1D0F": "o",
  "\u1D18": "p",
  "\u0280": "r",
  "\u1D1B": "t",
  "\u1D1C": "u",
  "\u1D20": "v",
  "\u1D21": "w",
  "\u028F": "y",
  "\u1D22": "z",
  "\u13DF": "c",
  "\u13A0": "D",
  "\u13BB": "H",
  "\u13AA": "K",
  "\u13B7": "M",
  "\u13C2": "R",
  "\u13D4": "T",
  "\u13D9": "V",
  "\u13B3": "W",
  "\u13A9": "Y",
  "\u13C1": "Z",
};

const normNum = (num: string): string => num.toUpperCase();

/** Words that name a board state, never a seat. */
export const STATE_SEAT_WORDS = new Set([
  "blocked",
  "review",
  "done",
  "building",
  "queued",
  "backlog",
  "progress",
]);

/** Words that name a role, state, or title tag, never a seat. */
export const NON_SEAT_WORDS = new Set([
  ...STATE_SEAT_WORDS,
  "this", "that", "the", "a", "an", "build", "blackbox", "owner",
  "unnamed", "default", "wip", "bug", "feat", "fix", "chore", "docs",
  "test", "tests", "ci", "draft", "hotfix", "release", "revert",
  // Generic words name nobody in particular, so they can never
  // mint a reviewer or a lane: a verdict from "nobody seat" is
  // unnamed, and a STATUS seat of "unknown" seats no one.
  "nobody", "unknown", "none", "all", "anyone", "someone",
  "everybody", "any", "everyone", "somebody", "no-one", "unassigned",
  "anybody", "noone", "each", "either", "neither", "both",
  "other", "others", "whoever", "whomever", "person", "people",
  // Thing-compounds and whatever-class words name no one either.
  "anything", "something", "everything", "nothing", "whatever",
  "whosoever", "whomsoever", "whatsoever", "whichever",
  "whenever", "wherever", "however", "thing", "else", "team",
  "every", "some", "several", "many", "few", "most", "another",
  "same", "such", "certain", "various", "myself", "yourself",
  "himself", "herself", "itself", "ourselves", "yourselves",
  "themselves", "mine", "yours", "hers", "ours", "theirs",
  "whom", "whose", "which", "what", "these", "those",
  // Role words name a job in the loop, never a seat.
  "reviewer", "builder", "author", "tester", "maintainer",
  "contributor", "assignee", "reporter", "approver",
  "admin", "moderator", "member", "user", "guest", "developer",
  "engineer", "designer", "manager", "lead", "staff", "agent",
  // Place, machine, and pronoun words name no seat either: a
  // verdict from "human seat" or "bot seat" discharges nobody,
  // and a STATUS seat of "anywhere" seats no one. Plurals
  // normalise to these bases in reservedForm.
  "anywhere", "somewhere", "nowhere", "everywhere", "elsewhere",
  "where", "here", "there", "one", "self", "oneself", "anonymous",
  "human", "system", "bot", "machine", "computer", "program",
  "software", "tool", "group",
  "it", "its", "he", "she", "they", "them", "his", "her", "their",
  "we", "us", "you", "your", "my", "him", "who", "when", "why",
  "how", "no", "not",
  // Synonyms of the same classes stay generic: place words,
  // machine words, reflexive forms, role words, and person
  // words name nobody in particular either, so a verdict from
  // "chatbot seat" or "operator seat" discharges nobody.
  "place", "whereabouts", "hereabouts", "thereabouts",
  "location", "locale", "venue", "site", "spot", "region", "position",
  "area", "zone", "district", "neighborhood", "neighbourhood",
  "hometown", "birthplace", "workplace", "marketplace",
  "chatbot", "robot", "android", "cyborg", "automaton",
  "automata", "humanoid", "droid", "drone", "avatar",
  "selves", "thyself", "meself", "thou", "thee", "thy", "thine",
  "operator", "assistant", "participant", "actor", "attendant",
  "aide", "deputy", "proxy", "representative", "delegate",
  "spokesperson", "chairperson", "chairman", "chairwoman",
  "leader", "chief", "boss", "supervisor", "overseer",
  "coordinator", "facilitator", "organizer", "organiser",
  "planner", "scheduler", "dispatcher", "handler", "caretaker",
  "guardian", "keeper", "warden", "custodian", "helper",
  "volunteer", "observer", "spectator", "audience", "watcher",
  "viewer", "reader", "listener",
  "individual", "creature", "entity", "being", "mortal",
  "soul", "folk", "guy", "gal", "man", "woman", "men", "women",
  "child", "children", "kid", "adult", "stranger", "visitor",
  "colleague", "teammate", "partner", "friend", "neighbor",
  "neighbour", "citizen", "resident", "inhabitant", "dweller",
  "occupant", "tenant", "landlord", "landlady", "fellow",
  "lady", "gentleman", "gentlemen", "personage", "character",
  "figure", "crowd", "public", "community", "society",
  "population",
  // Work, school, and bystander words, plus the board's own
  // furniture, name no seat either: "worker seat" and
  // "alpha-seat" discharge nobody.
  "worker", "employee", "onlooker", "bystander", "passerby", "passersby",
  "newcomer", "outsider", "insider", "coder", "programmer",
  "creator", "maker", "player", "gamer", "student", "teacher",
  "parent", "seat", "lane", "column", "board", "desk", "card",
]);

/**
 * The one seat-shape rule, shared by builder labels, title
 * prefixes, verdict claimants, STATUS seats, lanes, and cached
 * rows: plain lowercase letters with
 * inner hyphens, never a reserved word. Digits, dots, spaces,
 * and tags like WIP or FW-09.10 are not seats.
 */
/** Reserved, or a plural of a reserved word: reviewers, nobodies. */
function reservedForm(word: string): boolean {
  if (NON_SEAT_WORDS.has(word)) return true;
  if (word.endsWith("ies") && NON_SEAT_WORDS.has(`${word.slice(0, -3)}y`)) return true;
  if (word.endsWith("es") && NON_SEAT_WORDS.has(word.slice(0, -2))) return true;
  return word.endsWith("s") && NON_SEAT_WORDS.has(word.slice(0, -1));
}

// The only reserved segments a named seat may carry, and only
// as its tail behind a specific head: game-tester, code-review.
// Every other reserved segment, in any position, is generic.
const LEGIT_TAIL_SEGMENTS = new Set(["tester", "review"]);

// Suffix families that stay generic however they are joined:
// anywhere/some-where, anything, anyone, anybody, someone-else,
// oneself/themselves. A generic stem plus a generic suffix names
// nobody in particular, so the joined form fails closed.
const GENERIC_SUFFIX = /^(?:any|some|no|every|else|other|each)(?:where|thing|one|body|else|place)$/;
const REFLEXIVE = /^(?:my|your|him|her|it|our|them|one|thy|me)sel(?:f|ves)$/;
// Joined machine and place compounds stay generic however they
// are prefixed: chatbot, robot, workplace, whereabouts.
const GENERIC_JOINED = /(?:bot|place|abouts)$/;

/** One hyphen segment that names nobody in particular. */
function genericSegment(segment: string): boolean {
  return reservedForm(segment)
    || GENERIC_SUFFIX.test(segment)
    || REFLEXIVE.test(segment)
    || GENERIC_JOINED.test(segment);
}

// Removing the hyphen must not escape the segment rule:
// alphanobody and nobodyalpha name nobody just as alpha-nobody
// does. So the joined form is segmented against the reserved
// stems themselves — any reserved stem of four or more letters
// found anywhere inside a longer joined form fails closed,
// plural stem included (nobodies carries nobodi). Short stems
// stay segment-only, so a name merely containing "her" or "man"
// is untouched. The pinned exceptions are exact: the joined
// forms of game-tester and code-review, whose tails the segment
// rule already allows; any other joined tester/review compound
// (alphatester, reviewalpha) stays generic.
const JOINED_STEMS = [...NON_SEAT_WORDS]
  .filter((word) => /^[a-z]{4,}$/.test(word)
    && !LEGIT_TAIL_SEGMENTS.has(word) && word !== "test" && word !== "tests")
  .flatMap((word) => (word.endsWith("y") ? [word, `${word.slice(0, -1)}i`] : [word]));
const LEGIT_JOINED = new Set(["gametester", "codereview"]);

function joinedGeneric(joined: string, hyphenated: boolean): boolean {
  if (LEGIT_JOINED.has(joined)) return false;
  // Hyphenated tester/review tails are judged by the segment
  // rule below; one joined segment carrying them is generic.
  if (!hyphenated && /(?:tester|review)/.test(joined)) return true;
  return JOINED_STEMS.some(
    (stem) => joined.length > stem.length && joined.includes(stem),
  );
}

export function isSeatKey(key: string): boolean {
  if (!/^[a-z]+(?:-[a-z]+)*$/.test(key)) return false;
  // Hyphen compounds of reserved words stay reserved: every-one,
  // no-body, and any-body read as everyone, nobody, and anybody.
  // Plurals and -else forms normalise to the reserved base, so
  // reviewers, nobodies, and someone-else mint nothing either.
  const joined = key.replace(/-/g, "");
  if (reservedForm(key) || reservedForm(joined)) return false;
  if (joined.endsWith("else") && reservedForm(joined.slice(0, -4))) return false;
  if (GENERIC_SUFFIX.test(joined) || REFLEXIVE.test(joined)) return false;
  if (GENERIC_JOINED.test(joined)) return false;
  if (joinedGeneric(joined, key.includes("-"))) return false;
  const segments = key.split("-");
  if (segments.length < 2) return true;
  // Any generic segment, head, middle, or tail, names nobody in
  // particular: alpha-nobody, alpha-unknown-beta, and
  // reviewer-beta are not seats. The segment rule derives from
  // the one reserved set, so a reserved word cannot escape by
  // moving position. Only the pinned legit tails (game-tester,
  // code-review) may close a seat, never open or sit inside one.
  return segments.every((segment, index) => {
    if (index === segments.length - 1 && LEGIT_TAIL_SEGMENTS.has(segment)) {
      return true;
    }
    return !genericSegment(segment);
  });
}

/**
 * Drop quoted, fenced, inline-code, HTML-comment, and indented
 * code text before reading a claim: somebody else's words must
 * never supply a seat, a head, or a STATUS block.
 */
export function stripQuotedText(body: string): string {
  return body
    .replace(/<!--[\s\S]*?(?:-->|$)/g, " ")
    .replace(/```[\s\S]*?(?:```|$)/g, " ")
    .replace(/~~~[\s\S]*?(?:~~~|$)/g, " ")
    .replace(/`[^`\n]*`/g, " ")
    .split("\n")
    .filter((row) => !/^\s*>/.test(row) && !/^(?: {4}|\t)/.test(row))
    .join("\n");
}

/**
 * Decompose before stripping marks: NFKC first would compose
 * `o` + combining acute into a precomposed letter the strip
 * cannot reach, splitting one seat into two lanes. NFD, strip,
 * then NFKC for width forms, strip again, fold look-alikes.
 * Display and lane key both use this one fold.
 */
export function foldSeatName(raw: string): string {
  const stripped = raw
    .normalize("NFD")
    .replace(SEAT_STRIP, "")
    .replace(TAG_CHARS, "")
    .normalize("NFKC")
    .replace(SEAT_STRIP, "")
    .replace(TAG_CHARS, "");
  let out = "";
  for (const ch of stripped) out += SEAT_FOLD[ch] ?? ch;
  return out;
}

export function columnForAgentStatus(status: AgentStatusKind): Column {
  switch (status) {
    case "in-progress":
      return "In progress";
    case "blocked":
      return "Blocked";
    case "review":
      return "In review";
    case "done":
      return "Done";
  }
}

export function seatKeyOf(seat: string | undefined | null): string {
  const folded = foldSeatName(seat ?? "").replace(/\s+/g, " ").trim();
  if (folded.length < 1 || folded.length > 40) return "";
  const key = folded.toLowerCase();
  // One shape everywhere: a folded key with a digit, a space, a
  // surviving mark, or a reserved word is not a seat at all.
  return isSeatKey(key) ? key : "";
}

/** Display label after the same fold as `seatKeyOf`. Empty and Default become "Default". */
export function seatLabelOf(seat: string | undefined | null): string {
  if (!seatKeyOf(seat)) return DEFAULT_SEAT_LABEL;
  return foldSeatName(seat ?? "").replace(/\s+/g, " ").trim().slice(0, 40);
}

export function commentIsTrusted(comment: Pick<StatusComment, "login" | "association">): boolean {
  if ((TRUSTED_ASSOCIATIONS as readonly string[]).includes(comment.association)) return true;
  const login = comment.login.trim().toLowerCase();
  return (STATUS_LOGIN_ALLOWLIST as readonly string[]).some((name) => name.toLowerCase() === login);
}

/**
 * Default lane first, then seats by key up to the lane cap.
 * Seats past the cap are named in `hidden`, never dropped
 * silently: the summary reports them so counted work with no
 * lane to render in is visible as hidden, not missing.
 * First display label wins per seat.
 */
export function seatLaneBoard(labels: readonly string[]): {
  lanes: { key: string; label: string }[];
  hidden: { key: string; label: string }[];
} {
  const seen = new Map<string, string>();
  for (const raw of labels) {
    const key = seatKeyOf(raw);
    if (!isSeatKey(key) || seen.has(key)) continue;
    seen.set(key, seatLabelOf(raw));
  }
  const rows = [...seen.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([key, label]) => ({ key, label }));
  return {
    lanes: [{ key: "", label: DEFAULT_SEAT_LABEL }, ...rows.slice(0, MAX_SEAT_LANES)],
    hidden: rows.slice(MAX_SEAT_LANES),
  };
}

export function seatLanes(labels: readonly string[]): { key: string; label: string }[] {
  return seatLaneBoard(labels).lanes;
}

function cleanSeat(raw: string): string | null {
  if (!isSeatKey(seatKeyOf(raw))) return null;
  return seatLabelOf(raw);
}

function isAgentStatus(value: unknown): value is AgentStatusKind {
  return typeof value === "string" && (AGENT_STATUS_KINDS as readonly string[]).includes(value);
}

function serverTimeOk(updatedAt: string, now: number): boolean {
  const ms = Date.parse(updatedAt);
  if (!Number.isFinite(ms)) return false;
  return ms <= now + STATUS_FUTURE_SKEW_MS;
}

/**
 * End index (exclusive) of the JSON object starting at `{`,
 * or null when the object never closes. Strings and escapes
 * are not structural.
 */
export function scanJsonObject(
  body: string,
  start: number,
  maxBytes = MAX_STATUS_OBJECT_BYTES,
): number | null {
  if (body[start] !== "{") return null;
  let depth = 0;
  let inString = false;
  let escape = false;
  const limit = Math.min(body.length, start + maxBytes);
  for (let k = start; k < limit; k += 1) {
    const ch = body[k];
    if (inString) {
      if (escape) {
        escape = false;
        continue;
      }
      if (ch === "\\") {
        escape = true;
        continue;
      }
      if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') {
      inString = true;
      continue;
    }
    if (ch === "{") depth += 1;
    else if (ch === "}") {
      depth -= 1;
      if (depth === 0) return k + 1;
    }
  }
  return null;
}

/**
 * Pull valid STATUS objects out of one trusted comment.
 * An unclosed block does not swallow later blocks.
 * At most MAX_STATUS_PER_COMMENT reports are kept.
 */
export function parseStatusReports(comment: StatusComment, now = Date.now()): StatusReport[] {
  if (!commentIsTrusted(comment)) return [];
  if (!serverTimeOk(comment.updatedAt, now)) return [];
  const body = stripQuotedText(comment.body);
  const out: StatusReport[] = [];
  let cursor = 0;
  let attempts = 0;
  while (
    cursor < body.length &&
    out.length < MAX_STATUS_PER_COMMENT &&
    attempts < MAX_STATUS_SCAN_ATTEMPTS
  ) {
    const at = body.indexOf("STATUS:", cursor);
    if (at < 0) break;
    attempts += 1;
    let j = at + "STATUS:".length;
    while (j < body.length && (body[j] === " " || body[j] === "\t" || body[j] === "\n" || body[j] === "\r")) {
      j += 1;
    }
    if (body[j] !== "{") {
      cursor = at + "STATUS:".length;
      continue;
    }
    const end = scanJsonObject(body, j);
    if (end === null) {
      cursor = j + 1;
      continue;
    }
    const parsed = statusReportFromJson(body.slice(j, end), comment);
    if (parsed) {
      out.push(parsed);
      cursor = end;
      continue;
    }
    /* A stray `}` can close an unclosed block around a later valid one. Rescan inside the slice. */
    cursor = j + 1;
  }
  return out;
}

function statusReportFromJson(json: string, comment: StatusComment): StatusReport | null {
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    return null;
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const row = value as Record<string, unknown>;
  if (row.v !== STATUS_VERSION) return null;
  if (typeof row.num !== "string" || !STATUS_NUM.test(row.num.trim())) return null;
  if (typeof row.seat !== "string") return null;
  const seat = cleanSeat(row.seat);
  if (!seat) return null;
  if (!isAgentStatus(row.status)) return null;
  if (row.note !== undefined && typeof row.note !== "string") return null;
  const report: StatusReport = {
    num: normNum(row.num.trim()),
    seat,
    seatKey: seatKeyOf(seat),
    status: row.status,
    updated: comment.updatedAt,
    commentId: comment.id,
    author: comment.login,
    authorTrusted: true,
  };
  if (typeof row.note === "string" && row.note.trim()) {
    report.note = row.note.trim().slice(0, 240);
  }
  return report;
}

/** Newest report per num. Later block in the same comment wins a full tie. */
export function newestStatusByNum(reports: readonly StatusReport[]): Map<string, StatusReport> {
  const out = new Map<string, StatusReport>();
  for (const report of reports) {
    const prev = out.get(report.num);
    if (!prev || statusIsNewer(report, prev)) out.set(report.num, report);
  }
  return out;
}

function statusIsNewer(next: StatusReport, prev: StatusReport): boolean {
  const nextMs = Date.parse(next.updated);
  const prevMs = Date.parse(prev.updated);
  if (nextMs !== prevMs) return nextMs > prevMs;
  if (next.commentId !== prev.commentId) return next.commentId > prev.commentId;
  return true;
}

/**
 * Trusted comments only. Caps total reports and distinct seats
 * so a comment flood cannot mint thousands of lanes. Anti-flood
 * exception, deliberate: reports past either cap are dropped
 * before lane naming, so a flooded seat is neither carded nor
 * named hidden; counts reconcile to what is shown.
 */
export function statusReportsFromComments(
  comments: readonly StatusComment[],
  now = Date.now(),
): StatusReport[] {
  const reports: StatusReport[] = [];
  for (const comment of comments) reports.push(...parseStatusReports(comment, now));
  const ranked = [...newestStatusByNum(reports).values()].sort((a, b) => {
    const delta = Date.parse(b.updated) - Date.parse(a.updated);
    if (delta !== 0) return delta;
    return b.commentId - a.commentId;
  });
  const kept: StatusReport[] = [];
  const seats = new Set<string>();
  for (const report of ranked) {
    if (kept.length >= MAX_STATUS_REPORTS) break;
    if (!seats.has(report.seatKey) && seats.size >= MAX_SEAT_LANES) continue;
    seats.add(report.seatKey);
    kept.push(report);
  }
  return kept;
}

/**
 * Open pull or a live work branch keeps the GitHub column.
 * A settled pull keeps its column unless the comment's server
 * time is strictly after that pull's merged_at / closed_at.
 * Missing settle time fails closed: GitHub stands.
 */
export function statusBeatsSettled(
  status: StatusReport | undefined,
  live: { col: Column | null; openPull: boolean; branch: boolean; settledAt: number | null },
): boolean {
  if (!status) return false;
  if (live.openPull || live.branch) return false;
  if (live.col === null) return true;
  if (live.settledAt === null) return false;
  const at = Date.parse(status.updated);
  return Number.isFinite(at) && at > live.settledAt;
}

/** Latest close/merge time, or null when any settled pull has no time. */
export function settledAtOf(infos: readonly PullInfo[]): number | null {
  let max = -Infinity;
  let saw = false;
  for (const info of infos) {
    if (info.state === "open") continue;
    const raw = info.merged ? info.mergedAt : info.closedAt;
    if (!raw) return null;
    const ms = Date.parse(raw);
    if (!Number.isFinite(ms)) return null;
    saw = true;
    if (ms > max) max = ms;
  }
  return saw ? max : null;
}

/**
 * Derived cards named by a STATUS comment. An open pull keeps
 * the GitHub column. A card with no pulls keeps its column too.
 * A merged pull keeps its column unless the comment is newer
 * than merged_at. The seat is applied in every accepted case.
 */
export function applyStatusToDerived(
  items: readonly DerivedCard[],
  pulls: ReadonlyMap<number, PullInfo>,
  statuses: ReadonlyMap<string, StatusReport>,
): DerivedCard[] {
  if (statuses.size === 0) return [...items];
  return items.map((item) => {
    if (!item.num) return item;
    const status = statuses.get(normNum(item.num));
    if (!status) return item;
    const infos = item.prs.map((pr) => pulls.get(pr.number)).filter((info): info is PullInfo => Boolean(info));
    const open = infos.some((info) => info.state === "open");
    const beats = statusBeatsSettled(status, {
      col: item.col,
      openPull: open,
      branch: false,
      settledAt: settledAtOf(infos),
    });
    if (!beats) {
      return { ...item, seat: status.seat, columnFrom: "github" as const };
    }
    return {
      ...item,
      col: columnForAgentStatus(status.status),
      note: status.note,
      seat: status.seat,
      columnFrom: "seat" as const,
    };
  });
}
