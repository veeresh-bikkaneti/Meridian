import { test, expect, type BrowserContext, type Page } from "playwright/test";
import { serveBuiltArtifact, openMapGames } from "./helpers";

/**
 * Subject case navigation (fix/case-navigation, owner reports
 * 2026-11-14): the Why Learn flow's chrome.
 *
 * - A reload inside a case lands on Home, never back inside the case
 *   (the tap-in screens are session-only; boot always lands Home).
 * - The case screen carries the subjects controls in its header
 *   bar: "Meridian home" (the brand home control), then "← All
 *   subjects" in the back slot (the labelled way back to the
 *   picker, progress kept; spec canvas, 2026-12-09), "Save and
 *   exit" (also back to the picker, progress kept) and the
 *   band-scoped "Start over" (Slice 3, issue #695). "End game" no
 *   longer renders on subjects case screens.
 * - The picker carries the game's global "Start over" reset
 *   beside the age picker in the hero card (Slice 3, D6), plus
 *   Home's grown-ups entry in the footer: the gate opens, and
 *   cancelling returns to the picker untouched.
 * - Slice 3 supersession (Q3): while a GeoDetective mystery is
 *   mid-play, the picker and the case no longer carry "Resume
 *   your case" — a resume control acts only on its own domain.
 *   The mystery itself is untouched in its store; Home's own
 *   GeoDetective card keeps its offer.
 */

test.setTimeout(120_000);

const APP_URL = "http://127.0.0.1:4123/Meridian/?idle-ms=3600000";

async function setup(context: BrowserContext) {
  await serveBuiltArtifact(context);
  await context.route("**/flags.json", (route) =>
    route.fulfill({
      status: 200,
      body: JSON.stringify({ version: 1, flags: { pwaUpdateToast: true } }),
      contentType: "application/json; charset=utf-8",
    }),
  );
  // These specs cover the navigation chrome, not the age ask.
  // Since fix/ask-age-first, a player with no band set is asked
  // before the picker opens — so seed the band a returning player
  // would already have (the ask itself is covered by
  // ask-age-first.spec.ts).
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
}

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
  });
  return errors;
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

async function openCase(page: Page) {
  await openPicker(page);
  await page.getByTestId("subject-row-math").click();
  await expect(page.getByTestId("math-case")).toBeVisible();
  await expect(page.getByTestId("math-answer-card")).toBeVisible();
}

