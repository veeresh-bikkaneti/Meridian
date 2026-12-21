import { test, expect, type BrowserContext, type Page } from "playwright/test";
import { serveBuiltArtifact, seedAgeBand, openMapGames } from "./helpers";
import {
  AuditTrail,
  collectAuditWindow,
  companionMode,
  currentPhase,
  currentPlacement,
  detectivePlays,
  fulfillFlagsStaging,
  installDetectiveRecorder,
  waitForSearchIdle,
} from "./detective-u10";

/**
 * Detective staging gate (PR A, hostsStaging): the bench, the
 * makeover sizes, the entry walk, berth-to-berth walks — and the
 * owner's ZERO-OVERLAP LAW: neither figure ever overlaps clue-card
 * text (0 px²) in any state.
 *
 * Per-device gate (owner amendment, 2026-11-06): EVERY assertion
 * runs at 390 / 768 / 1280 — no width proxies another. The overlap
 * audit ports the staging mockup v2's position-sampling audit as
 * bounded COLLECTION WINDOWS: at each checkpoint (and across the
 * entry and berth walks) an in-page rAF collector measures every
 * figure's artwork box (station, dock, berth AND bench figures)
 * against every leaf text element inside the clue articles, once
 * per animation frame for the window's duration. (A permanent
 * background sampler was tried first and starved the renderer on
 * this VM — windows bound the cost to the moments that matter,
 * and per-frame reads ride the layout the browser already does.)
 *
 * The staging flag is flipped ON by route interception only
 * (detectivePair + hostsStaging); the committed flags.json is the
 * owner's own setting and is never relied on either way here.
 */

test.setTimeout(300_000);

/* The zero-overlap audit (collectAuditWindow / AuditTrail) is shared
 * from detective-u10.ts since PR B — the walk spec inherits the same
 * harness instead of duplicating it (PR A carried a local copy). */

/** Open the seam case WITHOUT the speech-unlock taps, so the bench
 * stage (CASE_OPEN, before the questions load) is still on screen. */
async function openCaseOnBench(page: Page, index: number) {
  await page.goto(`http://127.0.0.1:4123/Meridian/?loop-puzzle=${index}`);
  await openMapGames(page);
  await page
    .getByRole("button", { name: "GeoDetective: Solve a mystery" })
    .click();
  await expect(
    page.getByRole("article", { name: /Clue 1:/ }),
  ).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId("detective-bench")).toBeVisible({
    timeout: 20_000,
  });
}

/** The u10 gesture-unlock loop: tap the heading until a detective
 * clip actually plays (a tap before the listener arms is missed). */
async function unlockSpeech(page: Page) {
  const heading = page.getByRole("heading", { name: "GeoDetective" });
  const count = async () =>
    (await detectivePlays(page)).filter((u) =>
      u.includes("/audio/detective/"),
    ).length;
  for (let attempt = 0; attempt < 8; attempt++) {
    await heading.click();
    try {
      await expect.poll(count, { timeout: 4_000 }).toBeGreaterThan(0);
      return;
    } catch {
      /* tap again */
    }
  }
  throw new Error("speech never unlocked after 8 verified gesture taps");
}

async function dismissSheetIfOpen(page: Page) {
  const dialog = page.getByRole("dialog");
  if (await dialog.isVisible().catch(() => false)) {
    await page
      .getByRole("button", { name: "Not this one" })
      .click()
      .catch(() => undefined);
    await page.waitForTimeout(400);
  }
}

async function showMap(page: Page) {
  await page.evaluate(() => {
    document
      .querySelector('[data-testid="loop-map"]')
      ?.scrollIntoView({ block: "center" });
  });
  await page.waitForTimeout(700);
}

/**
 * Entry-walk sampler: ONE evaluate whose in-page rAF loop records
 * the Holmes wrapper's position path and poses for `ms`. (A
 * test-side loop of rapid evaluates starved on this VM — CDP
 * round-trips crawl once the walk starts; in-page sampling rides
 * the frame clock instead, the same pattern as the audit windows.)
 */
