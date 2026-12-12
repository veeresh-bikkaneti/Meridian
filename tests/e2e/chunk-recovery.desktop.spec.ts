import { test, expect } from "playwright/test";
import { serveBuiltArtifact, APP_NO_IDLE, openMapGames, isGlobeDataChunkUrl } from "./helpers";
import { CHUNK_RELOAD_KEY } from "../../src/lib/chunk-recovery";

/**
 * Stale-chunk auto-recovery E2E (src/lib/chunk-recovery.ts).
 *
 * The 2026-10-24 crash: a deploy replaced the assets mid-session, the
 * old tab's lazy LoopScreen chunk URL 404'd, and the session died on
 * the error card. The recovery handler — installed at boot in
 * game-app.tsx — listens for the bundler's `vite:preloadError` event
 * (plus a message-filtered backstop) and reloads the tab at most once
 * per episode: an episode begins when an auto-reload writes its
 * timestamp to sessionStorage, and ends after 30 s of continuous
 * failure-free time on a page where the episode is active.
 *
 * These specs drive the REAL built artifact: they dispatch the same
 * event the bundler dispatches on a failed chunk preload and observe
 * the navigations. A page-side marker proves a reload happened (the
 * marker cannot survive one); the sessionStorage guard stamp proves
 * the episode latch engaged.
 */

const GUARD_KEY = CHUNK_RELOAD_KEY;
const NOTICE_KEY = "meridian.chunkReloadNotice";
/** CHUNK_ANNOUNCE_DWELL_MS in src/lib/chunk-recovery.ts (manifest D3). */
const DWELL_MS = 10_000;
const REFRESH_COPY = "A new version of Meridian is available.";

async function bootAndMark(page: import("playwright/test").Page): Promise<void> {
  await page.goto(APP_NO_IDLE);
  await openMapGames(page);
  await expect(page.getByRole("button", { name: "Play the globe" })).toBeVisible({
    timeout: 60_000,
  });
  await page.evaluate(() => {
    (window as unknown as Record<string, unknown>).__crProbe = "alive";
  });
}

async function markerGone(page: import("playwright/test").Page): Promise<boolean> {
  return page
    .evaluate(
      () => (window as unknown as Record<string, unknown>).__crProbe === undefined,
    )
    .catch(() => false);
}

async function setMarker(page: import("playwright/test").Page): Promise<void> {
  await page.evaluate(() => {
    (window as unknown as Record<string, unknown>).__crProbe = "alive";
  });
}

test("1-E: vite:preloadError reloads exactly once and the guard stamp rides through the reload", async ({
  context,
}) => {
  await serveBuiltArtifact(context);
  const page = await context.newPage();
  await bootAndMark(page);

  // The bundler's chunk-failure event -> exactly one reload.
  await page
    .evaluate(() => {
      window.dispatchEvent(new Event("vite:preloadError"));
    })
    .catch(() => {
      // The evaluate itself is cut short by the navigation it triggers.
    });
  await expect.poll(() => markerGone(page), { timeout: 30_000 }).toBe(true);

  // The guard stamp rode through the reload in sessionStorage.
  const stamp = await page.evaluate((key) => sessionStorage.getItem(key), GUARD_KEY);
  expect(stamp).not.toBeNull();
  expect(Number.isFinite(Number(stamp))).toBe(true);

  await page.close();
});

test("8-E: unrelated errors never reload — fresh page, waited past the decision delay", async ({
  context,
}) => {
  await serveBuiltArtifact(context);
  const page = await context.newPage();
  await bootAndMark(page);

  // A non-signature window error, a generic ErrorEvent, and an
  // unhandled rejection with an ordinary message.
  await page.evaluate(() => {
    window.dispatchEvent(
      new ErrorEvent("error", { error: new Error("some render bug") }),
    );
    window.dispatchEvent(new ErrorEvent("error", { message: "Script error." }));
    void Promise.reject(new Error("network down"));
  });
  // D + 2_000 = 3_500 ms: past the 1_500 ms decision delay, so a
  // wrongly scheduled reload would already have fired.
  await page.waitForTimeout(3_500);
  expect(await markerGone(page)).toBe(false);
  const stamp = await page.evaluate((key) => sessionStorage.getItem(key), GUARD_KEY);
  expect(stamp).toBeNull();

  await page.close();
});

test("backstop: an unhandled rejection carrying the chunk signature reloads once — and the latch blocks a second rejection on the reloaded page (B1-EXT)", async ({
  context,
}) => {
  await serveBuiltArtifact(context);
  const page = await context.newPage();
  await bootAndMark(page);

  const rejectChunk = () =>
    page
      .evaluate(() => {
        void Promise.reject(
          new TypeError(
            "Failed to fetch dynamically imported module: http://127.0.0.1:4123/Meridian/assets/LoopScreen-deadbeef.js",
          ),
        );
      })
      .catch(() => {
        // Navigation cuts the evaluate short.
      });
  await rejectChunk();
  await expect.poll(() => markerGone(page), { timeout: 30_000 }).toBe(true);

  const stamp = await page.evaluate((key) => sessionStorage.getItem(key), GUARD_KEY);
  expect(stamp).not.toBeNull();

  // B1-EXT: on the reloaded page, a second rejection of the same chunk
  // is blocked by the episode latch — no second navigation.
  await openMapGames(page);
  await expect(page.getByRole("button", { name: "Play the globe" })).toBeVisible({
    timeout: 60_000,
  });
  await setMarker(page);
  await rejectChunk();
  await page.waitForTimeout(3_500);
  expect(await markerGone(page)).toBe(false);

  await page.close();
});

