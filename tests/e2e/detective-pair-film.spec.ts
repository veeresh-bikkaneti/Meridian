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

async function openFlags(page: Page, context: BrowserContext, sound: "on" | "off" = "on") {
  await serveBuiltArtifact(context);
  await seedAgeBand(context);
  if (sound === "off") {
    await context.addInitScript(() =>
      localStorage.setItem("meridian.sound", "off"),
    );
  }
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
          volume: v.volume,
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
  // Absolute initial states (edge B2): default sound on, label in
  // words, transcript closed, seek at zero, film paused.
  const sound0 = page.getByRole("button", { name: /Film sound/ });
  await expect(sound0).toHaveAttribute("aria-pressed", "true");
  await expect(sound0).toContainText("Film sound: on");
  expect(
    await page.locator(".pair-film-transcript").evaluate((el) => (el as HTMLDetailsElement).open),
  ).toBe(false);
  await expect(page.getByLabel("Seek film")).toHaveValue("0");
  expect((await videoState(page))?.paused).toBe(true);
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
  // Seek by pointer, pause-then-jump (edge B2): the delta cannot
  // pass on playback alone because the film is paused.
  await play.click();
  await expect.poll(async () => (await videoState(page))?.paused).toBe(true);
  const beforeSeek = (await videoState(page))?.currentTime ?? 0;
  const seek = page.getByLabel("Seek film");
  const box = await seek.boundingBox();
  if (!box) throw new Error("seek slider has no box");
  await seek.click({ position: { x: box.width / 2, y: box.height / 2 } });
  await expect
    .poll(async () => ((await videoState(page))?.currentTime ?? 0) - beforeSeek)
    .toBeGreaterThan(5);
  expect((await videoState(page))?.paused).toBe(true);
  await play.click();
  await expect.poll(async () => (await videoState(page))?.paused).toBe(false);
  // Film sound toggles mute honestly, absolute states both ways.
  const sound = page.getByRole("button", { name: /Film sound/ });
  expect((await videoState(page))?.muted).toBe(false);
  await expect(sound).toHaveAttribute("aria-pressed", "true");
  await expect(sound).toContainText("Film sound: on");
  await sound.click();
  await expect.poll(async () => (await videoState(page))?.muted).toBe(true);
  await expect(sound).toHaveAttribute("aria-pressed", "false");
  await expect(sound).toContainText("Film sound: off");
  await sound.click();
  await expect.poll(async () => (await videoState(page))?.muted).toBe(false);
  await expect(sound).toHaveAttribute("aria-pressed", "true");
  // Transcript summary opens (asserted); video click pauses.
  await page.getByText("Film transcript").click();
  expect(
    await page.locator(".pair-film-transcript").evaluate((el) => (el as HTMLDetailsElement).open),
  ).toBe(true);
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
  // the first control, Shift+Tab to the last, and backdrop-direct
  // Escape closes without any Tab first (edge B1).
  await openFilm(page);
  await page.mouse.click(8, 8);
  await page.keyboard.press("Tab");
  await expect.poll(() => focusedLabel(page)).toContain("Close film");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await openFilm(page);
  await page.mouse.click(8, 8);
  await page.keyboard.press("Shift+Tab");
  await expect.poll(() => focusedLabel(page)).toContain("Film transcript");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await openFilm(page);
  await page.mouse.click(8, 8);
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
  // Pair session mute on: film snapshots muted with the label in
  // words, but first Play unmutes film-locally (ear-check cure,
  // council/architect C) without flipping the pair mute.
  await page
    .getByRole("button", { name: "Mute Holmes and Watson" })
    .click();
  await openFilm(page);
  const play = page.getByRole("button", { name: "Play film" });
  const sound = page.getByRole("button", { name: /Film sound/ });
  await expect(play).toBeFocused();
  await expect(sound).toHaveAttribute("aria-pressed", "false");
  await expect(sound).toContainText("Film sound: off");
  // (d) Space plays and first Play unmutes film-locally.
  await page.keyboard.press("Space");
  await expect(play).toHaveAttribute("aria-pressed", "true");
  await expect.poll(async () => (await videoState(page))?.paused).toBe(false);
  await expect.poll(async () => (await videoState(page))?.muted).toBe(false);
  await expect(sound).toHaveAttribute("aria-pressed", "true");
  await expect(sound).toContainText("Film sound: on");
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
  // Back to Play, play again, explicit mute while playing.
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Space");
  await expect.poll(async () => (await videoState(page))?.paused).toBe(false);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect.poll(() => focusedLabel(page)).toContain("Film sound");
  await page.keyboard.press("Space");
  await expect(sound).toHaveAttribute("aria-pressed", "false");
  await expect.poll(async () => (await videoState(page))?.muted).toBe(true);
  // Pause + Play must NOT re-unmute after an explicit in-dialog mute.
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Shift+Tab");
  await expect.poll(() => focusedLabel(page)).toContain("Play film");
  await page.keyboard.press("Space");
  await expect.poll(async () => (await videoState(page))?.paused).toBe(true);
  await page.keyboard.press("Space");
  await expect.poll(async () => (await videoState(page))?.paused).toBe(false);
  expect((await videoState(page))?.muted).toBe(true);
  await expect(sound).toHaveAttribute("aria-pressed", "false");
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
  // preload="none": position restores on loadedmetadata, which
  // fires when Play starts the fetch — resume, then pause again.
  await play.click();
  await expect
    .poll(async () => (await videoState(page))?.currentTime ?? 0)
    .toBeGreaterThan(position - 1);
  await play.click();
  await expect.poll(async () => (await videoState(page))?.paused).toBe(true);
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
  let mp4Requests = 0;
  await context.route("**/pair-film.mp4", async (route) => {
    mp4Requests += 1;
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
  expect(mp4Requests).toBeGreaterThan(0);
  expect(pageErrors).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("escape closes from every focused control, isolated per entry", async ({
  page,
  context,
}) => {
  await openFlags(page, context);
  const entries: Array<[string, (p: Page) => Promise<void>]> = [
    ["Close film", async (p) => p.getByRole("button", { name: "Close film" }).focus()],
    ["Play film", async (p) => p.getByRole("button", { name: "Play film" }).focus()],
    ["Seek film", async (p) => p.getByLabel("Seek film").focus()],
    ["Film sound", async (p) => p.getByRole("button", { name: /Film sound/ }).focus()],
    ["Film transcript", async (p) => p.getByText("Film transcript").focus()],
  ];
  for (const [label, focus] of entries) {
    await openFilm(page);
    await focus(page);
    await expect.poll(() => focusedLabel(page)).toContain(label);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Watch Holmes & Watson" }),
    ).toBeFocused();
  }
});

test("audio: default Play is audible; app sound off stays muted until toggle", async ({
  page,
  context,
}) => {
  // Default: sound on, pair unmuted -> Play audible (ear-check pin).
  await openFlags(page, context);
  await openFilm(page);
  const sound = page.getByRole("button", { name: /Film sound/ });
  await expect(sound).toContainText("Film sound: on");
  await page.getByRole("button", { name: "Play film" }).click();
  await expect.poll(async () => (await videoState(page))?.paused).toBe(false);
  expect((await videoState(page))?.muted).toBe(false);
  expect((await videoState(page))?.volume).toBe(1);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("audio: app sound off label is words, Play respects it, toggle unmutes", async ({
  page,
  context,
}) => {
  await openFlags(page, context, "off");
  await openFilm(page);
  const sound = page.getByRole("button", { name: /Film sound/ });
  await expect(sound).toHaveAttribute("aria-pressed", "false");
  await expect(sound).toContainText("Film sound: off");
  await page.getByRole("button", { name: "Play film" }).click();
  await expect.poll(async () => (await videoState(page))?.paused).toBe(false);
  expect((await videoState(page))?.muted).toBe(true);
  // Deliberate toggle unmutes film-locally; global pref untouched.
  await sound.click();
  await expect.poll(async () => (await videoState(page))?.muted).toBe(false);
  await expect(sound).toContainText("Film sound: on");
  expect(
    await page.evaluate(() => localStorage.getItem("meridian.sound")),
  ).toBe("off");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
