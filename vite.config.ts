import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Plugin } from "vite";
import { defineConfig, transformWithEsbuild } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { nitro } from "nitro/vite";
import { cloudflare } from "@cloudflare/vite-plugin";
// @ts-expect-error JS plugin alongside the TS vite config
import { grokPwaPlugin } from "./scripts/grok-pwa-plugin.mjs";
// @ts-expect-error JS plugin alongside the TS vite config
import { noswHatchPlugin } from "./scripts/nosw-hatch-plugin.mjs";
// @ts-expect-error JS plugin alongside the TS vite config
import { crashWatchdogPlugin } from "./scripts/crash-watchdog-plugin.mjs";
// @ts-expect-error JS plugin alongside the TS vite config
import { fingerprintSwPlugin } from "./scripts/fingerprint-sw-plugin.mjs";
// @ts-expect-error JS plugin alongside the TS vite config
import { buildMetaPlugin } from "./scripts/build-meta-plugin.mjs";
// @ts-expect-error JS plugin alongside the TS vite config
import { appEnvPlugin } from "./scripts/app-env-plugin.mjs";
// @ts-expect-error JS module alongside the TS vite config
import { resolveBuildId } from "./scripts/build-id.mjs";

/**
 * Build ID baked into the bundle (see src/game/build-staleness.ts). Prefers
 * the prebuild-written public/build-meta.json so the baked ID and the served
 * meta can never disagree; falls back to resolveBuildId() when prebuild has
 * not run (dev server). This matters in the timestamp-fallback path (no git,
 * e.g. tarball builds), where two independent resolutions would diverge and
 * every chunk error would falsely offer a refresh.
 */
function buildIdForBundle(): string {
  try {
    const meta = JSON.parse(
      readFileSync(new URL("./public/build-meta.json", import.meta.url), "utf8"),
    ) as { buildId?: unknown };
    if (typeof meta.buildId === "string" && meta.buildId.length > 0) return meta.buildId;
  } catch {
    // Not written yet (dev) — fall through to a fresh resolution.
  }
  return resolveBuildId();
}

/**
 * The ONE build id for this vite invocation (WI-7a). Computed once and
 * shared by the bundle `define`, the fingerprint-sw plugin and the
 * build-meta plugin, so the baked id, the sw.js VERSION and the served
 * build-meta.json are the same string by construction — two separate
 * buildIdForBundle() calls could diverge on the timestamp fallback.
 */
const BUILD_ID = buildIdForBundle();
import { isMigrationFile } from "./scripts/migration-plan.mjs";

/** The files `src/lib/db.ts` globs — same directory, same non-recursive scope. */
function hasGlobbedMigrations(root: string): boolean {
  try {
    return readdirSync(join(root, "migrations")).some(isMigrationFile);
  } catch {
    return false;
  }
}

/**
 * Finish PGLite bootstrap during dev-server setup (before traffic). Vite awaits
 * async `configureServer` hooks. Production: `src/lib/db` kicks `ensureDbReady`
 * on import.
 *
 * Vite awaiting the hook puts this on time-to-first-render, so an app with no
 * migrations — no schema to apply — skips it entirely rather than paying for a
 * PGLite instance it never queries.
 */
function maplibreWorkerPlugin(): Plugin {
  return {
    name: "maplibre-worker-files",
    apply: "build",
    async generateBundle() {
      const environment = (this as { environment?: { name?: string } }).environment?.name;
      if (environment && environment !== "client") return;
      const dir = join("node_modules", "maplibre-gl", "dist");
      for (const name of ["maplibre-gl-worker.mjs", "maplibre-gl-shared.mjs"]) {
        // These files are copied, not bundled, so build.target never
        // rewrites them — and the shipped shared file carries class
        // static blocks, a syntax error before Safari 16.4. Lower the
        // copies to the same Safari 15 floor as the bundle before
        // emitting, or scripts/check-syntax.mjs fails on them.
        const source = readFileSync(join(dir, name), "utf8");
        const lowered = await transformWithEsbuild(source, name, {
          loader: "js",
          target: "safari15",
          minify: true,
        });
        this.emitFile({
          type: "asset",
          fileName: `assets/${name}`,
          source: lowered.code,
        });
      }
    },
  };
}

/**
 * Keep the canonical `chunks/globe.json` out of the bundles.
 *
 * The Globe runtime loads the derived per-tier files in
 * `data/geonames/tiers/` (scripts/globe-tiers.mjs). The generic region
 * loader's `import(\`./data/geonames/chunks/${regionId}.json\`)` makes Vite
 * glob-bundle every file in `chunks/`, which would also ship the 13.7 MB
 * canonical Globe chunk as a lazy asset nothing ever fetches. Stubbing it
 * here keeps dist (and the deploy) free of that dead weight. Nothing imports
 * it at runtime — if that ever regressed, the empty stub fails the loader's
 * meta check (fail closed) rather than dealing a partial pool.
 */
