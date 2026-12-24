/**
 * Service-worker wait-for-tap contract (owner, 2026-12-22).
 *
 * The update pill must truly gate the new version: while a worker is
 * waiting, no reload/navigation may leak the new deploy's shell in.
 * These tests execute public/sw.js in a vm sandbox with mocked
 * caches/fetch and assert observable fetch-event behavior:
 *  - navigation serves THIS version's cached shell, network untouched
 *  - deep links serve/cache under their OWN URL, never the Home doc
 *  - flags.json stays network-first (kill switch)
 *  - a hashed chunk 404 evicts the pinned shell, so chunk-recovery's
 *    reload reaches the current shell
 *  - shell-cache miss + network failure falls back to offline.html
 *  - install never calls skipWaiting (tap-only activation)
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import vm from "node:vm";

const SW_SOURCE = readFileSync(
  new URL("../../public/sw.js", import.meta.url),
  "utf8",
);
const ORIGIN = "https://meridian.example";

interface FakeResponse {
  ok: boolean;
  status: number;
  body: string;
  clone: () => FakeResponse;
}
function res(body: string, status = 200): FakeResponse {
  const r: FakeResponse = {
    ok: status >= 200 && status < 300,
    status,
    body,
    clone: () => res(body, status),
  };
  return r;
}

function loadSw(network: Map<string, FakeResponse | Error>) {
  const stores = new Map<string, Map<string, FakeResponse>>();
  const fetchCalls: string[] = [];
  const handlers = new Map<string, (event: never) => void>();
  let skipWaitingCalls = 0;

  const cacheFor = (name: string) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const store = stores.get(name)!;
    const key = (req: string | { url: string }) =>
      new URL(typeof req === "string" ? req : req.url, ORIGIN).pathname;
    return {
      match: async (req: string | { url: string }) => store.get(key(req)),
      put: async (req: string | { url: string }, r: FakeResponse) => {
        store.set(key(req), r);
      },
      delete: async (req: string | { url: string }) => store.delete(key(req)),
      keys: async () =>
        [...store.keys()].map((path) => ({ url: `${ORIGIN}${path}` })),
      addAll: async (urls: string[]) => {
        for (const u of urls) store.set(key(u), res(`precached:${u}`));
      },
      add: async (u: string) => {
        store.set(key(u), res(`precached:${u}`));
      },
    };
  };

  const sandbox: Record<string, unknown> = {
    URL,
    console,
    fetch: async (req: { url: string }) => {
      const path = new URL(req.url).pathname;
      fetchCalls.push(path);
      const hit = network.get(path);
      if (!hit || hit instanceof Error) throw hit ?? new Error("offline");
      return hit;
    },
    caches: {
      open: async (name: string) => cacheFor(name),
      match: async (req: string | { url: string }) => {
        for (const name of stores.keys()) {
          const hit = await cacheFor(name).match(req);
          if (hit) return hit;
        }
        return undefined;
      },
      keys: async () => [...stores.keys()],
      delete: async (name: string) => stores.delete(name),
    },
  };
  sandbox.self = {
    location: { href: `${ORIGIN}/sw.js`, origin: ORIGIN },
    addEventListener: (type: string, fn: (event: never) => void) =>
      handlers.set(type, fn),
    skipWaiting: () => {
      skipWaitingCalls += 1;
    },
    clients: { claim: async () => {} },
  };
  vm.createContext(sandbox);
  vm.runInContext(SW_SOURCE, sandbox);

  const dispatchFetch = async (url: string, mode = "cors") => {
    let responded: Promise<FakeResponse | undefined> | undefined;
    const event = {
      request: { url: `${ORIGIN}${url}`, method: "GET", mode },
      respondWith: (p: Promise<FakeResponse | undefined>) => {
        responded = p;
      },
    };
    handlers.get("fetch")!(event as never);
    return responded ? await responded : undefined;
  };

  const shellCacheName = () =>
    [...stores.keys()].find((k) => k.startsWith("meridian-shell-"))!;

  return {
    stores,
    fetchCalls,
    handlers,
    dispatchFetch,
    shellCacheName,
    skipWaitingCalls: () => skipWaitingCalls,
    seedShell: async (body: string) => {
      // Run install so the versioned shell cache exists with precache,
      // then pin a recognizable shell body.
      const waits: Promise<unknown>[] = [];
      handlers.get("install")!({
        waitUntil: (p: Promise<unknown>) => waits.push(p),
      } as never);
      await Promise.all(waits);
      stores.get(shellCacheName())!.set("/", res(body));
    },
  };
}

describe("sw wait-for-tap", () => {
  it("navigation serves the pinned cached shell and never touches network", async () => {
    const sw = loadSw(new Map([["/", res("NEW deploy shell")]]));
    await sw.seedShell("RUNNING version shell");
    const out = await sw.dispatchFetch("/", "navigate");
    assert.equal(out?.body, "RUNNING version shell");
    assert.deepEqual(sw.fetchCalls, []);
  });

  it("deep link returns its own doc, not Home, then pins it pre-tap", async () => {
    const network = new Map<string, FakeResponse | Error>([
      ["/", res("HOME doc")],
      ["/privacy", res("PRIVACY doc")],
    ]);
    const sw = loadSw(network);
    await sw.seedShell("HOME doc");
    // Negative: cached Home must never answer /privacy (prod SSR docs differ).
    const first = await sw.dispatchFetch("/privacy", "navigate");
    assert.equal(first?.body, "PRIVACY doc");
    assert.deepEqual(sw.fetchCalls, ["/privacy"]);
    // Cached under its own URL in the version shell cache: a newer deploy
    // on the network must not leak in before the tap.
    await new Promise((r) => setImmediate(r));
    network.set("/privacy", res("NEW deploy privacy doc"));
    const second = await sw.dispatchFetch("/privacy", "navigate");
    assert.equal(second?.body, "PRIVACY doc");
    assert.deepEqual(sw.fetchCalls, ["/privacy"]);
    // Home still serves its own pinned doc, untouched.
    const home = await sw.dispatchFetch("/", "navigate");
    assert.equal(home?.body, "HOME doc");
  });

  it("flags.json stays network-first so a kill decision lands pre-tap", async () => {
    const sw = loadSw(new Map([["/flags.json", res('{"pwa":false}')]]));
    await sw.seedShell("shell");
    const out = await sw.dispatchFetch("/flags.json");
    assert.equal(out?.body, '{"pwa":false}');
    assert.deepEqual(sw.fetchCalls, ["/flags.json"]);
  });

  it("hashed chunk 404 evicts the pinned shell; next navigation goes network", async () => {
    const sw = loadSw(
      new Map<string, FakeResponse | Error>([
        ["/assets/gone-abc123.js", res("not found", 404)],
        ["/", res("CURRENT shell")],
      ]),
    );
    await sw.seedShell("STALE shell");
    const chunk = await sw.dispatchFetch("/assets/gone-abc123.js");
    assert.equal(chunk?.status, 404);
    // Eviction is fire-and-forget in the SW; let microtasks drain.
    await new Promise((r) => setImmediate(r));
    const nav = await sw.dispatchFetch("/", "navigate");
    assert.equal(nav?.body, "CURRENT shell");
  });

  it("shell miss + offline falls back to offline.html", async () => {
    const sw = loadSw(new Map());
    await sw.seedShell("shell");
    sw.stores.get(sw.shellCacheName())!.delete("/");
    const out = await sw.dispatchFetch("/", "navigate");
    assert.equal(out?.body, "precached:/offline.html");
  });

  it("install never skipWaiting; only SKIP_WAITING message does", async () => {
    const sw = loadSw(new Map());
    await sw.seedShell("shell");
    assert.equal(sw.skipWaitingCalls(), 0);
    sw.handlers.get("message")!({
      data: { type: "SKIP_WAITING" },
    } as never);
    assert.equal(sw.skipWaitingCalls(), 1);
  });
});