async function sampleEntryWalk(
  page: Page,
  ms: number,
): Promise<{ positions: { x: number; y: number }[]; sawWalk: boolean; gone: boolean }> {
  return page.evaluate(
    (dwell) =>
      new Promise((resolve) => {
        const positions: { x: number; y: number }[] = [];
        let sawWalk = false;
        const t0 = performance.now();
        const frame = () => {
          const wrapper = document.querySelector(
            '[data-testid="detective-holmes-wrapper"]',
          );
          if (wrapper) {
            const r = wrapper.getBoundingClientRect();
            const x = Math.round(r.left);
            const y = Math.round(r.top);
            const last = positions[positions.length - 1];
            if (!last || last.x !== x || last.y !== y) {
              positions.push({ x, y });
            }
            const pose =
              wrapper.querySelector(".pair-drawing")?.getAttribute("data-pose") ??
              null;
            if (pose === "walk") sawWalk = true;
          }
          if (performance.now() - t0 < dwell) {
            requestAnimationFrame(frame);
          } else {
            resolve({
              positions,
              sawWalk,
              gone: !document.querySelector(
                '[data-testid="detective-bench"]',
              ),
            });
          }
        };
        requestAnimationFrame(frame);
      }),
    ms,
  );
}

/**
 * Hover-berth (companion pattern, extended): approach with steps,
 * settle, and — while the phase is a SEARCH phase and no berth has
 * confirmed — re-nudge every couple of seconds (a resting hand
 * still micro-moves; each nudge re-feeds the detector).
 *
 * Live geometry per attempt (detective red round 2): the page can
 * scroll the map off-screen during the long waits before the berth
 * (clue/station scroll-into-view under load; failure screenshots
 * showed the map wholly above the viewport). A point captured
 * before that scroll lands on clue cards, the map's pointermove
 * listener never fires, and no berth can confirm however long the
 * nudge loop runs. Each attempt therefore re-shows the map and
 * recaptures dock + legal point from live geometry, inside the
 * SAME total timeout and arrival rule (>40 px displacement).
 * A killed companion is waited out the same way: re-qualification
 * feeds only in SEARCH phases, and the nudge loop rides those
 * phases until the designed recovery lands or the deadline fails
 * by name with the companion mode in the error.
 */
async function berthAt(page: Page, width: number, timeoutMs = 60_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    await showMap(page);
    const dockPos = await holmesWrapperPos(page);
    if (!dockPos) {
      await page.waitForTimeout(400);
      continue;
    }
    const point = await legalBerthPoint(page, width, dockPos);
    // A berth counts only when he has actually LEFT the dock:
    // placement alone can return on a dock-adjacent pause while he
    // never moves (measured at 768: distance stayed 0).
    const landed = async () => {
      if ((await currentPlacement(page)) !== "berth") return false;
      const p = await holmesWrapperPos(page);
      return p !== null && Math.hypot(p.x - dockPos.x, p.y - dockPos.y) > 40;
    };
    await page.mouse.move(point.x, point.y, { steps: 8 });
    await page.mouse.move(point.x + 2, point.y + 1, { steps: 2 });
    // Give the 460 ms pause-confirm an undisturbed window, then
    // nudge; one attempt is bounded so stale geometry (scroll
    // drift mid-attempt) is recaptured instead of ridden to the
    // deadline.
    const attemptUntil = Math.min(deadline, Date.now() + 10_000);
    while (Date.now() < attemptUntil) {
      if (await landed()) return;
      const phase = await currentPhase(page);
      if (phase && phase.startsWith("SEARCH")) {
        await page.mouse.move(point.x + 1, point.y, { steps: 2 });
        await page.mouse.move(point.x, point.y, { steps: 2 });
      }
      await page.waitForTimeout(1_500);
    }
    if (await landed()) return;
  }
  throw new Error(
    `no berth within ${timeoutMs}ms (phase=${await currentPhase(page)}, companion=${await companionMode(page)})`,
  );
}

/**
 * Companion precondition for a berth: must be "full", but not
 * sampled instantaneously. The shipped FPS auto-kill can latch
 * under CI load and then re-qualifies after a sustained healthy
 * window (companion.ts) — that recovery is the designed path, so
 * poll for it. A companion that never re-qualifies still fails
 * here by name; nothing is waived.
 */
async function expectCompanionFull(page: Page, label: string) {
  await expect
    .poll(() => companionMode(page), {
      message: `companion must be full (not auto-killed) for ${label}`,
      timeout: 30_000,
    })
    .toBe("full");
}

async function holmesWrapperPos(page: Page) {
  return page.evaluate(() => {
    const el = document.querySelector(
      '[data-testid="detective-holmes-wrapper"]',
    );
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.left), y: Math.round(r.top) };
  });
}

