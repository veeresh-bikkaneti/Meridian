import { test, expect, type BrowserContext, type Page } from "playwright/test";
import { serveBuiltArtifact } from "./helpers";

/**
 * Replay tells the truth (issue #691) — desktop.
 *
 * In a subject case's setup phase the clue scene used to stand
 * frozen (a stylesheet rule switched off every scene animation),
 * yet "Replay the film" still rendered and remounted the drawing
 * to the identical still — a proven no-op. Now the setup phase
 * has its film back (the answer-blind draw-in of the givens), and
 * the Replay control is offered only when the mounted film
 * actually carries animations.
 *
 * This spec probes the coin case (Math, ages 7-10) on the built
 * page: animations run on arrival in the setup phase, the film
 * comes to rest, a Replay click restarts it — and the solved
 * phase still replays as before.
 */
test.setTimeout(180_000);

const APP_URL = "http://127.0.0.1:4123/Meridian/?idle-ms=3600000";
const PROFILE_KEY = "meridian.ageProfile.v1";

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
    ({ key }) => {
      window.localStorage.setItem(
        key,
        JSON.stringify({
          status: "active",
          band: "7-10",
          updatedAt: new Date().toISOString(),
          changeCount: 0,
          schemaVersion: 2,
        }),
      );
    },
    { key: PROFILE_KEY },
  );
}

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
  });
  return errors;
}

type FilmProbe = { named: number; total: number; running: number; youngestMs: number | null };

/** Count the scene film's animations two ways: the computed-style
 * census (elements carrying a named animation) and the animation
 * timeline (how many are running, and the youngest one's clock —
 * a restarted film's clocks begin again near zero). */
async function probeFilm(page: Page): Promise<FilmProbe> {
  return page.evaluate(() => {
    const svg = document.querySelector('[data-testid="clue-scene"] svg')!;
    let named = 0;
    svg.querySelectorAll("*").forEach((el) => {
      if (getComputedStyle(el).animationName !== "none") named++;
    });
    const animations = svg.getAnimations({ subtree: true });
    let running = 0;
    let youngestMs: number | null = null;
    for (const a of animations) {
      if (a.playState === "running") running++;
      if (typeof a.currentTime === "number") {
        youngestMs = youngestMs === null ? a.currentTime : Math.min(youngestMs, a.currentTime);
      }
    }
    return { named, total: animations.length, running, youngestMs };
  });
}

async function openCoinCase(page: Page) {
  await page.goto(APP_URL);
  const card = page.getByTestId("home-card-why-learn");
  await expect(card).toBeVisible();
  await card.scrollIntoViewIfNeeded();
  await card.getByRole("button", { name: "Why Do We Learn This?: Start exploring" }).click();
  await expect(page.getByTestId("subject-picker")).toBeVisible();
  await page.getByTestId("subject-row-math").click();
  await expect(page.getByTestId("math-case")).toBeVisible();
  await expect(page.getByTestId("math-case")).toHaveAttribute(
    "data-item",
    "math-number:groups:skip-count",
  );
  const scene = page.getByTestId("clue-scene");
  await expect(scene).toBeVisible();
  await scene.scrollIntoViewIfNeeded();
  return scene;
}

test("setup phase: the film runs on arrival and Replay restarts it", async ({ page, context }) => {
  await setup(context);
  const errors = watchErrors(page);
  const scene = await openCoinCase(page);
  await expect(scene).toHaveAttribute("data-phase", "setup");

  // On arrival the setup film is playing: named, running
  // animations — not the frozen still the control used to front.
  await expect
    .poll(async () => (await probeFilm(page)).running, { timeout: 10_000 })
    .toBeGreaterThan(0);
  const arrival = await probeFilm(page);
  expect(arrival.named).toBeGreaterThan(0);

  // The Replay control is offered, because something can move.
  const replay = page.getByRole("button", { name: "↻ Replay the film" });
  await expect(replay).toBeVisible();

  // The film plays once, then rests: nothing left running.
  await expect
    .poll(async () => (await probeFilm(page)).running, { timeout: 20_000 })
    .toBe(0);

  // A Replay click restarts the film from its first frames.
  await replay.click();
  await expect
    .poll(
      async () => {
        const p = await probeFilm(page);
        return p.running > 0 && p.youngestMs !== null && p.youngestMs < 600 ? "restarted" : "waiting";
      },
      { timeout: 10_000 },
    )
    .toBe("restarted");

  expect(errors).toEqual([]);
});

test("solved phase: the grouping film still replays (no regression)", async ({ page, context }) => {
  await setup(context);
  const errors = watchErrors(page);
  const scene = await openCoinCase(page);

  await page
    .getByTestId("math-answer-card")
    .getByRole("button", { name: "8", exact: true })
    .click();
  const close = page.getByRole("button", { name: "Close celebration" });
  if (await close.isVisible().catch(() => false)) {
    await close.click();
    await expect(close).toHaveCount(0);
  }
  await expect(page.getByTestId("math-result")).toBeVisible();
  await expect(scene).toHaveAttribute("data-phase", "solved");
  await scene.scrollIntoViewIfNeeded();

  const replay = page.getByRole("button", { name: "↻ Replay the film" });
  await expect(replay).toBeVisible();
  const solved = await probeFilm(page);
  expect(solved.named).toBeGreaterThan(0);
  expect(solved.total).toBeGreaterThan(0);

  await replay.click();
  await expect
    .poll(async () => (await probeFilm(page)).running, { timeout: 10_000 })
    .toBeGreaterThan(0);

  expect(errors).toEqual([]);
});