test("3A-E: a seeded stamp blocks the reload; removing it re-arms and the returned page carries a fresh stamp", async ({
  context,
}) => {
  await serveBuiltArtifact(context);
  const page = await context.newPage();
  await bootAndMark(page);

  // Seed an episode stamp 1 s old. HARD precondition: a failed seed
  // fails the test — it is never reclassified or skipped.
  const seed = await page.evaluate((key) => {
    const value = String(Date.now() - 1_000);
    sessionStorage.setItem(key, value);
    return sessionStorage.getItem(key) === value ? value : null;
  }, GUARD_KEY);
  expect(seed).not.toBeNull();

  await page.evaluate(() => {
    window.dispatchEvent(new Event("vite:preloadError"));
  });
  await page.waitForTimeout(3_500); // D + 2_000: past the decision delay
  expect(await markerGone(page)).toBe(false);
  const blockedStamp = await page.evaluate((key) => sessionStorage.getItem(key), GUARD_KEY);
  expect(blockedStamp).toBe(seed);

  // Positive control (O2 repair): remove the stamp, dispatch again —
  // the marker MUST go; then the returned page's stamp is fresh.
  await page.evaluate((key) => {
    sessionStorage.removeItem(key);
  }, GUARD_KEY);
  await page
    .evaluate(() => {
      window.dispatchEvent(new Event("vite:preloadError"));
    })
    .catch(() => {
      // Navigation cuts the evaluate short.
    });
  await expect.poll(() => markerGone(page), { timeout: 30_000 }).toBe(true);
  await openMapGames(page);
  await expect(page.getByRole("button", { name: "Play the globe" })).toBeVisible({
    timeout: 60_000,
  });
  await setMarker(page);
  const freshStamp = await page.evaluate((key) => sessionStorage.getItem(key), GUARD_KEY);
  expect(freshStamp).not.toBeNull();
  expect(Number.isFinite(Number(freshStamp))).toBe(true);
  expect(freshStamp).not.toBe(seed);

  await page.close();
});

/**
 * 5B/5C-E — no unrememberable reloads (D6 fix). When sessionStorage
 * cannot persist the guard stamp for the guard key (write throws,
 * read-back throws, or the write is silently dropped), recovery must
 * stand down: zero navigations, however many failures fire. Sabotage
 * is scoped to the guard key only — chunk-recovery is its sole
 * reader/writer — and each journey ends with a positive control on a
 * fresh page in the same context: the same failure MUST reload
 * exactly once there (the stand-down latches per page load, so the
 * sabotaged page itself can never serve as its own control).
 * Every leg waits 4_000 ms, more than twice the 1_500 ms decision
 * delay, so a wrongly scheduled reload would already have fired.
 */
function countNavigations(page: import("playwright/test").Page): () => number {
  // Document loads only. `framenavigated` also fires for same-document
  // history updates: on every boot the router commits its entry with
  // replaceState, and the screen hash does too. Those are not reloads.
  // A navigation request is issued for a new document and not for
  // replaceState, so this count matches reloads.
  let count = 0;
  page.on("request", (request) => {
    if (!request.isNavigationRequest()) return;
    if (request.frame() !== page.mainFrame()) return;
    count += 1;
  });
  return () => count;
}

async function dispatchPreloadError(page: import("playwright/test").Page): Promise<void> {
  await page.evaluate(() => {
    window.dispatchEvent(new Event("vite:preloadError"));
  });
}

test("5B-E: guard-stamp write throws — zero navigations across repeated failures; a fresh unsabotaged page reloads once", async ({
  context,
}) => {
  await serveBuiltArtifact(context);
  const page = await context.newPage();
  const navigations = countNavigations(page);
  await page.addInitScript((key) => {
    const proto = Storage.prototype;
    const origSet = proto.setItem;
    (window as unknown as Record<string, unknown>).__crOrigSet = origSet;
    proto.setItem = function (k: string, v: string) {
      if (k === key) throw new Error("storage blocked");
      return origSet.call(this, k, v);
    };
  }, GUARD_KEY);
  await bootAndMark(page);
  const bootNavs = navigations(); // boot itself may navigate more than once
  expect(bootNavs).toBeGreaterThanOrEqual(1);

  await dispatchPreloadError(page);
  await page.waitForTimeout(4_000);
  expect(await markerGone(page)).toBe(false);
  expect(navigations()).toBe(bootNavs);
  expect(await page.evaluate((key) => sessionStorage.getItem(key), GUARD_KEY)).toBeNull();

  await dispatchPreloadError(page);
  await page.waitForTimeout(4_000);
  expect(await markerGone(page)).toBe(false);
  expect(navigations()).toBe(bootNavs);

  // Positive control: the ruled stand-down latches for THIS page
  // load even if storage heals, so the control runs on a fresh page
  // in the same context (no sabotage): the same failure MUST reload
  // exactly once there — proving the sabotage, not the app, is what
  // suppressed the reloads above.
  const control = await context.newPage();
  const controlNavs = countNavigations(control);
  await bootAndMark(control);
  const controlBootNavs = controlNavs();
  await control
    .evaluate(() => {
      window.dispatchEvent(new Event("vite:preloadError"));
    })
    .catch(() => {
      // Navigation cuts the evaluate short.
    });
  await expect.poll(() => markerGone(control), { timeout: 30_000 }).toBe(true);
  await expect.poll(() => controlNavs(), { timeout: 30_000 }).toBe(controlBootNavs + 1);
  const stamp = await control.evaluate((key) => sessionStorage.getItem(key), GUARD_KEY);
  expect(stamp).not.toBeNull();
  expect(Number.isFinite(Number(stamp))).toBe(true);
  await control.close();

  await page.close();
});

