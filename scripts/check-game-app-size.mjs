#!/usr/bin/env node
/**
 * check-game-app-size.mjs — fail CI when game-app.tsx grows past its budget.
 *
 * Run directly:
 *
 *   node scripts/check-game-app-size.mjs
 *
 * Counts the lines of src/routes/-game-app.tsx (wc -l) and exits 1 when
 * the count is above GAME_APP_SIZE_CEILING, or when the ceiling is higher
 * than the count (a raised ceiling must be lowered to the real count, in
 * its own reviewed change — no silent raising).
 *
 * The ceiling is the measured count after TD-06.19c (game-app-map
 * step 19c: the five session branches extracted to
 * src/components/frame-sessions.tsx) — 1,550 lines. The TD-06.19b
 * step before it (the shell notice elements — the reset and idle toasts,
 * the map-mode and discarded-run announcers, the load / idle /
 * map-switch / auto-scout / challenge notices and the first-visit
 * queue — extracted to src/routes/-game-app/-shell-notices.tsx) measured
 * 1,670 on base b7401dd1. The TD-06.18b step before it (SessionLoadingFallback,
 * the story/on-device-model cluster, the Menu type, globeTierSplitFor,
 * and BAND_LABELS / startNoticeTarget extracted to modules beside the
 * composer in src/routes/-game-app/) measured 1,880. The TD-06.18a step
 * before it (the run storage helpers — readRunFrom and its
 * wrappers, the slot clearers and poolForRunStart — extracted to
 * src/routes/-game-app/run-storage.ts) measured 2,045. Later
 * Phase 4 module PRs may only lower it — except a review-mandated
 * fix that restores the DOM: the TD-06.16 fix round (B1/B2,
 * PR #636) raised it from 2,250 to 2,277 because the composer must
 * own the Play `<main>` props derivation call and the Home
 * SiteFooter placement; the B1 derivation itself lives in
 * use-play-main-props.ts, so the composer carries only the hook
 * call, the Play props and the footer JSX. TD-06.17c (PR #658)
 * raises it from 1,550 to 1,556: the composer now imports the
 * session surface from the facade and the constants leaf (two
 * import blocks where one stood) and carries the facade's
 * fail-closed guards (the bank fallback and the end-game base
 * check) — panel-reviewed as part of that PR. TD-06.19d lowers it
 * to 1,379: the challenge menu, the three region lists, and Home
 * moved into src/components/frame-home.tsx. TD-06.20d lowers it
 * to 781: the shell <main> moved into src/components/ui/shell-main.tsx
 * and the session ctx assembly into
 * src/routes/-game-app/build-session-ctx.ts. The Map Games umbrella
 * stays at 781: shelf state + wiring landed with one statement per
 * line (review cure — no line-cramming to beat the ceiling).
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const GAME_APP_SIZE_CEILING = 781;
export const GAME_APP_PATH = fileURLToPath(
  new URL("../src/routes/-game-app.tsx", import.meta.url),
);

/** Line count of a file, wc -l semantics (newline characters). */
export function countLines(filePath) {
  return readFileSync(filePath, "utf8").split("\n").length - 1;
}

/** Pure check, exported for the unit test. */
export function checkGameAppSize(lineCount, ceiling = GAME_APP_SIZE_CEILING) {
  if (!Number.isFinite(lineCount) || lineCount < 0) {
    return {
      ok: false,
      message: `game-app.tsx line count is missing or invalid (${lineCount})`,
    };
  }
  if (lineCount > ceiling) {
    return {
      ok: false,
      message: `game-app.tsx has ${lineCount.toLocaleString("en-US")} lines, ${(lineCount - ceiling).toLocaleString("en-US")} over the ${ceiling.toLocaleString("en-US")} ceiling — shrink it, do not raise the ceiling`,
    };
  }
  if (ceiling > lineCount) {
    return {
      ok: false,
      message: `ceiling ${ceiling.toLocaleString("en-US")} is higher than the real count ${lineCount.toLocaleString("en-US")} — lower the ceiling to the real count (no silent raising)`,
    };
  }
  return {
    ok: true,
    message: `game-app.tsx has ${lineCount.toLocaleString("en-US")} lines, at the ${ceiling.toLocaleString("en-US")} ceiling`,
  };
}

/** Read a file and check it against the ceiling. */
export function checkGameAppFile(
  filePath = GAME_APP_PATH,
  ceiling = GAME_APP_SIZE_CEILING,
) {
  const lineCount = countLines(filePath);
  return { ...checkGameAppSize(lineCount, ceiling), lineCount };
}

function main() {
  const result = checkGameAppFile();
  (result.ok ? console.log : console.error)(
    `check-game-app-size: ${result.message}`,
  );
  process.exit(result.ok ? 0 : 1);
}

if (resolve(process.argv[1] ?? "") === fileURLToPath(import.meta.url)) main();