/**
 * Legal berth point from LIVE geometry. The entry tap collapses the
 * bench slot and can scroll the page, so a map box measured before
 * entry may no longer describe the map the pause lands on; at
 * tablet width that drift can push the fractional point past
 * BERTH_REMOTE_DISTANCE (320 px), where the solver lawfully answers
 * "remote" and no berth can ever land (CI #762: tablet 768,
 * phase=SEARCH_IDLE, companion=full, 60 s no berth). Recapture the
 * map box after entry and clamp the point to 280 px from the dock
 * centre — inside the remote cutoff with headroom, still far over
 * the >40 px displacement a real walk must prove.
 */
async function legalBerthPoint(
  page: Page,
  width: number,
  dockPos: { x: number; y: number },
) {
  const liveMapBox = await page.getByTestId("loop-map").boundingBox();
  expect(liveMapBox, "live map box after entry").not.toBeNull();
  const raw =
    width === 390
      ? {
          x: liveMapBox!.x + liveMapBox!.width * 0.62,
          y: liveMapBox!.y + liveMapBox!.height * 0.35,
        }
      : {
          x: liveMapBox!.x + liveMapBox!.width * 0.38,
          y: liveMapBox!.y + liveMapBox!.height * 0.5,
        };
  const dockCentre = { x: dockPos.x + 35, y: dockPos.y + 52 };
  const dx = raw.x - dockCentre.x;
  const dy = raw.y - dockCentre.y;
  const dist = Math.hypot(dx, dy);
  // Clamp to 279, not 280: a point scaled to exactly 280 can
  // measure 280.00000000003 after hypot and fail the <=280 assert
  // below on floating-point epsilon alone (desktop 1280, CI).
  const point =
    dist > 279
      ? {
          x: dockCentre.x + (dx / dist) * 279,
          y: dockCentre.y + (dy / dist) * 279,
        }
      : raw;
  expect(
    Math.hypot(point.x - dockCentre.x, point.y - dockCentre.y),
    "berth point inside BERTH_REMOTE_DISTANCE of dock centre",
  ).toBeLessThanOrEqual(280);
  return point;
}

const WIDTHS = [
  { name: "phone 390", width: 390, height: 844 },
  { name: "tablet 768", width: 768, height: 1024 },
  { name: "desktop 1280", width: 1280, height: 950 },
] as const;

