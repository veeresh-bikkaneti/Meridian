/**
 * The composer line-count gauge for the build board (TD-04.4d).
 *
 * The board shows how far the composer (src/routes/-game-app.tsx) has
 * come down from its approved peak toward 800 lines. The curated
 * kanban.json is locked, so this gauge is never a seed key there: it
 * is built here, at publish time, and written into
 * public/build-board.json by publish-kanban.mjs.
 *
 *   start  2,277 — the approved peak (scripts/check-game-app-size.mjs,
 *                  the TD-06.16 fix round, PR #636).
 *   target   800 — the composer target in the owner's TD-04 rulings.
 *   now    measured — the file's line count, the same as `wc -l`
 *                  (newline characters). Never a number typed in here.
 *
 * Stdlib only. The size ceiling itself stays in check-game-app-size.mjs.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import gameAppLinesGaugeJson from "../../src/build-board/game-app-lines-gauge.json" with { type: "json" };

export const GAME_APP_FILE = "src/routes/-game-app.tsx";

/** Label, starting point and target, read from the one shared config. `now` is measured, never stored. */
export const GAME_APP_LINES_GAUGE = Object.freeze(gameAppLinesGaugeJson);

/**
 * Line count with `wc -l` semantics: the number of newline characters.
 * @param {string} text
 */
export function countLines(text) {
  let lines = 0;
  for (const ch of text) if (ch === "\n") lines += 1;
  return lines;
}

/**
 * The gauge object for the publish step, with `now` measured from the file on disk.
 * @param {string} root
 */
export function gameAppLinesGauge(root) {
  const text = readFileSync(join(root, GAME_APP_FILE), "utf8");
  return { ...GAME_APP_LINES_GAUGE, now: countLines(text) };
}
