import { test, expect } from "playwright/test";
import { serveBuiltArtifact, seedAgeBand } from "./helpers";
import {
  AuditTrail,
  type AuditStats,
  ACK_POOL,
  assertSubsequence,
  collectAudioRequests,
  collectAuditWindow,
  currentPhase,
  detectivePlays,
  entryByName,
  fulfillFlagsOn,
  guessByEntryId,
  installDetectiveRecorder,
  openSeamCase,
  waitForPhase,
  waitForSearchIdle,
  watchdogSeeks,
} from "./detective-u10";

/**
 * Detective endings gate (U10, BUILD-SCOPE §2.4): case 137 (Henderson)
 * played both ways on the real page.
 *
 * WIN in 2 — Las Vegas misses (the voiceless NOTE_MARK beat shows,
 * then Holmes asks for the next question), Henderson solves:
 * CELEBRATE is reached and the DEBRIEF speaks in its exact order —
 * debrief-frame → the answer's name read → debrief-close.
 *
 * FAIL in 5 — five distinct misses burn every guess: Holmes reads the
 * case's answer aloud (case-137/answer.mp3) and the pair POUTs —
 * sticky: the host phase stays POUT across a ≥3 s window.
 *
 * Order assertions run on the play() record and are cross-checked
 * against the network request log.
 */

test.setTimeout(420_000);

// Issue #460: in CI the answer clip plays, but a one-shot read of the
// network log misses case-137/answer.mp3. The production service worker
// claims the page during the case and then serves /audio/ cache-first,
// and a warm HTTP cache can satisfy the media element with no request
// event. Either one lets play() land before the log has the clip. Block
// the worker and disable the HTTP cache so the fetch is an ordinary
// request, issued when the element is created (before play()), and the
// log already contains it. No retry and no extra wait.
test.use({ serviceWorkers: "block" });

test.beforeEach(async ({ context, page }) => {
  await serveBuiltArtifact(context);
  await seedAgeBand(context);
  await installDetectiveRecorder(context, 4);
  const session = await context.newCDPSession(page);
  await session.send("Network.enable");
  await session.send("Network.setCacheDisabled", { cacheDisabled: true });
});

/** Record the phase timeline (changes only) for NOTE_MARK / POUT
 * assertions. Returns a reader for the recorded phases. */
async function startPhaseLog(page: import("playwright/test").Page) {
  await page.evaluate(() => {
    const w = window as unknown as { __phaseLog: Array<{ t: number; phase: string | null }> };
    w.__phaseLog = [];
    let last: string | null = "__init__";
    const iv = setInterval(() => {
      const el =
        document.querySelector('[data-testid="detective-host"]') ??
        document.querySelector('[data-testid="detective-station"]');
      const phase = el?.getAttribute("data-phase") ?? null;
      if (phase !== last) {
        last = phase;
        w.__phaseLog.push({ t: performance.now(), phase });
      }
    }, 40);
    void iv;
  });
  return async () =>
    page.evaluate(
      () =>
        (window as unknown as { __phaseLog: Array<{ t: number; phase: string | null }> })
          .__phaseLog,
    );
}

test("WIN in 2: NOTE_MARK + ask-next after the miss, CELEBRATE, debrief in order", async ({
  page,
  context,
}) => {
  await fulfillFlagsOn(context);
  const requests = collectAudioRequests(page);
  const trail = new AuditTrail();
  await openSeamCase(page, 137);
  const readPhaseLog = await startPhaseLog(page);
  await waitForSearchIdle(page);

  // Miss 1: Las Vegas.
  const lasVegas = entryByName("las vegas");
  await guessByEntryId(page, lasVegas.id, "las vegas");
  // The selection read plays (name → suspicion), then the NOTE_MARK
  // beat, then ask-next — sampled on the phase log + the play record.
  // NOTE_MARK is a short beat: read it from the 40 ms phase log, not
  // a slower point poll that can step over it (the failure prints the
  // whole timeline).
  await expect
    .poll(async () => (await readPhaseLog()).map((p) => p.phase), {
      timeout: 60_000,
    })
    .toContain("NOTE_MARK");
  await expect
    .poll(() => detectivePlays(page), { timeout: 60_000 })
    .toEqual(
      expect.arrayContaining([
        expect.stringContaining("fixed/ask-next.mp3"),
      ]),
    );
  const playsAfterMiss = await detectivePlays(page);
  assertSubsequence(playsAfterMiss, [
    "names/5506956.mp3",
    ACK_POOL,
    "fixed/ask-next.mp3",
  ]);
  const phaseLog = await readPhaseLog();
  const phases = phaseLog.map((p) => p.phase);
  expect(phases).toContain("SELECTION_READ");
  expect(phases.indexOf("NOTE_MARK")).toBeGreaterThan(
    phases.indexOf("SELECTION_READ"),
  );
  console.log(
    `[endings WIN] miss beat observed: phases=${phases.filter(Boolean).join("→")}`,
  );

  // The ladder climbs to clue 2 and returns to the guessing phase.
  await waitForSearchIdle(page, 120_000);

  // Guess 2: Henderson — the solve. The case's answer is the Nevada
  // Henderson (geonames:5505411); pin its entry id explicitly rather
  // than trusting a name search to land on the right Henderson.
  await guessByEntryId(page, "geonames:5505411", "henderson");
  await waitForPhase(page, "CELEBRATE", 60_000);
  console.log("[endings WIN] CELEBRATE phase reached");
  /* Zero-overlap audit, endings transitions (Silo QA gap N2): the
   * window opens the moment CELEBRATE is reached and samples every
   * frame across the whole celebration choreography (jump →
   * high-five → clap → settle) into the DEBRIEF — neither figure's
   * painted box may touch clue-article leaf text (0 px²). */
  const celebrateWindow = collectAuditWindow(page, 9_000);

  // Debrief order: frame → the answer's name → close, after the win
  // lines. Asserted on the play record, cross-checked on the network.
  const debriefNeedles = [
    "fixed/debrief-frame.mp3",
    "names/5505411.mp3",
    "fixed/debrief-close.mp3",
  ];
  await expect
    .poll(() => detectivePlays(page), { timeout: 90_000 })
    .toEqual(
      expect.arrayContaining(
        debriefNeedles.map((n) => expect.stringContaining(n)),
      ),
    );
  const plays = await detectivePlays(page);
  const winIdx = assertSubsequence(plays, [
    "names/5505411.mp3",
    ACK_POOL,
    "fixed/win-holmes.mp3",
    "fixed/win-watson.mp3",
    ...debriefNeedles,
  ]);
  await expect
    .poll(() => requests.length, { timeout: 30_000 })
    .toBeGreaterThanOrEqual(5);
  const netIdx = assertSubsequence(requests, debriefNeedles);
  console.log(
    `[endings WIN] win+debrief play idx=${winIdx.join(",")} debrief network idx=${netIdx.join(",")} watchdogSeeks=${await watchdogSeeks(page)}`,
  );
  trail.absorb(await celebrateWindow, "WIN celebrate→debrief @ endings");

  /* Negative pin (Silo QA gap N7): the case was solved on guess 2,
   * so NO clue-3, clue-4 or clue-5 clip may ever fire — not in the
   * play record and not on the network. assertSubsequence above
   * cannot forbid extra clips; this absence assertion can. A short
   * settle window runs first so a late, wrongly-queued clip would
   * have time to surface before the lists are read. */
  await page.waitForTimeout(2_000);
  const finalPlays = await detectivePlays(page);
  for (const n of [3, 4, 5]) {
    const needle = `case-137/clue-${n}.mp3`;
    expect(
      finalPlays.some((u) => u.includes(needle)),
      `WIN in 2: ${needle} must never play after a guess-2 solve`,
    ).toBe(false);
    expect(
      requests.some((u) => u.includes(needle)),
      `WIN in 2: ${needle} must never be requested after a guess-2 solve`,
    ).toBe(false);
  }
});