test("5C-E: guard-stamp read-back throws — zero navigations, the unverified stamp is cleaned up", async ({
  context,
}) => {
  await serveBuiltArtifact(context);
  const page = await context.newPage();
  const navigations = countNavigations(page);
  await page.addInitScript((key) => {
    const proto = Storage.prototype;
    const origGet = proto.getItem;
    (window as unknown as Record<string, unknown>).__crOrigGet = origGet;
    (window as unknown as Record<string, unknown>).__crRawGet = (k: string) =>
      origGet.call(sessionStorage, k);
    proto.getItem = function (k: string) {
      if (k === key) throw new Error("read blocked");
      return origGet.call(this, k);
    };
  }, GUARD_KEY);
  await bootAndMark(page);
  const bootNavs = navigations(); // boot itself may navigate more than once
  expect(bootNavs).toBeGreaterThanOrEqual(1);

  await dispatchPreloadError(page);
  await page.waitForTimeout(4_000);
  expect(await markerGone(page)).toBe(false);
  expect(navigations()).toBe(bootNavs);
  // The write landed but could not be verified; cleanup removed it.
  expect(
    await page.evaluate((key) => {
      const raw = (window as unknown as Record<string, unknown>).__crRawGet as (
        x: string,
      ) => string | null;
      return raw(key);
    }, GUARD_KEY),
  ).toBeNull();

  await dispatchPreloadError(page);
  await page.waitForTimeout(4_000);
  expect(await markerGone(page)).toBe(false);
  expect(navigations()).toBe(bootNavs);

  // Positive control: the ruled stand-down latches for THIS page
  // load even if storage heals, so the control runs on a fresh page
  // in the same context (no sabotage): the same failure MUST reload
  // exactly once there — proving the sabotage, not the app, is what
  // suppressed the reloads above.
  const control = await context.newPage();
  const controlNavs = countNavigations(control);
  await bootAndMark(control);
  const controlBootNavs = controlNavs();
  await control
    .evaluate(() => {
      window.dispatchEvent(new Event("vite:preloadError"));
    })
    .catch(() => {
      // Navigation cuts the evaluate short.
    });
  await expect.poll(() => markerGone(control), { timeout: 30_000 }).toBe(true);
  await expect.poll(() => controlNavs(), { timeout: 30_000 }).toBe(controlBootNavs + 1);
  const stamp = await control.evaluate((key) => sessionStorage.getItem(key), GUARD_KEY);
  expect(stamp).not.toBeNull();
  expect(Number.isFinite(Number(stamp))).toBe(true);
  await control.close();

  await page.close();
});

test("5D-E: guard-stamp write is silently dropped — zero navigations across repeated failures", async ({
  context,
}) => {
  await serveBuiltArtifact(context);
  const page = await context.newPage();
  const navigations = countNavigations(page);
  await page.addInitScript((key) => {
    const proto = Storage.prototype;
    const origSet = proto.setItem;
    (window as unknown as Record<string, unknown>).__crOrigSet = origSet;
    proto.setItem = function (k: string, v: string) {
      if (k === key) return; // silently discarded — no throw
      return origSet.call(this, k, v);
    };
  }, GUARD_KEY);
  await bootAndMark(page);
  const bootNavs = navigations(); // boot itself may navigate more than once
  expect(bootNavs).toBeGreaterThanOrEqual(1);

  await dispatchPreloadError(page);
  await page.waitForTimeout(4_000);
  expect(await markerGone(page)).toBe(false);
  expect(navigations()).toBe(bootNavs);
  expect(await page.evaluate((key) => sessionStorage.getItem(key), GUARD_KEY)).toBeNull();

  await dispatchPreloadError(page);
  await page.waitForTimeout(4_000);
  expect(await markerGone(page)).toBe(false);
  expect(navigations()).toBe(bootNavs);

  // Positive control: the ruled stand-down latches for THIS page
  // load even if storage heals, so the control runs on a fresh page
  // in the same context (no sabotage): the same failure MUST reload
  // exactly once there — proving the sabotage, not the app, is what
  // suppressed the reloads above.
  const control = await context.newPage();
  const controlNavs = countNavigations(control);
  await bootAndMark(control);
  const controlBootNavs = controlNavs();
  await control
    .evaluate(() => {
      window.dispatchEvent(new Event("vite:preloadError"));
    })
    .catch(() => {
      // Navigation cuts the evaluate short.
    });
  await expect.poll(() => markerGone(control), { timeout: 30_000 }).toBe(true);
  await expect.poll(() => controlNavs(), { timeout: 30_000 }).toBe(controlBootNavs + 1);
  const stamp = await control.evaluate((key) => sessionStorage.getItem(key), GUARD_KEY);
  expect(stamp).not.toBeNull();
  expect(Number.isFinite(Number(stamp))).toBe(true);
  await control.close();

  await page.close();
});

