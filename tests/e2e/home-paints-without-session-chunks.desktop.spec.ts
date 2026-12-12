import { test, expect } from "playwright/test";
import { APP_NO_IDLE, serveBuiltArtifact, openMapGames } from "./helpers";

/**
 * TD-06.19d: Home paints without the session-screen descriptor
 * chunks. Stalling every screen-module request must not hold the
 * boot splash, and opening GeoDetective while those chunks are
 * still pending shows the session loading fallback — not Home,
 * and not a crash.
 *
 * Fail-on-base: the boot gate on base is `if (!ready || screens === null)`,
 * so a stalled descriptor keeps BootSplash up past this 5s bound
 * (the chunk timeout is 10s).
 */
test.setTimeout(120_000);

test("Home paints while session descriptor chunks are stalled", async ({ page, context }) => {
  await serveBuiltArtifact(context);
  // The descriptor chunks are fetched by the service worker.
  // page.route does not see those requests, so a page route never
  // stalls discovery (verified: home still paints on the base gate).
  // A context route registered after serveBuiltArtifact does, and
  // an empty handler never fulfils, so the chunks stay pending.
  await context.route("**/screen-module*", () => {});
  await page.goto(APP_NO_IDLE);
  await expect(page.getByTestId("home-heading")).toBeVisible({ timeout: 5_000 });
  expect(await page.evaluate(() => document.querySelectorAll("main").length)).toBe(1);
  const footerInsideMain = await page.evaluate(() => {
    const main = document.querySelector("main");
    return !!main?.querySelector("footer");
  });
  expect(footerInsideMain).toBe(false);
});

test("GeoDetective while descriptors are stalled shows the session loading fallback", async ({
  page,
  context,
}) => {
  await serveBuiltArtifact(context);
  // The descriptor chunks are fetched by the service worker.
  // page.route does not see those requests, so a page route never
  // stalls discovery (verified: home still paints on the base gate).
  // A context route registered after serveBuiltArtifact does, and
  // an empty handler never fulfils, so the chunks stay pending.
  await context.route("**/screen-module*", () => {});
  await page.goto(APP_NO_IDLE);
  await expect(page.getByTestId("home-heading")).toBeVisible({ timeout: 5_000 });
  await openMapGames(page);
  await page.getByRole("button", { name: "GeoDetective: Solve a mystery" }).click();
  // The map-mode announcer is also role="status" and stays mounted,
  // so the pin is the session fallback's own status node.
  const loading = page.locator('[data-testid="session-loading"][role="status"]');
  await expect(loading).toBeVisible({ timeout: 5_000 });
  await expect(page.getByTestId("home-heading")).toHaveCount(0);
});
