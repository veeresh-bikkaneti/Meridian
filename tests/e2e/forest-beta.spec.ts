import { test, expect } from "playwright/test";
import { serveBuiltArtifact } from "./helpers";

/** Forest beta black-box: shipped build stays dark. The rendered
 * lesson-to-quiz walk runs against a locally flipped build only
 * (FOREST_FLIPPED_HARNESS=1), never committed — same pattern as
 * the Soil beta harness. */
test("forest beta is unreachable in the shipped dark build", async ({ page, context }) => {
  await serveBuiltArtifact(context);
  for (const viewport of [{ width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) {
    await page.setViewportSize(viewport);
    await page.goto("http://127.0.0.1:4123/Meridian/?idle-ms=3600000");
    await expect(page.getByText(/Forest walk lesson/)).toHaveCount(0);
    await expect(page.getByText("What this lesson covers")).toHaveCount(0);
  }
});

const FLIPPED = process.env.FOREST_FLIPPED_HARNESS === "1";
test("forest flipped harness plays lesson to quiz at 390px", async ({ page, context }) => {
  test.skip(!FLIPPED, "needs a locally flipped build; flip is never committed");
  test.setTimeout(120_000);
  await serveBuiltArtifact(context);
  // Owner-config band: without an age profile the picker never
  // deals the subject row (same seed as the Soil harness).
  await context.addInitScript(() => {
    window.localStorage.setItem(
      "meridian.ageProfile.v1",
      JSON.stringify({
        status: "active",
        band: "10-18",
        updatedAt: new Date().toISOString(),
        changeCount: 0,
        schemaVersion: 2,
      }),
    );
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://127.0.0.1:4123/Meridian/?idle-ms=3600000");
  const whyLearn = page.getByTestId("home-card-why-learn");
  await expect(whyLearn).toBeVisible({ timeout: 30_000 });
  await whyLearn.scrollIntoViewIfNeeded();
  await whyLearn.getByRole("button", { name: "Why Do We Learn This?: Start exploring" }).click();
  await expect(page.getByTestId("subject-picker")).toBeVisible();
  const row = page.getByTestId("subject-row-forest-cruiser");
  await row.scrollIntoViewIfNeeded();
  await expect(row).toBeVisible();
  await row.click();
  // Teach-first: lesson + checklist + flow render before any quiz.
  await expect(page.getByText("What this lesson covers")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("button", { name: /Listen to this lesson/ })).toBeVisible();
  await expect(page.getByText(/Step 1 of/)).toBeVisible();
  await page.getByRole("button", { name: "Next", exact: true }).first().click();
  await expect(page.getByText(/Step 2 of/)).toBeVisible();
  await page.getByRole("button", { name: "I finished the lesson" }).click();
  await expect(page.getByRole("heading", { name: "Guided practice" })).toBeVisible();
});
