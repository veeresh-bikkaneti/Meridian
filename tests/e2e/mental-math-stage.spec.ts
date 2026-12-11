import { test, expect, type BrowserContext, type Page } from "playwright/test";
import { serveBuiltArtifact } from "./helpers";

/**
 * Mental Math drag stage + riddle card (owner-approved mockup,
 * 2026-12-10).
 *
 * The module ships DARK (released: false) until the owner's flip,
 * so on the shipped build the picker card is a disabled "Coming
 * soon" row and the stage cannot be opened — the riddle test runs
 * there (the joke and its tap-to-hear live on the card while dark),
 * and the stage play test skips with that reason. The play proof
 * runs this same spec against a locally flipped build (released
 * toggled in the worktree only, never committed), which is how the
 * mockup captures were made; after the flip the test runs as-is.
 *
 * Play path: Why Learn card -> picker -> Mental Math -> first
 * puzzle stays choice form (10% of 80, follow-up 10% of 200) ->
 * Ticket to Twelve drag stage: question first, wrong drop bounces,
 * wrong answer fires the Teacher/Student dialogue, the carry drag
 * on 13 x 14, win why-line, Next puzzle.
 */
test.setTimeout(180_000);

const APP_URL = "http://127.0.0.1:4123/Meridian/?idle-ms=3600000";
const PROFILE_KEY = "meridian.ageProfile.v1";
const CAPTURE_DIR = process.env.MM_CAPTURE_DIR;

async function setup(context: BrowserContext) {
  await serveBuiltArtifact(context);
  await context.route("**/flags.json", (route) =>
    route.fulfill({
      status: 200,
      body: JSON.stringify({ version: 1, flags: { pwaUpdateToast: true } }),
      contentType: "application/json; charset=utf-8",
    }),
  );
  await context.addInitScript((key) => {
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
  }, PROFILE_KEY);
}

async function openPicker(page: Page) {
  await page.goto(APP_URL);
  const card = page.getByTestId("home-card-why-learn");
  await expect(card).toBeVisible();
  await card.scrollIntoViewIfNeeded();
  await card.getByRole("button", { name: "Why Do We Learn This?: Start exploring" }).click();
  await expect(page.getByTestId("subject-picker")).toBeVisible();
}

async function shot(page: Page, name: string) {
  if (CAPTURE_DIR) await page.screenshot({ path: `${CAPTURE_DIR}/${name}.png` });
}

async function dragTo(page: Page, chipId: string, targetId: string) {
  const chip = page.getByTestId(chipId);
  await chip.scrollIntoViewIfNeeded();
  const cb = await chip.boundingBox();
  const tb = await page.getByTestId(targetId).boundingBox();
  if (!cb || !tb) throw new Error(`no box ${chipId} -> ${targetId}`);
  const sx = cb.x + cb.width / 2;
  const sy = cb.y + cb.height / 2;
  const tx = tb.x + tb.width / 2;
  const ty = tb.y + tb.height / 2;
  await page.mouse.move(sx, sy);
  await page.mouse.down();
  for (let i = 1; i <= 16; i += 1) {
    await page.mouse.move(sx + ((tx - sx) * i) / 16, sy + ((ty - sy) * i) / 16);
    await page.waitForTimeout(26);
  }
  await page.waitForTimeout(110);
  await page.mouse.up();
  await page.waitForTimeout(420);
}

async function dismissCelebration(page: Page) {
  const close = page.getByRole("button", { name: "Close celebration" });
  // The overlay can land a beat after the solve; give it a moment
  // to appear before deciding there is nothing to dismiss.
  await close.waitFor({ state: "visible", timeout: 3000 }).catch(() => {});
  if (await close.isVisible().catch(() => false)) {
    await close.click();
    await expect(close).toHaveCount(0);
  }
}

test("riddle line sits on the Mental Math card and tap-to-hear claims the voice", async ({
  page,
  context,
}) => {
  await setup(context);
  const clipRequests: string[] = [];
  page.on("request", (req) => {
    if (/audio\/mental-math\/riddle-\d+\.mp3/.test(req.url())) clipRequests.push(req.url());
  });
  await openPicker(page);

  const riddle = page.getByTestId("mental-math-riddle");
  await riddle.scrollIntoViewIfNeeded();
  await expect(riddle).toBeVisible();
  // One of the owner's starter jokes, readable with no audio at all.
  await expect(riddle).toContainText(
    /Why was math sad\?|Why did 6 run away from 7\?|What did the zero say to the eight\?|What do you call a number that can't sit still\?/,
  );
  // No autoplay: nothing sounds before the tap.
  expect(clipRequests).toEqual([]);

  await page.getByTestId("mental-math-riddle-hear").click();
  await expect(page.getByTestId("mental-math-riddle-hear")).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => clipRequests.length).toBeGreaterThan(0);
  await shot(page, "riddle-390");
  // Second tap stops it.
  await page.getByTestId("mental-math-riddle-hear").click();
  await expect(page.getByTestId("mental-math-riddle-hear")).toHaveAttribute("aria-pressed", "false");
});