test("6-E: the app's own new-version offer on screen stands recovery down — no navigation, no stamp", async ({
  context,
}) => {
  await serveBuiltArtifact(context);

  // The crash-watchdog stale-build recipe: abort the lazy geonames
  // chunk and stub build-meta.json with a mismatched buildId so the
  // app's real new-version offer appears. Registered after
  // serveBuiltArtifact so these win.
  await context.route("**/assets/globe-*.js", (route) =>
    isGlobeDataChunkUrl(route.request().url()) ? route.abort() : route.fallback(),
  );
  await context.route("**/build-meta.json", async (route) => {
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ buildId: "e2e-different-build" }),
    });
  });

  const page = await context.newPage();
  await page.goto(APP_NO_IDLE);
  await openMapGames(page);
  await expect(page.getByRole("button", { name: "Play the globe" })).toBeVisible({
    timeout: 60_000,
  });
  await openMapGames(page);
  await page.getByRole("button", { name: "Play the globe" }).click();
  await expect(page.getByText(REFRESH_COPY, { exact: true })).toBeVisible({
    timeout: 30_000,
  });
  await expect(page.getByRole("button", { name: "Refresh" })).toBeVisible();

  await setMarker(page);
  await page.evaluate(() => {
    window.dispatchEvent(new Event("vite:preloadError"));
  });
  await page.waitForTimeout(3_500); // D + 2_000: past the decision delay
  expect(await markerGone(page)).toBe(false);
  const stamp = await page.evaluate((key) => sessionStorage.getItem(key), GUARD_KEY);
  expect(stamp).toBeNull();

  await page.close();
});

// --- Slice 2: recovery outcome journeys (Consensus Manifest 2026-10-25) ---
//
// The outcome protocol end-to-end on the production path: chunk-recovery
// writes the marker, observability claims it at the next boot and emits
// exactly one `recovery_outcome`. Events are observed the same way the
// crash-classification specs observe them — flags.json is stubbed to
// carry the observability endpoint and the endpoint is intercepted
// (route control, no test doubles anywhere in the app chain). Every leg
// waits longer than the delay it guards (1.5 s decision, 30 s clear).

const MARKER_KEY = "meridian.chunkRecovery";
const OUTCOME_ENDPOINT = "https://meridian-crash-report.knowledgetest.workers.dev/ingest";

async function collectIngested(
  context: Parameters<typeof serveBuiltArtifact>[0],
): Promise<Array<Record<string, unknown>>> {
  const ingested: Array<Record<string, unknown>> = [];
  await context.route("**/flags.json*", async (route) => {
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        version: 1,
        flags: { learningOutcomes: true, pwaUpdateToast: true },
        observabilityEndpoint: OUTCOME_ENDPOINT,
      }),
    });
  });
  await context.route(OUTCOME_ENDPOINT, async (route) => {
    try {
      ingested.push(route.request().postDataJSON() as Record<string, unknown>);
    } catch {
      ingested.push({});
    }
    return route.fulfill({ status: 204, body: "" });
  });
  return ingested;
}

const outcomesOf = (ingested: Array<Record<string, unknown>>) =>
  ingested.filter((e) => e.type === "recovery_outcome");

test("S2-E1 recovered: failure → reload → game_loaded + 30 failure-free seconds → exactly one recovery_outcome confirmed", async ({
  context,
}) => {
  test.setTimeout(300_000);
  await serveBuiltArtifact(context);
  const ingested = await collectIngested(context);
  const page = await context.newPage();
  await bootAndMark(page);

  await page
    .evaluate(() => {
      window.dispatchEvent(new Event("vite:preloadError"));
    })
    .catch(() => {
      // Navigation cuts the evaluate short.
    });
  await expect.poll(() => markerGone(page), { timeout: 30_000 }).toBe(true);
  await openMapGames(page);
  await expect(page.getByRole("button", { name: "Play the globe" })).toBeVisible({
    timeout: 60_000,
  });

  // The recovered boot claimed the marker (observability's claim
  // rewrite) and holds the attempt pending.
  await expect
    .poll(
      () =>
        page.evaluate((k) => {
          const raw = sessionStorage.getItem(k);
          if (!raw) return false;
          return (JSON.parse(raw) as { claimed?: boolean }).claimed === true;
        }, MARKER_KEY),
      { timeout: 20_000 },
    )
    .toBe(true);

  // Reach the game on the recovered page (the game_loaded leg).
  await openMapGames(page);
  await page.getByRole("button", { name: "Play the globe" }).click();
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const raw = sessionStorage.getItem("meridian.breadcrumb");
          if (!raw) return false;
          const crumb = JSON.parse(raw) as { history?: Array<{ name: string }> };
          return (crumb.history ?? []).some((h) => h.name === "game_loaded");
        }),
      { timeout: 120_000 },
    )
    .toBe(true);

  // The 30 s failure-free clear leg completes the AND-gate.
  await expect
    .poll(() => outcomesOf(ingested).length, { timeout: 120_000 })
    .toBe(1);
  const outcome = outcomesOf(ingested)[0];
  expect(outcome.recoveryOutcome).toBe("confirmed");
  expect(outcome.verdict).toBe("auto_fixed");
  expect(outcome.whyKey).toBe("recovery_confirmed");
  expect(outcome.lcV).toBe("2");
  expect(await page.evaluate((k) => sessionStorage.getItem(k), MARKER_KEY)).toBeNull();
  await page.waitForTimeout(3_000);
  expect(outcomesOf(ingested).length).toBe(1, "exactly one outcome per attempt");

  await page.close();
});