for (const w of WIDTHS) {
  test(`staging: bench -> rise -> entry walk -> berth walk, zero overlap (${w.name})`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: w.width, height: w.height },
    });
    try {
      await serveBuiltArtifact(context);
      await seedAgeBand(context);
      await installDetectiveRecorder(context, 3);
      const trail = new AuditTrail();
      const page = await context.newPage();
      await fulfillFlagsStaging(context);
      await openCaseOnBench(page, 137);

      /* -- BENCH: both seated, coffee in hand, watch glance ------ */
      const bench = page.getByTestId("detective-bench");
      await expect(bench).toHaveAttribute("data-staging-stage", "bench");
      const benchBox = await bench.boundingBox();
      expect(benchBox, "bench slot has real height").not.toBeNull();
      expect(benchBox!.height).toBeGreaterThan(100);
      expect(benchBox!.height).toBeLessThan(175);
      await expect(page.getByTestId("detective-coffee-holmes")).toBeVisible();
      await expect(page.getByTestId("detective-coffee-watson")).toBeVisible();
      // Exactly two cups seated: one mug for Holmes, one for Watson.
      await expect(
        page.locator('[data-testid^="detective-coffee"]'),
      ).toHaveCount(2);
      await expect(page.getByTestId("detective-bench-board")).toBeVisible();
      // Sip cycles: present, animated, and NOT synchronized.
      const sips = await page.evaluate(() => {
        const read = (id: string) => {
          const el = document.querySelector(`[data-testid="${id}"]`);
          if (!el) return null;
          const cs = getComputedStyle(el);
          return { name: cs.animationName, duration: cs.animationDuration };
        };
        return {
          holmes: read("detective-coffee-holmes"),
          watson: read("detective-coffee-watson"),
        };
      });
      expect(sips.holmes?.name).toContain("detective-sip-holmes");
      expect(sips.watson?.name).toContain("detective-sip-watson");
      expect(sips.holmes?.duration).not.toBe(sips.watson?.duration);
      // Watch glance: Holmes's painted bench figure runs the watch loop.
      const watchName = await page.evaluate(() => {
        const figure = document.querySelector(
          ".detective-bench .detective-holmes .pair-figure",
        );
        return figure ? getComputedStyle(figure).animationName : null;
      });
      expect(watchName).toContain("detective-bench-watch");
      // Bench figures are the bench size (~128 px).
      const benchHeights = await page.evaluate(() =>
        Array.from(document.querySelectorAll(".detective-bench-figure .pair-drawing")).map(
          (el) => Math.round(el.getBoundingClientRect().height),
        ),
      );
      expect(benchHeights.length).toBe(2);
      for (const h of benchHeights) {
        expect(h).toBeGreaterThanOrEqual(120);
        expect(h).toBeLessThanOrEqual(136);
      }
      await trail.collect(page, `bench @ ${w.name}`);

      /* -- RISE: questions load, bench gone, cups gone ----- */
      await unlockSpeech(page);
      // Review cure: no bench figure mid-case — bench unmounts
      // when the case opens, cups with it.
      await expect(bench).toHaveCount(0, { timeout: 60_000 });
      await expect(
        page.locator('[data-testid^="detective-coffee"]'),
      ).toHaveCount(0);
      // Watson alone at the gutter station, beside (never over) the card.
      const gutter = await page.evaluate(() => {
        const card = document.querySelector('article[aria-label^="Clue 1:"]');
        const watson = document.querySelector('[data-detective="watson"] .pair-figure');
        const station = document.querySelector(
          '[data-testid="detective-station"]',
        );
        if (!card || !watson || !station) return null;
        const cr = card.getBoundingClientRect();
        const wr = watson.getBoundingClientRect();
        return {
          cardRight: cr.right,
          watsonLeft: wr.left,
          watsonCount: station.querySelectorAll("[data-detective]").length,
          gutter: station.className.includes("detective-host-station-gutter"),
        };
      });
      expect(gutter?.gutter).toBe(true);
      expect(gutter?.watsonCount).toBe(1); // Watson-alone station sample
      expect(gutter!.watsonLeft).toBeGreaterThanOrEqual(gutter!.cardRight - 1);
      await trail.collect(page, `standing/reading @ ${w.name}`);

      /* -- ENTRY WALK: first map interaction --------------------- */
      // No idle wait first: the tap enters from any phase, and a
      // long SEARCH-phase wait feeds the FPS auto-kill tracker on
      // a loaded VM before the berth step needs the companion.
      await showMap(page);
      // Bench already unmounted at rise (review cure); its seated
      // height was proven at the bench stage above.
      expect(benchBox!.height).toBeGreaterThan(100);
      const mapBox = await page.getByTestId("loop-map").boundingBox();
      expect(mapBox).not.toBeNull();
      // Sample the entry IN PAGE while it runs (audit window and
      // walk sampler both start before the tap).
      const entryWindow = collectAuditWindow(page, 3_500);
      const entryWalk = sampleEntryWalk(page, 3_500);
      await page.mouse.move(mapBox!.x + 40, mapBox!.y + 40);
      await page.mouse.down();
      await page.mouse.up();
      await dismissSheetIfOpen(page);
      const entry = await entryWalk;
      // The slot collapsed to zero: the bench element is gone.
      await expect(page.getByTestId("detective-bench")).toHaveCount(0, {
        timeout: 30_000,
      });
      expect(entry.gone, "bench unmounted during the entry window").toBe(
        true,
      );
      // Not a teleport: he was SEEN walking (walk pose and/or a
      // multi-step transform path from the entry offset to the dock).
      const distinct = new Set(entry.positions.map((p) => `${p.x},${p.y}`));
      expect(
        entry.sawWalk || distinct.size >= 3,
        `entry must be a visible walk (walkPose=${entry.sawWalk}, distinct positions=${distinct.size})`,
      ).toBe(true);
      trail.absorb(await entryWindow, `entry @ ${w.name}`);

      /* -- BERTH-TO-BERTH WALK ----------------------------------- */
      // Berth EARLY (see berthAt): the entry tap + sheet dismiss
      // moved the machine on, but berthing lives in the SEARCH
      // phases and the hover loop rides out any read in between.
      // The companion must be LIVE: the shipped auto-kill (rolling
      // FPS on a loaded VM) latches Holmes dock-only for the
      // session — assert the precondition by name so a kill reads
      // as what it is, not as a staging failure.
      const berthWindow = collectAuditWindow(page, 3_000);
      /* Berth-point geometry (cure C12, completed per Silo QA's
       * probe on the pre-cure tip): a berth point must sit within
       * BERTH_REMOTE_DISTANCE (320 px) of the dock centre, or the
       * solver lawfully answers "remote" and no berth can ever
       * land. Dock centre, map-relative, is (155, mapH-64)
       * (HOLMES_DOCK_X 12 + the 70x104 wrapper box). The old
       * shared point (0.72w, 0.30h) measures, on QA's probed map
       * boxes: 261.6 px at 390 (map 350x439 — legal, kept),
       * 480.7 px at 768 (map 728x532) and 464.4 px at 1280 (map
       * 728x494) — both remote, which is why the tablet/desktop
       * berth never landed pre-cure (the failure was geometry,
       * not environment). Tablet/desktop therefore use
       * (0.48w, 0.50h): 280.4 px at 768, 267.0 px at 1280 —
       * inside 320 with headroom, and ~270 px of displacement
       * from the dock, far over the >40 px a real walk must
       * prove. (An interim desktop-only point (0.45w, 0.35h)
       * measured 309.7 px — legal but ~10 px of margin; replaced
       * by this unified point.) */
      await berthAt(page, w.width);
      trail.absorb(await berthWindow, `berth @ ${w.name}`);

      /* -- MUTE at three widths: the screen's top-left toggle ---- *
       * Owner, 2026-11-10: a tap on Holmes repeats the line and the
       * one mute is the top-left SoundToggle (the Holmes alias keeps
       * its geometry but no longer mutes). */
      const mute = page.getByTestId("sound-toggle-loop");
      await expect(mute).toBeVisible();
      await mute.click();
      await expect(page.getByTestId("detective-muted-badge")).toBeVisible({
        timeout: 10_000,
      });
      // The one master key, canonical values (sfx.setSoundEnabled
      // writes "on"/"off" — the same values the sound spec pins).
      const soundKey = await page.evaluate(() =>
        localStorage.getItem("meridian.sound"),
      );
      expect(soundKey).toBe("off");
      await mute.click();
      await expect(page.getByTestId("detective-muted-badge")).toHaveCount(0, {
        timeout: 10_000,
      });
      expect(
        await page.evaluate(() => localStorage.getItem("meridian.sound")),
      ).toBe("on");
      await trail.collect(page, `mute @ ${w.name}`);
    } finally {
      await context.close();
    }
  });

  test(`staging reduced-motion: instant entry, no walk pose, zero overlap (${w.name})`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: w.width, height: w.height },
      reducedMotion: "reduce",
    });
    try {
      await serveBuiltArtifact(context);
      await seedAgeBand(context);
      await installDetectiveRecorder(context, 3);
      const trail = new AuditTrail();
      const page = await context.newPage();
      await fulfillFlagsStaging(context);
      await openCaseOnBench(page, 137);
      await unlockSpeech(page);
      await waitForSearchIdle(page, 120_000);
      await showMap(page);
      const mapBox = await page.getByTestId("loop-map").boundingBox();
      expect(mapBox).not.toBeNull();
      // The pose sampler spans the entry itself (started pre-tap).
      const reducedWalk = sampleEntryWalk(page, 2_500);
      await page.mouse.move(mapBox!.x + 40, mapBox!.y + 40);
      await page.mouse.down();
      await page.mouse.up();
      await dismissSheetIfOpen(page);
      // Cut walks: the slot is gone almost at once and Holmes is at
      // the dock WITHOUT ever taking the walk pose.
      await expect(page.getByTestId("detective-bench")).toHaveCount(0, {
        timeout: 5_000,
      });
      const reducedEntry = await reducedWalk;
      expect(reducedEntry.sawWalk).toBe(false);
      expect(await holmesWrapperPos(page)).not.toBeNull();
      await trail.collect(page, `reduced @ ${w.name}`);
    } finally {
      await context.close();
    }
  });
}

