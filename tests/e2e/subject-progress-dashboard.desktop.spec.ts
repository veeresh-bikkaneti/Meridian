import { test, expect, type BrowserContext, type Page } from "playwright/test";
import { serveBuiltArtifact } from "./helpers";

/**
 * Your progress dashboard (Slice 4, issue #696): the picker's
 * hero row carries a "Your progress" entry opening a dashboard
 * scoped to the globally-set age band ONLY.
 *
 * Seeded: Math with one solved case at Ages 7-10 and one at Ages
 * 10-18, Physics with one solved case at Ages 7-10. At Ages 7-10
 * the dashboard must show only that band's numbers (no cross-band
 * totals, no other band's rows), Resume must land on the case the
 * picker card names, Start over (behind its confirm) must clear
 * only this band for this subject, and switching the global band
 * must re-scope the dashboard to the other band's numbers.
 */

test.setTimeout(120_000);

const APP_URL = "http://127.0.0.1:4123/Meridian/?idle-ms=3600000";
const PROFILE_KEY = "meridian.ageProfile.v1";
const PROGRESS_KEY = "meridian.subject-progress.v1";

const MATH_7_10_FIRST = "math-number:groups:skip-count";
const MATH_7_10_SECOND = "math-number:groups:equal-groups";
const MATH_10_18_FIRST = "math-number:tables:multi-digit";
const PHYSICS_7_10_FIRST = "physics:push:which-way";

async function setup(context: BrowserContext) {
  await serveBuiltArtifact(context);
  await context.route("**/flags.json", (route) =>
    route.fulfill({
      status: 200,
      body: JSON.stringify({ version: 1, flags: { pwaUpdateToast: true } }),
      contentType: "application/json; charset=utf-8",
    }),
  );
  await context.addInitScript(
    ({ profileKey, progressKey }) => {
      window.localStorage.setItem(
        profileKey,
        JSON.stringify({
          status: "active",
          band: "7-10",
          updatedAt: new Date().toISOString(),
          changeCount: 0,
          schemaVersion: 2,
        }),
      );
      window.localStorage.setItem(
        progressKey,
        JSON.stringify({
          math: ["math-number:groups:skip-count", "math-number:tables:multi-digit"],
          physics: ["physics:push:which-way"],
        }),
      );
    },
    { profileKey: PROFILE_KEY, progressKey: PROGRESS_KEY },
  );
}

async function openPicker(page: Page) {
  await page.goto(APP_URL);
  const card = page.getByTestId("home-card-why-learn");
  await expect(card).toBeVisible();
  await card.scrollIntoViewIfNeeded();
  await card
    .getByRole("button", { name: "Why Do We Learn This?: Start exploring" })
    .click();
  await expect(page.getByTestId("subject-picker")).toBeVisible();
}

async function openDashboard(page: Page) {
  await page.getByTestId("your-progress-open").click();
  await expect(page.getByTestId("progress-dashboard")).toBeVisible();
}

async function readProgress(page: Page) {
  return page.evaluate((key) => {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : {};
  }, PROGRESS_KEY);
}

test("dashboard shows only the current band, Resume lands on the named case, Start over clears this band only, band switch re-scopes", async ({
  context,
  page,
}) => {
  await setup(context);
  await openPicker(page);
  await openDashboard(page);

  const dashboard = page.getByTestId("progress-dashboard");
  await expect(dashboard).toHaveAttribute("data-band", "7-10");

  // This band's truth only: Math 1 of 22 (the 10-18 solve does not
  // count), Physics 1 of 12, Chemistry untouched.
  await expect(page.getByTestId("dashboard-progress-math")).toHaveText("1 of 22 solved");
  await expect(page.getByTestId("dashboard-resume-math")).toHaveText("Resume · Puzzle 2 of 22");
  await expect(page.getByTestId("dashboard-progress-physics")).toHaveText("1 of 12 solved");
  const chemBlock = page.getByTestId("dashboard-block-chemistry");
  await expect(chemBlock).toContainText("Not started");
  await expect(page.getByTestId("dashboard-resume-chemistry")).toHaveCount(0);
  await expect(page.getByTestId("dashboard-start-over-chemistry")).toHaveCount(0);

  // Negative: no cross-band numbers anywhere on the dashboard —
  // not the other band's Math count (28 cases), not a subject
  // total across bands (50 Math cases), not the other band's
  // solved count for Math (which would read "2 of …").
  await expect(dashboard).not.toContainText("of 28 solved");
  await expect(dashboard).not.toContainText("of 50 solved");
  await expect(dashboard).not.toContainText("2 of 22 solved");

  // Resume lands on exactly the case the label (and the picker
  // card) names: the first unsolved case at this band.
  await page.getByTestId("dashboard-resume-math").click();
  const mathCase = page.getByTestId("math-case");
  await expect(mathCase).toBeVisible();
  await expect(mathCase).toHaveAttribute("data-item", MATH_7_10_SECOND);
  await expect(mathCase).toContainText("Puzzle 2 of 22");

  // Back to the picker, reopen the dashboard, and Start over Math:
  // confirm first, then only this band's Math progress is gone.
  await page.getByTestId("save-and-exit-button").click();
  await expect(page.getByTestId("subject-picker")).toBeVisible();
  await openDashboard(page);
  await page.getByTestId("dashboard-start-over-math").click();
  await expect(page.getByTestId("band-start-over-confirm")).toBeVisible();
  await page.getByTestId("band-start-over-confirm-clear").click();
  const mathBlock = page.getByTestId("dashboard-block-math");
  await expect(mathBlock).toContainText("Not started");
  await expect(page.getByTestId("dashboard-resume-math")).toHaveCount(0);
  await expect(page.getByTestId("dashboard-start-over-math")).toHaveCount(0);
  // Physics at this band is untouched by Math's Start over.
  await expect(page.getByTestId("dashboard-progress-physics")).toHaveText("1 of 12 solved");
  expect(await readProgress(page)).toEqual({
    math: [MATH_10_18_FIRST],
    physics: [PHYSICS_7_10_FIRST],
  });
  expect(MATH_7_10_FIRST).not.toBe(MATH_10_18_FIRST);

  // Switch the global band on the picker: the dashboard re-scopes
  // to Ages 10-18 — Math's other-band solve now shows, Physics
  // (nothing solved at this band) reads Not started.
  await page.getByTestId("progress-dashboard-back").click();
  await expect(page.getByTestId("subject-picker")).toBeVisible();
  await page.getByTestId("band-selected-pill").click();
  await page.getByTestId("band-pill-10-18").click();
  await expect(page.getByTestId("subject-progress-math")).toHaveText("1 of 28 solved");
  await openDashboard(page);
  await expect(page.getByTestId("progress-dashboard")).toHaveAttribute("data-band", "10-18");
  await expect(page.getByTestId("dashboard-progress-math")).toHaveText("1 of 28 solved");
  await expect(page.getByTestId("dashboard-resume-math")).toHaveText("Resume · Puzzle 2 of 28");
  const physicsBlock = page.getByTestId("dashboard-block-physics");
  await expect(physicsBlock).toContainText("Not started");
  await expect(page.getByTestId("dashboard-resume-physics")).toHaveCount(0);
});
