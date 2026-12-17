import { test, expect, type BrowserContext } from "playwright/test";
import { serveBuiltArtifact, seedAgeBand, openMapGames } from "./helpers";

/**
 * Detective flag wiring (U9): the Holmes & Watson pair sits behind
 * the `detectivePair` flag.
 *
 * - Served with a route-intercepted flags.json setting the flag false
 *   → no detective host exists in the DOM on a GeoDetective case: the
 *   game is byte-identical to the pair never having shipped.
 * - Served with a route-intercepted flags.json setting the flag true
 *   → the host mounts on the case.
 *
 * Both states are intercepted (the pattern feature-flags.spec.ts
 * uses), so this spec verifies the kill-switch wiring itself and
 * does not depend on the value committed in public/flags.json —
 * the committed value flipped to true on the owner's word
 * (2026-11-06), and flipping it back must not change what this
 * spec proves. The interception is registered AFTER
 * serveBuiltArtifact, so it wins for the flags.json request.
 */

const APP = "http://127.0.0.1:4123/Meridian/?loop-puzzle=137";
const FLAGS_PATTERN = "**/flags.json";

async function fulfillFlags(
  context: BrowserContext,
  detectivePair: boolean,
) {
  await context.route(FLAGS_PATTERN, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json; charset=utf-8",
      body: JSON.stringify({
        version: 1,
        flags: {
          globeTierSplit: true,
          learningOutcomes: true,
          pwaUpdateToast: true,
          friendChallenges: true,
          scoutUpgradeTrial: true,
          detectivePair,
        },
      }),
    });
  });
}

async function openCase(page: import("playwright/test").Page) {
  await page.goto(APP);
  await openMapGames(page);
  await page
    .getByRole("button", { name: "GeoDetective: Solve a mystery" })
    .click();
  await expect(
    page.getByRole("heading", { name: "GeoDetective" }),
  ).toBeVisible();
  await expect(
    page.getByRole("article", { name: /Clue 1:/ }),
  ).toBeVisible();
}

test.beforeEach(async ({ context }) => {
  await serveBuiltArtifact(context);
  await seedAgeBand(context);
});

test("flag off (intercepted flags.json): no detective host in the DOM", async ({
  page,
  context,
}) => {
  await fulfillFlags(context, false);
  await openCase(page);
  // Give a (hypothetical) host every chance to mount, then assert the
  // pair's DOM simply does not exist.
  await page.waitForTimeout(2500);
  await expect(page.getByTestId("detective-station")).toHaveCount(0);
  await expect(page.getByTestId("detective-host")).toHaveCount(0);
  await expect(page.locator("[data-detective]")).toHaveCount(0);
});

test("flag on (intercepted flags.json): the host mounts on the case", async ({
  page,
  context,
}) => {
  await fulfillFlags(context, true);
  await openCase(page);
  const station = page.getByTestId("detective-station");
  await expect(station).toBeVisible({ timeout: 20_000 });
  // The U9 degradation summary rides the host root.
  await expect
    .poll(() => station.getAttribute("data-degradation"), {
      timeout: 10_000,
    })
    .toMatch(/^companion:(full|dock-only),walk:(animated|cut),speech:(auto|tap|off)$/);
});
