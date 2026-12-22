import { test, expect, type BrowserContext, type Page } from "playwright/test";
import { mkdirSync, readFileSync } from "node:fs";
import { serveBuiltArtifact, seedAgeBand } from "./helpers";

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

async function openFlags(page: Page, context: BrowserContext, detectivePair = true) {
  await serveBuiltArtifact(context);
  await seedAgeBand(context);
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
  // No user gesture yet on this page: auto sound must not fire.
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
  await shot(page, "flags-reduced-motion-painted-desktop");
});

test("flag off: no pair host on the case surface", async ({ page, context }) => {
  await openFlags(page, context, false);
  await expect(page.getByTestId("pair-host")).toHaveCount(0);
});