test("a reload inside a case lands on Home, not back in the case", async ({
  page,
  context,
}) => {
  await setup(context);
  const errors = watchErrors(page);
  await openCase(page);
  await page.reload();
  await expect(page.getByTestId("home-card-why-learn")).toBeVisible();
  await expect(page.getByTestId("math-case")).toHaveCount(0);
  await expect(page.getByTestId("subject-picker")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("the case screen carries Save and exit and Start over; Save and exit lands on the picker", async ({
  page,
  context,
}) => {
  await setup(context);
  const errors = watchErrors(page);
  await openCase(page);
  await expect(page.getByTestId("save-and-exit-button")).toBeVisible();
  await expect(page.getByTestId("case-start-over")).toBeVisible();
  await expect(page.getByTestId("end-game-button")).toHaveCount(0);
  await page.getByTestId("save-and-exit-button").click();
  await expect(page.getByTestId("subject-picker")).toBeVisible();
  await expect(page.getByTestId("math-case")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("a case opens at the top: its opening content rests fully below the header", async ({
  page,
  context,
}) => {
  await setup(context);
  const errors = watchErrors(page);
  await openCase(page);
  // Owner report (2026-12-09, repeated): the header navbar was
  // overlapping the top of the screen. Measured cause: the picker
  // is scrolled to reach a card, the case swaps in inside the same
  // host, and nothing reset the scroll — the case opened hundreds
  // of pixels down with the sticky header sitting on its opening
  // content. The host now resets scroll on the sub-screen change,
  // so the case rests at the top: scroll 0, and the case's first
  // content block (the header's next sibling in the case section)
  // fully below the header's bottom edge.
  await expect
    .poll(() => page.evaluate(() => window.scrollY), { timeout: 10_000 })
    .toBe(0);
  const boxes = await page.evaluate(() => {
    const header = document.querySelector(".site-header");
    const content = header?.nextElementSibling;
    if (!header || !content) return null;
    const h = header.getBoundingClientRect();
    const c = content.getBoundingClientRect();
    return { headerBottom: h.bottom, contentTop: c.top };
  });
  expect(boxes).not.toBeNull();
  expect(boxes!.contentTop).toBeGreaterThanOrEqual(boxes!.headerBottom);
  expect(errors).toEqual([]);
});

test("the case header's back control lands on the picker (spec canvas, 2026-12-09)", async ({
  page,
  context,
}) => {
  await setup(context);
  const errors = watchErrors(page);
  await openCase(page);
  const back = page.getByTestId("case-back-to-subjects");
  await expect(back).toBeVisible();
  await expect(back).toHaveText(/All subjects/);
  await back.click();
  await expect(page.getByTestId("subject-picker")).toBeVisible();
  await expect(page.getByTestId("math-case")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("Resume your case: never offered on subjects screens, even with a mystery mid-play (Slice 3, Q3)", async ({
  page,
  context,
}) => {
  await setup(context);
  const errors = watchErrors(page);
  // No mystery yet: neither the picker nor a case offers resume.
  await openCase(page);
  await expect(page.getByTestId("resume-case-button")).toHaveCount(0);
  await page.getByRole("button", { name: "Meridian home", exact: true }).click();
  await expect(page.getByTestId("home-heading")).toBeVisible();

  // Deal a mystery from Home's GeoDetective card, then leave it
  // mid-play (the loop store keeps it, status "playing").
  await openMapGames(page);
  await page
    .getByRole("button", { name: "GeoDetective: Solve a mystery" })
    .click();
  await expect(page.getByTestId("loop-screen")).toBeVisible({ timeout: 30_000 });
  const dealt = await page.evaluate(() => {
    const raw = localStorage.getItem("meridian.loop.v2");
    const store = raw ? JSON.parse(raw) : null;
    return store?.current
      ? { index: store.current.index, status: store.current.status }
      : null;
  });
  expect(dealt?.status).toBe("playing");
  await page.getByRole("button", { name: "Meridian home", exact: true }).click();
  await expect(page.getByTestId("home-heading")).toBeVisible();

  // The picker and the case offer no detective resume — a resume
  // control acts only on its own domain — and the mystery sits
  // untouched in its store for Home's own offer.
  await openPicker(page);
  await expect(page.getByTestId("resume-case-button")).toHaveCount(0);
  await page.getByTestId("subject-row-math").click();
  await expect(page.getByTestId("math-case")).toBeVisible();
  await expect(page.getByTestId("resume-case-button")).toHaveCount(0);
  const stillDealt = await page.evaluate(() => {
    const raw = localStorage.getItem("meridian.loop.v2");
    const store = raw ? JSON.parse(raw) : null;
    return store?.current
      ? { index: store.current.index, status: store.current.status }
      : null;
  });
  expect(stillDealt).toEqual(dealt);
  expect(errors).toEqual([]);
});

test("the picker carries the global reset beside the age picker and the grown-ups age entry", async ({
  page,
  context,
}) => {
  await setup(context);
  const errors = watchErrors(page);
  await openPicker(page);
  // The reset opens the game's own confirm dialog; cancelling is a
  // no-change close back to the picker.
  await expect(page.getByTestId("reset-history-open")).toBeVisible();
  await page.getByTestId("reset-history-open").click();
  await expect(page.getByTestId("reset-history-confirm")).toBeVisible();
  await page.getByTestId("reset-history-cancel").click();
  await expect(page.getByTestId("reset-history-confirm")).toHaveCount(0);
  await expect(page.getByTestId("subject-picker")).toBeVisible();
  // The grown-ups entry opens the age-profile gate; cancelling
  // returns to the picker with the band untouched.
  await expect(page.getByTestId("grownups-link")).toBeVisible();
  await page.getByTestId("grownups-link").click();
  await expect(page.getByTestId("grownup-gate")).toBeVisible();
  await page.getByRole("button", { name: "Cancel and go back" }).click();
  await expect(page.getByTestId("grownup-gate")).toHaveCount(0);
  await expect(page.getByTestId("subject-picker")).toBeVisible();
  await expect(page.getByTestId("subject-picker")).toContainText("Ages 10-18");
  expect(errors).toEqual([]);
});
