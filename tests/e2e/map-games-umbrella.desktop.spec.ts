import { test, expect, type BrowserContext, type Page } from "playwright/test";
import { openMapGames, serveBuiltArtifact } from "./helpers";
import { SHELF_TITLE_ID } from "../../src/components/map-games-shelf-title";

/**
 * Map Games umbrella (owner-approved council verdict B + Style 1
 * Chips + accurate shelf globe, 2026-12-11).
 *
 * Home order: hero → Map Games umbrella card → Why Do We Learn
 * This? → Journal → For grown-ups. The four map games live on the
 * lazy shelf at #map-games; Back from a child pops to the shelf,
 * a child's header Home goes straight Home, and the chips on the
 * umbrella card deep-link a resumed case / due review without
 * opening the shelf. No Capitals & Flags card anywhere.
 */

test.setTimeout(240_000);

const APP_URL = "http://127.0.0.1:4123/Meridian/?idle-ms=3600000";
const PROFILE_KEY = "meridian.ageProfile.v1";

test.beforeEach(async ({ context }) => {
  await serveBuiltArtifact(context);
  await context.route("**/flags.json", async (route) => {
    await route.fulfill({
      status: 200,
      body: JSON.stringify({
        version: 1,
        flags: { learningOutcomes: true, friendChallenges: true },
      }),
      contentType: "application/json; charset=utf-8",
    });
  });
});

async function seedBand(context: BrowserContext) {
  await context.addInitScript(
    ({ key }) => {
      window.localStorage.setItem(
        key,
        JSON.stringify({
          status: "active",
          band: "10-18",
          updatedAt: new Date().toISOString(),
          changeCount: 0,
          schemaVersion: 2,
        }),
      );
    },
    { key: PROFILE_KEY },
  );
}

/** PT-4: the shelf greeting waits behind the first-visit queue, so
 * greeting tests seed the queue as answered (tour seen, read-aloud
 * picked, full map so no Scout notice). */
async function seedFirstVisitDone(context: BrowserContext) {
  await context.addInitScript(() => {
    window.localStorage.setItem("meridian.tutorialSeen", "1");
    window.localStorage.setItem(
      "meridian.readAloudPref.v1",
      JSON.stringify({
        schemaVersion: 1,
        value: "sometimes",
        updatedAt: new Date().toISOString(),
      }),
    );
    window.localStorage.setItem(
      "meridian:map-mode",
      JSON.stringify({ mode: "full", source: "user", setAt: Date.now() }),
    );
  });
}

async function openHome(page: Page) {
  await page.goto(APP_URL);
  await expect(page.getByTestId("map-games-card")).toBeVisible({ timeout: 30_000 });
}

