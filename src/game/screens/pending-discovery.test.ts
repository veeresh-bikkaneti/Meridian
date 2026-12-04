/**
 * TD-06.19d: what fillSessionFrame does while the screen registry
 * is still null. The filler itself is JSX (the unit runner has no
 * JSX transform), so the decision lives in pendingDiscovery and the
 * filler's source is pinned to call it and return true on loading.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pendingDiscovery, PENDING_SCREEN_LABEL } from "./pending-discovery.ts";

const here = dirname(fileURLToPath(import.meta.url));
const frameSessions = readFileSync(
  join(here, "../../components/frame-sessions.tsx"),
  "utf8",
);

describe("pendingDiscovery (TD-06.19d)", () => {
  it("null screens and an open registry flag is the loading fallback, not Home", () => {
    assert.deepEqual(pendingDiscovery(null, null, true), { kind: "loading" });
    assert.equal(PENDING_SCREEN_LABEL, "Loading…");
    const call = frameSessions.indexOf(
      "pendingDiscovery(ctx.screens, ctx.screensError, true)",
    );
    assert.ok(call >= 0, "fillSessionFrame must ask pendingDiscovery when a flag is open");
    const branch = frameSessions.slice(call, frameSessions.indexOf("pickScreen(ctx.screens", call));
    assert.match(branch, /if \(gate\.kind === "failed"\) throw gate\.error;/);
    assert.match(
      branch,
      /<SessionLoadingFallback label=\{PENDING_SCREEN_LABEL\} \/>/,
    );
    assert.match(branch, /return true;/);
  });

  it("null screens and no registry flag does not claim the frame", () => {
    assert.deepEqual(pendingDiscovery(null, null, false), { kind: "idle" });
    assert.ok(
      frameSessions.includes("if (ctx.loopOpen || ctx.coldTrailOpen) {"),
      "the discovery gate runs only for a registry flag",
    );
    assert.ok(frameSessions.trimEnd().endsWith("return false;\n}"), "no flag falls through");
  });

  it("a discovery failure is held until a registry flag is open, then thrown", () => {
    const error = new Error("stale screen-module");
    assert.deepEqual(pendingDiscovery(null, error, false), { kind: "idle" });
    assert.deepEqual(pendingDiscovery(null, error, true), { kind: "failed", error });
    assert.deepEqual(pendingDiscovery([{ id: "geodetective" }], error, true), { kind: "ready" });
    assert.deepEqual(pendingDiscovery([], null, true), { kind: "ready" });
  });
});