test("FAIL in 5: the answer is read aloud and POUT holds ≥3 s", async ({
  page,
  context,
}) => {
  await fulfillFlagsOn(context);
  const requests = collectAudioRequests(page);
  const trail = new AuditTrail();
  await openSeamCase(page, 137);
  const readPhaseLog = await startPhaseLog(page);
  await waitForSearchIdle(page);

  const misses: Array<[string, string]> = [
    ["las vegas", "geonames:5506956"],
    ["paris", ""],
    ["tokyo", ""],
    ["sydney", ""],
    ["cairo", ""],
  ];
  const used = new Set<string>();
  let failWindow: Promise<AuditStats> | null = null;
  for (let i = 0; i < misses.length; i++) {
    const [name] = misses[i]!;
    const entry = entryByName(name);
    expect(used.has(entry.id)).toBe(false);
    used.add(entry.id);
    await guessByEntryId(page, entry.id, name);
    if (i < misses.length - 1) {
      await waitForSearchIdle(page, 150_000);
    } else {
      /* Zero-overlap audit, endings transitions (Silo QA gap N2):
       * the window opens as the final miss commits and samples
       * every frame across SELECTION_READ → FAIL_READ → POUT —
       * neither figure's painted box may touch clue-article leaf
       * text (0 px²). */
      failWindow = collectAuditWindow(page, 12_000);
    }
  }

  // The fail read: Holmes reads the case's answer. The play record and
  // the network log are one fact: the clip was fetched and started.
  // The worker is blocked and the HTTP cache is off, so the request is
  // already issued. A request event queued behind the evaluate that
  // observed play() is applied on the next turn, then the read is strict.
  await expect
    .poll(() => detectivePlays(page), { timeout: 90_000 })
    .toEqual(
      expect.arrayContaining([
        expect.stringContaining("case-137/answer.mp3"),
      ]),
    );
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(
    requests.some((u) => u.includes("case-137/answer.mp3")),
    "case-137/answer.mp3 network request must be observed when the answer is read",
  ).toBe(true);
  console.log("[endings FAIL] answer.mp3 network request seen=true");

  // POUT, sticky across a ≥3 s window: sample the phase every ~200 ms
  // for 3.2 s — every sample after POUT is reached must stay POUT.
  await waitForPhase(page, "POUT", 60_000);
  const samples: Array<string | null> = [];
  const t0 = Date.now();
  while (Date.now() - t0 < 3200) {
    samples.push(await currentPhase(page));
    await page.waitForTimeout(200);
  }
  console.log(
    `[endings FAIL] POUT samples over 3.2 s: ${samples.length} samples, all POUT = ${samples.every((s) => s === "POUT")}`,
  );
  expect(samples.length).toBeGreaterThanOrEqual(10);
  expect(samples.every((s) => s === "POUT")).toBe(true);
  const phaseLog = await readPhaseLog();
  expect(phaseLog.map((p) => p.phase)).toContain("FAIL_READ");
  console.log(`[endings FAIL] watchdogSeeks=${await watchdogSeeks(page)}`);
  expect(failWindow, "the FAIL_READ→POUT audit window must have opened").not.toBeNull();
  trail.absorb(await failWindow!, "FAIL fail-read→pout @ endings");
});