test("staging samples: Holmes-alone berth separation + FORCED anchor-null fallback (phone 390)", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
  });
  try {
    await serveBuiltArtifact(context);
    await seedAgeBand(context);
    await installDetectiveRecorder(context, 3);
    const page = await context.newPage();
    await fulfillFlagsStaging(context);
    await openCaseOnBench(page, 137);
    await unlockSpeech(page);

    /* FORCED anchor-null sample: while Watson stands at the gutter
     * station, REMOVE the clue articles and force a re-measure
     * (resize). The host's anchor goes null and the station must
     * fall back to its anchor-null geometry (left 12, bottom 96)
     * with Watson and the chip pairwise clear. In PR C this
     * fallback was proven by arithmetic only; here it is staged. */
    await expect(page.getByTestId("detective-station")).toBeVisible({
      timeout: 30_000,
    });
    // Bench unmounts at rise; Holmes waits at his map dock.
    await expect(page.getByTestId("detective-bench")).toHaveCount(0);
    await expect(page.getByTestId("detective-standing-dock")).toBeVisible({
      timeout: 30_000,
    });
    await page.evaluate(() => {
      document
        .querySelectorAll('article[aria-label^="Clue"]')
        .forEach((el) => el.remove());
      window.dispatchEvent(new Event("resize"));
    });
    await page.waitForTimeout(800);
    const fallback = await page.evaluate(() => {
      const box = (sel: string) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
      };
      const station = document.querySelector('[data-testid="detective-station"]');
      return {
        stationLeft: station
          ? Math.round(station.getBoundingClientRect().left)
          : null,
        watson: box('[data-detective="watson"] .pair-figure'),
        chip: box('[data-testid="detective-sound-chip"]'),
      };
    });
    expect(fallback.stationLeft).toBe(12);
    expect(fallback.watson).not.toBeNull();
    // The pair's own sound chip is retired (owner, 2026-11-10: no
    // speaker by the pair), so there is nothing beside Watson to clear.
    expect(fallback.chip).toBeNull();

    await showMap(page);
    const mapBox = await page.getByTestId("loop-map").boundingBox();
    expect(mapBox).not.toBeNull();
    await page.mouse.move(mapBox!.x + 40, mapBox!.y + 40);
    await page.mouse.down();
    await page.mouse.up();
    await dismissSheetIfOpen(page);
    await expect(page.getByTestId("detective-bench")).toHaveCount(0, {
      timeout: 10_000,
    });
    await expectCompanionFull(page, "the berth sample");

    /* Holmes-alone sample: at a berth Holmes stands ALONE on the
     * map (Watson stays at his clue-card station — station cure,
     * 2026-11-08) — the reachable Holmes-alone geometry. (The
     * station chip-offset "Holmes alone" case in PR C's arithmetic
     * is unreachable from the machine's view table: every station
     * phase pairs Holmes with Watson or shows neither — verified in
     * detective-state.ts viewForState. The berth is the honest
     * sample.) PT-1 removed the invisible mute alias over Holmes
     * on the map (it swallowed guess taps), so no alias box rides
     * the berth; Watson's replay box and the pair chip stay
     * disjoint from where he stands. */
    await berthAt(page, 390);
    const boxes = await page.evaluate(() => {
      const rect = (sel: string) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
      };
      return {
        mute: rect('[data-testid="detective-holmes-mute"]'),
        replay: rect('[data-testid="detective-watson-replay"]'),
        chip: rect('[data-testid="detective-sound-chip"]'),
      };
    });
    const overlap = (
      a: { left: number; top: number; right: number; bottom: number } | null,
      b: { left: number; top: number; right: number; bottom: number } | null,
    ) => {
      if (!a || !b) return -1;
      const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      return ox > 0 && oy > 0 ? ox * oy : 0;
    };
    // PT-1: no tap-Holmes alias on the map — a tap where he stands
    // places a guess. Any mute alias still in the DOM is the
    // station/flank one, never over the map berth.
    if (boxes.mute && mapBox) {
      const muteOnMap =
        boxes.mute.left >= mapBox.x &&
        boxes.mute.right <= mapBox.x + mapBox.width &&
        boxes.mute.top >= mapBox.y &&
        boxes.mute.bottom <= mapBox.y + mapBox.height;
      expect(muteOnMap, "no Holmes mute alias over the map").toBe(false);
    }
    if (boxes.mute) expect(overlap(boxes.mute, boxes.replay)).toBe(0);
    // The pair's sound chip is retired (owner, 2026-11-10).
    expect(boxes.chip).toBeNull();

    // No closing audit window here by design: the anchor-null
    // step above REMOVED the clue articles, so there is no clue
    // text left to sample against. Figure-vs-text overlap at a
    // berth is audited in the per-width flow tests (berth window);
    // this test's own assertions are the pairwise box separations
    // and the forced fallback geometry.
  } finally {
    await context.close();
  }
});

