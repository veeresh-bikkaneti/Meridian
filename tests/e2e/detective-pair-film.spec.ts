import { test, expect, type BrowserContext, type Page } from "playwright/test";
import { readFileSync } from "node:fs";
import { serveBuiltArtifact, seedAgeBand } from "./helpers";

/**
 * Pair film dialog controls (FW-09.10 cure13): the film ships
 * light-DOM controls only — Play film, Seek, Film sound, Close film,
 * transcript — and NO native video controls. Native-controls shadow
 * DOM swallows keydown (not composed), so pointer entry into it
 * stranded Escape and keyboard users could not seek or unmute
 * (opera/edge P1.1/P1.2 on abb12005). Captions stay always-on;
 * fullscreen/PiP/rate are a named accepted residual.
 *
 * Built artifact, route-intercepted flags.json detectivePair:true
 * (detective-flag.spec.ts pattern). Shortest route to the Watch
 * button: /flags, pick a flag (moment leaves "question"), Watch.
 * The shipped pair-film.mp4 is served from the built artifact
 * as-is — headless Chromium here decodes its H.264/AAC (verified
 * first-hand: currentTime advances, duration 33s). One harness
 * gap is bridged: serveBuiltArtifact fulfills whole files with no
 * Accept-Ranges, which makes the media seekable range [0,0] and
 * every seek reset to 0 (measured first-hand); the production
 * static host serves byte ranges, so the film route below does
 * the same with the identical shipped bytes.
 */

const APP = "http://127.0.0.1:4123/Meridian/flags";

async function openFlags(page: Page, context: BrowserContext) {
  await serveBuiltArtifact(context);
  await seedAgeBand(context);
  // serveBuiltArtifact maps only the root path to the SPA shell;
  // register the fallback for this deep link (pick-flag pattern).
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
  await context.route("**/flags.json", async (route) => {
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
          detectivePair: true,
        },
      }),
    });
  });
  const film = readFileSync("dist/client/assets/detective/pair-film.mp4");
  await context.route("**/pair-film.mp4", async (route) => {
    const range = route.request().headers()["range"];
    const match = range ? /^bytes=(\d+)-(\d*)$/.exec(range) : null;
    if (!match) {
      return route.fulfill({
        status: 200,
        body: film,
        contentType: "video/mp4",
        headers: { "accept-ranges": "bytes" },
      });
    }
    const start = Number(match[1]);
    const end = match[2] ? Math.min(Number(match[2]), film.length - 1) : film.length - 1;
    return route.fulfill({
      status: 206,
      body: film.subarray(start, end + 1),
      contentType: "video/mp4",
      headers: {
        "accept-ranges": "bytes",
        "content-range": `bytes ${start}-${end}/${film.length}`,
      },
    });
  });
  await page.goto(APP);
  await expect(
    page.getByRole("button", { name: "Flag option 1" }),
  ).toBeVisible({ timeout: 20_000 });
  await page.getByRole("button", { name: "Flag option 1" }).click();
  await expect(
    page.getByRole("button", { name: "Watch Holmes & Watson" }),
  ).toBeVisible({ timeout: 20_000 });
}

async function openFilm(page: Page) {
  await page.getByRole("button", { name: "Watch Holmes & Watson" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
}

const videoState = (page: Page) =>
  page.evaluate(() => {
    const v = document.querySelector<HTMLVideoElement>(
      '[role="dialog"] video',
    );
    return v
      ? {
          controls: v.controls,
          paused: v.paused,
          muted: v.muted,
          currentTime: v.currentTime,
          duration: v.duration,
        }
      : null;
  });

const focusedLabel = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    return (
      el?.getAttribute("aria-label") ??
      el?.textContent?.trim().slice(0, 40) ??
      el?.tagName ??
      ""
    );
  });

test("open: focus lands on Play, no native controls, Tab cycles every control", async ({
  page,
  context,
}) => {
  await openFlags(page, context);
  await openFilm(page);
  // (a) initial focus is Play film, native controls are gone.
  await expect(page.getByRole("button", { name: "Play film" })).toBeFocused();
  expect((await videoState(page))?.controls).toBe(false);
  await expect(
    page.getByRole("button", { name: "Play film" }),
  ).toHaveAttribute("aria-pressed", "false");
  // (b) Tab from Play: Seek -> Film sound -> transcript -> Close -> Play.
  const cycle = ["Seek film", "Film sound", "Film transcript", "Close film", "Play film"];
  for (const label of cycle) {
    await page.keyboard.press("Tab");
    await expect.poll(() => focusedLabel(page)).toContain(label);
  }
  // Shift+Tab reverses the whole cycle.
  for (const label of ["Close film", "Film transcript", "Film sound", "Seek film", "Play film"]) {
    await page.keyboard.press("Shift+Tab");
    await expect.poll(() => focusedLabel(page)).toContain(label);
  }
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Watch Holmes & Watson" }),
  ).toBeFocused();
});

