import { test, expect } from "playwright/test";
import { readFileSync } from "node:fs";
import { serveBuiltArtifact } from "./helpers";
import { flagCardEntries } from "../../src/game/flags/pick-flag";

/**
 * Pick the flag (issue #680 Phase-2): the /flags card surface on the
 * built artifact. A seeded store deals a known round (France, with
 * Germany/Italy/Japan as the other cards) so the flow is
 * deterministic: no answer leaks into the accessible names before a
 * pick, a wrong pick teaches, the right pick reveals the flag story,
 * and Next deals the queue's next land.
 */

const FLAGS_URL = "http://127.0.0.1:4123/Meridian/flags";

// The set size comes from the flag data itself, never a hardcoded
// count that drifts when the registry grows.
const FLAG_COUNT = flagCardEntries().length;

test.beforeEach(async ({ context }) => {
  await serveBuiltArtifact(context);
  // serveBuiltArtifact maps only the root path to the SPA shell;
  // register the fallback for this deep link (the credits pattern).
  const shell = readFileSync("dist/client/_shell.html");
  await context.route("**/Meridian/flags*", async (route) => {
    if (route.request().isNavigationRequest()) {
      return route.fulfill({
        status: 200,
        body: shell,
        contentType: "text/html; charset=utf-8",
      });
    }
    return route.fallback();
  });
});

test("pick the flag: wrong pick teaches, right pick reveals, next deals", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "meridian.pick-flag.v1",
      JSON.stringify({
        queue: ["fr", "de", "it", "jp", "ca"],
        finished: 0,
        round: {
          targetKey: "fr",
          optionKeys: ["de", "fr", "it", "jp"],
          pickedKey: null,
        },
      }),
    );
  });
  await page.goto(FLAGS_URL);

  await expect(page.getByRole("heading", { name: "Which flag belongs to France?" })).toBeVisible();
  await expect(page.getByText(`Flag 1 of ${FLAG_COUNT} in this set`)).toBeVisible();

  // Before any pick, accessible names carry no land names.
  for (let i = 0; i < 4; i++) {
    await expect(page.getByTestId(`pick-flag-option-${i}`)).toHaveAttribute(
      "aria-label",
      `Flag option ${i + 1}`,
    );
  }
  await expect(page.getByTestId("flag-img")).toHaveCount(4);

  // Wrong card (Germany): feedback names it, round stays open.
  await page.getByTestId("pick-flag-option-0").click();
  await expect(page.getByText("That flag belongs to Germany. Try again")).toBeVisible();
  await expect(page.getByTestId("pick-flag-next")).toHaveCount(0);

  // Right card (France): reveal + story + Next.
  await page.getByTestId("pick-flag-option-1").click();
  await expect(page.getByText("Yes — that is the flag of France.")).toBeVisible();
  await expect(page.getByTestId("pick-flag-option-1")).toHaveAttribute(
    "aria-label",
    "France — correct",
  );
  await page.screenshot({ path: "test-results/pick-flag-mobile.png" });

  await page.getByTestId("pick-flag-next").click();
  await expect(page.getByRole("heading", { name: "Which flag belongs to Germany?" })).toBeVisible();
  await expect(page.getByText(`Flag 2 of ${FLAG_COUNT} in this set`)).toBeVisible();

  // Desktop width keeps the same surface readable.
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.screenshot({ path: "test-results/pick-flag-desktop.png" });
});

test("finished set: end screen shows, Play again deals a fresh set (PT-2 AC-3)", async ({ page }) => {
  await page.addInitScript((flagCount) => {
    localStorage.setItem(
      "meridian.pick-flag.v1",
      JSON.stringify({
        queue: [],
        finished: flagCount,
        round: null,
        lastTargetKey: "fr",
      }),
    );
  }, FLAG_COUNT);
  await page.goto(FLAGS_URL);

  const end = page.getByTestId("pick-flag-end");
  await expect(end).toBeVisible();
  await expect(end).toContainText("You finished the set!");
  await expect(end).toContainText(`You found all ${FLAG_COUNT} flags in this set.`);
  await expect(page.getByTestId("set-end-back")).toHaveAttribute(
    "href",
    "/Meridian/#map-games",
  );
  await expect(page.getByTestId("pick-flag-option-0")).toHaveCount(0);

  await page.getByTestId("set-end-play-again").click();
  await expect(page.getByText(`Flag 1 of ${FLAG_COUNT} in this set`)).toBeVisible();
  await expect(page.getByTestId("flag-img")).toHaveCount(4);
  // The finished set's last target is never dealt first again.
  await expect(
    page.getByRole("heading", { name: "Which flag belongs to France?" }),
  ).toHaveCount(0);
});