test("S2-E2 repeat_failure: the failure recurs after the reload → exactly one repeat_failure, emitted before the latch can act", async ({
  context,
}) => {
  test.setTimeout(180_000);
  await serveBuiltArtifact(context);
  const ingested = await collectIngested(context);
  const page = await context.newPage();
  await bootAndMark(page);

  await page
    .evaluate(() => {
      window.dispatchEvent(new Event("vite:preloadError"));
    })
    .catch(() => {
      // Navigation cuts the evaluate short.
    });
  await expect.poll(() => markerGone(page), { timeout: 30_000 }).toBe(true);
  await openMapGames(page);
  await expect(page.getByRole("button", { name: "Play the globe" })).toBeVisible({
    timeout: 60_000,
  });
  await setMarker(page);

  // The same failure signature recurs in the recovered session.
  await page.evaluate(() => {
    window.dispatchEvent(new Event("vite:preloadError"));
  });
  await expect
    .poll(() => outcomesOf(ingested).length, { timeout: 30_000 })
    .toBe(1);
  const outcome = outcomesOf(ingested)[0];
  expect(outcome.recoveryOutcome).toBe("repeat_failure");
  expect(outcome.verdict).toBe("developer_needed");
  expect(outcome.whyKey).toBe("recovery_failed");

  // Emitted at observation, before the 1.5 s decision point: the
  // decision cycle was consumed, so no navigation follows.
  await page.waitForTimeout(4_000);
  expect(await markerGone(page)).toBe(false);
  expect(outcomesOf(ingested).length).toBe(1, "no second outcome from the same failure's decide cycle");

  await page.close();
});

test("S2-E3 stood_down: the app's update offer on screen at the decision point → stood_down, never auto_fixed, marker does not survive", async ({
  context,
}) => {
  test.setTimeout(180_000);
  await serveBuiltArtifact(context);
  const ingested = await collectIngested(context);
  // The crash-watchdog stale-build recipe (as 6-E): abort the lazy
  // geonames chunk and stub build-meta.json with a mismatched buildId
  // so the app's real new-version offer appears.
  await context.route("**/assets/globe-*.js", (route) =>
    isGlobeDataChunkUrl(route.request().url()) ? route.abort() : route.fallback(),
  );
  await context.route("**/build-meta.json", async (route) => {
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ buildId: "e2e-different-build" }),
    });
  });

  const page = await context.newPage();
  await page.goto(APP_NO_IDLE);
  await openMapGames(page);
  await expect(page.getByRole("button", { name: "Play the globe" })).toBeVisible({
    timeout: 60_000,
  });
  await openMapGames(page);
  await page.getByRole("button", { name: "Play the globe" }).click();
  await expect(page.getByText(REFRESH_COPY, { exact: true })).toBeVisible({
    timeout: 30_000,
  });

  await setMarker(page);
  await page.evaluate(() => {
    window.dispatchEvent(new Event("vite:preloadError"));
  });
  await page.waitForTimeout(3_500); // past the 1.5 s decision delay
  expect(await markerGone(page)).toBe(false);
  expect(await page.evaluate((key) => sessionStorage.getItem(key), GUARD_KEY)).toBeNull();
  expect(await page.evaluate((key) => sessionStorage.getItem(key), MARKER_KEY)).toBeNull();

  await expect
    .poll(() => outcomesOf(ingested).length, { timeout: 20_000 })
    .toBe(1);
  const outcome = outcomesOf(ingested)[0];
  expect(outcome.recoveryOutcome).toBe("stood_down");
  expect(outcome.verdict).toBe("insufficient_evidence");
  expect(outcome.whyKey).toBe("recovery_stood_down");
  await page.waitForTimeout(3_000);
  expect(outcomesOf(ingested).length).toBe(1);

  await page.close();
});

test("S2-E4 storage-blocked: the stamp cannot persist → no reload, no marker, no outcome event", async ({
  context,
}) => {
  test.setTimeout(180_000);
  await serveBuiltArtifact(context);
  const ingested = await collectIngested(context);
  const page = await context.newPage();
  await page.addInitScript((key) => {
    const proto = Storage.prototype;
    const origSet = proto.setItem;
    proto.setItem = function (k: string, v: string) {
      if (k === key) throw new Error("storage blocked");
      return origSet.call(this, k, v);
    };
  }, GUARD_KEY);
  await bootAndMark(page);

  await dispatchPreloadError(page);
  await page.waitForTimeout(4_000);
  expect(await markerGone(page)).toBe(false);
  expect(outcomesOf(ingested).length).toBe(0);
  expect(await page.evaluate((key) => sessionStorage.getItem(key), MARKER_KEY)).toBeNull();

  await dispatchPreloadError(page);
  await page.waitForTimeout(4_000);
  expect(await markerGone(page)).toBe(false);
  expect(outcomesOf(ingested).length).toBe(0);

  await page.close();
});

