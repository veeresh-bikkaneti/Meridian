import { test, expect, type BrowserContext, type Page } from "playwright/test";
import { mkdirSync, readFileSync } from "node:fs";
import { openMapGames, serveBuiltArtifact, seedAgeBand } from "./helpers";

/**
 * Pair dialogue clips (owner accept-all 2026-12-22): the shared
 * clip + exact caption on a case surface, painted fallback under
 * reduced motion, flag-off absence, and the home Map Games card
 * carrying no pair figures/label (owner ruling 2026-12-22).
 * Built artifact; flags.json route-intercepted per test.
 */

const PROOF = process.env.PAIR_CLIP_PROOF === "1";
const PROOF_DIR = "../meridian-pair-clips-proof";

async function shot(page: Page, name: string) {
  if (!PROOF) return;
  mkdirSync(PROOF_DIR, { recursive: true });
  await page.screenshot({ path: `${PROOF_DIR}/${name}.png` });
}

async function routeFlags(context: BrowserContext, detectivePair: boolean) {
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
          detectivePair,
        },
      }),
    });
  });
}

async function openFlags(
  page: Page, context: BrowserContext, detectivePair = true, soundOff = false,
) {
  await serveBuiltArtifact(context);
  await seedAgeBand(context);
  if (soundOff) {
    await context.addInitScript(() => {
      window.localStorage.setItem("meridian.sound", "off");
    });
  }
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
  await routeFlags(context, detectivePair);
  await page.goto("http://127.0.0.1:4123/Meridian/flags");
  await expect(
    page.getByRole("button", { name: "Flag option 1" }),
  ).toBeVisible({ timeout: 20_000 });
}

test("home Map Games card: no pair figures or label, GeoDetective still kept", async ({ page, context }) => {
  await serveBuiltArtifact(context);
  await seedAgeBand(context);
  await routeFlags(context, true);
  await page.goto("http://127.0.0.1:4123/Meridian/");
  const card = page.getByTestId("map-games-card");
  await expect(card).toBeVisible({ timeout: 20_000 });
  await card.scrollIntoViewIfNeeded();
  await expect(card.locator(".mg-pair-cell, .mg-pair-figure, .mg-pair-label")).toHaveCount(0);
  await expect(card.locator('img[src*="pair-holmes"], img[src*="pair-watson"]')).toHaveCount(0);
  const collage = card.locator(".mg-collage");
  await expect(collage).toHaveAttribute(
    "aria-label",
    "Map Games collage: mountain expedition, GeoDetective, and Jolly in the snow",
  );
  await expect(collage.locator("img")).toHaveCount(3);
  await shot(page, "home-map-games-card-desktop");
  await page.setViewportSize({ width: 390, height: 844 });
  await card.scrollIntoViewIfNeeded();
  await shot(page, "home-map-games-card-mobile");
});

test("flags case: question clip with exact caption, plays once, lazy", async ({ page, context }) => {
  // Read-aloud pref "never": the auto-sound gate is closed by
  // pref, so the muted assert below is unconditional in any
  // browser (user-activation state varies by harness).
  await context.addInitScript(() => {
    window.localStorage.setItem(
      "meridian.readAloudPref.v1",
      JSON.stringify({ schemaVersion: 1, value: "never", updatedAt: "" }),
    );
  });
  await openFlags(page, context);
  const host = page.getByTestId("pair-host");
  await expect(host).toBeVisible({ timeout: 20_000 });
  // Greeting beat first, then the answer-blind question clip.
  await expect(page.getByTestId("pair-clip-caption")).toHaveText(
    "Hello! Let's solve the case together!",
    { timeout: 20_000 },
  );
  await expect(page.getByTestId("pair-clip-caption")).toHaveText(
    "Hmm... what do you think?",
    { timeout: 20_000 },
  );
  const video = page.locator('[data-testid="pair-clip"] video');
  await expect(video).toHaveCount(1);
  const state = await video.evaluate((v: HTMLVideoElement) => ({
    src: v.currentSrc,
    preload: v.preload,
    loop: v.loop,
    muted: v.muted,
    canPlayVp9: v.canPlayType('video/webm; codecs="vp9, opus"'),
  }));
  expect(state.src).toContain("pair-clip-question.webm");
  expect(state.preload).toBe("none");
  expect(state.loop).toBe(false);
  // Auto sound contract, unconditional: the read-aloud pref
  // seeded above closes the auto gate, so the auto clip must
  // be muted — not merely muted-when-no-activation. (The greet
  // clip ends and releases its voice claim before the question
  // clip, so a granted claim here would be the one-voice
  // handover working, not a second voice.)
  expect(state.muted).toBe(true);
  expect(state.canPlayVp9).not.toBe("");
  await shot(page, "flags-question-clip-desktop");
});