test("Home: umbrella card replaces the four map cards, order holds", async ({ page }) => {
  await openHome(page);
  const card = page.getByTestId("map-games-card");
  await expect(card).toContainText("Expeditions Map · GeoDetective · Cold Trail · Capitals & Flags · Pick the flag · Review my misses");
  await expect(card).toContainText("Six map games");
  await expect(page.getByTestId("home-card-why-learn")).toBeVisible();
  await expect(page.getByTestId("journal-card")).toBeVisible();
  await expect(page.getByTestId("grownups-card")).toBeVisible();
  // The games no longer sit on Home as their own cards.
  await expect(page.getByRole("button", { name: "GeoDetective: Solve a mystery" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Cold Trail: Start the trail" })).toHaveCount(0);
  // DOM order: Map Games before Why Learn before Journal before grown-ups.
  const order = await page.evaluate(() => {
    const ids = ["map-games-card", "home-card-why-learn", "journal-card", "grownups-card"];
    return ids.map((id) =>
      document.querySelector(`[data-testid="${id}"]`)!.getBoundingClientRect().top +
      window.scrollY,
    );
  });
  expect(order).toEqual([...order].sort((a, b) => a - b));
  // Equal size with the Why Learn card at desktop width.
  const mapBox = await card.boundingBox();
  const whyBox = await page.getByTestId("home-card-why-learn").boundingBox();
  expect(Math.abs(mapBox!.width - whyBox!.width)).toBeLessThanOrEqual(1);
});

test("Shelf: geography cards, globe hero, Capitals and Pick the flag cards, Back to Home", async ({ page }) => {
  await openHome(page);
  await openMapGames(page);
  await expect(page).toHaveURL(/#map-games$/);
  await expect(page.getByRole("heading", { name: "Pick your map game" })).toBeVisible();
  await expect(page.getByTestId("shelf-globe")).toBeVisible();
  for (const id of ["shelf-expeditions", "shelf-geodetective", "shelf-coldtrail", "shelf-capitals", "shelf-pick-flag", "shelf-review"]) {
    await expect(page.getByTestId(id)).toBeVisible();
  }
  await expect(page.getByTestId("shelf-review")).toContainText("Places you missed on the map");
  await expect(page.getByTestId("shelf-capitals")).toContainText("Capitals & Flags");
  await expect(page.getByTestId("shelf-pick-flag")).toContainText("Pick the flag");
  await expect(page.getByTestId("challenge-a-friend")).toBeVisible();
  await page.getByRole("button", { name: "Meridian home" }).click();
  await expect(page.getByTestId("map-games-card")).toBeVisible();
  await expect(page).toHaveURL(/#home$/);
});

test("Header PLAY menu Expeditions tile opens the shelf, not a scroll to the card", async ({ page }) => {
  await openHome(page);
  await page.getByTestId("nav-play-button").filter({ visible: true }).click();
  await page.getByTestId("nav-tile-expeditions").click();
  await expect(page.getByTestId("map-games-shelf")).toBeVisible({ timeout: 30_000 });
  await expect(page).toHaveURL(/#map-games$/);
});

test("Expeditions from shelf: End game Done returns to the shelf", async ({ page, context }) => {
  await seedBand(context);
  await openHome(page);
  await openMapGames(page);
  await page.getByRole("button", { name: /Play the globe/ }).click();
  await expect(page.locator(".satellite-map")).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "End game" }).click();
  const dialog = page.getByRole("dialog", { name: "Game summary" });
  await expect(dialog).toBeVisible({ timeout: 30_000 });
  await dialog.getByRole("button", { name: "Done" }).click();
  // Done lands where Back would: the shelf the run was opened from.
  await expect(page.getByTestId("map-games-shelf")).toBeVisible({ timeout: 30_000 });
  await expect(page).toHaveURL(/#map-games$/);
  // Focus lands on the shelf heading, not body (the summary's Done
  // button is destroyed with the dialog).
  await expect(page.locator(`#${SHELF_TITLE_ID}`)).toBeFocused({ timeout: 10_000 });
});

test("GeoDetective from shelf: summary Done returns to the shelf", async ({ page, context }) => {
  await seedBand(context);
  await openHome(page);
  await openMapGames(page);
  await page.getByRole("button", { name: "GeoDetective: Solve a mystery" }).click();
  await expect(page.getByRole("heading", { name: "GeoDetective" })).toBeVisible({ timeout: 30_000 });
  await expect(page).toHaveURL(/#geodetective$/);
  // End the session mid-case; the summary's Done is the end-of-flow
  // exit that must keep the shelf flag.
  await page.getByTestId("end-game-button").click();
  await expect(page.getByTestId("end-game-dialog")).toBeVisible({ timeout: 15_000 });
  await page.getByTestId("end-game-pause").click();
  const summary = page.getByTestId("loop-session-summary");
  await expect(summary).toBeVisible({ timeout: 15_000 });
  await summary.getByRole("button", { name: "Done" }).click();
  // Done lands where Back would: the shelf the case was opened from,
  // not Home.
  await expect(page.getByTestId("map-games-shelf")).toBeVisible({ timeout: 30_000 });
  await expect(page).toHaveURL(/#map-games$/);
  await expect(page.locator(`#${SHELF_TITLE_ID}`)).toBeFocused({ timeout: 10_000 });
});

test("Shelf deep link opens the shelf; header Home goes Home", async ({ page }) => {
  await page.goto(`${APP_URL}#map-games`);
  await expect(page.getByTestId("map-games-shelf")).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "Meridian home" }).click();
  await expect(page.getByTestId("map-games-card")).toBeVisible();
});

test("GeoDetective from shelf: Back pops to shelf, header Home goes Home", async ({ page, context }) => {
  await seedBand(context);
  await openHome(page);
  await openMapGames(page);
  await expect(page).toHaveURL(/#map-games$/);
  await page.getByRole("button", { name: "GeoDetective: Solve a mystery" }).click();
  await expect(page.getByRole("heading", { name: "GeoDetective" })).toBeVisible({ timeout: 30_000 });
  await expect(page).toHaveURL(/#geodetective$/);
  await page.goBack();
  await expect(page.getByTestId("map-games-shelf")).toBeVisible({ timeout: 30_000 });
  await expect(page).toHaveURL(/#map-games$/);
  await page.getByRole("button", { name: "GeoDetective: Resume your case" }).click();
  await expect(page.getByRole("heading", { name: "GeoDetective" })).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "Meridian home" }).first().click();
  await expect(page.getByTestId("map-games-card")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId("map-games-shelf")).toHaveCount(0);
});

test("Cold Trail and Expeditions entries from shelf, Back pops to shelf", async ({ page, context }) => {
  await seedBand(context);
  await openHome(page);
  await openMapGames(page);
  await expect(page).toHaveURL(/#map-games$/);
  await page.getByRole("button", { name: "Cold Trail: Start the trail" }).click();
  await expect(page).toHaveURL(/#coldtrail$/, { timeout: 30_000 });
  await page.goBack();
  await expect(page.getByTestId("map-games-shelf")).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: /Choose a state/ }).click();
  await expect(page).toHaveURL(/#list\/states$/, { timeout: 30_000 });
  await page.goBack();
  await expect(page.getByTestId("map-games-shelf")).toBeVisible({ timeout: 30_000 });
});

test("Chips deep-link resume and review without opening the shelf", async ({ page, context }) => {
  await seedBand(context);
  await context.addInitScript(() => {
    localStorage.setItem(
      "meridian.loop.v2",
      JSON.stringify({
        deck: { deck: [100, 101], cycle: 1, cycleCompleted: 0 },
        current: {
          index: 100,
          cycle: 1,
          guesses: [],
          status: "playing",
          cluesRevealed: 1,
          completedAt: null,
          streakEndedAt: null,
          completedCycle: false,
        },
        streak: 4,
        bestStreak: 4,
        totals: { solved: 4, lost: 0 },
      }),
    );
    localStorage.setItem(
      "meridian:review-deck:v1",
      JSON.stringify({
        v: 1,
        entries: {
          "e2e-deck-lincoln": {
            v: 1,
            place: {
              id: "e2e-deck-lincoln",
              name: "Lincoln",
              lon: -96.7,
              lat: 40.83,
              story: "Nebraska's capital, named for Abraham Lincoln.",
              difficulty: 2,
              edition: "state",
              regionId: "nebraska",
              regionName: "Nebraska",
              subdivision: "Nebraska",
              sourceLabel: "E2E",
              sourceHref: "https://example.com",
              mapMode: "flat",
              regionBounds: [-104.05, 39.99, -95.31, 43.0],
              radiusKm: 75,
            },
            streak: 0,
            nextDueAt: 0,
            lastReviewedAt: 0,
            reviews: 0,
          },
        },
      }),
    );
  });
  await openHome(page);
  await expect(page.getByTestId("chip-resume-case")).toContainText("Resume your case · 🔥 4");
  await expect(page.getByTestId("chip-review-misses")).toContainText("Review 1 miss");
  await page.getByTestId("chip-review-misses").click();
  // Review session is a run: the map screen, not the shelf.
  await expect(page.getByTestId("map-games-shelf")).toHaveCount(0);
  await expect(page.getByText(/Lincoln|Review/).first()).toBeVisible({ timeout: 30_000 });
});

test("Resume chip opens the case directly", async ({ page, context }) => {
  await seedBand(context);
  await context.addInitScript(() => {
    localStorage.setItem(
      "meridian.loop.v2",
      JSON.stringify({
        deck: { deck: [100, 101], cycle: 1, cycleCompleted: 0 },
        current: {
          index: 100,
          cycle: 1,
          guesses: [],
          status: "playing",
          cluesRevealed: 1,
          completedAt: null,
          streakEndedAt: null,
          completedCycle: false,
        },
        streak: 2,
        bestStreak: 2,
        totals: { solved: 2, lost: 0 },
      }),
    );
  });
  await openHome(page);
  await page.getByTestId("chip-resume-case").click();
  await expect(page.getByRole("heading", { name: "GeoDetective" })).toBeVisible({ timeout: 30_000 });
  await expect(page).toHaveURL(/#geodetective$/);
  // Back from a chip entry returns Home (the shelf was never opened).
  await page.goBack();
  await expect(page.getByTestId("map-games-card")).toBeVisible({ timeout: 30_000 });
});

test("Reduced motion: shelf globe is a calm still", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openHome(page);
  await openMapGames(page);
  await expect(page).toHaveURL(/#map-games$/);
  const canvas = page.locator('[data-testid="shelf-globe"] canvas');
  await expect(canvas).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(1500);
  const shot = async () =>
    page.locator('[data-testid="shelf-globe"]').screenshot();
  const a = await shot();
  await page.waitForTimeout(1200);
  const b = await shot();
  expect(a.equals(b)).toBe(true);
});

test("Expeditions Globe from shelf: Back pops to shelf then Home; in-game Home goes Home", async ({ page, context }) => {
  await seedBand(context);
  await openHome(page);
  await openMapGames(page);
  await expect(page).toHaveURL(/#map-games$/);
  const shelfHistory = await page.evaluate(() => history.length);
  await page.getByRole("button", { name: /Play the globe/ }).click();
  await expect(page.locator(".satellite-map")).toBeVisible({ timeout: 30_000 });
  // The run screen pushes its own entry: URL and screen agree.
  await expect(page).toHaveURL(/#play$/);
  expect(await page.evaluate(() => history.length)).toBeGreaterThan(shelfHistory);
  await page.goBack();
  await expect(page.getByTestId("map-games-shelf")).toBeVisible({ timeout: 30_000 });
  await expect(page).toHaveURL(/#map-games$/);
  await expect(page.locator(".satellite-map")).toHaveCount(0);
  await page.goBack();
  await expect(page.getByTestId("map-games-card")).toBeVisible({ timeout: 30_000 });
  await expect(page).toHaveURL(/#home$/);
  // Re-enter and leave by the in-game Home control: Home, not shelf.
  await openMapGames(page);
  await expect(page).toHaveURL(/#map-games$/);
  await page.getByRole("button", { name: /Play the globe/ }).click();
  await expect(page.locator(".satellite-map")).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "Home", exact: true }).click();
  await expect(page.getByTestId("map-games-card")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId("map-games-shelf")).toHaveCount(0);
  await expect(page).toHaveURL(/#home$/);
});

async function seedReviewDeck(context: BrowserContext) {
  await context.addInitScript(() => {
    localStorage.setItem(
      "meridian:review-deck:v1",
      JSON.stringify({
        v: 1,
        entries: {
          "e2e-deck-lincoln": {
            v: 1,
            place: {
              id: "e2e-deck-lincoln",
              name: "Lincoln",
              lon: -96.7,
              lat: 40.83,
              story: "Nebraska's capital, named for Abraham Lincoln.",
              difficulty: 2,
              edition: "state",
              regionId: "nebraska",
              regionName: "Nebraska",
              subdivision: "Nebraska",
              sourceLabel: "E2E",
              sourceHref: "https://example.com",
              mapMode: "flat",
              regionBounds: [-104.05, 39.99, -95.31, 43.0],
              radiusKm: 75,
            },
            streak: 0,
            nextDueAt: 0,
            lastReviewedAt: 0,
            reviews: 0,
          },
        },
      }),
    );
  });
}

test("Review from shelf: Back pops to shelf then Home", async ({ page, context }) => {
  await seedBand(context);
  await seedReviewDeck(context);
  await openHome(page);
  await openMapGames(page);
  await expect(page).toHaveURL(/#map-games$/);
  await page.getByRole("button", { name: "Review my misses: Start review" }).click();
  await expect(page.getByRole("button", { name: "Exit review" })).toBeVisible({ timeout: 30_000 });
  await expect(page).toHaveURL(/#play$/);
  await page.goBack();
  await expect(page.getByTestId("map-games-shelf")).toBeVisible({ timeout: 30_000 });
  await expect(page).toHaveURL(/#map-games$/);
  await expect(page.getByRole("button", { name: "Exit review" })).toHaveCount(0);
  await page.goBack();
  await expect(page.getByTestId("map-games-card")).toBeVisible({ timeout: 30_000 });
  await expect(page).toHaveURL(/#home$/);
});

test("Review from chip: Back returns Home, shelf never opened", async ({ page, context }) => {
  await seedBand(context);
  await seedReviewDeck(context);
  await openHome(page);
  await page.getByTestId("chip-review-misses").click();
  await expect(page.getByRole("button", { name: "Exit review" })).toBeVisible({ timeout: 30_000 });
  await expect(page).toHaveURL(/#play$/);
  await page.goBack();
  await expect(page.getByTestId("map-games-card")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId("map-games-shelf")).toHaveCount(0);
  await expect(page).toHaveURL(/#home$/);
});

test("Challenge fragment is never intercepted by the shelf route", async ({ page }) => {
  await page.goto(`${APP_URL}#c=mc1.not-a-real-challenge`);
  await expect(page.getByTestId("map-games-card")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId("map-games-shelf")).toHaveCount(0);
});

test("Shelf greeting bubble covers no heading, tags, globe, or shelf card", async ({ page, context }) => {
  await seedBand(context);
  await seedFirstVisitDone(context);
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await openHome(page);
    await openMapGames(page);
    await expect(page.getByTestId("map-games-shelf")).toBeVisible({ timeout: 30_000 });
    const bubble = page.getByTestId("storyteller-home-bubble");
    if ((await bubble.count()) === 0) {
      await page.getByRole("button", { name: "The storyteller", exact: true }).click();
    }
    await expect(bubble).toBeVisible({ timeout: 30_000 });
    const overlaps = await page.evaluate(() => {
      const b = document
        .querySelector('[data-testid="storyteller-home-bubble"]')!
        .getBoundingClientRect();
      const hit = (r: DOMRect) =>
        b.left < r.right && r.left < b.right && b.top < r.bottom && r.top < b.bottom;
      const named: [string, Element | null][] = [
        ["shelf heading", document.querySelector(".mg-shelf-title")],
        ["region tags", document.querySelector(".mg-hero-tags")],
        ["globe", document.querySelector('[data-testid="shelf-globe"]')],
      ];
      const out = named
        .filter(([, el]) => !el || hit(el.getBoundingClientRect()))
        .map(([name, el]) => (el ? name : `${name} missing`));
      document.querySelectorAll(".mg-shelf-grid .hv5-card").forEach((el, i) => {
        if (hit(el.getBoundingClientRect())) out.push(`shelf card ${i}`);
      });
      return out;
    });
    expect(overlaps, `bubble overlap at ${width}px`).toEqual([]);
    await page.goto(APP_URL);
  }
});

test("Shelf greeting coming and going never moves the State button", async ({
  page,
  context,
}) => {
  await seedBand(context);
  await seedFirstVisitDone(context);
  // Jan 6 deals the longest greeting in the rotation (day 6 % 6 = 0),
  // so the reserve is pinned at its worst case every run.
  await page.clock.setFixedTime(new Date("2026-01-06T12:00:00"));
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await openHome(page);
    await openMapGames(page);
    const bubble = page.getByTestId("storyteller-home-bubble");
    await expect(bubble).toBeVisible({ timeout: 30_000 });
    const stateY = () =>
      page.evaluate(() => {
        const btn = [...document.querySelectorAll("button")].find((b) =>
          b.textContent?.includes("Choose a state"),
        )!;
        return btn.getBoundingClientRect().y + window.scrollY;
      });
    const withBubble = await stateY();
    await page
      .getByRole("button", { name: "Dismiss the storyteller's greeting" })
      .click();
    await expect(bubble).toHaveCount(0);
    // Sub-pixel rounding (measured 0.0018px drift in CI) is not a move;
    // a real layout shift from the greeting leaving would be many pixels.
    expect(
      Math.abs((await stateY()) - withBubble),
      `State button moved at ${width}px`,
    ).toBeLessThanOrEqual(1);
    await page.goto(APP_URL);
  }
});
