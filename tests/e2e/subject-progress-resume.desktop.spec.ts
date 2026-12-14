import { test, expect, type BrowserContext, type Page } from "playwright/test";
import { serveBuiltArtifact } from "./helpers";

/**
 * Subject progress resume (fix/subjects-progress-resume, issue
 * #689): the Why Learn case remembers what a player has solved.
 *
 * The owner's report: solve Math question 1 at ages 7-10, go
 * Home, re-enter Why Learn → Math — the same solved question was
 * dealt again, because the case dealt from the top on every
 * mount and never read the progress store its own solves write.
 *
 * - The owner's 6 steps are the regression: solve Q1, leave via
 *   the end-of-flow Home, re-enter — the next unsolved case is
 *   dealt ("Puzzle 2 of 22"), not the solved one.
 * - A store already holding the first item solved deals the
 *   second item on first entry.
 * - Solving the band's last unsolved item ends on the shared
 *   end screen (PT-2 AC-4), never wrapping to puzzle 1; Play
 *   again replays from puzzle 1 and keeps the saved progress.
 * - A fully solved band wraps to a full replay from the top.
 */

test.setTimeout(120_000);

const APP_URL = "http://127.0.0.1:4123/Meridian/?idle-ms=3600000";
const PROFILE_KEY = "meridian.ageProfile.v1";
const PROGRESS_KEY = "meridian.subject-progress.v1";

// Math at ages 7-10, in deal order (src/subjects/math/items.ts).
const MATH_7_10_IDS = [
  "math-number:groups:skip-count",
  "math-number:groups:equal-groups",
  "math-number:tables:buses",
  "math-number:place:hundreds-tens-ones",
  "math-number:place:compare",
  "math-number:place:round",
  "math-number:place:ten-times",
  "math-number:tables:facts",
  "math-number:tables:big-products",
  "math-number:division:fair-share",
  "math-number:division:unknown-factor",
  "math-number:division:remainders",
  "math-number:division:big-quotients",
  "math-number:fractions:fair-parts",
  "math-number:fractions:equivalent",
  "math-number:fractions:compare-unlike",
  "math-number:groups:arrays",
  "math-applied:measure:longer-than",
  "math-applied:measure:choose-unit",
  "math-applied:measure:elapsed-time",
  "math-applied:measure:perimeter",
  "math-applied:measure:rect-area",
];

async function setup(context: BrowserContext, solvedMathIds?: string[]) {
  await serveBuiltArtifact(context);
  await context.route("**/flags.json", (route) =>
    route.fulfill({
      status: 200,
      body: JSON.stringify({ version: 1, flags: { pwaUpdateToast: true } }),
      contentType: "application/json; charset=utf-8",
    }),
  );
  await context.addInitScript(
    ({ profileKey, progressKey, solved }) => {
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
      if (solved) {
        window.localStorage.setItem(
          progressKey,
          JSON.stringify({ math: solved }),
        );
      }
    },
    { profileKey: PROFILE_KEY, progressKey: PROGRESS_KEY, solved: solvedMathIds },
  );
}

async function openMathCase(page: Page) {
  const card = page.getByTestId("home-card-why-learn");
  await expect(card).toBeVisible();
  await card.scrollIntoViewIfNeeded();
  await card
    .getByRole("button", { name: "Why Do We Learn This?: Start exploring" })
    .click();
  await expect(page.getByTestId("subject-picker")).toBeVisible();
  await page.getByTestId("subject-row-math").click();
  await expect(page.getByTestId("math-case")).toBeVisible();
  await expect(page.getByTestId("math-answer-card")).toBeVisible();
}

test("owner's 6 steps: a solved Math case is not re-dealt on re-entry", async ({
  context,
  page,
}) => {
  await setup(context);
  await page.goto(APP_URL);
  await openMathCase(page);

  const caseEl = page.getByTestId("math-case");
  const firstItem = await caseEl.getAttribute("data-item");
  expect(firstItem).toBe(MATH_7_10_IDS[0]);
  await expect(caseEl).toContainText("Puzzle 1 of 22");

  // Solve question 1 (the coin case: forty coins in 5s is 8 groups).
  await page
    .getByTestId("math-answer-card")
    .getByRole("button", { name: "8", exact: true })
    .click();
  await expect(page.getByTestId("math-result")).toBeVisible();

  // Leave via the end-of-flow Home, then Why Learn → Math again.
  await page.getByTestId("home-button-end").click();
  await expect(page.getByTestId("home-card-why-learn")).toBeVisible();
  await openMathCase(page);

  const secondItem = await page.getByTestId("math-case").getAttribute("data-item");
  expect(secondItem).not.toBe(firstItem);
  expect(secondItem).toBe(MATH_7_10_IDS[1]);
  await expect(page.getByTestId("math-case")).toContainText("Puzzle 2 of 22");
});

test("seeded progress: the first solved item is skipped on first entry", async ({
  context,
  page,
}) => {
  await setup(context, [MATH_7_10_IDS[0]]);
  await page.goto(APP_URL);
  await openMathCase(page);

  await expect(page.getByTestId("math-case")).toHaveAttribute(
    "data-item",
    MATH_7_10_IDS[1],
  );
  await expect(page.getByTestId("math-case")).toContainText("Puzzle 2 of 22");
});

test("last unsolved puzzle: solving it ends on the end screen, never puzzle 1 (PT-2 AC-4)", async ({
  context,
  page,
}) => {
  await setup(context, MATH_7_10_IDS.slice(0, -1));
  await page.goto(APP_URL);
  await openMathCase(page);

  const caseEl = page.getByTestId("math-case");
  await expect(caseEl).toHaveAttribute(
    "data-item",
    MATH_7_10_IDS[MATH_7_10_IDS.length - 1],
  );
  await expect(caseEl).toContainText(`Puzzle ${MATH_7_10_IDS.length} of ${MATH_7_10_IDS.length}`);

  // Solve the last puzzle (the rectangle-area case: 5 × 3 = 15),
  // then move on: the shared end screen replaces the case.
  await page
    .getByTestId("math-answer-card")
    .getByRole("button", { name: "15", exact: true })
    .click();
  await expect(page.getByTestId("math-result")).toBeVisible();
  await page.getByRole("button", { name: /Next puzzle/ }).click();

  await expect(page.getByTestId("math-end")).toBeVisible();
  await expect(page.getByTestId("math-end")).toContainText("You finished the set!");
  await expect(page.getByTestId("set-end-play-again")).toBeVisible();
  await expect(page.getByTestId("set-end-back")).toHaveText(/Back to subjects/);
  await expect(caseEl).not.toContainText("Puzzle 1 of");

  // Play again is a replay, not Start over: puzzle 1 returns and
  // every solved id is still in the progress store.
  await page.getByTestId("set-end-play-again").click();
  await expect(caseEl).toHaveAttribute("data-item", MATH_7_10_IDS[0]);
  await expect(caseEl).toContainText(`Puzzle 1 of ${MATH_7_10_IDS.length}`);
  const saved = await page.evaluate((key) => {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as { math?: string[] }).math : null;
  }, PROGRESS_KEY);
  expect(saved).toEqual(MATH_7_10_IDS);
});

test("all solved: the band wraps to a full replay from the top", async ({
  context,
  page,
}) => {
  await setup(context, MATH_7_10_IDS);
  await page.goto(APP_URL);
  await openMathCase(page);

  await expect(page.getByTestId("math-case")).toHaveAttribute(
    "data-item",
    MATH_7_10_IDS[0],
  );
  await expect(page.getByTestId("math-case")).toContainText("Puzzle 1 of 22");
});
