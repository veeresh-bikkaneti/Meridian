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
 *
 * The ceiling alone invited that cramming (two statements, or two
 * object properties, packed on one line to stay under it), so the
 * check also rejects packed lines in this file: two statements
 * starting on one line, or two properties on one line inside an
 * object literal that otherwise runs one property per line
 * (spanning 4+ lines). Small single-line objects stay idiomatic.
 * The pre-cure file (packed setter pair and ctx properties)
 * fails; the cured file passes.
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(fileURLToPath(import.meta.url));
const ts = require("typescript");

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

/**
 * Packed lines in one source text, as { line, kind } rows: a
 * second statement starting on a line that already holds one, or
 * a second property on a line inside a multi-line object literal
 * (4+ lines — the one-property-per-line lists cramming hides in).
 * Parsed with the TypeScript AST, so semicolons inside strings,
 * for-loop headers, and comments never count.
 */
export function findPackedLines(source, fileName = "-game-app.tsx") {
  const sf = ts.createSourceFile(
    fileName,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const lineOf = (node) =>
    sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
  const packed = [];
  const visit = (node) => {
    if (ts.isBlock(node) || ts.isSourceFile(node) || ts.isCaseBlock(node)) {
      const statements = node.statements ?? [];
      for (let i = 1; i < statements.length; i++) {
        if (lineOf(statements[i]) === lineOf(statements[i - 1])) {
          packed.push({ line: lineOf(statements[i]), kind: "statement" });
        }
      }
    }
    if (ts.isObjectLiteralExpression(node)) {
      const span =
        sf.getLineAndCharacterOfPosition(node.getEnd()).line -
        sf.getLineAndCharacterOfPosition(node.getStart(sf)).line +
        1;
      if (span >= 4) {
        for (let i = 1; i < node.properties.length; i++) {
          if (lineOf(node.properties[i]) === lineOf(node.properties[i - 1])) {
            packed.push({ line: lineOf(node.properties[i]), kind: "property" });
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return packed;
}

/** Read a file and check it against the ceiling. */
export function checkGameAppFile(
  filePath = GAME_APP_PATH,
  ceiling = GAME_APP_SIZE_CEILING,
) {
  const lineCount = countLines(filePath);
  const size = checkGameAppSize(lineCount, ceiling);
  if (!size.ok) return { ...size, lineCount, packed: [] };
  const packed = findPackedLines(readFileSync(filePath, "utf8"), filePath);
  if (packed.length > 0) {
    const where = packed
      .map((p) => `line ${p.line} packs two ${p.kind}s`)
      .join(", ");
    return {
      ok: false,
      message: `${where} — one statement/property per line; move code out instead of cramming lines to beat the ${ceiling.toLocaleString("en-US")} ceiling`,
      lineCount,
      packed,
    };
  }
  return { ...size, lineCount, packed };
}

function main() {
  const result = checkGameAppFile();
  (result.ok ? console.log : console.error)(
    `check-game-app-size: ${result.message}`,
  );
  process.exit(result.ok ? 0 : 1);
}

if (resolve(process.argv[1] ?? "") === fileURLToPath(import.meta.url)) main();
