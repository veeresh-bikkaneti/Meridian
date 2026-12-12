/**
 * `npm run lint:arch`: only the architecture guardrails, so CI can gate
 * on them without the rest of the ESLint backlog: imports point down
 * only (layer/no-upward-import, which also carries the folded-in
 * src/game -> src/subjects ban), no raw browser I/O outside the
 * platform ports (platform/no-raw-io), and no re-exports in screens
 * and shared UI (layer/no-reexport). See eslint/layer-rule.mjs;
 * today's violations are baselined in eslint/layer-baseline.json
 * (shrink-only) — except the re-export ban, which has no baseline.
 * The GameApp composer is wiring only (wiring/only, TD-LINT-1; see
 * eslint/wiring-only-rule.mjs). A feature is reachable from outside
 * only through its public entry (feature/public-entry, TD-LINT-2;
 * see eslint/feature-boundary-rule.mjs).
 */
import tseslint from "typescript-eslint";
import { layerArchConfigs } from "./eslint/layer-rule.mjs";
import { wiringOnlyConfig } from "./eslint/wiring-only-rule.mjs";
import { featureBoundaryConfig } from "./eslint/feature-boundary-rule.mjs";

export default [
  {
    files: ["src/**/*.{ts,tsx}"],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  ...layerArchConfigs,
  ...wiringOnlyConfig,
  ...featureBoundaryConfig,
];
