#!/usr/bin/env node
/**
 * check-duplicate-helpers.mjs — no new copy-pasted helper.
 *
 * The same helper defined twice drifts: prefetchTerritoryData and
 * its focus variant lived as identical local copies in choose.tsx
 * and map-games-shelf.tsx until review merged them into
 * territory-preload.ts. A name-only check cannot work here —
 * facades (session-facade/session), subject-parallel modules
 * (items.ts/validate.ts per subject), and route exports reuse
 * names on purpose. The copy-paste signature is narrower: same
 * function name AND identical body in two or more modules.
 *
 * Existing groups are baselined below, shrink-only (the
 * layer-baseline pattern): a new group, a baselined group
 * gaining a file, or a stale baseline entry all fail. Fixing a
 * group means deleting its baseline row in the same change.
 * Run directly, via `npm run check:duplicate-helpers`, and in CI
 * through `npm test` (scripts/check-duplicate-helpers.test.mjs
 * scans the real tree).
 *
 * Scope: top-level function declarations in src/ (test files
 * exempt, as in lint:arch). Arrow-const helpers are not scanned.
 */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(fileURLToPath(import.meta.url));
const ts = require("typescript");

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
export const SRC_DIR = join(repoRoot, "src");

/** Bodies shorter than this are idiom, not copy-paste. */
const MIN_BODY_LENGTH = 25;

/**
 * Baselined duplicate groups, shrink-only: { name, files } with
 * files sorted. Never add a row to make CI pass — extract the
 * shared helper instead; delete a row when its group is fixed.
 */
export const BASELINE = [
  { name: "assetBase", files: ["src/components/storyteller-home.tsx", "src/lib/asset-base.ts"] },
  { name: "childStrings", files: ["src/subjects/chemistry/validate.ts", "src/subjects/general-knowledge/validate.ts", "src/subjects/journals/validate.ts", "src/subjects/kit/validate-helpers.ts", "src/subjects/mental-math/validate.ts", "src/subjects/physics/validate.ts", "src/subjects/social-studies/validate.ts", "src/subjects/soil-lab/validate.ts"] },
  { name: "findGiveaway", files: ["src/subjects/chemistry/validate.ts", "src/subjects/general-knowledge/validate.ts", "src/subjects/journals/validate.ts", "src/subjects/kit/validate-helpers.ts", "src/subjects/mental-math/validate.ts", "src/subjects/physics/validate.ts", "src/subjects/social-studies/validate.ts", "src/subjects/soil-lab/validate.ts"] },
  { name: "findGiveawayIn", files: ["src/subjects/chemistry/validate.ts", "src/subjects/general-knowledge/validate.ts", "src/subjects/journals/validate.ts", "src/subjects/kit/validate-helpers.ts", "src/subjects/mental-math/validate.ts", "src/subjects/physics/validate.ts", "src/subjects/social-studies/validate.ts", "src/subjects/soil-lab/validate.ts"] },
  { name: "findLiteralYear", files: ["src/subjects/chemistry/validate.ts", "src/subjects/general-knowledge/validate.ts", "src/subjects/journals/validate.ts", "src/subjects/kit/validate-helpers.ts", "src/subjects/mental-math/validate.ts", "src/subjects/physics/validate.ts", "src/subjects/social-studies/validate.ts", "src/subjects/soil-lab/validate.ts"] },
  { name: "focusablesIn", files: ["src/components/ui/first-visit-queue.tsx", "src/components/ui/site-header-drawer.ts"] },
  { name: "freshFallback", files: ["src/platform/storage/browser-storage.ts", "src/platform/storage/fake-storage.ts"] },
  { name: "gcd", files: ["src/components/ui/clue-scene/clue-scene-kinds-e.tsx", "src/components/ui/clue-scene/clue-scene-kinds-f.tsx"] },
  { name: "isEdition", files: ["src/game/challenge.ts", "src/game/session.ts"] },
  { name: "isFiniteNumber", files: ["src/game/learning.ts", "src/game/review-deck.ts"] },
  { name: "isNonNegativeInt", files: ["src/components/ui/pack-shelf-data.ts", "src/game/loop/store.ts"] },
  { name: "isRawRow", files: ["src/subjects/chemistry/items.ts", "src/subjects/general-knowledge/items.ts", "src/subjects/math/items.ts", "src/subjects/physics/items.ts", "src/subjects/social-studies/items.ts"] },
  { name: "isTerminal", files: ["src/platform/audio/browser-voice.ts", "src/platform/audio/fake-voice.ts"] },
  { name: "loadClipIds", files: ["src/subjects/chemistry/validate.ts", "src/subjects/general-knowledge/validate.ts", "src/subjects/journals/validate.ts", "src/subjects/kit/validate-helpers.ts", "src/subjects/mental-math/validate.ts", "src/subjects/physics/validate.ts", "src/subjects/social-studies/validate.ts", "src/subjects/soil-lab/validate.ts"] },
  { name: "loadStillIds", files: ["src/subjects/chemistry/validate.ts", "src/subjects/general-knowledge/validate.ts", "src/subjects/journals/validate.ts", "src/subjects/kit/validate-helpers.ts", "src/subjects/mental-math/validate.ts", "src/subjects/physics/validate.ts", "src/subjects/social-studies/validate.ts", "src/subjects/soil-lab/validate.ts"] },
  { name: "mulberry32", files: ["src/board/status-core.ts", "src/game/challenge.ts", "src/game/daily.ts"] },
  { name: "normalizeSnapshotBand", files: ["src/components/play-loaded.tsx", "src/game/loop/LoopScreen.tsx"] },
  { name: "prefersReducedMotion", files: ["src/components/ui/LoopMap.tsx", "src/map/satellite-map.tsx"] },
  { name: "projectAnswer", files: ["src/subjects/chemistry/items.ts", "src/subjects/general-knowledge/items.ts", "src/subjects/journals/items.ts", "src/subjects/math/items.ts", "src/subjects/mental-math/items.ts", "src/subjects/physics/items.ts", "src/subjects/social-studies/items.ts", "src/subjects/soil-lab/items.ts"] },
  { name: "readJsonValue", files: ["src/lib/map-crash-marker.ts", "src/map/capability.ts"] },
  { name: "resolveStorage", files: ["src/game/challenge-attempts.ts", "src/game/learning.ts", "src/game/review-deck.ts"] },
  { name: "safeStorage", files: ["src/board/live-feed.ts", "src/build-board/kanban-live.ts"] },
  { name: "staticGateAtMount", files: ["src/components/age-profile/LockedTileFilm.tsx", "src/components/ui/card-film.tsx"] },
  { name: "storage", files: ["src/game/audio/sfx.ts", "src/game/loop/store.ts", "src/game/sports-ai.ts", "src/game/story-ai.ts"] },
  { name: "toAnswerEntry", files: ["src/subjects/chemistry/items.ts", "src/subjects/general-knowledge/items.ts", "src/subjects/journals/items.ts", "src/subjects/math/items.ts", "src/subjects/mental-math/items.ts", "src/subjects/physics/items.ts", "src/subjects/social-studies/items.ts", "src/subjects/soil-lab/items.ts"] },
  { name: "toUnitItem", files: ["src/subjects/chemistry/items.ts", "src/subjects/general-knowledge/items.ts", "src/subjects/journals/items.ts", "src/subjects/math/items.ts", "src/subjects/mental-math/items.ts", "src/subjects/physics/items.ts", "src/subjects/social-studies/items.ts", "src/subjects/soil-lab/items.ts"] },
  { name: "usePrefersReducedMotion", files: ["src/components/question-bubble.tsx", "src/components/result-card.tsx"] },
];

