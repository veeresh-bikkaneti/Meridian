import { test, expect, type Page } from "playwright/test";
import { serveBuiltArtifact, openMapGames, sourceFeatures, seedAgeBand } from "./helpers";
const BASE = "http://127.0.0.1:4123/Meridian/";
test.beforeEach(async ({ context }) => { await serveBuiltArtifact(context); await seedAgeBand(context); });
async function openLoop(page: Page, puzzle?: string) {
  await page.goto(puzzle ? `${BASE}?loop-puzzle=${puzzle}` : BASE);
  await openMapGames(page);
  const btn = page.getByRole("button", { name: /GeoDetective: (Solve a mystery|Resume your case)/ });
  await btn.click();
  await expect(page.getByTestId("loop-map")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("article", { name: /Clue 1:/ })).toBeVisible({ timeout: 30_000 });
}
async function counts(page: Page, label: string) {
  const r = (await sourceFeatures(page, "loop-rings")).length;
  const m = (await sourceFeatures(page, "loop-marks")).length;
  const a = (await sourceFeatures(page, "loop-arrows")).length;
  const store = await page.evaluate(() => JSON.parse(localStorage.getItem("meridian.loop.v2")!));
  void label;
  return { r, m, a, store };
}
async function guess(page: Page, q: string) {
  const box = page.getByRole("combobox", { name: "Search the map" });
  await box.click(); await box.fill(q);
  const opt = page.getByRole("option").first();
  await expect(opt).toBeVisible({ timeout: 30_000 }); await opt.click();
  await expect(page.getByRole("dialog")).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "Guess this place" }).click();
}
test("fresh/next-case maps clean; resumed case announces its guesses", async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 453, height: 949 });
  await openLoop(page, "218"); // Ankara
  const fresh = await counts(page, "fresh-entry");
  expect(fresh.r + fresh.m + fresh.a).toBe(0);
  await expect(page.getByTestId("case-source-line")).not.toContainText("already started");
  await guess(page, "paris");
  await expect(page.getByText(/Guess 2 of/)).toBeVisible();
  await counts(page, "after-1-guess");
  await page.reload();
  await expect(page.getByTestId("loop-map")).toBeVisible({ timeout: 30_000 });
  await counts(page, "reload-mid-case");
  await expect(page.getByTestId("case-source-line")).toContainText("already started, with 1 guess on the map");
  // deck switch mid-case
  const cap = page.getByRole("button", { name: /Capitals & Flags/ }).first();
  await expect(cap).toBeVisible({ timeout: 15_000 });
  await cap.click();
  await expect(page.getByTestId("case-source-line")).toContainText("already started, with 1 guess on the map");
  const switched = await counts(page, "deck-switch-mid-case");
  expect(switched.r + switched.m + switched.a).toBeGreaterThan(0);
  // Resume -> another guess: banner count must follow the map (P2).
  await guess(page, "london");
  await expect(page.getByText(/Guess 3 of/)).toBeVisible();
  await expect(page.getByTestId("case-source-line")).toContainText("already started, with 2 guesses on the map");
  await guess(page, "ankara");
  await expect(page.getByText("🎯 You found it!")).toBeVisible({ timeout: 15_000 });
  await counts(page, "won-reveal");
  const cel = page.getByTestId("celebration-overlay");
  if (await cel.count()) await cel.getByRole("button", { name: "Close celebration" }).click().catch(() => {});
  await page.getByRole("button", { name: "🔎 Next mystery" }).click();
  await expect(page.getByText(/Guess 1 of/)).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(1000);
  const next = await counts(page, "next-case-after-win");
  expect(next.r + next.m + next.a).toBe(0);
  await expect(page.getByTestId("case-source-line")).not.toContainText("already started");
  // guess then end outright then re-enter
  await guess(page, "tokyo");
  await expect(page.getByText(/Guess 2 of/)).toBeVisible();
  await counts(page, "second-case-1-guess");
  await page.getByTestId("end-game-button").click();
  await page.getByTestId("end-game-outright").click();
  await page.getByTestId("loop-session-summary").getByRole("button", { name: "Done" }).click();
  await openMapGames(page);
  await page.getByRole("button", { name: /GeoDetective:/ }).first().click();
  await expect(page.getByText(/Guess 1 of/)).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(1000);
  const re = await counts(page, "reenter-after-discard");
  expect(re.r + re.m + re.a).toBe(0);
  await expect(page.getByTestId("case-source-line")).not.toContainText("already started");
});
