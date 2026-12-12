#!/usr/bin/env node
/**
 * check-e2e-nav.mjs — a spec may not tap a Map Games shelf entry
 * straight from Home.
 *
 * The four map games moved behind the umbrella shelf (2026-12-11):
 * State / Country / Globe / GeoDetective / Cold Trail / Review
 * entries exist only on the shelf, so a spec that lands on Home
 * (goto, freshBoot, or a Home return) and taps one without opening
 * the shelf first times out. That stale pattern shipped three
 * rounds in a row (layout-overflow + observability, then
 * friend-challenge package-b in CI), so it is checked, not
 * remembered: run directly, via `npm run check:e2e-nav`, and in
 * CI through `npm test` (scripts/check-e2e-nav.test.mjs scans the
 * real tree).
 *
 * The one supported way in is openMapGames(page) from
 * tests/e2e/helpers.ts (startGlobeRun / startCountryRun wrap it).
 * The GeoDetective Resume and Review chips on the Home umbrella
 * card are deliberately NOT shelf entries — tapping those from
 * Home is legal and never flagged.
 *
 * What the scan proves, per file, in source order: after a Home
 * landing, the next shelf-entry tap must be preceded by a shelf
 * opening. A tap with no Home landing before it in the same test
 * or helper is the caller's setup and is not judged here — the
 * caller that landed on Home is judged at its own tap.
 */
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
export const E2E_DIR = join(repoRoot, "tests", "e2e");

/**
 * Accessible names that exist only on the Map Games shelf
 * (src/components/map-games-shelf.tsx). Playwright name matching
 * is substring by default, so "State" also matches the edition
 * button whose full name carries its "Choose a state" subline.
 */
export const SHELF_ENTRIES = [
  "State",
  "Country",
  "Globe",
  "Choose a state",
  "Choose a country",
  "Play the globe",
  "GeoDetective: Solve a mystery",
  "Cold Trail: Start the trail",
  "Cold Trail: Resume the trail",
  "Review my misses: Start review",
];

const ENTRY_CLICK =
  /getByRole\(\s*"button"\s*,\s*\{\s*name:\s*(?:"([^"]+)"|\/([^/]+)\/)[^}]*\}\s*\)\s*(?:\.(?:first|last)\(\)\s*)?\.\s*(?:click|tap)\s*\(/g;
const BOUNDARY = /^[ \t]*(?:test|it)(?:\.\w+)?\s*\(|^[ \t]*(?:export\s+)?(?:async\s+)?function\s+\w+/gm;
const GOTO = /\.goto\s*\(|freshBoot\s*\(/g;
const HOME_RETURN =
  /getByRole\(\s*"button"\s*,\s*\{\s*name:\s*"(?:Meridian home|Home)"[^}]*\}\s*\)\s*(?:\.(?:first|last)\(\)\s*)?\.\s*click\s*\(|getByTestId\(\s*"shelf-back"\s*\)\s*\.\s*click\s*\(/g;
const SHELF_OPEN =
  /openMapGames\s*\(|startGlobeRun\s*\(|startCountryRun\s*\(|getByTestId\(\s*"map-games-open"\s*\)\s*\.\s*click\s*\(|\.goBack\s*\(/g;

function lineOf(source, index) {
  return source.slice(0, index).split("\n").length;
}

/**
 * Scan one spec/helper source. Returns violations as
 * { line, entry, landedLine } — a shelf-entry tap whose nearest
 * preceding navigation landed on Home with no shelf opening
 * between the landing and the tap.
 */
export function scanE2eNav(source) {
  const events = [];
  for (const m of source.matchAll(BOUNDARY)) {
    events.push({ index: m.index, kind: "boundary" });
  }
  for (const m of source.matchAll(GOTO)) {
    // A #map-games deep link lands on the shelf, not Home.
    const stmt = source.slice(m.index, m.index + 160);
    events.push({
      index: m.index,
      kind: stmt.includes("#map-games") ? "shelf" : "home",
    });
  }
  for (const m of source.matchAll(HOME_RETURN)) {
    events.push({ index: m.index, kind: "home" });
  }
  for (const m of source.matchAll(SHELF_OPEN)) {
    events.push({ index: m.index, kind: "shelf" });
  }
  for (const m of source.matchAll(ENTRY_CLICK)) {
    const entry = m[1] ?? m[2];
    if (SHELF_ENTRIES.includes(entry)) {
      events.push({ index: m.index, kind: "entry", entry });
    }
  }
  events.sort((a, b) => a.index - b.index);

  const violations = [];
  let landedHomeLine = null;
  for (const event of events) {
    if (event.kind === "boundary" || event.kind === "shelf") {
      landedHomeLine = null;
    } else if (event.kind === "home") {
      landedHomeLine = lineOf(source, event.index);
    } else if (event.kind === "entry") {
      if (landedHomeLine !== null) {
        violations.push({
          line: lineOf(source, event.index),
          entry: event.entry,
          landedLine: landedHomeLine,
        });
      }
      // Entering a game ends the Home landing either way.
      landedHomeLine = null;
    }
  }
  return violations;
}

/** Every violation in tests/e2e, as { file, line, entry, landedLine }. */
export function checkE2eNav(dir = E2E_DIR) {
  const violations = [];
  for (const name of readdirSync(dir).sort()) {
    if (!name.endsWith(".ts")) continue;
    const file = join(dir, name);
    for (const v of scanE2eNav(readFileSync(file, "utf8"))) {
      violations.push({ file: relative(repoRoot, file), ...v });
    }
  }
  return violations;
}

function main() {
  const violations = checkE2eNav();
  if (violations.length === 0) {
    console.log(
      "check-e2e-nav: no shelf-entry tap lands straight from Home",
    );
    return;
  }
  for (const v of violations) {
    console.error(
      `check-e2e-nav: ${v.file}:${v.line} taps "${v.entry}" after landing on Home (line ${v.landedLine}) — that entry lives on the Map Games shelf; add await openMapGames(page); (tests/e2e/helpers.ts) before the tap`,
    );
  }
  process.exit(1);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
