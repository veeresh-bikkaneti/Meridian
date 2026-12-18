import { test, expect, type BrowserContext, type Page } from "playwright/test";
import { loopNameIndex, openMapGames, openMysteryPlaceId, serveBuiltArtifact } from "./helpers";

/**
 * FW-09.11 pity clues, played in the owner's configuration: band 7-10
 * (the 8-10 group), read-aloud "sometimes" (tap mode), sound on.
 * Lose two cases in a row → Watson's in-flow offer → accept deals the
 * next case with one extra ladder card (dashed gold) and Holmes's
 * line; guesses unchanged. Declining hides the offer and the next
 * case opens with the ordinary starting clues. Win-reset and re-arm
 * are unit-pinned in src/game/loop/pity-clues.test.ts.
 */

test.setTimeout(600_000);

const BASE = "http://127.0.0.1:4123/Meridian/";

async function seedOwnerConfig(context: BrowserContext): Promise<void> {
  await context.addInitScript(() => {
    localStorage.setItem(
      "meridian.ageProfile.v1",
      JSON.stringify({
        status: "active",
        band: "7-10",
        updatedAt: new Date().toISOString(),
        changeCount: 0,
        schemaVersion: 2,
      }),
    );
    localStorage.setItem(
      "meridian.readAloudPref.v1",
      JSON.stringify({
        schemaVersion: 1,
        value: "sometimes",
        updatedAt: new Date().toISOString(),
      }),
    );
  });
}

async function openCase(page: Page): Promise<void> {
  await page.goto(BASE);
  await openMapGames(page);
  await page.getByRole("button", { name: "GeoDetective: Solve a mystery" }).click();
  await expect(page.getByRole("heading", { name: "GeoDetective" })).toBeVisible({
    timeout: 30_000,
  });
  await expect(page.getByTestId("loop-map")).toBeVisible({ timeout: 30_000 });
  // The intro states the starting deal (7-10 opens with three clues),
  // so a guess unlocking the next card never contradicts the copy.
  await expect(
    page.getByText(/Six guesses, one mystery place\. You start with three clues/),
  ).toBeVisible();
  // Tap mode holds the bench scene until play moves it on; the search
  // surface below it is live either way, so guessing starts directly.
}

async function guess(page: Page, query: string): Promise<void> {
  const box = page.getByRole("combobox", { name: "Search the map" });
  await box.click();
  await box.fill(query);
  const option = page.getByRole("option").first();
  await expect(option).toBeVisible({ timeout: 30_000 });
  await option.click();
  await expect(page.getByRole("dialog", { name: /Guess/ })).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "Guess this place" }).click();
}

/** Lose the open case: six wrong guesses (the 7-10 cap), none the target. */
async function loseCase(page: Page): Promise<void> {
  const targetId = await openMysteryPlaceId(page);
  const names = loopNameIndex();
  const wrong = ["paris", "tokyo", "sydney", "cairo", "new york", "london", "moscow"]
    .filter((q) => names.find((x) => x.n === q)?.id !== targetId)
    .slice(0, 6);
  for (const q of wrong) await guess(page, q);
  await expect(page.getByText("Out of guesses")).toBeVisible({ timeout: 30_000 });
}

async function capture(page: Page, name: string): Promise<void> {
  const dir = process.env.PITY_EVIDENCE_DIR;
  if (dir) await page.screenshot({ path: `${dir}/${name}.png`, fullPage: true });
}

test.beforeEach(async ({ context }) => {
  await seedOwnerConfig(context);
  await serveBuiltArtifact(context);
});

test("two lost cases → Watson offers → accept opens the next case with the extra card", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openCase(page);
  await loseCase(page);
  // One loss never offers.
  await expect(page.getByTestId("pity-offer")).toHaveCount(0);
  await page.getByRole("button", { name: /Next mystery/ }).click();
  await expect(page.getByTestId("loop-map")).toBeVisible({ timeout: 30_000 });
  await loseCase(page);
  // The offer, in flow, exact wording, both choices ≥52px.
  const offer = page.getByTestId("pity-offer");
  await expect(offer).toBeVisible({ timeout: 30_000 });
  await expect(offer).toContainText("🔊 Listen");
  await expect(offer).toContainText(
    "That one slipped past us, detective. Every great detective has hard cases. Shall Holmes and I bring an extra clue card to the next case?",
  );
  for (const id of ["pity-accept", "pity-decline"]) {
    const box = await page.getByTestId(id).boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(52);
  }
  await capture(page, "offer-390");
  await page.setViewportSize({ width: 1280, height: 800 });
  await capture(page, "offer-1280");
  await page.setViewportSize({ width: 390, height: 844 });

  await page.getByTestId("pity-accept").click();
  // Next case: Holmes's line, the dashed extra card, guesses unchanged.
  await expect(page.getByTestId("pity-open-line")).toContainText(
    "One more card on the table, as promised. The rest is your detective work.",
    { timeout: 30_000 },
  );
  const extra = page.getByTestId("pity-extra-clue");
  await expect(extra).toBeVisible({ timeout: 30_000 });
  await expect(extra).toContainText("★ Extra clue · from Holmes & Watson");
  // On the table from the deal — never locked behind the presentation.
  await expect(extra).not.toContainText("Unlocks after your next guess");
  await expect(page.getByText(/Guess 1 of 6/)).toBeVisible();
  const store = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("meridian.loop.v2")!),
  );
  // 7-10 starts with 3 clues; the gift makes 4, cap stays 6, no guess spent.
  expect(store.current.dealStartClues).toBe(4);
  expect(store.current.dealMaxGuesses).toBe(6);
  expect(store.current.guesses).toHaveLength(0);
  expect(store.current.pityExtraClue).toBe(true);
  await capture(page, "extra-clue-390");
  await page.setViewportSize({ width: 1280, height: 800 });
  await capture(page, "extra-clue-1280");
});

test("declining hides the offer and the next case opens ordinarily", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openCase(page);
  await loseCase(page);
  await page.getByRole("button", { name: /Next mystery/ }).click();
  await expect(page.getByTestId("loop-map")).toBeVisible({ timeout: 30_000 });
  await loseCase(page);
  await expect(page.getByTestId("pity-offer")).toBeVisible({ timeout: 30_000 });
  await page.getByTestId("pity-decline").click();
  await expect(page.getByTestId("pity-offer")).toHaveCount(0);
  await page.getByRole("button", { name: /Next mystery/ }).click();
  await expect(page.getByTestId("loop-map")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId("pity-extra-clue")).toHaveCount(0);
  await expect(page.getByTestId("pity-open-line")).toHaveCount(0);
  const store = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("meridian.loop.v2")!),
  );
  expect(store.current.dealStartClues).toBe(3);
  expect(store.current.pityExtraClue).toBeUndefined();
  // One fresh loss after declining must NOT re-offer: two fresh
  // consecutive losses re-arm (the shipped spec), so the third
  // consecutive loss overall is only the first fresh one.
  await loseCase(page);
  await expect(page.getByTestId("pity-offer")).toHaveCount(0);
});
