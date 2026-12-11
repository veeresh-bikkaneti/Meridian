/**
 * Scout Map FALSE-DEMOTION golden (P0, PBI-9b).
 *
 * A capable device — spoofed discrete-GPU renderer, 8 GB deviceMemory,
 * DPR 2 — must NEVER land in scout mode, on ANY boot path:
 *   1. cold boot
 *   2. crash-resume-to-menu (previous kill state, lands on menu)
 *   3. idle-kill return (session killed, new run from home)
 *
 * Goldens: no auto record written at boot (a capable device is never
 * silently switched), no scout mode on the map, satellite tiles ARE
 * requested (scout loads none), maxZoom stays 8 (data-max-zoom
 * contract).
 *
 * The capable spoof is required because this VM's real Chromium reports
 * a SwiftShader renderer (it would — correctly — qualify scout).
 */
import { test, expect, type Page } from "playwright/test";
import {
  serveBuiltArtifact,
  startGlobeRun,
  readPhase,
  APP_NO_IDLE,
  openMapGames,
} from "./helpers";
import {
  spoofCapableDevice,
  readMapMode,
  readStoredMapMode,
  mapWrapper,
} from "./scout-helpers";

// 1x1 transparent PNG (same stub the shared helpers serve for tiles).
const TILE_STUB = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR4nGNgAAIAAAUAAXpeqz8AAAAASUVORK5CYII=",
  "base64",
);

test.setTimeout(180_000);
// Capable phone: DPR 2, touch.
test.use({ deviceScaleFactor: 2, viewport: { width: 390, height: 844 }, hasTouch: true });

/** serveBuiltArtifact + a satellite-tile request counter (registered after,
 *  so it wins for the tile host per Playwright's reverse route order). */
async function serveWithTileCounter(
  context: import("playwright/test").BrowserContext,
): Promise<{ tileRequests: () => number }> {
  let n = 0;
  await serveBuiltArtifact(context);
  await context.route("https://server.arcgisonline.com/**", async (route) => {
    n += 1;
    await route.fulfill({
      status: 200,
      body: TILE_STUB,
      contentType: "image/png",
    });
  });
  return { tileRequests: () => n };
}

async function expectFullMode(page: Page, tileRequests: () => number): Promise<void> {
  // No silent switch at boot (settle: qualification runs at boot) —
  // a capable device gets NO stored record at all.
  await page.waitForTimeout(5_000);
  expect(await readStoredMapMode(page)).toBeNull();

  // Map mounts in full mode.
  await expect(mapWrapper(page)).toBeVisible({ timeout: 60_000 });
  expect(await readMapMode(page)).not.toBe("scout");

  // Full mode loads satellite tiles; scout loads none.
  await expect
    .poll(() => tileRequests(), { timeout: 60_000 })
    .toBeGreaterThan(0);

  // maxZoom stays 8 on capable devices (data-max-zoom contract).
  const maxZoom = await mapWrapper(page).getAttribute("data-max-zoom");
  if (maxZoom !== null) {
    expect(maxZoom).toBe("8");
  }
}

test("cold boot: capable device never demotes", async ({ context }) => {
  await spoofCapableDevice(context);
  const { tileRequests } = await serveWithTileCounter(context);
  const page = await context.newPage();
  await page.goto(APP_NO_IDLE);
  await openMapGames(page);
  await expect(page.getByRole("button", { name: "Play the globe" })).toBeVisible({
    timeout: 60_000,
  });
  await startGlobeRun(page);
  await expectFullMode(page, tileRequests);
  expect(await readPhase(page)).toBe("aim");
  await page.close();
});

test("crash-resume-to-menu: capable device never demotes", async ({
  context,
}) => {
  await spoofCapableDevice(context);
  // Mirror observability.spec.ts: a previous kill's state — cleanExit "0"
  // plus a breadcrumb — makes the next boot land on the menu.
  await context.addInitScript(() => {
    sessionStorage.setItem("meridian.cleanExit", "0");
    sessionStorage.setItem(
      "meridian.breadcrumb",
      JSON.stringify({
        lastMilestone: "data_chunk_load_start",
        sessionId: "qa-crash-resume",
      }),
    );
  });
  const { tileRequests } = await serveWithTileCounter(context);
  const page = await context.newPage();
  await page.goto(APP_NO_IDLE);

  // Lands on the menu (crash-loop breaker intact), never in a run.
  await openMapGames(page);
  await expect(page.getByRole("button", { name: "Play the globe" })).toBeVisible({
    timeout: 60_000,
  });
  expect(await readStoredMapMode(page)).toBeNull();

  // Start a run from the menu: still full, still no record.
  await startGlobeRun(page);
  await expectFullMode(page, tileRequests);
  await page.close();
});

test("idle-kill return: capable device never demotes", async ({ context }) => {
  await spoofCapableDevice(context);
  const { tileRequests } = await serveWithTileCounter(context);
  const page = await context.newPage();

  // Short idle timeout: the session is killed and the app returns home.
  await page.goto("http://127.0.0.1:4123/Meridian/?idle-ms=4000");
  await openMapGames(page);
  await page.getByRole("button", { name: "Play the globe" }).click();
  await openMapGames(page);
  await expect(page.getByRole("button", { name: "Play the globe" })).toBeVisible({
    timeout: 60_000,
  });
  // Scope into the visible card: the same text lives in the sr-only
  // announcer (discarded-notice-announcer, role=status, #287) — a bare
  // getByText resolves to 2 elements and fails strict mode (#303,
  // same defect as #296).
  await expect(
    page
      .getByTestId("discarded-notice")
      .getByText("Your game ended after 2 minutes of inactivity."),
  ).toBeVisible();

  // Return: the kill already happened in this context (no crash flag was
  // set — the idle kill is orderly). Navigate fresh WITHOUT the
  // ?idle-ms= seam (it would kill the return run 4 s in) and start a new
  // run: no record, no demotion.
  await page.goto(APP_NO_IDLE);
  await openMapGames(page);
  await page.getByRole("button", { name: "Play the globe" }).click();
  await expect.poll(() => readPhase(page), { timeout: 60_000 }).toBe("aim");
  await expectFullMode(page, tileRequests);
  await page.close();
});
