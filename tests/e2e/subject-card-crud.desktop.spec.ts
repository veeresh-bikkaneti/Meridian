import { test, expect, type BrowserContext, type Page } from "playwright/test";
import { serveBuiltArtifact } from "./helpers";

/**
 * Subject card CRUD (Slice 3, issue #695): per-card Resume /
 * Start over, the contextual case header, and the global Start
 * over beside the age picker.
 *
 * Per age band (7-10 and 10-18), seeded with one solved Math
 * case in this band, one in the OTHER band, and one Physics
 * case in this band:
 * - the Math card shows this band's "N of M solved" and a Resume
 *   row naming the first unsolved case; Resume lands on it;
 * - an untouched card shows "Open case" and no other controls;
 * - no GeoDetective "Resume your case" and no "End game" render
 *   on any subjects screen;
 * - the case header carries the "All subjects" back control +
 *   "Start over"; solving, then the back control, lands on the
 *   picker with the progress intact;
 * - the card's Start over (after its confirm) returns the card
 *   to untouched, and the other band's and the other subject's
 *   seeded progress are byte-identical afterwards;
 * - in a case, Start over (after its confirm) clears this band
 *   only and re-deals Case 1 without leaving the case.
 */

test.setTimeout(120_000);

const APP_URL = "http://127.0.0.1:4123/Meridian/?idle-ms=3600000";
const PROFILE_KEY = "meridian.ageProfile.v1";
const PROGRESS_KEY = "meridian.subject-progress.v1";

type BandConfig = {
  band: "7-10" | "10-18";
  total: number;
  firstId: string;
  secondId: string;
  secondAnswer: string;
  otherBandFirstId: string;
  physicsFirstId: string;
};

const BANDS: BandConfig[] = [
  {
    band: "7-10",
    total: 22,
    firstId: "math-number:groups:skip-count",
    secondId: "math-number:groups:equal-groups",
    secondAnswer: "24",
    otherBandFirstId: "math-number:tables:multi-digit",
    physicsFirstId: "physics:push:which-way",
  },
  {
    band: "10-18",
    total: 28,
    firstId: "math-number:tables:multi-digit",
    secondId: "math-applied:measure:convert-metric",
    secondAnswer: "2,400",
    otherBandFirstId: "math-number:groups:skip-count",
    physicsFirstId: "physics:arrive:unit-rate",
  },
];

