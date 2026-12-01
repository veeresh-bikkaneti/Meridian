/**
 * TD-06.17c — the session facade's runtime contract, executed against
 * substitute modules (the territory-preload.test.ts pattern): the
 * module import is cached, a failed import evicts and resolves (never
 * rejects) so the next call retries, every function delegates to the
 * landed module, and a call made before it lands fails closed to the
 * "no session" answer for its type while kicking exactly one import.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  formatSuccessRate,
  isIdleExpired,
  isSessionLive,
  preloadSession,
  readSession,
  setSessionModuleImporter,
  startSession,
  summarizeSession,
  touchSession,
} from "./session-facade.ts";
import type { Session } from "./session.ts";

type SessionModule = typeof import("./session.ts");

function stubModule(overrides: Record<string, unknown>): SessionModule {
  return overrides as unknown as SessionModule;
}

const fakeSession = { id: "s1", dateKey: "2026-12-01" } as Session;

test("preloadSession never rejects when the module import fails, and the next call retries", async () => {
  let attempts = 0;
  setSessionModuleImporter(() => {
    attempts += 1;
    return Promise.reject(new Error("chunk 404"));
  });
  try {
    await preloadSession();
    assert.equal(attempts, 1, "the failed import was attempted once");
    await preloadSession();
    assert.equal(attempts, 2, "a failed module import evicts, so the next call retries");
  } finally {
    setSessionModuleImporter(null);
  }
});

test("after the module lands, calls delegate to the real functions", async () => {
  const calls: string[] = [];
  setSessionModuleImporter(() =>
    Promise.resolve(
      stubModule({
        readSession: () => {
          calls.push("read");
          return fakeSession;
        },
        summarizeSession: (s: Session) => {
          calls.push("summarize");
          return { totalScore: 42, echoed: s.id };
        },
        startSession: (dateKey: string, now: number) => {
          calls.push("start");
          return { id: "fresh", dateKey, lastActivityAt: now };
        },
      }),
    ),
  );
  try {
    await preloadSession();
    assert.equal(readSession(), fakeSession, "readSession delegates");
    assert.deepEqual(
      summarizeSession(fakeSession),
      { totalScore: 42, echoed: "s1" },
      "summarizeSession delegates",
    );
    assert.deepEqual(calls, ["read", "summarize"], "each call hit the module once");
  } finally {
    setSessionModuleImporter(null);
  }
});

test("preloadSession is timeout-bounded: a hung import resolves fail-closed and the next call retries", async () => {
  let attempts = 0;
  setSessionModuleImporter(() => {
    attempts += 1;
    return new Promise<SessionModule>(() => {}); // never settles
  });
  try {
    await preloadSession(20);
    assert.equal(attempts, 1, "the hung import was attempted once");
    assert.equal(readSession(), null, "still fail-closed after the timeout");
    assert.equal(attempts, 2, "the hung attempt was evicted, so the next call retries");
  } finally {
    setSessionModuleImporter(null);
  }
});

test("calls before the module lands fail closed and kick exactly one import", async () => {
  let imports = 0;
  setSessionModuleImporter(() => {
    imports += 1;
    return Promise.resolve(stubModule({}));
  });
  try {
    assert.equal(readSession(), null, "reader fails closed to null");
    assert.equal(isSessionLive(fakeSession, "2026-12-01"), false, "live check fails closed to false");
    assert.equal(isIdleExpired(fakeSession, 10_000, 5_000), false, "expiry check fails closed to false");
    assert.equal(summarizeSession(fakeSession), null, "summary fails closed to null");
    assert.equal(startSession("2026-12-01", 123), null, "no fabricated session before the module lands");
    assert.equal(touchSession(fakeSession, 999), fakeSession, "transforms return their input unchanged");
    assert.equal(formatSuccessRate(1, 2), "—", "the no-data answer, never an invented rate");
    assert.equal(imports, 1, "the first call kicked exactly one module import");
    await preloadSession();
    assert.equal(imports, 1, "the kicked import is the cached one — no second import");
  } finally {
    setSessionModuleImporter(null);
  }
});
