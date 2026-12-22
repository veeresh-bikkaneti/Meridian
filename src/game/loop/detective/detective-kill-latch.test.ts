import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

/**
 * Kill-latch wiring guard (CI detective-berth recovery failure,
 * 2026-12-21): Holmes berthed, the auto-kill latched, exitToDock
 * moved the body home — but the machine stayed in SEARCH_AREA, so
 * data-holmes-placement kept reading "berth" while
 * data-companion read "killed". The e2e gate caught it; this guard
 * pins the two host wires that cure it so they cannot silently
 * drop out:
 *  1. onKill exits SEARCH_AREA via the machine's berth-cancel
 *     event (gestureStarted), not just the body.
 *  2. A pause confirm racing the kill is gated on the immediate
 *     killed ref, before any pointerPaused dispatch — the mode
 *     state renders later than the latch fires.
 */

const here = dirname(fileURLToPath(import.meta.url));
const host = readFileSync(join(here, "DetectiveHost.tsx"), "utf8");

test("onKill exits SEARCH_AREA, not just the body", () => {
  const onKill = host.slice(host.indexOf("const onKill"), host.indexOf("const onRecover"));
  assert.ok(
    onKill.includes('dispatchRef.current({ type: "gestureStarted" })'),
    "onKill must dispatch gestureStarted so placement leaves berth",
  );
  assert.ok(onKill.includes("exitToDockRef.current(true)"));
});

test("pause confirm is gated on the killed ref before pointerPaused", () => {
  const gate = host.indexOf("if (companionKilledRef.current) return;");
  const dispatch = host.indexOf('dispatchRef.current({ type: "pointerPaused", point })');
  assert.ok(gate > -1, "killed-ref gate exists");
  assert.ok(dispatch > -1, "pointerPaused dispatch exists");
  assert.ok(gate < dispatch, "gate runs before the berth intent dispatch");
});