test("S2-E5 leftover claimed + clean exit → unconfirmed_closed exactly once", async ({
  context,
}) => {
  test.setTimeout(180_000);
  await serveBuiltArtifact(context);
  const ingested = await collectIngested(context);
  await context.addInitScript(() => {
    if (sessionStorage.getItem("meridian.slice2Seeded")) return;
    sessionStorage.setItem("meridian.slice2Seeded", "1");
    sessionStorage.setItem("meridian.cleanExit", "1");
    sessionStorage.setItem(
      "meridian.chunkRecovery",
      JSON.stringify({ v: 1, at: Date.now() - 1_000, build: "e2e-old-build", claimed: true }),
    );
  });
  const page = await context.newPage();
  await page.goto(APP_NO_IDLE);
  await openMapGames(page);
  await expect(page.getByRole("button", { name: "Play the globe" })).toBeVisible({
    timeout: 60_000,
  });
  await expect
    .poll(() => outcomesOf(ingested).length, { timeout: 30_000 })
    .toBe(1);
  const outcome = outcomesOf(ingested)[0];
  expect(outcome.recoveryOutcome).toBe("unconfirmed_closed");
  expect(outcome.buildId).toBe("e2e-old-build");
  expect(outcome.verdict).toBe("insufficient_evidence");
  expect(outcome.whyKey).toBe("recovery_unconfirmed");
  expect(await page.evaluate((key) => sessionStorage.getItem(key), MARKER_KEY)).toBeNull();

  // A later boot has nothing left to resolve.
  await page.reload();
  await openMapGames(page);
  await expect(page.getByRole("button", { name: "Play the globe" })).toBeVisible({
    timeout: 60_000,
  });
  await page.waitForTimeout(4_000);
  expect(outcomesOf(ingested).length).toBe(1);

  await page.close();
});

test("S2-E6 leftover claimed + unclean exit → unconfirmed_died exactly once, and that boot's suspected_crash carries afterRecovery", async ({
  context,
}) => {
  test.setTimeout(180_000);
  await serveBuiltArtifact(context);
  const ingested = await collectIngested(context);
  await context.addInitScript(() => {
    if (sessionStorage.getItem("meridian.slice2Seeded")) return;
    sessionStorage.setItem("meridian.slice2Seeded", "1");
    sessionStorage.setItem("meridian.cleanExit", "0");
    sessionStorage.setItem(
      "meridian.breadcrumb",
      JSON.stringify({
        sessionId: "prev-slice2-session",
        buildId: "prev-build",
        startedAt: Date.now() - 60_000,
        lastMilestone: "game_loaded",
        history: [{ name: "boot_start", at: Date.now() - 60_000 }],
        edition: "state",
        regionId: "nebraska",
        device: { ua: "e2e", dpr: 2, screenW: 414, screenH: 896 },
      }),
    );
    sessionStorage.setItem(
      "meridian.chunkRecovery",
      JSON.stringify({ v: 1, at: Date.now() - 1_000, build: "e2e-old-build", claimed: true }),
    );
  });
  const page = await context.newPage();
  await page.goto(APP_NO_IDLE);
  await expect
    .poll(
      () => ingested.filter((e) => e.type === "suspected_crash").length,
      { timeout: 30_000 },
    )
    .toBe(1);
  await expect
    .poll(() => outcomesOf(ingested).length, { timeout: 30_000 })
    .toBe(1);
  const outcome = outcomesOf(ingested)[0];
  expect(outcome.recoveryOutcome).toBe("unconfirmed_died");
  expect(outcome.buildId).toBe("e2e-old-build");
  const crash = ingested.find((e) => e.type === "suspected_crash") as Record<string, unknown>;
  expect(crash.afterRecovery).toBe(true);

  await page.close();
});

test("S2-E7 no-marker control: an ordinary session emits no recovery_outcome", async ({
  context,
}) => {
  test.setTimeout(180_000);
  await serveBuiltArtifact(context);
  const ingested = await collectIngested(context);
  const page = await context.newPage();
  await bootAndMark(page);
  await page.waitForTimeout(5_000);
  expect(outcomesOf(ingested).length).toBe(0);
  expect(await page.evaluate((key) => sessionStorage.getItem(key), MARKER_KEY)).toBeNull();

  await page.close();
});

/**
 * A11Y announcement round (manifest 2026-10-25-a11y-reload-announcement).
 *
 * Spike record (pre-fix build, 2026-10-25, temporary probe spec, log
 * spike-run2.log): the safari-launch recipe below produced the real
 * MapErrorBoundary card at alertAtMs=5532 after the click and a
 * recovery navigation at navAtMs=6887 with the guard stamp present —
 * Branch A: recovery DOES engage on the SatelliteMap path, ~1.4 s
 * after the card. 11-E is therefore the primary variant, not 11-E'.
 */

