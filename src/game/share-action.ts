import type { SessionSummary } from "./session.ts";
import { DIFFICULTY_LABELS } from "./session-constants.ts";
import { formatSuccessRate } from "./session-facade.ts";
import { shareText } from "./share.ts";
import { WORKERS_ORIGIN } from "../lib/og/share-meta.ts";

/**
 * Outcome of a share attempt.
 *
 * - `shared` — the native share sheet accepted the payload.
 * - `copied` — no share sheet; the text landed on the clipboard.
 * - `cancelled` — the user dismissed the native share sheet without
 *   sharing. NOT an error: the caller should stay quiet (auto-copying
 *   after a user-initiated cancel would be the wrong move).
 * - `failed` — neither path worked; the caller should render the text in
 *   a selectable `<pre>` so the player can copy it manually.
 */
export type ShareOutcome = "shared" | "copied" | "cancelled" | "failed";

/**
 * Data for `navigator.share`.
 *
 * WhatsApp, Messages, and the Android sheet append `url` after `text`.
 * Session and challenge texts already contain the link, so passing both
 * shows it twice. Omit `url` when `text` already contains that exact
 * non-empty URL. An empty `url` is not a match (`includes("")` is always
 * true) and is still passed through.
 *
 * This is the only legal argument to `navigator.share`
 * (eslint/share-payload-rule.mjs).
 */
export function nativeShareData(input: {
  title: string;
  text: string;
  url: string;
}): { title: string; text: string; url?: string } {
  if (input.url.length > 0 && input.text.includes(input.url)) {
    return { title: input.title, text: input.text };
  }
  return { title: input.title, text: input.text, url: input.url };
}

/**
 * The one composer that owns link attachment (issue #590).
 *
 * Every share-text builder is link-free; this appends the link, alone on
 * the last line, exactly once. It shares `nativeShareData`'s exact
 * predicate — a non-empty URL the text already contains is left alone —
 * so composing an already-composed text is a no-op and the two can never
 * disagree. `shareScore` composes through here, and every surface that
 * displays a share text composes through here too, so the preview a
 * player reads is byte-identical to what the share sheet and the
 * clipboard carry.
 */
export function withShareLink(text: string, url: string): string {
  if (url.length > 0 && !text.includes(url)) {
    return `${text}\n${url}`;
  }
  return text;
}

/**
 * Share a score line through the native share sheet when available,
 * falling back to the clipboard. Zero-cost: no third-party SDKs.
 *
 * `navigator.share` requires a user gesture (this is always called from a
 * button click) and HTTPS; guarded by feature detection so older browsers
 * drop straight to the clipboard path.
 */
export async function shareScore(input: {
  title: string;
  text: string;
  url: string;
}): Promise<ShareOutcome> {
  // Compose once, here: the sheet payload and the clipboard fallback
  // carry the identical text, link last (issue #590).
  const text = withShareLink(input.text, input.url);
  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      await navigator.share(nativeShareData({ title: input.title, text, url: input.url }));
      return "shared";
    } catch (err) {
      // A dismissed share sheet throws AbortError — the user changed their
      // mind, so surface nothing. Any other failure (not supported for the
      // payload, secure-context issue, …) falls through to the clipboard.
      // Name-only check (no DOMException gating): polyfills and embedded
      // webviews may reject with a plain Error named AbortError rather than
      // a DOMException, and both must stay silent.
      if ((err as { name?: string } | null)?.name === "AbortError") {
        return "cancelled";
      }
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    return "copied";
  } catch {
    return "failed";
  }
}

/**
 * The end-game session payload for `shareText()`: session totals only.
 *
 * The per-place emoji strip is deliberately omitted — the session banks
 * totals, never per-place scores, and the strip is optional in the
 * approved format. Nothing per-place (no place names, no distances) can
 * leak into the shared text through this builder.
 *
 * After the approved contract lines, the breakdown is appended,
 * rendered straight from the same `SessionSummary` the end-game screen
 * shows — never recomputed: one line per played difficulty mode
 * (easy → medium → hard), then one line of per-region totals in
 * first-seen order. Region names and aggregate counts are what Veeresh
 * asked to share, so they are allowed here; per-place scores and
 * distances still never leak.
 *
 * This builder is link-free like every share-text builder: the link is
 * attached by `withShareLink` at share/display time, alone on the last
 * line — after the breakdown lines (owner ruling 2026-12-09, issue
 * #590; the link used to ride on line 2, inside `shareText`).
 */
export function sessionShareText(input: {
  summary: SessionSummary;
  regionName: string;
  dateKey: string;
  now?: Date;
  /** Vite build base; defaults to the running build's BASE_URL. Retained
   * for call-site compatibility — it no longer selects the share URL
   * (owner ruling 2026-11-09: always workers.dev). */
  baseUrl?: string;
}): string {
  const base = shareText({
    regionName: input.regionName,
    dateKey: input.dateKey,
    totalScore: input.summary.totalScore,
    placesPlayed: input.summary.placesPlayed,
    averagePerPlace: input.summary.averagePerPlace,
    bestStreak: input.summary.bestStreak,
    now: input.now,
    baseUrl: input.baseUrl,
  });
  const lines = [base];
  for (const mode of input.summary.byDifficulty) {
    // Unplayed modes are omitted — never shown as 0%.
    if (mode.places <= 0) continue;
    lines.push(
      `${DIFFICULTY_LABELS[mode.difficulty]} ${mode.hits}/${mode.places} ` +
        `(${formatSuccessRate(mode.hits, mode.places)}) · ` +
        `${mode.score.toLocaleString("en-US")} pts`,
    );
  }
  if (input.summary.regions.length > 0) {
    lines.push(
      input.summary.regions
        .map((r) => `${r.regionName} ${r.score.toLocaleString("en-US")}`)
        .join(" · "),
    );
  }
  return lines.join("\n");
}

/**
 * The share target for the running build — the text already carries it on
 * its own line. Owner ruling 2026-11-09: the share payload (text + url)
 * always points at workers.dev, in every build — the old build-aware
 * behaviour (Wave 1 P0 Item 4E/4F: Pages build → Pages URL) is superseded
 * for shares. OG meta (`__root.tsx` via `shareOrigin()`) uses the same
 * live origin for every Vite base, including the Pages CI artifact.
 */
export const SHARE_URL = WORKERS_ORIGIN;