test("pointer: click every control, then Escape closes and focus returns", async ({
  page,
  context,
}) => {
  await openFlags(page, context);
  await openFilm(page);
  const play = page.getByRole("button", { name: "Play film" });
  await play.click();
  await expect(play).toHaveAttribute("aria-pressed", "true");
  await expect.poll(async () => (await videoState(page))?.paused).toBe(false);
  // Seek by pointer: click mid-slider moves the position.
  const seek = page.getByLabel("Seek film");
  const box = await seek.boundingBox();
  if (!box) throw new Error("seek slider has no box");
  await seek.click({ position: { x: box.width / 2, y: box.height / 2 } });
  await expect
    .poll(async () => (await videoState(page))?.currentTime ?? 0)
    .toBeGreaterThan(5);
  // Film sound toggles mute honestly.
  const sound = page.getByRole("button", { name: "Film sound" });
  const mutedBefore = (await videoState(page))?.muted;
  await sound.click();
  await expect
    .poll(async () => (await videoState(page))?.muted)
    .toBe(!mutedBefore);
  await expect(sound).toHaveAttribute(
    "aria-pressed",
    mutedBefore ? "true" : "false",
  );
  // Transcript summary opens; video click pauses.
  await page.getByText("Film transcript").click();
  await page.locator('[role="dialog"] video').click();
  await expect.poll(async () => (await videoState(page))?.paused).toBe(true);
  await expect(play).toHaveAttribute("aria-pressed", "false");
  // (c) Escape after pointer entry closes; focus returns to Watch.
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Watch Holmes & Watson" }),
  ).toBeFocused();
  // Backdrop click leaves focus outside the trap set: Tab pulls to
  // the first control, Escape still closes.
  await openFilm(page);
  await page.mouse.click(8, 8);
  await page.keyboard.press("Tab");
  await expect.poll(() => focusedLabel(page)).toContain("Close film");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  // Close button itself.
  await openFilm(page);
  await page.getByRole("button", { name: "Close film" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("keyboard only: Space plays, arrows seek, sound unmutes despite pair mute", async ({
  page,
  context,
}) => {
  await openFlags(page, context);
  // Pair session mute on: the film must snapshot muted, and an
  // explicit in-dialog unmute must still produce sound without
  // flipping the pair mute.
  await page
    .getByRole("button", { name: "Mute Holmes and Watson" })
    .click();
  await openFilm(page);
  const play = page.getByRole("button", { name: "Play film" });
  const sound = page.getByRole("button", { name: "Film sound" });
  await expect(play).toBeFocused();
  await expect(sound).toHaveAttribute("aria-pressed", "false");
  // (d) Space plays, muted.
  await page.keyboard.press("Space");
  await expect(play).toHaveAttribute("aria-pressed", "true");
  await expect.poll(async () => (await videoState(page))?.paused).toBe(false);
  expect((await videoState(page))?.muted).toBe(true);
  await page.keyboard.press("Space");
  await expect(play).toHaveAttribute("aria-pressed", "false");
  // Arrows on Seek move currentTime and the spoken value text.
  await page.keyboard.press("Tab");
  await expect.poll(() => focusedLabel(page)).toContain("Seek film");
  const seek = page.getByLabel("Seek film");
  for (let i = 0; i < 10; i += 1) await page.keyboard.press("ArrowRight");
  await expect
    .poll(async () => (await videoState(page))?.currentTime ?? 0)
    .toBeGreaterThan(2);
  await expect(seek).toHaveAttribute(
    "aria-valuetext",
    /^[1-9]\d* of 33 seconds$/,
  );
  // Back to Play, play again, then unmute while playing.
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Space");
  await expect.poll(async () => (await videoState(page))?.paused).toBe(false);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect.poll(() => focusedLabel(page)).toContain("Film sound");
  await page.keyboard.press("Space");
  await expect(sound).toHaveAttribute("aria-pressed", "true");
  await expect.poll(async () => (await videoState(page))?.muted).toBe(false);
  // Mute again while playing: claim released, state honest.
  await page.keyboard.press("Space");
  await expect(sound).toHaveAttribute("aria-pressed", "false");
  await expect.poll(async () => (await videoState(page))?.muted).toBe(true);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  // Pair session mute was never flipped by the film toggle.
  await expect(
    page.getByRole("button", { name: "Unmute Holmes and Watson" }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("close while playing: reopen paused at position; rapid open/close strands no inert", async ({
  page,
  context,
}) => {
  await openFlags(page, context);
  await openFilm(page);
  const play = page.getByRole("button", { name: "Play film" });
  await play.click();
  await expect
    .poll(async () => (await videoState(page))?.currentTime ?? 0)
    .toBeGreaterThan(1);
  const position = (await videoState(page))?.currentTime ?? 0;
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  // (e) reopen: not playing (no stale label), focus Play, position kept.
  await openFilm(page);
  await expect(play).toBeFocused();
  await expect(play).toHaveAttribute("aria-pressed", "false");
  await expect.poll(async () => (await videoState(page))?.paused).toBe(true);
  await expect
    .poll(async () => (await videoState(page))?.currentTime ?? 0)
    .toBeGreaterThan(position - 1);
  await page.keyboard.press("Escape");
  // (f) rapid open/close x3: no stranded inert, background usable.
  for (let i = 0; i < 3; i += 1) {
    await openFilm(page);
    await page.getByRole("button", { name: "Close film" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
  expect(await page.locator("[inert]").count()).toBe(0);
  await openFilm(page);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("media 404: play rejection is handled, pressed stays false, no pageerror", async ({
  page,
  context,
}) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(String(err)));
  await openFlags(page, context);
  await context.route("**/pair-film.mp4", async (route) => {
    await route.fulfill({ status: 404, body: "not found" });
  });
  await openFilm(page);
  const play = page.getByRole("button", { name: "Play film" });
  // Only errors from the play attempt count here; page-load
  // hydration noise is a separate, pre-existing surface.
  pageErrors.length = 0;
  await play.click();
  await page.waitForTimeout(1500);
  // (g) no unhandled rejection, no lying pressed state.
  await expect(play).toHaveAttribute("aria-pressed", "false");
  expect((await videoState(page))?.paused).toBe(true);
  expect(pageErrors).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