/* ------------------------------------------------------------------ */
/* Cure round 1 (PR #361 panel): C11 page-level bench assertions +    */
/* C12 remote-first-entry. The panel's bench claim was reproduced    */
/* on the pre-cure tip at 1280 (2 Watson rigs on the page during      */
/* CASE_OPEN, the duet's speaking class on the STATION Watson, both   */
/* bench figures silent, bench Holmes the only Holmes and never      */
/* speaking). These tests pin the cured behaviour at all widths.     */
/* ------------------------------------------------------------------ */

for (const w of WIDTHS) {
  test(`staging cure C11: bench single-casting + duet from the bench + bench muted badge (${w.name})`, async ({
    browser,
  }) => {
    /* (a) Sound ON: exactly one Watson and one Holmes on the whole
     * page during CASE_OPEN/bench, and the duet's speaking figure
     * is the bench one. */
    const context = await browser.newContext({
      viewport: { width: w.width, height: w.height },
    });
    try {
      await serveBuiltArtifact(context);
      await seedAgeBand(context);
      await installDetectiveRecorder(context, 3);
      const page = await context.newPage();
      await fulfillFlagsStaging(context);
      await openCaseOnBench(page, 137);
      const counts = () =>
        page.evaluate(() => ({
          watson: document.querySelectorAll('[data-detective="watson"]').length,
          holmes: document.querySelectorAll('[data-detective="holmes"]').length,
          chips: document.querySelectorAll('[data-testid="detective-sound-chip"]').length,
          stage: document
            .querySelector('[data-testid="detective-bench"]')
            ?.getAttribute("data-staging-stage"),
          phase: document
            .querySelector('[data-testid="detective-station"]')
            ?.getAttribute("data-phase"),
        }));
      const c0 = await counts();
      expect(c0.stage).toBe("bench");
      expect(c0.watson, "exactly ONE Watson on the page during bench").toBe(1);
      expect(c0.holmes, "exactly ONE Holmes on the page during bench").toBe(1);
      expect(c0.chips, "sound chip suppressed with the station cluster during bench").toBe(0);
      // The duet plays from the bench: poll the speaking rig and
      // record WHO speaks (bench figure only — no station figure
      // exists while the bench holds, per the counts above).
      await unlockSpeech(page);
      const speakers = new Set<string>();
      const deadline = Date.now() + 45_000;
      while (Date.now() < deadline) {
        const s = await page.evaluate(() => {
          const speaking = document.querySelector(".detective-speaking");
          if (!speaking) return null;
          const benchFigure = speaking.closest("[data-bench]");
          return {
            who: benchFigure?.getAttribute("data-bench") ?? "NOT-BENCH",
            stage: document
              .querySelector('[data-testid="detective-bench"]')
              ?.getAttribute("data-staging-stage"),
          };
        });
        if (s && s.stage === "bench") speakers.add(s.who);
        if (speakers.has("holmes") && speakers.has("watson")) break;
        const now = await counts();
        if (now.stage !== "bench") break;
        await page.waitForTimeout(150);
      }
      expect(
        [...speakers].every((who) => who === "holmes" || who === "watson"),
        `duet speaking figures must be bench figures only (saw: ${[...speakers].join(",") || "none"})`,
      ).toBe(true);
      /* PR B carry-in (d): the C11 duet assertion is strengthened
       * from "at least one speaker" to BOTH speakers — the duet is
       * a two-line exchange (Holmes's instruction, then Watson's),
       * and a bench that only ever showed one of them speaking
       * would pass the old assertion while failing the design. */
      expect(
        speakers.has("holmes"),
        `bench Holmes must visibly speak his duet line (saw: ${[...speakers].join(",") || "none"})`,
      ).toBe(true);
      expect(
        speakers.has("watson"),
        `bench Watson must visibly speak his duet line (saw: ${[...speakers].join(",") || "none"})`,
      ).toBe(true);
    } finally {
      await context.close();
    }

    /* (b) Toggle mute DURING the bench: the muted badge latches on
     * the bench slot, and no sound chip exists anywhere (no
     * duplication). The toggle path is used instead of a preset-off
     * boot for a measured reason: with sound preset off, the speech
     * player's off-mode queue drains in microtasks (the fallback
     * law — the ladder advances silently), so CASE_OPEN completes
     * before the bench ever paints and there is no bench window to
     * assert in (probed at 50 ms in-page sampling on the cured tip:
     * bench stage never appeared). Toggling during the bench is
     * deterministic: the mute fires the player's stopAll, which by
     * design never drains the queue, so CASE_OPEN — and the bench —
     * hold while muted. */
    const offContext = await browser.newContext({
      viewport: { width: w.width, height: w.height },
    });
    try {
      await serveBuiltArtifact(offContext);
      await seedAgeBand(offContext);
      await installDetectiveRecorder(offContext, 3);
      const page = await offContext.newPage();
      await fulfillFlagsStaging(offContext);
      await openCaseOnBench(page, 137);
      const bench = page.getByTestId("detective-bench");
      await expect(bench).toHaveAttribute("data-staging-stage", "bench");
      await page.getByTestId("sound-toggle-loop").click();
      /* Since 2026-11-10 the speech queue no longer strands after a
       * stopAll (a pin's read used to sit silent), so a mute during
       * the bench lets the instruction duet finish silently and the
       * pair rise: muting must never hold the case on the bench. The
       * badge latches on whichever surface carries the pair. */
      await expect(
        page.getByTestId("detective-muted-badge").first(),
        "muted badge latched on the pair after toggling mute during bench",
      ).toBeVisible({ timeout: 10_000 });
      await expect(
        page.getByTestId("detective-sound-chip"),
        "no sound chip anywhere during bench (exactly-one-chip invariant)",
      ).toHaveCount(0);
      await expect(page.locator('[data-detective="watson"]')).toHaveCount(1);
      await expect(page.locator('[data-detective="holmes"]')).toHaveCount(1);
    } finally {
      await offContext.close();
    }
  });
}