async function setup(context: BrowserContext, cfg: BandConfig) {
  await serveBuiltArtifact(context);
  await context.route("**/flags.json", (route) =>
    route.fulfill({
      status: 200,
      body: JSON.stringify({ version: 1, flags: { pwaUpdateToast: true } }),
      contentType: "application/json; charset=utf-8",
    }),
  );
  await context.addInitScript(
    ({ profileKey, progressKey, band, mathSeed, physicsSeed }) => {
      window.localStorage.setItem(
        profileKey,
        JSON.stringify({
          status: "active",
          band,
          updatedAt: new Date().toISOString(),
          changeCount: 0,
          schemaVersion: 2,
        }),
      );
      window.localStorage.setItem(
        progressKey,
        JSON.stringify({ math: mathSeed, physics: physicsSeed }),
      );
    },
    {
      profileKey: PROFILE_KEY,
      progressKey: PROGRESS_KEY,
      band: cfg.band,
      mathSeed: [cfg.firstId, cfg.otherBandFirstId],
      physicsSeed: [cfg.physicsFirstId],
    },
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

async function readProgress(page: Page) {
  return page.evaluate((key) => {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : {};
  }, PROGRESS_KEY);
}

for (const cfg of BANDS) {
  test(`band ${cfg.band}: card progress, Resume, back to subjects, card Start over`, async ({
    context,
    page,
  }) => {
    await setup(context, cfg);
    await openPicker(page);

    // The global Start over rides beside the age picker, and no
    // detective resume is offered on this screen.
    await expect(page.getByTestId("reset-history-open")).toBeVisible();
    await expect(page.getByTestId("resume-case-button")).toHaveCount(0);

    // The Math card tells this band's truth only: one of this
    // band's cases solved (the other band's solve does not count).
    const mathRow = page.getByTestId("subject-row-math");
    await expect(page.getByTestId("subject-progress-math")).toHaveText(
      `1 of ${cfg.total} solved`,
    );
    await expect(mathRow).toContainText(`Resume · Case 2 of ${cfg.total}`);

    // An untouched card shows "Open case" and nothing else.
    const chemRow = page.getByTestId("subject-row-chemistry");
    await expect(chemRow).toContainText("Open case");
    await expect(page.getByTestId("subject-progress-chemistry")).toHaveCount(0);
    await expect(page.getByTestId("subject-start-over-chemistry")).toHaveCount(0);

    // Resume lands on the case it named.
    await mathRow.click();
    const mathCase = page.getByTestId("math-case");
    await expect(mathCase).toBeVisible();
    await expect(mathCase).toHaveAttribute("data-item", cfg.secondId);
    await expect(mathCase).toContainText(`Case 2 of ${cfg.total}`);

    // The case header: the All subjects back control + Start
    // over; no End game, no detective resume.
    await expect(page.getByTestId("case-back-to-subjects")).toBeVisible();
    await expect(page.getByTestId("case-start-over")).toBeVisible();
    await expect(page.getByTestId("end-game-button")).toHaveCount(0);
    await expect(page.getByTestId("resume-case-button")).toHaveCount(0);

    // Solve, then the back control: back on the picker, progress kept.
    await page
      .getByTestId("math-answer-card")
      .getByRole("button", { name: cfg.secondAnswer, exact: true })
      .click();
    await expect(page.getByTestId("math-result")).toBeVisible();
    await page.getByTestId("case-back-to-subjects").click();
    await expect(page.getByTestId("subject-picker")).toBeVisible();
    await expect(page.getByTestId("subject-progress-math")).toHaveText(
      `2 of ${cfg.total} solved`,
    );
    await expect(page.getByTestId("subject-row-math")).toContainText(
      `Resume · Case 3 of ${cfg.total}`,
    );

    // Card Start over: confirm first, then this band is untouched —
    // and the other band and the other subject are untouched too.
    await page.getByTestId("subject-start-over-math").click();
    await expect(page.getByTestId("band-start-over-confirm")).toBeVisible();
    await page.getByTestId("band-start-over-confirm-clear").click();
    await expect(page.getByTestId("subject-progress-math")).toHaveCount(0);
    await expect(page.getByTestId("subject-start-over-math")).toHaveCount(0);
    await expect(page.getByTestId("subject-row-math")).toContainText("Open case");
    const progress = await readProgress(page);
    expect(progress).toEqual({
      math: [cfg.otherBandFirstId],
      physics: [cfg.physicsFirstId],
    });
  });

  test(`band ${cfg.band}: in-case Start over clears this band only and re-deals Case 1`, async ({
    context,
    page,
  }) => {
    await setup(context, cfg);
    await openPicker(page);
    await page.getByTestId("subject-row-math").click();
    const mathCase = page.getByTestId("math-case");
    await expect(mathCase).toBeVisible();
    await expect(mathCase).toHaveAttribute("data-item", cfg.secondId);

    // Cancel first: nothing is cleared, the case stands.
    await page.getByTestId("case-start-over").click();
    await expect(page.getByTestId("band-start-over-confirm")).toBeVisible();
    await page.getByTestId("band-start-over-cancel").click();
    await expect(page.getByTestId("band-start-over-confirm")).toHaveCount(0);
    await expect(mathCase).toHaveAttribute("data-item", cfg.secondId);
    expect(await readProgress(page)).toEqual({
      math: [cfg.firstId, cfg.otherBandFirstId],
      physics: [cfg.physicsFirstId],
    });

    // Confirm: still in the case, re-dealt from Case 1, and only
    // this band's ids are gone.
    await page.getByTestId("case-start-over").click();
    await page.getByTestId("band-start-over-confirm-clear").click();
    await expect(mathCase).toBeVisible();
    await expect(mathCase).toHaveAttribute("data-item", cfg.firstId);
    await expect(mathCase).toContainText(`Case 1 of ${cfg.total}`);
    expect(await readProgress(page)).toEqual({
      math: [cfg.otherBandFirstId],
      physics: [cfg.physicsFirstId],
    });
  });
}

test("390px: the Resume label shortens to Resume · Case K", async ({ context, page }) => {
  const cfg = BANDS[0];
  await setup(context, cfg);
  await page.setViewportSize({ width: 390, height: 844 });
  await openPicker(page);
  const visibleText = await page.getByTestId("subject-row-math").evaluate((el) => el.innerText);
  const resumeLine = visibleText.split("\n").find((line) => line.startsWith("Resume"));
  expect(resumeLine).toBe("Resume · Case 2");
});
