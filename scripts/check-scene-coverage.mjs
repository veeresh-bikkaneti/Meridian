#!/usr/bin/env node
/**
 * check-scene-coverage.mjs: every subject item a child can be
 * dealt carries a clue scene — the owner's ruling behind issue
 * #692 (every question carries at least an animation).
 *
 * ONE WALK, EVERY SUBJECT. Each folder in src/subjects/ that
 * exports `itemsForGroup` (items.ts) is enumerated across all
 * three age bands, and each item is checked through the SAME
 * lookup the app uses: the subject's `clueSceneFor` when its
 * scenes.ts exports one (so a runtime-built scene — general
 * knowledge's opera-years-ago — counts as covered, because it
 * plays), else the keys of its exported scenes record. A
 * subject with no scenes.ts at all enumerates as all-gap.
 *
 * DARK: a subject whose index.ts default export carries
 * `released: false` cannot be played, so it cannot break the
 * promise; it is skipped and the skip is printed on every run.
 * The day it flips to released, this guard counts it again
 * and prebuild fails until its scenes exist — that flip-time
 * failure is the point. A subject whose released value cannot
 * be determined (no index.ts, the import throws, or released
 * is not a boolean) fails the check loudly, naming the
 * subject: never silently skipped, never silently counted.
 *
 * KNOWN: gaps that predate the guard are listed in
 * scripts/scene-coverage-baseline.json, printed as KNOWN on
 * every run, and fail as STALE once the item gains a scene, so
 * the list only shrinks. An unbaselined gap fails outright.
 * Baseline entries are NEVER added to make a new gap pass: a
 * new gap is fixed by adding a scene, not by listing it.
 *
 * Usage: npm run check:scenes
 *        node --experimental-strip-types scripts/check-scene-coverage.mjs
 *          [--root <repo>] [--baseline <path>]
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const GROUPS = ["7-10", "10-18", "18+"];

const FIX =
  "add a scene in src/subjects/<subject>/scenes.ts (a description in the subject's scenes record, keyed by the item id). " +
  "Baseline rule: entries in scripts/scene-coverage-baseline.json are never added to make a new gap pass — the baseline only shrinks, one entry per gap that gains a scene.";

/**
 * A subject's released flag, from the same default export the
 * registry reads (src/subjects/kit/registry.ts). index.ts
 * imports only its items.ts — already loaded above — and a
 * type; the case flow stays behind its lazy load(), so plain
 * Node can import it. Throws when the value cannot be
 * determined; the caller turns that into a loud failure.
 */
async function subjectReleased(dir) {
  const indexFile = join(dir, "index.ts");
  if (!existsSync(indexFile)) throw new Error("no index.ts");
  const mod = await import(pathToFileURL(indexFile).href);
  const released = mod?.default?.released;
  if (typeof released !== "boolean") {
    throw new Error("default export has no boolean `released`");
  }
  return released;
}

/** Every gap in one repo tree: [{ subject, item }], sorted,
 * plus the dark subjects skipped and the subjects whose
 * released value could not be determined. */
export async function findGaps(root) {
  const subjectsDir = join(root, "src", "subjects");
  const gaps = [];
  const subjects = [];
  const skipped = [];
  const errors = [];
  if (!existsSync(subjectsDir)) return { gaps, subjects, skipped, errors };
  for (const id of readdirSync(subjectsDir).sort()) {
    const dir = join(subjectsDir, id);
    if (!statSync(dir).isDirectory()) continue;
    const itemsFile = join(dir, "items.ts");
    if (!existsSync(itemsFile)) continue;
    const items = await import(pathToFileURL(itemsFile).href);
    if (typeof items.itemsForGroup !== "function") continue;
    let released;
    try {
      released = await subjectReleased(dir);
    } catch (err) {
      errors.push({ subject: id, reason: err.message });
      continue;
    }
    if (!released) {
      skipped.push(id);
      continue;
    }
    subjects.push(id);
    const ids = new Set();
    for (const group of GROUPS) {
      for (const item of items.itemsForGroup(group)) ids.add(item.id);
    }
    // The app-truth lookup: clueSceneFor when the subject
    // exports one (runtime-built scenes count as covered),
    // else the scenes record's keys. No scenes module at all
    // means every item is a gap.
    let covered = () => false;
    const scenesFile = join(dir, "scenes.ts");
    if (existsSync(scenesFile)) {
      const scenes = await import(pathToFileURL(scenesFile).href);
      if (typeof scenes.clueSceneFor === "function") {
        covered = (itemId) => scenes.clueSceneFor(itemId) != null;
      } else {
        const record = Object.values(scenes).find(
          (v) => v && typeof v === "object" && !Array.isArray(v),
        );
        if (record) covered = (itemId) => itemId in record;
      }
    }
    for (const itemId of [...ids].sort()) {
      if (!covered(itemId)) gaps.push({ subject: id, item: itemId });
    }
  }
  return { gaps, subjects, skipped, errors };
}

export async function runCheck({
  root = dirname(HERE),
  baseline = join(HERE, "scene-coverage-baseline.json"),
  log = console.log,
} = {}) {
  const { gaps, subjects, skipped, errors } = await findGaps(root);
  const key = (g) => `${g.subject} | ${g.item}`;
  const known = new Set(
    existsSync(baseline)
      ? JSON.parse(readFileSync(baseline, "utf8")).entries.map(key)
      : [],
  );
  const seen = new Set(gaps.map(key));
  let failed = 0;
  for (const id of skipped) {
    log(`SKIP DARK src/subjects/${id} (released: false — not playable yet; scenes are owed before the release flip)`);
  }
  for (const e of errors) {
    failed++;
    log(`UNREADABLE SUBJECT src/subjects/${e.subject} -> cannot determine its released value (${e.reason}); fix src/subjects/${e.subject}/index.ts so its default export carries a boolean released`);
  }
  for (const g of gaps) {
    if (known.has(key(g))) {
      log(`KNOWN ${key(g)}`);
    } else {
      failed++;
      log(`MISSING SCENE src/subjects/${g.subject} ${g.item} -> ${FIX.replace("<subject>", g.subject)}`);
    }
  }
  for (const k of known) {
    if (!seen.has(k)) {
      failed++;
      log(`STALE BASELINE ${k} -> the item has a scene now; remove its entry from scripts/scene-coverage-baseline.json`);
    }
  }
  log(`check-scene-coverage: subjects=${subjects.join(",")} gaps=${gaps.length} known=${known.size} dark=${skipped.join(",") || "none"}`);
  if (subjects.length === 0 && skipped.length === 0 && errors.length === 0) {
    failed++;
    log("EMPTY SCAN: no subject exports itemsForGroup");
  }
  log(failed ? `check-scene-coverage: GATE FAILED (${failed})` : "check-scene-coverage: GATE PASSED");
  return failed === 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opt = (name) => {
    const i = args.indexOf(name);
    return i !== -1 ? args[i + 1] : undefined;
  };
  const ok = await runCheck({
    root: opt("--root") ?? dirname(HERE),
    baseline: opt("--baseline") ?? join(HERE, "scene-coverage-baseline.json"),
  });
  process.exit(ok ? 0 : 1);
}