function omitCanonicalGlobeChunkPlugin(): Plugin {
  const STUB_ID = "\0meridian:omitted-globe-chunk";
  return {
    name: "meridian:omit-canonical-globe-chunk",
    apply: "build",
    enforce: "pre",
    async resolveId(source, importer, options) {
      if (!source.endsWith("globe.json")) return null;
      const resolved = await this.resolve(source, importer, { ...options, skipSelf: true });
      if (resolved && resolved.id.replace(/\\/g, "/").endsWith("/data/geonames/chunks/globe.json")) {
        return STUB_ID;
      }
      return null;
    },
    load(id) {
      return id === STUB_ID ? "export default {};" : null;
    },
  };
}

/**
 * Keep the GeoNames place data out of the SERVER (ssr) bundle.
 *
 * `src/game/generated-places.ts` loads region chunks, globe tiers and fact
 * indexes with dynamic `import()`s — a client-side, after-region-selection
 * concern; the server never deals a pool (see that file's header: chunks
 * are fetched the first time a player picks a region). The bundler still
 * emits one lazy module per data file into the ssr output (~37 MB of the
 * ~46 MB Worker script), and `wrangler deploy` uploads every emitted
 * module. On 2026-11-13 Cloudflare's startup validation began rejecting
 * the script with "Script startup exceeded memory limits" (code 10021):
 * a byte-identical re-upload of the then-deployed version (built from
 * 901a3e1, uploaded fine on 2026-11-12) fails the same check, and the
 * cf930de9 build passes it once these data modules are removed — the data
 * is what pushes startup over the limit. Stubbing the data modules in
 * the ssr environment only (the manifest stays — picker counts are read
 * server-side) mirrors `omitCanonicalGlobeChunkPlugin` above: if a server
 * path ever did call a chunk loader, the empty stub fails the loader's
 * meta check (fail closed) instead of dealing a partial pool. The client
 * bundle is untouched and keeps loading the real chunks as static assets.
 */
function ssrGeonamesDataStubPlugin(): Plugin {
  const STUB_ID = "\0meridian:ssr-geonames-data-stub";
  return {
    name: "meridian:ssr-geonames-data-stub",
    apply: "build",
    enforce: "pre",
    resolveId(source) {
      const environment = (this as { environment?: { name?: string } }).environment?.name;
      if (environment !== "ssr") return null;
      // Match on the specifier itself, not a resolve round-trip: the only
      // import sites are the three dynamic-import globs in
      // src/game/generated-places.ts (chunks/, tiers/, facts/), and a
      // round-trip through the neighbouring omit plugin's own resolveId
      // left chunks/globe.json unstubbed in this environment.
      const spec = source.replace(/\\/g, "/");
      if (!spec.endsWith(".json") || !spec.includes("data/geonames/")) return null;
      if (spec.endsWith("data/geonames/manifest.json")) return null;
      return STUB_ID;
    },
    load(id) {
      return id === STUB_ID ? "export default {};" : null;
    },
  };
}

function pgliteBootstrapPlugin(): Plugin {
  return {
    name: "app-builder:pglite-bootstrap",
    apply: "serve",
    async configureServer(server) {
      if (!hasGlobbedMigrations(server.config.root)) return;
      try {
        const mod = (await server.ssrLoadModule("/src/lib/db.ts")) as {
          ensureDbReady?: () => Promise<void>;
        };
        if (typeof mod.ensureDbReady === "function") {
          await mod.ensureDbReady();
        }
      } catch (err) {
        console.error("[app-builder] DB bootstrap failed:", err);
        throw err;
      }
    },
  };
}

/**
 * Bake build-time `CONTACT_ALLOWED_ORIGINS` into the server-only ("ssr")
 * Worker bundle as a fallback when that allowlist is a Workers Builds
 * build variable rather than a runtime binding.
 *
 * The contact webhook secret is not baked. It is a runtime Worker secret
 * read only by src/lib/contact/runtime-config.server.ts.
 *
 * Scoped strictly to `name === "ssr"` and `!githubPages`: client bundles and
 * the GitHub Pages static build always receive `""`, so the allowlist can
 * never leak into `dist/client` or `.vercel/output/static`.
 */
function ssrContactEnvPlugin(): Plugin {
  return {
    name: "meridian:ssr-contact-env",
    configEnvironment(name) {
      const isSsr = name === "ssr" && !githubPages;
      return {
        define: {
          __MERIDIAN_SSR_CONTACT_ALLOWED_ORIGINS__: JSON.stringify(
            isSsr ? (process.env.CONTACT_ALLOWED_ORIGINS ?? "") : "",
          ),
        },
      };
    },
  };
}

// `0.0.0.0:8080` is the live-preview contract — don't change host/port.
// The dev server starts once `src/router.tsx` and `src/routes/` exist — see
// AGENTS.md § "First scaffold".
// GitHub Pages is a second, static build. The preview and the Vercel build
// stay on `/` with the Nitro server.
const githubPages = process.env.GITHUB_PAGES === "1";