test("Ticket to Twelve plays end to end on the drag stage", async ({ page, context }) => {
  await setup(context);
  const dialogueClips: string[] = [];
  page.on("request", (req) => {
    if (/audio\/mental-math\/case2-.*\.mp3/.test(req.url())) dialogueClips.push(req.url());
  });
  await openPicker(page);
  const row = page.getByTestId("subject-row-mental-math");
  await row.scrollIntoViewIfNeeded();
  test.skip(
    !(await row.isEnabled()),
    "Mental Math module is dark (released: false); stage play proof runs on a locally flipped build",
  );
  await row.click();
  await expect(page.getByTestId("mental-math-case")).toBeVisible();

  // The neighbouring puzzle is unchanged: plain choice form.
  const answerCard = page.getByTestId("mental-math-answer-card");
  await expect(answerCard).toBeVisible();
  await answerCard.getByRole("button", { name: "8", exact: true }).click();
  await dismissCelebration(page);
  await answerCard.getByRole("button", { name: "20", exact: true }).click();
  await dismissCelebration(page);
  await expect(page.getByTestId("mental-math-result")).toBeVisible();
  await page.getByRole("button", { name: "Next case" }).click();

  // THE QUESTION stands first, in plain words, on open.
  const stage = page.getByTestId("mental-math-stage");
  await expect(stage).toBeVisible();
  await expect(page.getByTestId("mm-question")).toContainText("What is 11 × 11?");
  await shot(page, "opening-390");

  // Wrong drop bounces back home with a warm hint; phase unchanged.
  await dragTo(page, "mm-chip-extraA", "mm-box-left");
  await expect(stage).toHaveAttribute("data-phase", "extras");
  await expect(page.getByTestId("mm-hint")).toContainText("RIGHT box");
  await expect(page.getByTestId("mm-chip-extraA")).toBeVisible();

  // Ticket 1: 11 x 11 = 121 (tap-to-pick path for one chip).
  await page.getByTestId("mm-chip-extraA").click();
  await page.getByTestId("mm-box-right").click();
  await dragTo(page, "mm-chip-extraB", "mm-box-right");
  await page.getByTestId("mm-choice-1").click();
  await dragTo(page, "mm-chip-cross", "mm-num-a");
  await page.getByTestId("mm-choice-12").click();
  await expect(page.getByTestId("mm-answer")).toContainText("11 × 11 = 121");
  await page.getByTestId("mm-next").click();

  // Ticket 2: 12 x 13 = 156. Wrong answer 5 (added extras) fires
  // the Teacher/Student dialogue through the voice channel.
  await expect(page.getByTestId("mm-question")).toContainText("What is 12 × 13?");
  await dragTo(page, "mm-chip-extraA", "mm-box-right");
  await dragTo(page, "mm-chip-extraB", "mm-box-right");
  await page.getByTestId("mm-choice-5").click();
  const dialogue = page.getByTestId("mm-dialogue");
  await expect(dialogue).toBeVisible();
  await expect(dialogue).toHaveAttribute("data-slug", "extras-not-multiplied");
  // Dialogue lines are number-free: one clip set serves every
  // ticket, so the bubble must never name numbers that could
  // contradict the ticket on screen (12 x 13 here).
  await expect(dialogue).toContainText("I added the extras instead of multiplying them!");
  await expect(dialogue).not.toContainText(/\b(two|three|five|six|twelve|fifteen)\b|\d/);
  await expect.poll(() => dialogueClips.length).toBeGreaterThan(0);
  await shot(page, "dialogue-390");
  await dialogue.locator("button").first().click(); // tap skips
  await expect(dialogue).toHaveCount(0);
  await page.getByTestId("mm-choice-6").click();
  await dragTo(page, "mm-chip-cross", "mm-num-a");
  await page.getByTestId("mm-choice-15").click();
  await expect(page.getByTestId("mm-answer")).toContainText("12 × 13 = 156");
  await page.getByTestId("mm-next").click();

  // Ticket 3: 13 x 14 = 182, with the carry drag.
  await expect(page.getByTestId("mm-question")).toContainText("What is 13 × 14?");
  await dragTo(page, "mm-chip-extraA", "mm-box-right");
  await dragTo(page, "mm-chip-extraB", "mm-box-right");
  await page.getByTestId("mm-choice-12").click();
  await expect(stage).toHaveAttribute("data-phase", "carry");
  await expect(page.getByTestId("mm-carry-note")).toContainText("doesn't fit");
  await dragTo(page, "mm-chip-carry", "mm-box-left");
  await dragTo(page, "mm-chip-cross", "mm-num-a");
  // Own-extra slip (13 + 3 + carry = 17) fires the cross-add
  // dialogue — number-free like the extras beat, and a dialogue
  // (not the reveal) even though ticket 2 already had a wrong:
  // wrong counting is per ticket.
  await page.getByTestId("mm-choice-17").click();
  await expect(dialogue).toBeVisible();
  await expect(dialogue).toHaveAttribute("data-slug", "cross-add-own-extra");
  await expect(dialogue).toContainText("I added the number's own extra!");
  await expect(dialogue).not.toContainText(/\b(two|three|twelve|fifteen)\b|\d/);
  await dialogue.locator("button").first().click(); // tap skips
  await expect(dialogue).toHaveCount(0);
  await page.getByTestId("mm-choice-18").click();
  await expect(page.getByTestId("mm-answer")).toContainText("13 × 14 = 182");
  await page.getByTestId("mm-next").click();

  // Win band: replay + why-line; the shell offers the next puzzle.
  await expect(page.getByTestId("mm-win")).toBeVisible();
  await expect(page.getByTestId("mm-why")).toContainText("counted ten times");
  await dismissCelebration(page);
  await shot(page, "win-390");
  await expect(page.getByTestId("mental-math-next-puzzle")).toBeVisible();
});

