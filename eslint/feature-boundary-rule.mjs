/**
 * Feature-boundary lint, slices 2a-2e (TD-LINT-2; `npm run lint:arch`).
 *
 * A feature area is reachable from outside only through its public
 * entry file (`index.ts`), so each area can change inside without
 * breaking its neighbours (bounded contexts). ENFORCED_FEATURES is
 * the one list of areas the rule covers: it starts with the nine
 * slice-2a areas (the eight with zero deep imports on main plus
 * src/game/coldtrail), slice 2b added src/map, slice 2c added
 * src/subjects/math (the shared subject-item contract moved down
 * to src/subjects/kit/subject-item.ts), slice 2d added
 * src/game/age-profile (its existing index.ts; it stays in the
 * domain layer), slice 2e added src/game/loop, and the list may
 * only GROW as later slices land — a feature joins only when it has
 * zero violations, so CI stays green with nothing tolerated. There
 * is no baseline and no allowlist.
 *
 * Test files (*.test.ts, *.test.tsx) are exempt, like the layer
 * rules. OWNER RULING (Dec 10, 2026): the test-file exemption is
 * ACKED; do not ask again.
 *
 * Type queries (`typeof import("...")`) are checked like imports.
 *
 * Slices still to land (owner-ruled order, Dec 10, 2026): none.
 * 2c math has joined. 2d age-profile joined through its existing
 * index.ts and stays in the domain layer. 2e (the game loop) has
 * joined.
 */

import { relPath, resolveImportTarget } from "./layer-rule.mjs";

/**
 * Feature roots the rule enforces, in repo-relative form. A root
 * joins only when it has an index.ts and zero deep imports from
 * outside in production code; nothing is ever removed or exempted
 * to make CI pass.
 */
export const ENFORCED_FEATURES = [
  "src/game/characters/holmes",
  "src/game/characters/watson",
  "src/game/coldtrail",
  "src/game/age-profile",
  "src/map",
  "src/subjects/chemistry",
  "src/subjects/general-knowledge",
  "src/subjects/journals",
  "src/subjects/math",
  "src/subjects/mental-math",
  "src/subjects/physics",
  "src/subjects/social-studies",
  "src/game/loop",
];

const isTest = (p) => /\.test\.(ts|tsx)$/.test(p);
const inside = (file, root) => file === root || file.startsWith(`${root}/`);

/**
 * The violation message for one import, or null when the import is
 * legal. Shared by the ESLint rule and the rule test, so the two can
 * never disagree about what a violation is.
 */
export function publicEntryViolation(importerFile, source) {
  const importer = relPath(importerFile);
  if (isTest(importer)) return null;
  const target = resolveImportTarget(importerFile, source);
  if (!target) return null;
  for (const feature of ENFORCED_FEATURES) {
    if (!inside(target, feature) || inside(importer, feature)) continue;
    if (target === `${feature}/index.ts` || target === `${feature}/index.tsx`) continue;
    return `Import ${feature} through its public entry (${feature}/index.ts), not ${target}. If the symbol is not exported there, export it from index.ts; if two features need it, move it down a layer (ARCHITECTURE.md).`;
  }
  return null;
}

const featureBoundaryPlugin = {
  rules: {
    "public-entry": {
      meta: { type: "problem", schema: [] },
      create(context) {
        const file = relPath(context.filename);
        if (isTest(file)) return {};
        // One code path for every dependency edge — static imports,
        // re-exports, dynamic import() and type queries all resolve
        // the same way.
        const check = (node, specifier) => {
          const message = publicEntryViolation(context.filename, specifier);
          if (message) context.report({ node, message });
        };
        const fromSource = (node) => {
          if (node.source) check(node, node.source.value);
        };
        return {
          ImportDeclaration: fromSource,
          ExportAllDeclaration: fromSource,
          ExportNamedDeclaration: fromSource,
          TSImportType: fromSource,
          ImportExpression(node) {
            if (node.source.type === "Literal" && typeof node.source.value === "string") {
              check(node, node.source.value);
            }
          },
          CallExpression(node) {
            // Parsers that shape import("...") as a call on an
            // Import callee land here instead of ImportExpression.
            const arg = node.arguments[0];
            if (node.callee.type === "Import" && arg?.type === "Literal" && typeof arg.value === "string") {
              check(node, arg.value);
            }
          },
        };
      },
    },
  },
};

export const featureBoundaryConfig = [
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/**/*.test.ts", "src/**/*.test.tsx"],
    plugins: { feature: featureBoundaryPlugin },
    rules: { "feature/public-entry": "error" },
  },
];