export default defineConfig(({ command, isPreview }) => ({
  base: githubPages ? "/Meridian/" : "/",
  define: {
    // Baked-in build identity for deploy-awareness (see src/game/build-staleness.ts).
    __MERIDIAN_BUILD_ID__: JSON.stringify(BUILD_ID),
  },
  server: {
    host: "0.0.0.0",
    port: 8080,
    strictPort: true,
  },
  preview: {
    host: "127.0.0.1",
    port: 8081,
    strictPort: true,
  },
  resolve: { tsconfigPaths: true },
  build: {
    // Safari 15 / iOS 15 floor: older iPhones (6s/7/SE-1 top out at iOS
    // 15.8) must be able to parse every client chunk — class static
    // blocks and other post-15 syntax are a hard syntax error there,
    // and a chunk that never parses never runs its fallback. Only the
    // Safari/iOS floor moves down from Vite 8's Baseline default
    // (safari16.4); the Chromium/Firefox/Edge floors stay modern.
    // scripts/check-syntax.mjs enforces this on the built dist.
    target: ["chrome107", "edge107", "firefox104", "safari15", "ios15"],
    rollupOptions: {
      output: {
        advancedChunks: {
          groups: [
            {
              // One chunk for the shared page shell and the low-level
              // modules only it splits out (entry-size fix): left to
              // the default splitter, the shell's first-paint modules
              // land in five small files whose per-file overhead pushes
              // the entry JS ~0.5 KB gzip over its budget. Same modules,
              // one file boundary; nothing about what loads changes.
              name: "shell",
              test: /(?:src\/components\/ui\/(?:site-header|site-footer|page-column|page-shell|home-button|site-links)\.tsx?|src\/lib\/cn\.ts|tailwind-merge|clsx|react-jsx-runtime|createLucideIcon|lucide-react\/dist\/esm\/Icon\.js|lucide-react\/dist\/esm\/icons\/house\.js|preload-helper)/,
            },
          ],
        },
      },
    },
  },
  plugins: [
    pgliteBootstrapPlugin(),
    ssrContactEnvPlugin(),
    // Dev-only /__app-env endpoint.
    appEnvPlugin(),
    // PWA head + ?install=1 tutorial page; runs before Start/Nitro.
    grokPwaPlugin(),
    tailwindcss(),
    // Cloudflare deploy shape for the production Worker: builds the
    // "ssr" environment into the bundle `wrangler deploy` uploads (the
    // entry is src/server.ts — see the root wrangler.jsonc) and writes
    // the config that deploy follows. Scoped to the ssr environment
    // only, so the client build and the GitHub Pages build are
    // unchanged in substance — the only exceptions are an inert
    // `.assetsignore` (+24 B), `_shell.html` +282 B (its embedded
    // router manifest now also lists the home route), and growth
    // in the unpublished `dist/server` build intermediate.
    // Must be registered before tanstackStart.
    // Why: docs/reviews/2026-10-22-wrangler-config-entry.md (WI-19b).
    cloudflare({ viteEnvironment: { name: "ssr" } }),
    tanstackStart(githubPages ? { spa: { enabled: true } } : undefined),
    // ?nosw=1 escape hatch AFTER tanstackStart: its buildApp post hook must
    // run after TanStack's prerender wrote _shell.html (same post order +
    // post enforce → later registration wins). See scripts/nosw-hatch-plugin.mjs.
    noswHatchPlugin(),
    // Inline crash watchdog AFTER tanstackStart (same post-order reason as
    // the nosw hatch): reports boot_failure when the bundle never loads.
    // See scripts/crash-watchdog-plugin.mjs.
    crashWatchdogPlugin(),
    // Fingerprint the service worker with the build ID. Runs inside the
    // build so it works even when vite is invoked directly (bypassing npm
    // lifecycle hooks). Idempotent — safe alongside postbuild hooks.
    // See scripts/fingerprint-sw-plugin.mjs.
    fingerprintSwPlugin(BUILD_ID),
    // Write build-meta.json into the build output with the SAME id.
    // The npm prebuild hooks write public/build-meta.json, but a direct
    // vite invocation (the Workers Builds path) bypasses them — before
    // this plugin, that path served no meta file at all on a fresh
    // checkout. See scripts/build-meta-plugin.mjs.
    buildMetaPlugin(BUILD_ID),
    ...(githubPages
      ? []
      : command === "build" || isPreview
        ? [
            nitro({
              preset: "vercel",
              // Auto-registers server/middleware/* (the PWA install page +
              // manifest + head-tag middleware). Nitro v3 defaults serverDir to
              // false, so removing this silently unwires /?install=1 on deploys.
              serverDir: "./server",
            }),
          ]
        : []),
    viteReact(),
    maplibreWorkerPlugin(),
    omitCanonicalGlobeChunkPlugin(),
    ssrGeonamesDataStubPlugin(),
  ],
}));