test("reduced motion: painted pair + caption, no clip video", async ({ page, context }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openFlags(page, context);
  await expect(page.getByTestId("pair-host")).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('[data-testid="pair-clip"] video')).toHaveCount(0);
  await expect(
    page.locator('[data-testid="pair-clip"] img[src*="pair-holmes.webp"]'),
  ).toHaveCount(1);
  await expect(page.getByTestId("pair-clip-caption")).toHaveText(
    "Hello! Let's solve the case together!",
  );
  // Painted mode: no Mute/Hear controls for a clip that never loads.
  await expect(page.getByRole("button", { name: /Mute Holmes and Watson/ })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Hear Holmes and Watson/ })).toHaveCount(0);
  await shot(page, "flags-reduced-motion-painted-desktop");
});

test("flag off: no pair host on the case surface", async ({ page, context }) => {
  await openFlags(page, context, false);
  await expect(page.getByTestId("pair-host")).toHaveCount(0);
});

test("flags case: gesture then Hear is audible; result beat; final frame holds", async ({ page, context }) => {
  await openFlags(page, context);
  await expect(page.getByTestId("pair-clip-caption")).toHaveText(
    "Hmm... what do you think?",
    { timeout: 20_000 },
  );
  const video = page.locator('[data-testid="pair-clip"] video');
  // Auto clip is muted (no gesture yet). Stop it (the gesture),
  // then Hear it: the tap must produce audible playback.
  await page.getByRole("button", { name: "Stop Holmes and Watson" }).click();
  await expect(page.getByTestId("pair-clip")).toHaveAttribute("data-playing", "false");
  await page.getByRole("button", { name: "Hear Holmes and Watson" }).click();
  await expect.poll(
    () => video.evaluate((v: HTMLVideoElement) => ({ muted: v.muted, paused: v.paused })),
    { timeout: 10_000 },
  ).toEqual({ muted: false, paused: false });
  // Final frame hold: seek to the tail, let it end, frame stays.
  await video.evaluate((v: HTMLVideoElement) => { v.currentTime = Math.max(0, v.duration - 0.25); });
  await expect.poll(
    () => video.evaluate((v: HTMLVideoElement) => v.ended),
    { timeout: 10_000 },
  ).toBe(true);
  const end = await video.evaluate((v: HTMLVideoElement) => ({
    paused: v.paused, atEnd: v.currentTime >= v.duration - 0.5, visible: v.offsetParent !== null,
  }));
  expect(end).toEqual({ paused: true, atEnd: true, visible: true });
  await expect(page.getByTestId("pair-clip")).toHaveAttribute("data-playing", "false");
  // One result beat: picking a flag swaps in celebrate or cheer-up
  // with its exact caption.
  await page.getByRole("button", { name: "Flag option 1" }).click();
  await expect.poll(
    async () => page.getByTestId("pair-clip").getAttribute("data-clip"),
    { timeout: 10_000 },
  ).toMatch(/^(celebrate|cheer-up)$/);
  const caption = await page.getByTestId("pair-clip-caption").textContent();
  expect(["Brilliant work!", "Good try. Let's look at the clues together."]).toContain(caption);
  await shot(page, "flags-result-beat-desktop");
});

test("flags case: global sound off, Hear reflects it and stays muted", async ({ page, context }) => {
  await openFlags(page, context, true, true);
  await expect(page.getByTestId("pair-clip-caption")).toHaveText(
    "Hmm... what do you think?",
    { timeout: 20_000 },
  );
  const video = page.locator('[data-testid="pair-clip"] video');
  await page.getByRole("button", { name: "Stop Holmes and Watson" }).click();
  const hear = page.getByRole("button", {
    name: "Sound is off, so Holmes and Watson cannot be heard",
  });
  await expect(hear).toHaveText("Sound off");
  await expect(hear).toBeDisabled();
  // A tap on the disabled control cannot unmute the clip.
  await hear.evaluate((b: HTMLButtonElement) => b.click());
  expect(await video.evaluate((v: HTMLVideoElement) => v.muted)).toBe(true);
  await shot(page, "flags-sound-off-desktop");
});

test("expedition strip at 390px: pair strip visible, no horizontal overflow", async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await serveBuiltArtifact(context);
  await seedAgeBand(context);
  await routeFlags(context, true);
  await page.goto("http://127.0.0.1:4123/Meridian/");
  await openMapGames(page);
  await page.getByRole("button", { name: "Play the globe" }).click();
  const strip = page.getByTestId("pair-strip");
  await expect(strip).toBeVisible({ timeout: 30_000 });
  await expect(strip.getByTestId("pair-clip-caption")).toBeVisible({ timeout: 20_000 });
  // First clip frame actually rendered before the proof shot.
  await expect.poll(
    () => strip.locator("video").evaluate(
      (v: HTMLVideoElement) => v.readyState >= 2 && v.currentTime > 0,
    ),
    { timeout: 20_000 },
  ).toBe(true);
  await shot(page, "expedition-strip-390");
  // The strip itself must not overflow the 390px viewport.
  const box = await strip.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(390);
  const stripOverflow = await strip.evaluate(
    (el: HTMLElement) => el.scrollWidth - el.clientWidth,
  );
  expect(stripOverflow).toBeLessThanOrEqual(0);
});
