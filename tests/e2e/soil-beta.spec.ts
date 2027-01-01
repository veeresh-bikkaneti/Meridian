import { test, expect } from "playwright/test";
import { serveBuiltArtifact } from "./helpers";

/** Soil beta black-box: shipped build stays dark (AC-7). Play proof
 * runs against a locally flipped build only, never committed. */
test("soil beta is unreachable in the shipped dark build", async ({ page, context }) => {
  await serveBuiltArtifact(context);
  for (const viewport of [{ width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) {
    await page.setViewportSize(viewport);
    for (const path of ["", "?subject=soil-lab", "?subject=soil-lab&group=10-18", "subjects/soil-lab", "soil-lab"]) {
      await page.goto(`http://127.0.0.1:4123/Meridian/${path}${path.includes("?") ? "&" : "?"}idle-ms=3600000`);
      await expect(page.getByText("Soil Lab", { exact: true })).toHaveCount(0);
      await expect(page.getByText(/Learn first:/)).toHaveCount(0);
    }
  }
});

/** Flipped-harness black-box (Chunk2 cure): plays the real game
 * against a locally flipped build (released:true in a throwaway
 * build only — the flip is never committed). Gated by
 * SOIL_FLIPPED_HARNESS=1 so the shipped dark build's CI run skips
 * it; run it after building with the flip applied locally:
 *   SOIL_FLIPPED_HARNESS=1 npx playwright test --project=soil-beta
 * Covers quiz blocked before the lesson, keyboard, deterministic
 * recorded narration (play/pause/fast-forward/read-from-paragraph/
 * resume/stop), diagram under
 * reduced motion, gated dealing, streak reset on lose reveal, and
 * persistence across reload at 390/768/1280. Master reachability
 * and the global-reset cache are proved in gameplay/beta unit
 * tests (a full Master walk is 39 answers — too long for e2e). */
const FLIPPED = process.env.SOIL_FLIPPED_HARNESS === "1";

for (const viewport of [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1280, height: 800 },
]) {
  test(`soil flipped harness plays at ${viewport.width}px`, async ({ page, context }) => {
    test.skip(!FLIPPED, "needs a locally flipped build; flip is never committed");
    test.setTimeout(120_000);
    await serveBuiltArtifact(context);
    await context.addInitScript(() => {
      // Deterministic local voice: narration must prove itself,
      // never pass on "no voice available".
      const spoken: string[] = [];
      (window as unknown as { __spoken: string[] }).__spoken = spoken;
      class StubUtterance {
        lang = ""; rate = 1; pitch = 1; voice: unknown = null;
        onend: (() => void) | null = null;
        onerror: (() => void) | null = null;
        constructor(public text: string) {}
      }
      (window as unknown as { SpeechSynthesisUtterance: unknown }).SpeechSynthesisUtterance = StubUtterance;
      Object.defineProperty(window, "speechSynthesis", {
        value: {
          getVoices: () => [{ name: "Stub Local", lang: "en-US", localService: true }],
          speak: (u: StubUtterance) => { spoken.push(u.text); },
          pause: () => {}, resume: () => {}, cancel: () => {},
          addEventListener: () => {}, removeEventListener: () => {},
        },
      });
      window.localStorage.setItem(
        "meridian.ageProfile.v1",
        JSON.stringify({
          status: "active",
          band: "10-18",
          updatedAt: new Date().toISOString(),
          changeCount: 0,
          schemaVersion: 2,
        }),
      );
    });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize(viewport);
    await page.goto("http://127.0.0.1:4123/Meridian/?idle-ms=3600000");
    const whyLearn = page.getByTestId("home-card-why-learn");
    await expect(whyLearn).toBeVisible({ timeout: 30_000 });
    await whyLearn.scrollIntoViewIfNeeded();
    await whyLearn.getByRole("button", { name: "Why Do We Learn This?: Start exploring" }).click();
    await expect(page.getByTestId("subject-picker")).toBeVisible();
    const soilRow = page.getByTestId("subject-row-soil-lab");
    await soilRow.scrollIntoViewIfNeeded();
    // Arm the manifest wait before the panel mounts: waiting
    // after opening the lesson races a response already served.
    const narrationManifest = page.waitForResponse(/-lesson\.narration\.json$/);
    await soilRow.click();

    const soilCase = page.getByTestId("soil-lab-case");
    await expect(soilCase).toBeVisible({ timeout: 30_000 });
    await expect(soilCase).toHaveAttribute("data-band", "10-18");
    // Gated dealing: fresh 10-18 progress deals explorer entry tier.
    await expect(soilCase).toHaveAttribute("data-item", "soil-lab:profile:subsoil");

    // Quiz blocked until the lesson is done: no answer card, no
    // answer buttons, a locked notice instead.
    await expect(page.getByTestId("soil-lab-quiz-blocked")).toBeVisible();
    await expect(page.getByTestId("soil-lab-answer-card")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Layer B" })).toHaveCount(0);
    // Closing the lesson does not open the quiz.
    await page.getByRole("button", { name: "Close lesson (puzzle stays locked)" }).click();
    await expect(page.getByTestId("soil-lab-quiz-blocked")).toBeVisible();
    await expect(page.getByTestId("soil-lab-answer-card")).toHaveCount(0);
    await page.getByRole("button", { name: /Learn first:/ }).click();

    // Lesson first: covers, diagram (reduced motion = full static
    // scene), narration controls with the deterministic stub voice.
    await expect(page.getByRole("heading", { name: /Quick take/ })).toBeVisible();
    // Reduced motion: the diagram is a still picture and says so
    // (the Step x of y line is the moving-picture readout).
    await expect(page.getByText(/All \d+ steps, still picture/).first()).toBeVisible();
    // Progress never reads section 0; captions are labelled draft.
    await expect(page.getByText(/section 1 of \d+/)).toBeVisible();
    await expect(page.getByText(/Captions are a draft and have not been/)).toBeVisible();
    // Recorded narration: manifest loads same-origin, then the
    // labelled play/pause toggle, captions, fast-forward, saved
    // position and read-from-paragraph all work on the real audio.
    await narrationManifest;
    // Tap-reachability (blackbox 2026-12-31): nothing may cover
    // the lesson controls — a hit-test at each button's centre
    // must land on that button, not on the diagram above it.
    for (const name of ["Play narration", "✅ I read the lesson"]) {
      const button = page.getByRole("button", { name });
      await button.scrollIntoViewIfNeeded();
      const hit = await button.evaluate((el) => {
        const r = el.getBoundingClientRect();
        const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return top === el || el.contains(top);
      });
      expect(hit, `${name} centre hit-test`).toBe(true);
    }
    await page.getByRole("button", { name: "Play narration" }).click();
    await expect(page.getByText("Listening…")).toBeVisible();
    await expect(page.getByLabel("Narration captions")).toBeVisible();
    await page.getByRole("button", { name: "Pause narration" }).click();
    await expect(page.getByText("Paused.")).toBeVisible();
    const savedPosition = await page.evaluate(() => {
      const raw = localStorage.getItem("meridian.envirothon-progress.v1");
      return raw ? JSON.parse(raw).narration?.["soil:formation-horizons"] : null;
    });
    expect(savedPosition).toBeGreaterThan(0);
    await page.getByRole("button", { name: "Fast-forward 10 seconds" }).click();
    await page.getByRole("button", { name: "Play narration" }).click();
    await expect(page.getByText("Listening…")).toBeVisible();
    // Read-from-here lives in the full-story details: playing
    // opened it, and the button must be visible + tappable.
    const readFrom2 = page.getByRole("button", { name: "Read from paragraph 2" });
    await expect(readFrom2).toBeVisible();
    await readFrom2.scrollIntoViewIfNeeded();
    await readFrom2.click();
    await expect(page.getByText("Listening…")).toBeVisible();
    await page.getByRole("button", { name: "Stop narration" }).click();
    await expect(page.getByText("Listening…")).toHaveCount(0);

    // Keyboard: focus the lesson-complete button and press Enter.
    const lessonDone = page.getByRole("button", { name: "✅ I read the lesson" });
    await lessonDone.scrollIntoViewIfNeeded();
    await lessonDone.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: "✅ Lesson done" })).toBeDisabled();
    // Quiz gate is lesson + guided practice: reveal, complete, then back.
    await page.getByText("Show the answer").click();
    await page.getByRole("button", { name: /Practice done — start/ }).click();
    await expect(page.getByRole("button", { name: "✅ Practice done", exact: true })).toBeDisabled();
    await page.getByRole("button", { name: "Back to questions" }).click();
    await expect(page.getByTestId("soil-lab-quiz-blocked")).toHaveCount(0);
    await expect(page.getByTestId("soil-lab-answer-card")).toBeVisible();

    // First-try solve extends the streak.
    await page.getByTestId("soil-lab-answer-card").getByRole("button", { name: "Layer B" }).click();
    await expect(page.getByTestId("soil-lab-result")).toBeVisible();
    await expect(page.getByText(/First-try pick — streak grows/)).toBeVisible();
    const streakAfterSolve = await page.evaluate(() => {
      const raw = localStorage.getItem("meridian.envirothon-progress.v1");
      return raw ? JSON.parse(raw).topics?.["soil:formation-horizons"]?.streak : null;
    });
    expect(streakAfterSolve).toBe(1);

    // Two distinct misses reveal and reset the streak. The first
    // win raises the celebration overlay; close it like a player.
    const celebration = page.getByTestId("celebration-overlay");
    if (await celebration.count()) {
      await celebration.getByRole("button", { name: "Close celebration" }).click();
      await expect(celebration).toHaveCount(0);
    }
    // Tap, not keyboard: at 390px the shared footer intercepted
    // this tap (blackbox) — hit-test the centre, then real click.
    const nextPuzzle = page.getByRole("button", { name: "🔎 Next puzzle" });
    await nextPuzzle.scrollIntoViewIfNeeded();
    const nextHit = await nextPuzzle.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return top === el || el.contains(top);
    });
    expect(nextHit, "Next puzzle centre hit-test (footer must not cover it)").toBe(true);
    await nextPuzzle.click();
    const answerCard = page.getByTestId("soil-lab-answer-card");
    await answerCard.getByRole("button", { name: "Layer R" }).click();
    await answerCard.getByRole("button", { name: "Layer O" }).click();
    await expect(page.getByTestId("soil-lab-lose-reveal")).toBeVisible();
    await expect(page.getByText(/resets the streak/)).toBeVisible();
    const streakAfterReveal = await page.evaluate(() => {
      const raw = localStorage.getItem("meridian.envirothon-progress.v1");
      return raw ? JSON.parse(raw).topics?.["soil:formation-horizons"]?.streak : null;
    });
    expect(streakAfterReveal).toBe(0);

    // Persistence: reload lands back on the picker; reopen Soil
    // and the lesson progress survives.
    await page.reload();
    await expect(page.getByTestId("subject-picker")).toBeVisible({ timeout: 30_000 });
    const soilRowAgain = page.getByTestId("subject-row-soil-lab");
    await soilRowAgain.scrollIntoViewIfNeeded();
    await soilRowAgain.click();
    await expect(page.getByTestId("soil-lab-case")).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(/Saved progress: lesson done/)).toBeVisible();

    // Reset re-locks the gate: Start Soil over clears the lesson,
    // so the answer card disappears until it is done again.
    await page.getByRole("button", { name: /Learn first:/ }).click();
    page.once("dialog", (dialog) => void dialog.accept());
    await page.getByRole("button", { name: "Start Soil over" }).click();
    await expect(page.getByRole("button", { name: "✅ I read the lesson" })).toBeVisible();
    await expect(page.getByTestId("soil-lab-answer-card")).toHaveCount(0);
    await expect(page.getByTestId("soil-lab-quiz-blocked")).toBeVisible();
  });
}
test("soil flipped harness: earned Master tier is observable, not locked away", async ({ page, context }) => {
  test.skip(!FLIPPED, "needs a locally flipped build; flip is never committed");
  test.setTimeout(120_000);
  await serveBuiltArtifact(context);
  await context.addInitScript(() => {
    window.localStorage.setItem("meridian.ageProfile.v1", JSON.stringify({
      status: "active", band: "10-18", updatedAt: new Date().toISOString(),
      changeCount: 0, schemaVersion: 2,
    }));
    // Every topic taught, field-ready and master earned.
    const topics = ["formation-horizons", "texture-feel", "structure-color-drainage",
      "ph-nutrients-fertility", "erosion-conservation", "land-capability-use", "survey-maps-site"];
    const progress = Object.fromEntries(topics.map((t) => [`soil:${t}`, {
      lessonDone: true, practiceDone: true, tierBest: {}, streak: 0, streakTier: null,
      earnedUnlocks: ["field-ready", "master"], revisitStep: 1, revisitDueAt: null,
    }]));
    window.localStorage.setItem("meridian.envirothon-progress.v1", JSON.stringify(progress));
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://127.0.0.1:4123/Meridian/?idle-ms=3600000");
  const whyLearn = page.getByTestId("home-card-why-learn");
  await expect(whyLearn).toBeVisible({ timeout: 30_000 });
  await whyLearn.scrollIntoViewIfNeeded();
  await whyLearn.getByRole("button", { name: "Why Do We Learn This?: Start exploring" }).click();
  const soilRow = page.getByTestId("subject-row-soil-lab");
  await soilRow.scrollIntoViewIfNeeded();
  await soilRow.click();
  const soilCase = page.getByTestId("soil-lab-case");
  await expect(soilCase).toBeVisible({ timeout: 30_000 });
  // Lesson done: gate open, question answerable, Master unlocked.
  await expect(page.getByTestId("soil-lab-answer-card")).toBeVisible();
  await expect(page.getByText(/unlocked .*field-ready, master/)).toBeVisible();
  await expect(page.getByText(/Puzzle 1 of 39/)).toBeVisible();
});
