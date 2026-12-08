/**
 * TD-06.17c (issue #621) — the session lazy boundary, in the repo's
 * source-pin style (cf. territory-lazy-boundary.test.ts).
 *
 * session.ts was statically imported by the shell, which folded it
 * into the first-load routes chunk. The shell now reaches it only
 * through session-facade.ts (a cached dynamic import) plus the
 * session-constants.ts leaf (pure data + dependency-free helpers).
 * These pins keep the wiring from creeping back: no shell file may
 * import a runtime name from "@/game/session" (types are erased and
 * stay allowed), the facade must load the module dynamically, and the
 * boot must await the module before its first restore read. The
 * facade's runtime contract is executed in session-facade.test.ts.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const read = (rel: string) => readFileSync(join(here, rel), "utf8");

const facadeSource = read("session-facade.ts");
const constantsSource = read("session-constants.ts");
const sessionSource = read("session.ts");
const routerSource = read("../components/use-shell-router.ts");
const shellSessionSource = read("../components/use-shell-session.ts");
const gameAppSource = read("../routes/-game-app.tsx");
// TD-06.20d: the composer's session-ctx assembly (and with it the
// startSession facade import) moved into build-session-ctx.ts beside
// the composer; the facade-reach pin follows it there.
const buildSessionCtxSource = read("../routes/-game-app/build-session-ctx.ts");
// Play is composed into the shell bundle (frame-sessions statically
// composes it), so its files are entry-graph too — same rule.
const playSource = read("../components/play.tsx");
const playLoadedSource = read("../components/play-loaded.tsx");
const runSummarySource = read("../components/run-summary.tsx");
const questionLabelSource = read("question-label.ts");
const shareActionSource = read("share-action.ts");

/** The names imported from a module specifier in one source file,
 * split into runtime names and type-only names. */
function importedNames(source: string, specifier: string) {
  const runtime: string[] = [];
  const types: string[] = [];
  const re = new RegExp(
    String.raw`import\s*\{([^{}]*)\}\s*from\s*"${specifier.replace("/", "\\/")}"`,
    "g",
  );
  for (const m of source.matchAll(re)) {
    for (const part of m[1].split(",")) {
      const name = part.trim();
      if (!name) continue;
      if (name.startsWith("type ")) types.push(name.slice(5));
      else runtime.push(name);
    }
  }
  return { runtime, types };
}

describe("TD-06.17c — the shell reaches the session module only through the facade", () => {
  it("the facade loads session.ts through a cached dynamic import, never a static one", () => {
    assert.ok(
      facadeSource.includes('import("./session.ts")'),
      "the facade must dynamically import the session module",
    );
    assert.ok(
      !/^import\s+(?!type)[^;]*from\s*"\.\/session\.ts"/m.test(facadeSource),
      "the facade must not statically import session.ts (types only)",
    );
    assert.ok(
      facadeSource.includes("loadedModule = mod"),
      "the facade caches the landed module",
    );
  });

  it("the constants leaf never imports session.ts", () => {
    assert.ok(
      !constantsSource.includes('from "./session.ts"'),
      "session-constants.ts must stay a leaf",
    );
    for (const name of ["IDLE_TIMEOUT_MS", "DIFFICULTY_LABELS", "EDITION_LABELS", "idleTimeoutFromSearch", "idleWarnMsFor"]) {
      assert.ok(constantsSource.includes(`export const ${name}`) || constantsSource.includes(`export function ${name}`),
        `the leaf owns ${name}`);
      assert.ok(sessionSource.includes(`from "./session-constants.ts"`),
        "session.ts re-exports the leaf names for existing importers");
    }
  });

  it("shell files import session runtime names only from the facade or the leaf", () => {
    for (const [label, source] of [
      ["use-shell-router", routerSource],
      ["use-shell-session", shellSessionSource],
      ["build-session-ctx", buildSessionCtxSource],
      ["play-loaded", playLoadedSource],
      ["run-summary", runSummarySource],
    ] as const) {
      const fromSession = importedNames(source, "@/game/session");
      assert.deepEqual(
        fromSession.runtime,
        [],
        `${label} must not import runtime names from "@/game/session" (got: ${fromSession.runtime.join(", ")})`,
      );
      const fromFacade = importedNames(source, "@/game/session-facade");
      assert.ok(fromFacade.runtime.length > 0, `${label} reaches the session through the facade`);
    }
    // The composer itself no longer reaches the session at all (the
    // ctx builder above does, on its behalf) — and it must never
    // import a session runtime name directly.
    const composerFromSession = importedNames(gameAppSource, "@/game/session");
    assert.deepEqual(
      composerFromSession.runtime,
      [],
      `-game-app must not import runtime names from "@/game/session" (got: ${composerFromSession.runtime.join(", ")})`,
    );
  });

  it("play.tsx imports no session runtime names at all (its session surface was dead)", () => {
    const fromSession = importedNames(playSource, "@/game/session");
    assert.deepEqual(fromSession.runtime, [], "play.tsx must not import runtime names from \"@/game/session\"");
    const fromFacade = importedNames(playSource, "@/game/session-facade");
    assert.deepEqual(fromFacade.runtime, [], "play.tsx uses no facade functions — types only");
  });

  it("the boot awaits preloadSession() before the first restore read", () => {
    const bodyStart = routerSource.indexOf("async function bootSavedRunBody");
    assert.ok(bodyStart >= 0, "bootSavedRunBody is async (TD-06.17c)");
    const awaitAt = routerSource.indexOf("await preloadSession()", bodyStart);
    const readAt = routerSource.indexOf("readSession()", bodyStart);
    assert.ok(awaitAt > bodyStart, "bootSavedRunBody awaits preloadSession()");
    assert.ok(readAt > awaitAt, "the first restore readSession() comes after the await");
  });

  it("the boot effect warms the module before any exit that bypasses the body", () => {
    const kickAt = routerSource.indexOf("void preloadSession();");
    const uncleanAt = routerSource.indexOf("if (isUncleanShutdown())");
    assert.ok(kickAt >= 0, "the boot effect kicks preloadSession()");
    assert.ok(
      uncleanAt > kickAt,
      "the kick precedes the unclean-shutdown exit, which sets ready without entering bootSavedRunBody",
    );
    assert.ok(
      facadeSource.includes("SESSION_PRELOAD_TIMEOUT_MS = 10_000"),
      "the boot await is timeout-bounded (#209's territory bound)",
    );
  });

  it("label readers outside the shell import the leaf, not the module", () => {
    assert.ok(
      questionLabelSource.includes('from "./session-constants.ts"'),
      "question-label.ts reads EDITION_LABELS from the leaf",
    );
    assert.ok(
      shareActionSource.includes('from "./session-constants.ts"'),
      "share-action.ts reads DIFFICULTY_LABELS from the leaf",
    );
    assert.ok(
      shareActionSource.includes('from "./session-facade.ts"'),
      "share-action.ts reaches formatSuccessRate through the facade",
    );
  });
});