test("second distinct wrong on a later ticket reveals THAT ticket's answer", async ({
  page,
  context,
}) => {
  await setup(context);
  await openPicker(page);
  const row = page.getByTestId("subject-row-mental-math");
  await row.scrollIntoViewIfNeeded();
  test.skip(
    !(await row.isEnabled()),
    "Mental Math module is dark (released: false); stage play proof runs on a locally flipped build",
  );
  await row.click();
  const answerCard = page.getByTestId("mental-math-answer-card");
  await expect(answerCard).toBeVisible();
  await answerCard.getByRole("button", { name: "8", exact: true }).click();
  await dismissCelebration(page);
  await answerCard.getByRole("button", { name: "20", exact: true }).click();
  await dismissCelebration(page);
  await page.getByRole("button", { name: "Next case" }).click();
  await expect(page.getByTestId("mental-math-stage")).toBeVisible();

  // Ticket 1 (11 x 11): one wrong, then solved. The wrong must
  // not carry into later tickets' counting.
  await dragTo(page, "mm-chip-extraA", "mm-box-right");
  await dragTo(page, "mm-chip-extraB", "mm-box-right");
  await page.getByTestId("mm-choice-2").click();
  const dialogue = page.getByTestId("mm-dialogue");
  await expect(dialogue).toBeVisible();
  await dialogue.locator("button").first().click();
  await page.getByTestId("mm-choice-1").click();
  await dragTo(page, "mm-chip-cross", "mm-num-a");
  await page.getByTestId("mm-choice-12").click();
  await page.getByTestId("mm-next").click();

  // Ticket 2 (12 x 13): one wrong (dialogue), then solved.
  await dragTo(page, "mm-chip-extraA", "mm-box-right");
  await dragTo(page, "mm-chip-extraB", "mm-box-right");
  await page.getByTestId("mm-choice-5").click();
  await expect(dialogue).toBeVisible();
  await dialogue.locator("button").first().click();
  await page.getByTestId("mm-choice-6").click();
  await dragTo(page, "mm-chip-cross", "mm-num-a");
  await page.getByTestId("mm-choice-15").click();
  await page.getByTestId("mm-next").click();

  // Ticket 3 (13 x 14): first distinct wrong = dialogue again
  // (count reset per ticket), second distinct wrong = the shell
  // reveal naming THIS ticket's answer, never 121.
  await expect(page.getByTestId("mm-question")).toContainText("What is 13 × 14?");
  await dragTo(page, "mm-chip-extraA", "mm-box-right");
  await dragTo(page, "mm-chip-extraB", "mm-box-right");
  await page.getByTestId("mm-choice-7").click();
  await expect(dialogue).toBeVisible();
  await expect(page.getByTestId("mental-math-lose-reveal")).toHaveCount(0);
  await dialogue.locator("button").first().click();
  await page.getByTestId("mm-choice-22").click();
  const reveal = page.getByTestId("mental-math-lose-reveal");
  await expect(reveal).toBeVisible();
  await expect(page.getByTestId("mental-math-lose-answer")).toContainText(
    "The answer is 13 × 14 = 182",
  );
  await expect(reveal).not.toContainText("121");
});
