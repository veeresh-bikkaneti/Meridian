import { test, expect, type Browser } from "playwright/test";
import { serveBuiltArtifact, APP_NO_IDLE } from "./helpers";

/**
 * Search-hidden E2E (Wave 1 P0 Item 4H/4I): the dead Search control is
 * removed from home entirely. Even a greyed/disabled Search button, and
 * any screen-reader-announced "Search" control, FAILS this spec. The
 * second half guards against over-deletion: every other home control
 * must still be present and working.
 */

async function openHome(browser: Browser, width: number, height: number) {
  const context = await browser.newContext({
    viewport: { width, height },
    permissions: ["clipboard-read", "clipboard-write"],
  });
  await serveBuiltArtifact(context);
  const page = await context.newPage();
  await page.goto(APP_NO_IDLE);
  await expect(page.getByRole("button", { name: "Meridian home" })).toBeVisible();
  return { context, page };
}

async function checkHome(browser: Browser, width: number, height: number) {
  const { context, page } = await openHome(browser, width, height);
  try {
    // No Search control anywhere: no button, no aria-label, no
    // screen-reader "Not yet available" note for Search.
    await expect(page.getByRole("button", { name: "Search" })).toHaveCount(0);
    await expect(page.locator('[aria-label="Search"]')).toHaveCount(0);
    await expect(page.getByText("Not yet available")).toHaveCount(0);

    // No other home control disappeared: all present and enabled.
    await expect(page.getByRole("button", { name: "Meridian home" })).toBeEnabled();
    // Phone widths fold the nav behind the header menu button.
    const menuButton = page.getByRole("button", { name: "Open menu" });
    if ((await menuButton.count()) > 0) await menuButton.click();
    for (const name of ["PLAY", "JOURNAL", "ABOUT", "GROWN-UPS"]) {
      await expect(page.getByRole("button", { name, exact: true })).toBeVisible();
    }
    await expect(page.getByRole("button", { name: /join/i }).first()).toBeVisible();

    // ...and working: PLAY -> Expeditions opens the Map Games
    // shelf; the other nav jumps land on their section hash.
    await page.getByTestId("nav-play-button").filter({ visible: true }).click();
    await page.getByTestId("nav-tile-expeditions").click();
    await expect.poll(() => page.url(), { timeout: 10_000 }).toContain("#map-games");
    await expect(page.getByTestId("map-games-shelf")).toBeVisible();
    await page.goBack();
    await expect(page.getByRole("button", { name: "Meridian home" })).toBeVisible();
    const jumps: Array<[string, string]> = [
      ["ABOUT", "#home-about"],
      ["JOURNAL", "#home-journal"],
    ];
    for (const [name, hash] of jumps) {
      const menu = page.getByRole("button", { name: "Open menu" });
      if ((await menu.count()) > 0 && !(await page.getByRole("button", { name, exact: true }).isVisible())) {
        await menu.click();
      }
      await page.getByRole("button", { name, exact: true }).click();
      await expect.poll(() => page.url(), { timeout: 10_000 }).toContain(hash);
    }
    // GROWN-UPS -> Get involved lands on the grown-ups section.
    const grownMenu = page.getByRole("button", { name: "Open menu" });
    if ((await grownMenu.count()) > 0 && !(await page.getByTestId("nav-grownups-button").filter({ visible: true }).isVisible().catch(() => false))) {
      await grownMenu.click();
    }
    await page.getByTestId("nav-grownups-button").filter({ visible: true }).click();
    await page.getByTestId("nav-get-involved").click();
    await expect.poll(() => page.url(), { timeout: 10_000 }).toContain("#home-grownups");
    await page.getByRole("button", { name: /join/i }).first().click();
    await expect.poll(() => page.url(), { timeout: 10_000 }).toContain("#home-map-games");
  } finally {
    await context.close();
  }
}

test("home has no Search control anywhere at 360x740, other controls intact", async ({ browser }) => {
  test.setTimeout(180_000);
  await checkHome(browser, 360, 740);
});

test("home has no Search control anywhere at 390x844, other controls intact", async ({ browser }) => {
  test.setTimeout(180_000);
  await checkHome(browser, 390, 844);
});