/** Top-level functions of one source text: { name, bodyHash }. */
export function topLevelFunctions(source, fileName = "module.ts") {
  const sf = ts.createSourceFile(
    fileName,
    source,
    ts.ScriptTarget.Latest,
    true,
    fileName.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const out = [];
  for (const stmt of sf.statements) {
    if (!ts.isFunctionDeclaration(stmt) || !stmt.name || !stmt.body) continue;
    const body = stmt.body.getText(sf).replace(/\s+/g, " ").trim();
    if (body.length < MIN_BODY_LENGTH) continue;
    out.push({
      name: stmt.name.text,
      bodyHash: createHash("sha256").update(body).digest("hex").slice(0, 12),
    });
  }
  return out;
}

function listSourceFiles(dir) {
  const out = [];
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, ent.name);
    if (ent.isDirectory()) out.push(...listSourceFiles(full));
    else if (/\.tsx?$/.test(ent.name) && !/\.test\.tsx?$/.test(ent.name)) {
      out.push(full);
    }
  }
  return out.sort();
}

/**
 * Duplicate groups under a root: same name + identical body in
 * 2+ files, as { name, files } with repo-relative sorted files.
 */
export function scanDuplicateHelpers(root = SRC_DIR) {
  const groups = new Map();
  for (const file of listSourceFiles(root)) {
    const rel = relative(repoRoot, file);
    for (const fn of topLevelFunctions(readFileSync(file, "utf8"), file)) {
      const key = `${fn.name}\n${fn.bodyHash}`;
      if (!groups.has(key)) groups.set(key, { name: fn.name, files: new Set() });
      groups.get(key).files.add(rel);
    }
  }
  return [...groups.values()]
    .filter((g) => g.files.size > 1)
    .map((g) => ({ name: g.name, files: [...g.files].sort() }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Compare live groups against the baseline. Returns problem
 * strings; empty means the ratchet holds.
 */
export function checkDuplicateHelpers(
  groups = scanDuplicateHelpers(),
  baseline = BASELINE,
) {
  const problems = [];
  const baseByName = new Map(baseline.map((b) => [b.name, b]));
  const liveNames = new Set();
  for (const group of groups) {
    liveNames.add(group.name);
    const base = baseByName.get(group.name);
    if (!base) {
      problems.push(
        `new duplicate helper "${group.name}" in ${group.files.join(", ")} — extract one shared helper and import it in both places instead of copying it`,
      );
      continue;
    }
    for (const file of group.files) {
      if (!base.files.includes(file)) {
        problems.push(
          `duplicate helper "${group.name}" gained a copy in ${file} — import the shared helper instead; the baseline only shrinks`,
        );
      }
    }
  }
  for (const base of baseline) {
    if (!liveNames.has(base.name)) {
      problems.push(
        `stale baseline row for "${base.name}" — the duplicate is gone; delete its row from scripts/check-duplicate-helpers.mjs`,
      );
    }
  }
  return problems;
}

function main() {
  const problems = checkDuplicateHelpers();
  if (problems.length === 0) {
    console.log(
      `check-duplicate-helpers: no new duplicate helper (${BASELINE.length} baselined groups, shrink-only)`,
    );
    return;
  }
  for (const p of problems) console.error(`check-duplicate-helpers: ${p}`);
  process.exit(1);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