test("11-E: the real map error card gets the full announcement dwell before the recovery navigation", async ({
  context,
}) => {
  await serveBuiltArtifact(context);
  // Navigation recorder: on every document start, if the alert record
  // already exists in sessionStorage (it survives the reload) and no
  // navigation has been stamped yet, stamp it. First boot: no alert
  // record, no-op. The reload's document start is the navigation time.
  await context.addInitScript(() => {
    try {
      if (
        sessionStorage.getItem("__crA11yAlert") &&
        !sessionStorage.getItem("__crA11yNavAt")
      ) {
        sessionStorage.setItem("__crA11yNavAt", String(Date.now()));
      }
    } catch {
      // Recorder is best-effort; the assertions below fail loudly if
      // the records are missing.
    }
  });
  // The real chunk failure: abort the satellite-map chunk on the
  // context (SW-initiated fetches are invisible to page.route —
  // safari-launch precedent). Registered after serveBuiltArtifact so
  // it wins for this chunk.
  await context.route("**/satellite-map*.js", (route) => route.abort("failed"));

  const page = await context.newPage();
  await bootAndMark(page);

  // Alert recorder: capture the FIRST role=alert whose text is the
  // map error card, with its full rendered text and timestamp, in
  // sessionStorage — the evidence is recorded in-page, before any
  // navigation, not reconstructed after the reload.
  await page.evaluate(() => {
    const obs = new MutationObserver(() => {
      const cards = Array.from(document.querySelectorAll('[role="alert"]'));
      const card = cards.find((e) => (e.textContent ?? "").includes("load the map"));
      if (card) {
        sessionStorage.setItem(
          "__crA11yAlert",
          JSON.stringify({ at: Date.now(), text: card.textContent ?? "" }),
        );
        obs.disconnect();
      }
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  });

  await openMapGames(page);
  await page.getByRole("button", { name: "Play the globe" }).click();

  // 1. The full production card was present before navigation.
  await expect
    .poll(
      () => page.evaluate(() => sessionStorage.getItem("__crA11yAlert")),
      { timeout: 30_000 },
    )
    .not.toBeNull();
  const alertRec = JSON.parse(
    (await page.evaluate(() => sessionStorage.getItem("__crA11yAlert"))) as string,
  ) as { at: number; text: string };
  expect(alertRec.text).toContain("load the map.");
  expect(alertRec.text).toContain("Your game is safe");
  expect(alertRec.text).toContain("Check your connection, then try again.");
  expect(alertRec.text).toContain("Try again");

  // 2. The recovery navigation follows (guard stamp proves it was
  // the recovery reload, not some other navigation).
  await expect.poll(() => markerGone(page), { timeout: 30_000 }).toBe(true);
  const stamp = await page.evaluate((key) => sessionStorage.getItem(key), GUARD_KEY);
  expect(stamp).not.toBeNull();

  // 3. Timing oracle: the card dwelt at least DWELL_MS before the
  // navigation. RED pre-fix: navAt - alertAt ≈ 1_200–1_450 (reload at
  // failure+1_500, card rendered ε after the failure). The upper bound
  // is an anti-hang bound only, labelled as such.
  await expect
    .poll(
      () => page.evaluate(() => sessionStorage.getItem("__crA11yNavAt")),
      { timeout: 30_000 },
    )
    .not.toBeNull();
  const navAt = Number(await page.evaluate(() => sessionStorage.getItem("__crA11yNavAt")));
  const dwell = navAt - alertRec.at;
  expect(dwell).toBeGreaterThanOrEqual(DWELL_MS);
  expect(dwell).toBeLessThanOrEqual(1_500 + DWELL_MS + 15_000);

  await page.close();
});

test("13-E: after a recovery reload the explanation notice shows exactly once", async ({
  context,
}) => {
  await serveBuiltArtifact(context);
  const page = await context.newPage();
  await bootAndMark(page);

  await page
    .evaluate(() => {
      window.dispatchEvent(new Event("vite:preloadError"));
    })
    .catch(() => {
      // Navigation cuts the evaluate short.
    });
  await expect.poll(() => markerGone(page), { timeout: 30_000 }).toBe(true);
  await openMapGames(page);
  await expect(page.getByRole("button", { name: "Play the globe" })).toBeVisible({
    timeout: 60_000,
  });

  // The notice: exactly one, a status region, visible, with the copy.
  // RED pre-fix: this visibility leg times out — the element is never
  // rendered. (The key-null assert below would pass vacuously
  // pre-fix — the key is never written — so it is only a guard leg in
  // combination with this one.)
  const notice = page.getByTestId("chunk-reload-notice");
  await expect(notice).toBeVisible({ timeout: 30_000 });
  expect(await page.getByTestId("chunk-reload-notice").count()).toBe(1);
  expect(await notice.getAttribute("role")).toBe("status");
  expect((await notice.textContent()) ?? "").toContain("Meridian had to reload.");
  const noticeKey = await page.evaluate((key) => sessionStorage.getItem(key), NOTICE_KEY);
  expect(noticeKey).toBeNull(); // consumed at boot

  // Home toast slot below header rows: zero overlap with header links/buttons
  // and .hv5-bento across all 6 viewports, both pre-dismiss and post-dismiss
  // of tutorial-invite, with a >=44x44 Close tap target.
  const viewports: Array<[number, number]> = [
    [320, 568], [375, 667], [390, 844], [768, 1024], [1024, 768], [1280, 800],
  ];
  const assertSlotClear = async () => {
    for (const [width, height] of viewports) {
      await page.setViewportSize({ width, height });
      const nBox = (await notice.boundingBox())!;
      const hBox = (await page.locator("header.site-header").boundingBox())!;
      const bBox = (await page.locator(".hv5-bento").boundingBox())!;
      const cBox = (await notice.getByRole("button", { name: "Close" }).boundingBox())!;
      expect(nBox.x).toBeGreaterThanOrEqual(0);
      expect(nBox.x + nBox.width).toBeLessThanOrEqual(width + 1);
      expect(nBox.y).toBeGreaterThanOrEqual(hBox.y + hBox.height - 1);
      expect(nBox.y + nBox.height).toBeLessThanOrEqual(bBox.y + 1);
      expect(cBox.width).toBeGreaterThanOrEqual(44);
      expect(cBox.height).toBeGreaterThanOrEqual(44);
      const headerButtons = page.locator("header.site-header button:visible, header.site-header a:visible");
      const count = await headerButtons.count();
      for (let i = 0; i < count; i += 1) {
        const hb = (await headerButtons.nth(i).boundingBox())!;
        const overlapX = Math.max(0, Math.min(nBox.x + nBox.width, hb.x + hb.width) - Math.max(nBox.x, hb.x));
        const overlapY = Math.max(0, Math.min(nBox.y + nBox.height, hb.y + hb.height) - Math.max(nBox.y, hb.y));
        expect(overlapX * overlapY).toBe(0);
      }
    }
  };
  await assertSlotClear();
  const invite = page.getByTestId("tutorial-invite");
  if ((await invite.count()) > 0) {
    await invite.getByRole("button", { name: "Not now" }).click();
    await expect(invite).toHaveCount(0);
  }
  await assertSlotClear();
  await notice.getByRole("button", { name: "Close" }).click();
  await expect(notice).toHaveCount(0);

  // Show-once across boots: a further manual reload shows no notice.
  await page.reload();
  await openMapGames(page);
  await expect(page.getByRole("button", { name: "Play the globe" })).toBeVisible({
    timeout: 60_000,
  });
  expect(await page.getByTestId("chunk-reload-notice").count()).toBe(0);

  await page.close();
});

test("14-E: no card on screen means no deferral — the fast reload still leaves the notice", async ({
  context,
}) => {
  await serveBuiltArtifact(context);
  const page = await context.newPage();
  await bootAndMark(page);

  // Precondition, asserted not assumed: the menu has no alert.
  expect(await page.getByRole("alert").count()).toBe(0);

  const dispatchAt = await page.evaluate(() => {
    const at = Date.now();
    window.dispatchEvent(new Event("vite:preloadError"));
    return at;
  });
  await expect.poll(() => markerGone(page), { timeout: 30_000 }).toBe(true);

  // The stamp is written at the decision instant on the page clock,
  // so it times the decision precisely (no boot-lag noise): the plain
  // 1_500 decision, with ≥1 s margin below the deferred time. A
  // defer-unconditionally implementation fails this leg.
  const stamp = Number(
    await page.evaluate((key) => sessionStorage.getItem(key), GUARD_KEY),
  );
  expect(Number.isFinite(stamp)).toBe(true);
  expect(stamp - dispatchAt).toBeGreaterThanOrEqual(1_000);
  expect(stamp - dispatchAt).toBeLessThan(1_500 + DWELL_MS - 1_000);

  // And the fast path still explains itself after the reload.
  await expect(page.getByTestId("chunk-reload-notice")).toBeVisible({
    timeout: 30_000,
  });

  await page.close();
});

test("6-E2: the stale offer stands recovery down across the whole dwell window — no reload, no stamp, no notice", async ({
  context,
}) => {
  await serveBuiltArtifact(context);
  await context.route("**/assets/globe-*.js", (route) =>
    isGlobeDataChunkUrl(route.request().url()) ? route.abort() : route.fallback(),
  );
  await context.route("**/build-meta.json", async (route) => {
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ buildId: "e2e-different-build" }),
    });
  });

  const page = await context.newPage();
  await page.goto(APP_NO_IDLE);
  await openMapGames(page);
  await expect(page.getByRole("button", { name: "Play the globe" })).toBeVisible({
    timeout: 60_000,
  });
  await openMapGames(page);
  await page.getByRole("button", { name: "Play the globe" }).click();
  await expect(page.getByText(REFRESH_COPY, { exact: true })).toBeVisible({
    timeout: 30_000,
  });
  await expect(page.getByRole("button", { name: "Refresh" })).toBeVisible();

  await setMarker(page);
  await page.evaluate(() => {
    window.dispatchEvent(new Event("vite:preloadError"));
  });
  // 6-E's wait extended across the full possible dwell: a deferred
  // decision that ignored the offer would fire inside this window.
  await page.waitForTimeout(1_500 + DWELL_MS + 2_000);
  expect(await markerGone(page)).toBe(false);
  const stamp = await page.evaluate((key) => sessionStorage.getItem(key), GUARD_KEY);
  expect(stamp).toBeNull();
  const notice = await page.evaluate((key) => sessionStorage.getItem(key), NOTICE_KEY);
  expect(notice).toBeNull();

  await page.close();
});