test("staging cure C12: remote-first-entry lands Holmes AT the dock (desktop 1280)", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 950 },
  });
  try {
    await serveBuiltArtifact(context);
    await seedAgeBand(context);
    await installDetectiveRecorder(context, 3);
    const page = await context.newPage();
    await fulfillFlagsStaging(context);
    await openCaseOnBench(page, 137);
    await unlockSpeech(page);
    await waitForSearchIdle(page, 120_000);
    await showMap(page);
    const mapBox = await page.getByTestId("loop-map").boundingBox();
    expect(mapBox).not.toBeNull();
    // Dock top-left is map-relative (12, height-132); its centre is
    // +(35, 52). The hover point sits >320 px from that centre, so
    // the berth solver answers "remote" — and as the FIRST map
    // interaction it is also Holmes's entry. Pre-cure, the remote
    // branch cleared the entry walk and stranded him at the entry
    // offset dock+(90,34); the cure lets the entry walk complete.
    const dockRel = { x: 12, y: Math.round(mapBox!.height) - 132 };
    const dockCentre = { x: dockRel.x + 35, y: dockRel.y + 52 };
    const point = {
      x: Math.round(mapBox!.x + mapBox!.width * 0.85),
      y: Math.round(mapBox!.y + mapBox!.height * 0.25),
    };
    const dist = Math.hypot(
      point.x - (mapBox!.x + dockCentre.x),
      point.y - (mapBox!.y + dockCentre.y),
    );
    expect(dist, "hover point must be remote (>320 px from dock centre)").toBeGreaterThan(320);
    /* The hover-pause trigger rides the companion's rAF watch:
     * if the shipped FPS auto-kill has latched (a loaded VM's
     * SwiftShader frames), no pause can ever confirm and the
     * bench simply never leaves — name that precondition like
     * the flow test's berth does, so a kill reads as an
     * environment result, not as an entry-ownership failure.
     * Poll, never sample once: the kill re-qualifies after a
     * sustained healthy window (expectCompanionFull), and an
     * instantaneous sample fails a companion that was about to
     * recover (detective red on 196f81e7, reproduced locally). */
    await expectCompanionFull(page, "the hover entry");
    await page.mouse.move(point.x, point.y, { steps: 10 });
    await page.mouse.move(point.x + 2, point.y + 1, { steps: 2 });
    // Entry completes: bench gone, wrapper parked AT the dock —
    // not at dock+(90,34). Poll because the pause-confirm + 700 ms
    // entry walk take a few seconds on this VM.
    await expect(page.getByTestId("detective-bench")).toHaveCount(0, {
      timeout: 30_000,
    });
    /* Settle tolerance: the wrapper's rendered top-left can sit
     * 1 px off its style position (sub-pixel rounding) — observed
     * (13,363) vs the dock (12,362) on a run where Holmes WAS at
     * the dock. The invariant is "at the dock, not stranded at
     * dock+(90,34)": a <=2 px tolerance keeps 45x margin against
     * the 91 px defect while ignoring rounding. */
    await expect
      .poll(
        async () => {
          const p = await holmesWrapperPos(page);
          if (!p) return 9999;
          return Math.hypot(
            p.x - mapBox!.x - dockRel.x,
            p.y - mapBox!.y - dockRel.y,
          );
        },
        { timeout: 30_000 },
      )
      .toBeLessThanOrEqual(2);
  } finally {
    await context.close();
  }
});
