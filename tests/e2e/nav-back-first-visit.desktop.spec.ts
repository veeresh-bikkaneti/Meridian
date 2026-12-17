import { test, expect, type Page } from "playwright/test";
import { serveBuiltArtifact, openMapGames } from "./helpers";

/**
 * Round 2 (Review Round 2, Q1 + bug 12) — two behaviours the unit
 * suite cannot see, asserted on geometry and history, never on
 * constants:
 *
 * Q1 (superseded by PT-4): on a first visit with prompts pending,
 * the first-visit queue renders in FLOW below the header, reserving
 * its own space so it never covers the heading or hero controls.
 * The header's bounding-box
 * top stays at its natural position (≤40px) at phone and desktop
 * widths — before the fix the queue rendered in-flow above the
 * header and pushed it hundreds of pixels down — and exactly one
 * prompt is visible, sitting below the header's bottom edge.
 *
 * Bug 12: Back behaviour. (a) Open GeoDetective from the Map Games
 * shelf, press Back: the app lands back on the shelf (#map-games)
 * with the game closed — the umbrella spec supersedes the old
 * Back-to-#home expectation (the shelf is where the game was opened
 * from; header Home still goes Home). (b) A fresh
 * visit to / holds exactly one history entry for the app: one Back
 * leaves cleanly (goBack finds nothing) instead of landing on a
 * phantom hash-less entry the boot used to push under #home.
 */

test.setTimeout(240_000);

const APP_URL = "http://127.0.0.1:4123/Meridian/?idle-ms=3600000";

test.beforeEach(async ({ context }) => {
  await serveBuiltArtifact(context);
});

async function openHome(page: Page) {
  await page.goto(APP_URL);
  // Wait for Home itself first: the boot splash (with its own header)
  // coexists with the hydrated Home header for a beat, so a bare
  // header locator strict-mode-violates on the transient pair.
  await expect(page.getByTestId("home-heading")).toBeVisible();
  await expect(page.locator("header.site-header")).toHaveCount(1);
  await expect(page.locator("header.site-header")).toBeVisible();
}

async function assertFirstVisitOverlay(page: Page) {
  const queue = page.getByTestId("first-visit-queue");
  await expect(queue).toBeVisible();
  // Exactly one prompt at a time (INV4), in flow below the header
  // (PT-4: it reserves space instead of covering controls).
  await expect(queue).toHaveCount(1);
  await expect(queue).toHaveAttribute("data-placement", "flow");

  const header = page.locator("header.site-header");
  const headerBox = await header.boundingBox();
  const queueBox = await queue.boundingBox();
  expect(headerBox).not.toBeNull();
  expect(queueBox).not.toBeNull();
  // The header never moves for a prompt: its top stays at the
  // page's natural header position.
  expect(headerBox!.y).toBeLessThanOrEqual(40);
  // The prompt sits below the header, not on top of it.
  expect(queueBox!.y).toBeGreaterThanOrEqual(headerBox!.y + headerBox!.height - 1);
}

test("Q1: first-visit prompt sits in flow below the header at 1280 (header top ≤ 40)", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openHome(page);
  await assertFirstVisitOverlay(page);
});

test("Q1: first-visit prompt sits in flow below the header at 390 (header top ≤ 40)", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openHome(page);
  await assertFirstVisitOverlay(page);
});

test("bug 12a: Back from a shelf-opened game lands on #map-games with the game closed", async ({ page }) => {
  await openHome(page);
  await openMapGames(page);
  await page.getByRole("button", { name: "GeoDetective: Solve a mystery" }).click();
  // FW-09.13: a fresh deal asks age first too — this first-visit
  // profile has no band set, so the picker answers before the
  // case deals. Pick 10-18 (card order 7-10 / 10-18 / 18+),
  // save, and the tap-in continues into the game; Back below
  // still lands on the shelf.
  const agePicker = page.getByTestId("age-picker");
  await expect(agePicker).toBeVisible();
  await expect(page.getByTestId("loop-screen")).toHaveCount(0);
  await agePicker.locator(".agep-card").nth(1).click();
  await page.getByTestId("agep-save").click();
  await expect(agePicker).toHaveCount(0);
  await expect(page.getByTestId("loop-screen")).toBeVisible();
  await expect(page).toHaveURL(/#geodetective$/);

  await page.goBack();
  await expect(page).toHaveURL(/#map-games$/);
  await expect(page.getByTestId("map-games-shelf")).toBeVisible();
  await expect(page.getByTestId("loop-screen")).toHaveCount(0);
  await expect(page.locator("header.site-header")).toBeVisible();
});

test("bug 12b: a fresh visit holds one history entry — one Back leaves cleanly", async ({ page }) => {
  await openHome(page);
  // The boot seeds #home into the current entry (replaceState), so
  // there is no second, hash-less entry under it: one Back leaves
  // the app entirely, back to where the tab started. Before the
  // fix, Back landed on the phantom hash-less entry and the app
  // stayed on screen.
  await page.goBack();
  await expect(page).toHaveURL("about:blank");
});
