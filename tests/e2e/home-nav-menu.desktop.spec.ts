import { test, expect, type Page } from "playwright/test";
import { serveBuiltArtifact } from "./helpers";

/**
 * FW-09.9 header nav mega menu (owner-approved mockup 2026-12-16).
 * Negative first: hover never opens a panel, the panel never
 * covers the heading or JOIN (it pushes content down in flow),
 * dark subjects get no tile. Then: tap opens, Escape closes with
 * focus back on the toggle, tiles reach their game in one tap.
 */

test.setTimeout(240_000);
const APP_URL = "http://127.0.0.1:4123/Meridian/?idle-ms=3600000";

test.beforeEach(async ({ context }) => {
  await serveBuiltArtifact(context);
});

async function openHome(page: Page) {
  await page.goto(APP_URL);
  await expect(page.getByTestId("home-heading")).toBeVisible({ timeout: 30_000 });
}

test("hover never opens PLAY; tap opens in flow, heading pushed not covered", async ({ page }) => {
  await openHome(page);
  const play = page.getByTestId("nav-play-button").filter({ visible: true });
  await play.hover();
  await page.waitForTimeout(600);
  await expect(page.getByTestId("home-nav-panel-play")).toHaveCount(0);

  const headingBefore = (await page.getByTestId("home-heading").boundingBox())!;
  await play.click();
  const panel = page.getByTestId("home-nav-panel-play");
  await expect(panel).toBeVisible();
  await expect(play).toHaveAttribute("aria-expanded", "true");
  const panelBox = (await panel.boundingBox())!;
  const headingAfter = (await page.getByTestId("home-heading").boundingBox())!;
  // In flow: the heading moved down below the panel, never under it.
  expect(headingAfter.y).toBeGreaterThan(headingBefore.y);
  expect(headingAfter.y).toBeGreaterThanOrEqual(panelBox.y + panelBox.height - 1);
  // No dark subject tiles.
  await expect(panel.getByText("Mental Math")).toHaveCount(0);
  await expect(panel.getByText("Water", { exact: true })).toHaveCount(0);
  for (const id of ["expeditions", "geodetective", "cold-trail", "capitals-flags", "review-misses"]) {
    await expect(page.getByTestId(`nav-tile-${id}`)).toBeVisible();
  }
  // Escape closes and focus returns to the toggle.
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
  await expect(play).toBeFocused();
});

test("PLAY tiles reach their game in one tap: Cold Trail and a subject", async ({ page }) => {
  await openHome(page);
  await page.getByTestId("nav-play-button").filter({ visible: true }).click();
  await page.getByTestId("nav-tile-cold-trail").click();
  await expect.poll(() => page.url(), { timeout: 15_000 }).toContain("#coldtrail");
  await page.goBack();
  await expect(page.getByTestId("home-heading")).toBeVisible({ timeout: 30_000 });
  await page.getByTestId("nav-play-button").filter({ visible: true }).click();
  await page.getByTestId("nav-tile-subject-math").click();
  await expect.poll(() => page.url(), { timeout: 15_000 }).toContain("#why-learn");
});

test("GROWN-UPS panel: What's coming, Contact, Get involved", async ({ page }) => {
  await openHome(page);
  await page.getByTestId("nav-grownups-button").filter({ visible: true }).click();
  await expect(page.getByTestId("home-nav-panel-grownups")).toBeVisible();
  await page.getByTestId("nav-get-involved").click();
  await expect
    .poll(() => page.evaluate(() => document.activeElement?.id ?? null))
    .toBe("home-grownups");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByTestId("nav-grownups-button").filter({ visible: true }).click();
  await page.getByTestId("nav-contact-link").click();
  await expect(page).toHaveURL(/\/contact$/);
});

test("mobile: Menu -> PLAY -> Escape returns focus to the Menu button", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openHome(page);
  await page.locator(".site-header-menu-button").click();
  await page.getByTestId("nav-play-button").filter({ visible: true }).click();
  await expect(page.getByTestId("home-nav-panel-play")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("home-nav-panel-play")).toHaveCount(0);
  await expect(page.locator(".site-header-menu-button")).toBeFocused();
});
