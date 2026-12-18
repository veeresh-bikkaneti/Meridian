import { test, expect, type Page } from "playwright/test";
import { passGrownUpGate, serveBuiltArtifact } from "./helpers";

/**
 * Grandpa's Tasting Tour E2E — mobile-only screenplay (≤1023.5px).
 *
 * Beats: compass-rose origin (~1s) → the tasting tour (grandpa walks a
 * dotted S-trail down the gutters, STOPS at each option — difficulty,
 * Map Games, Journal (top-down page order) — turns to look, sips ~0.8s,
 * walks on; silent, untappable mid-walk, hard-capped at 10s) → the kettle
 * top-up at the pour waypoint above the park strip → settle (seated on the
 * bench, trail fades to ~18%, donation cloud with the Game Designer's copy,
 * visible from the first beat of the walk).
 *
 * Covers: trail clearance (never inside an interactive rect +2px) across
 * 360/390px × dark/light × tour shown/hidden × deck present/absent; stops
 * at each option; the top-up pour (kettle + mug fill); settle + cloud copy
 * + gate workflow (Ko-fi new tab, Cancel/Esc revert); once-per-day replay;
 * persistent cloud fixture (owner 2026-10-10 — replaced the
 * once-per-session ask); reduced-motion static scene; offline hidden.
 *
 * Runs in the dedicated "grandpa-tour" project (mobile viewport 390x844,
 * touch) — see playwright.config.ts.
 *
 * Build requirement: the test artifact must be built with the Ko-fi URL, e.g.
 *   VITE_KOFI_URL=https://ko-fi.com/thesaltandpepperguy npm run build:pages
 * Analytics env vars (VITE_GA4_MEASUREMENT_ID / VITE_CLARITY_PROJECT_ID) are
 * intentionally OMITTED from the test build.
 */
test.setTimeout(180_000);

test.beforeEach(async ({ context }) => {
  await serveBuiltArtifact(context);
});

const APP = "http://127.0.0.1:4123/Meridian/";
const KOFI_URL = process.env.VITE_KOFI_URL?.trim();
if (!KOFI_URL) {
  throw new Error(
    "E2E requires VITE_KOFI_URL at build time: " +
      "VITE_KOFI_URL=https://ko-fi.com/thesaltandpepperguy npm run build:pages",
  );
}

const TOUR_DATE_KEY = "meridian.grandpaTour.lastDate";
const DECK_KEY = "meridian:review-deck:v1";

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

async function loadHome(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console.error: ${m.text()}`);
  });
  await page.goto(APP);
  await expect(page.getByTestId("grandpa-scene")).toBeVisible({
    timeout: 20_000,
  });
  return errors;
}

function expectCleanConsole(errors: string[]): void {
  const relevant = errors.filter((e) => !e.includes("Minified React error #418"));
  expect(relevant, `console/page errors: ${JSON.stringify(relevant)}`).toEqual([]);
}

/** Seed a due review-deck entry + the learningOutcomes flag (deck present). */
async function seedDeck(page: Page): Promise<void> {
  await page.context().route("**/flags.json", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ flags: { learningOutcomes: true } }),
    }),
  );
  await page.addInitScript((key: string) => {
    const deck = {
      v: 1,
      entries: {
        "e2e-seed": {
          v: 1,
          place: {
            id: "e2e-seed",
            name: "Seed Place",
            lon: 0,
            lat: 0,
            story: "seed",
            difficulty: "easy",
            edition: "globe",
            regionId: "globe",
            regionName: "Globe",
            sourceLabel: "seed",
            sourceHref: "https://example.com",
            mapMode: "flat",
            radiusKm: 50,
          },
          streak: 0,
          nextDueAt: Date.now() - 1000,
          lastReviewedAt: 0,
          reviews: 0,
        },
      },
    };
    localStorage.setItem(key, JSON.stringify(deck));
  }, DECK_KEY);
}

async function waitForWalkStage(page: Page): Promise<void> {
  await expect(page.getByTestId("grandpa-tour")).toHaveAttribute(
    "data-tour-stage",
    "walk",
    { timeout: 20_000 },
  );
}

async function waitForSeated(page: Page): Promise<void> {
  await expect(page.getByTestId("grandpa-scene")).toHaveAttribute(
    "data-beat",
    "seated",
    { timeout: 45_000 },
  );
}

/**
 * Sample ~100 points along the rendered trail and assert none falls inside
 * any interactive rect (+2px margin). One evaluate call so the page's
 * auto-scroll can't skew the measurement mid-sample.
 */
async function expectTrailClear(page: Page): Promise<void> {
  const violations = await page.evaluate(() => {
    const path = document.querySelector(
      '[data-testid="grandpa-tour-path"]',
    ) as unknown as SVGPathElement | null;
    if (!path) return ["no tour path rendered"];
    // SVG user units → viewport px. NOTE: path.getBoundingClientRect() is
    // the path geometry's bbox, NOT the SVG viewport — getScreenCTM() is
    // the correct mapping.
    const ctm = path.getScreenCTM();
    if (!ctm) return ["no screen CTM for the tour path"];
    const total = path.getTotalLength();
    const rects: Array<{ l: number; t: number; r: number; b: number }> = [];
    document
      .querySelectorAll(
        'main.home-v5 button, main.home-v5 a[href], main.home-v5 input, main.home-v5 select, main.home-v5 textarea, main.home-v5 [role="button"]',
      )
      .forEach((el) => {
        const b = (el as HTMLElement).getBoundingClientRect();
        if (b.width > 0 && b.height > 0) {
          const m = 2;
          rects.push({ l: b.left - m, t: b.top - m, r: b.right + m, b: b.bottom + m });
        }
      });
    const bad: string[] = [];
    const N = 100;
    for (let i = 0; i <= N; i++) {
      const pt = path.getPointAtLength((total * i) / N);
      const x = ctm.a * pt.x + ctm.c * pt.y + ctm.e;
      const y = ctm.b * pt.x + ctm.d * pt.y + ctm.f;
      for (const rc of rects) {
        if (x >= rc.l && x <= rc.r && y >= rc.t && y <= rc.b) {
          bad.push(`trail point ${i}/${N} at (${x.toFixed(1)}, ${y.toFixed(1)}) inside interactive rect`);
          break;
        }
      }
      if (bad.length >= 5) break;
    }
    return bad;
  });
  expect(violations, "trail overlaps an interactive rect").toEqual([]);
}

const WIDTHS = [360, 390];
const SCHEMES = ["dark", "light"] as const;

for (const width of WIDTHS) {
  for (const scheme of SCHEMES) {
    test.describe(`${width}px · ${scheme}`, () => {
      test.use({ viewport: { width, height: 844 }, colorScheme: scheme });

      test("trail never overlaps interactives — full tour, no deck", async ({
        page,
      }) => {
        const errors = await loadHome(page);
        await waitForWalkStage(page);
        await expectTrailClear(page);
        expectCleanConsole(errors);
      });

      test("trail never overlaps interactives — full tour, deck present", async ({
        page,
      }) => {
        await seedDeck(page);
        const errors = await loadHome(page);
        // The deck chip must render before the tour measures (~1.6s).
        await expect(page.getByTestId("chip-review-misses")).toBeVisible({
          timeout: 8_000,
        });
        await waitForWalkStage(page);
        await expectTrailClear(page);
        expectCleanConsole(errors);
      });

      test("trail never overlaps interactives — return visit (faint trail)", async ({
        page,
      }) => {
        const key = todayKey();
        await page.addInitScript(
          ({ k, v }: { k: string; v: string }) => localStorage.setItem(k, v),
          { k: TOUR_DATE_KEY, v: key },
        );
        const errors = await loadHome(page);
        // No replay: seated immediately, faint trail, no walker.
        await expect(page.getByTestId("grandpa-scene")).toHaveAttribute(
          "data-beat",
          "seated",
          { timeout: 10_000 },
        );
        await expect(page.getByTestId("grandpa-tour")).toHaveAttribute(
          "data-tour-stage",
          "faint",
          { timeout: 15_000 },
        );
        await expect(page.getByTestId("grandpa-tour-walker")).toHaveCount(0);
        await expectTrailClear(page);
        expectCleanConsole(errors);
      });
    });
  }
}

test("walker stops at each option, looks, sips, walks on", async ({
  page,
}) => {
  const errors = await loadHome(page);
  await waitForWalkStage(page);
  // Visit order follows the page's top-down document order (Map Games
  // umbrella above Journal).
  const stopIds = [
    "tour-stop-difficulty",
    "map-games-card",
    "journal-card",
  ];

  // Measurement note (fix phase, 2026-10-16): the dwell samples are
  // captured by an in-page recorder armed before the stops, at the
  // moment each sip segment starts. Chasing the segment from the test
  // process cannot work on a loaded runner — earlier shapes of this test
  // sampled across CDP round-trips (the 800ms window closes mid-chase:
  // x-drift 23–44px at the v5 path's ~815px/s, phase reads landing in
  // the next beat, a card rect read after the tour auto-scrolled on).
  // Pristine main fails the same test the same way (2026-10-16 paired
  // runs). The recorder shares the page's own clock — the one the tour
  // runs on — so both samples sit inside the segment with the full
  // window as slack; an in-page probe of this build measured the
  // product directly: dwells of 780–810ms, 0px in-page drift,
  // sip-drink at every stop. Every assertion below is unchanged — same
  // 12px tolerances, same sip-drink expectation, same phase
  // confirmation, same proximity bounds.
  await page.evaluate((ids) => {
    type Rec = {
      x1?: number;
      y1?: number;
      x2?: number;
      y2?: number;
      w?: number;
      h?: number;
      armName?: string | null;
      phaseAfter?: string | null;
      stopAfter?: string | null;
      card?: { x: number; y: number; width: number; height: number } | null;
      done?: boolean;
    };
    const recs: Record<string, Rec> = {};
    (window as unknown as { __dwellRec: typeof recs }).__dwellRec = recs;
    let capturing: string | null = null;
    const tick = () => {
      const tourEl = document.querySelector('[data-testid="grandpa-tour"]');
      const walkerEl = document.querySelector(
        '[data-testid="grandpa-tour-walker"]',
      );
      if (
        tourEl &&
        walkerEl &&
        tourEl.getAttribute("data-tour-phase") === "sip"
      ) {
        const stop = tourEl.getAttribute("data-stop-index");
        if (stop !== null && capturing !== stop && !recs[stop]) {
          capturing = stop;
          const first = walkerEl.getBoundingClientRect();
          const arm = tourEl.querySelector(".mug-arm");
          const rec: Rec = {
            x1: first.x,
            y1: first.y,
            armName: arm ? getComputedStyle(arm).animationName : null,
          };
          recs[stop] = rec;
          const segStart = performance.now();
          const iv = setInterval(() => {
            if (performance.now() - segStart < 250) return;
            clearInterval(iv);
            const w2 = document.querySelector(
              '[data-testid="grandpa-tour-walker"]',
            );
            const t2 = document.querySelector('[data-testid="grandpa-tour"]');
            if (w2) {
              const r = w2.getBoundingClientRect();
              rec.x2 = r.x;
              rec.y2 = r.y;
              rec.w = r.width;
              rec.h = r.height;
            }
            rec.phaseAfter = t2?.getAttribute("data-tour-phase") ?? null;
            rec.stopAfter = t2?.getAttribute("data-stop-index") ?? null;
            // Same task, same scroll frame as sample 2: the stop card.
            const cardEl = document.querySelector(
              `[data-testid="${ids[Number(stop)] ?? ""}"]`,
            );
            const cr = cardEl?.getBoundingClientRect();
            rec.card = cr
              ? { x: cr.x, y: cr.y, width: cr.width, height: cr.height }
              : null;
            rec.done = true;
            capturing = null;
          }, 10);
        }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, stopIds);

  for (let i = 0; i < stopIds.length; i++) {
    // The walker dwells at stop i (sip phase, 0.8s). The recorder samples
    // the bounding box twice inside the sip window — the walk bob (±3px)
    // is the only expected motion — and confirms the phase is still
    // "sip", so a late sample can't mistake the next leg's first steps
    // for the dwell. The 250ms gap keeps both samples inside the 800ms
    // sip window even under load.
    await expect
      .poll(
        async () =>
          page.evaluate(
            (idx) =>
              (
                window as unknown as {
                  __dwellRec?: Record<string, { done?: boolean }>;
                }
              ).__dwellRec?.[String(idx)]?.done === true,
            i,
          ),
        { timeout: 60_000 },
      )
      .toBe(true);
    const dwell = (await page.evaluate(
      (idx) =>
        (
          window as unknown as {
            __dwellRec?: Record<
              string,
              {
                x1: number;
                y1: number;
                x2: number;
                y2: number;
                w: number;
                h: number;
                armName: string | null;
                phaseAfter: string | null;
                stopAfter: string | null;
                card: {
                  x: number;
                  y: number;
                  width: number;
                  height: number;
                } | null;
              }
            >;
          }
        ).__dwellRec?.[String(idx)],
      i,
    ))!;
    expect(dwell, "walker has a bounding box while sipping").toBeTruthy();
    expect(dwell.phaseAfter, `phase still "sip" at stop ${i}`).toBe("sip");
    expect(dwell.stopAfter, `still at stop ${i} after the dwell sample`).toBe(
      String(i),
    );
    expect(
      Math.abs(dwell.x1 - dwell.x2),
      `walker dwells at stop ${i} (x)`,
    ).toBeLessThan(12);
    // Sip beat: during the dwell the mug arm plays the deliberate
    // raise-and-hold drink, not the subtle periodic walk sip.
    expect(dwell.armName, `mug plays sip-drink at stop ${i}`).toBe("sip-drink");
    expect(
      Math.abs(dwell.y1 - dwell.y2),
      `walker dwells at stop ${i} (y)`,
    ).toBeLessThan(12);
    const box2 = { x: dwell.x2, y: dwell.y2, width: dwell.w, height: dwell.h };
    const cardBox = dwell.card;
    expect(cardBox, `stop card ${stopIds[i]} has a box`).not.toBeNull();
    const wcx = box2!.x + box2!.width / 2;
    const wcy = box2!.y + box2!.height / 2;
    expect(
      wcy,
      `walker vertically near stop ${i}`,
    ).toBeGreaterThan(cardBox!.y - 80);
    expect(wcy, `walker vertically near stop ${i}`).toBeLessThan(
      cardBox!.y + cardBox!.height + 80,
    );
    const dx = Math.max(
      cardBox!.x - wcx,
      0,
      wcx - (cardBox!.x + cardBox!.width),
    );
    expect(dx, `walker horizontally near stop ${i}`).toBeLessThan(130);
  }
  expectCleanConsole(errors);
});

test("top-up: the kettle pours and the mug fills at the pour waypoint", async ({
  page,
}) => {
  const errors = await loadHome(page);
  const tour = page.getByTestId("grandpa-tour");
  await waitForWalkStage(page);
  // Fast-forward through the stops to the pour.
  await expect(tour).toHaveAttribute("data-tour-beat", "pour", {
    timeout: 60_000,
  });
  const kettle = page.getByTestId("grandpa-tour-kettle");
  await expect
    .poll(
      async () =>
        parseFloat(await kettle.evaluate((el) => getComputedStyle(el).opacity)),
      { timeout: 5_000 },
    )
    .toBeGreaterThan(0.5);
  const stream = page.getByTestId("grandpa-tour-kettle-stream");
  await expect
    .poll(
      async () =>
        parseFloat(await stream.evaluate((el) => getComputedStyle(el).opacity)),
      { timeout: 5_000 },
    )
    .toBeGreaterThan(0.5);
  // The mug fills while the pour lands (fill group rises to translateY(0)).
  await expect
    .poll(
      async () => {
        const t = await page
          .getByTestId("grandpa-tour-mug-fill")
          .evaluate((el) => getComputedStyle(el).transform);
        if (t === "none") return 0;
        const m = t.match(/matrix\([^,]+,[^,]+,[^,]+,[^,]+,[^,]+,\s*([^)]+)\)/);
        return m ? parseFloat(m[1]) : 999;
      },
      { timeout: 5_000 },
    )
    .toBeLessThan(10);
  expectCleanConsole(errors);
});

test("settle: faint trail, Game Designer cloud copy, gate workflow", async ({
  page,
}) => {
  // Stub window.open to capture the Ko-fi call without hitting the network.
  await page.addInitScript(() => {
    (window as unknown as { __opened: unknown[] }).__opened = [];
    window.open = ((url?: string | URL, target?: string, features?: string) => {
      (window as unknown as { __opened: unknown[] }).__opened.push({
        url: String(url),
        target,
        features,
      });
      return null;
    }) as typeof window.open;
  });
  const errors = await loadHome(page);
  const scene = page.getByTestId("grandpa-scene");
  await waitForSeated(page);
  const tour = page.getByTestId("grandpa-tour");
  await expect(tour).toHaveAttribute("data-tour-stage", "settled", {
    timeout: 10_000,
  });
  // The trail fades to ~15–20% over ~2s.
  const trailOpacityNow = () =>
    page
      .getByTestId("grandpa-tour-path")
      .evaluate((el) => parseFloat(getComputedStyle(el).opacity));
  await expect
    .poll(trailOpacityNow, { timeout: 10_000 })
    .toBeLessThan(0.3);
  expect(await trailOpacityNow()).toBeGreaterThan(0.1);

  // Game Designer's kid-friendly copy.
  const bubble = page.getByTestId("grandpa-donation-bubble");
  await expect(bubble).toContainText("Grown-ups — buy me a coffee? ☕");
  await expect(bubble).toContainText("Your support keeps Meridian free for kids");

  // Tap the cloud → gate → Continue opens Ko-fi in a new tab, cloud reverts.
  await page.getByTestId("grandpa-bubble-ask").click();
  await expect(bubble).toHaveAttribute("data-cloud", "gate");
  const gate = page.getByTestId("grandpa-cloud-gate");
  await expect(gate).toBeVisible();
  await expect(gate).toContainText("You're leaving Meridian to visit Ko-fi. Ask a grown-up!");
  await page.getByTestId("grandpa-cloud-continue").click();
  // P6: Continue opens the grown-up gate. Nothing has left Meridian yet.
  expect(
    await page.evaluate(() => (window as unknown as { __opened: unknown[] }).__opened),
  ).toHaveLength(0);
  await passGrownUpGate(page);
  const opened = await page.evaluate(
    () => (window as unknown as { __opened: unknown[] }).__opened,
  );
  expect(opened).toHaveLength(1);
  const call = opened[0] as { url: string; target: string; features: string };
  expect(call.url).toBe(KOFI_URL);
  expect(call.target).toBe("_blank");
  expect(call.features).toContain("noopener");
  await expect(bubble).toHaveAttribute("data-cloud", "ask");

  // Tap grandpa → gate → Cancel reverts without opening anything.
  await page.getByTestId("grandpa-walker").dispatchEvent("click");
  await expect(bubble).toHaveAttribute("data-cloud", "gate");
  await page.getByTestId("grandpa-cloud-cancel").click();
  await expect(bubble).toHaveAttribute("data-cloud", "ask");

  // Esc reverts too.
  await page.getByTestId("grandpa-bubble-ask").click();
  await expect(bubble).toHaveAttribute("data-cloud", "gate");
  await page.keyboard.press("Escape");
  await expect(bubble).toHaveAttribute("data-cloud", "ask");
  expect(page.url()).toBe(APP);
  expectCleanConsole(errors);
});

test("tour: cloud visible from the first beat, walker not a tap target mid-walk", async ({
  page,
}) => {
  const errors = await loadHome(page);
  // Fix 3's sip watcher arms NOW, before the Fix 1/2 checks consume the
  // early tour: it records the mug arm's animation duration the first
  // time the tour dwells (see the Fix 3 note below).
  const sipDurPromise = page.evaluate(
    () =>
      new Promise<string | null>((resolve) => {
        const t0 = performance.now();
        const tick = () => {
          const tourEl = document.querySelector('[data-testid="grandpa-tour"]');
          if (tourEl?.getAttribute("data-tour-phase") === "sip") {
            const arm = tourEl.querySelector(".mug-arm");
            resolve(arm ? getComputedStyle(arm).animationDuration : null);
            return;
          }
          if (performance.now() - t0 > 45_000) return resolve(null);
          setTimeout(tick, 10);
        };
        tick();
      }),
  );
  const scene = page.getByTestId("grandpa-scene");
  await expect(scene).toHaveAttribute("data-mode", "tour", { timeout: 30_000 });
  // Fix 1: the ask is visible DURING the walk, not only once seated.
  const bubble = page.getByTestId("grandpa-donation-bubble");
  await expect(bubble).toContainText("Grown-ups — buy me a coffee? ☕");
  const vis = await bubble.evaluate((el) => {
    const s = getComputedStyle(el);
    return { opacity: parseFloat(s.opacity), visibility: s.visibility };
  });
  expect(vis.opacity, "cloud fully opaque mid-walk").toBeGreaterThan(0.9);
  expect(vis.visibility, "cloud not visibility-hidden mid-walk").toBe("visible");
  // Fix 1: the cloud sits fully on-screen next to the parked walker —
  // a centered bubble hung ~46px off the viewport at 390px wide.
  const bbox = await bubble.boundingBox();
  expect(bbox, "cloud has a bounding box").not.toBeNull();
  const vp = page.viewportSize()!;
  expect(bbox!.x, "cloud left edge on-screen").toBeGreaterThanOrEqual(-2);
  expect(
    bbox!.x + bbox!.width,
    "cloud right edge on-screen",
  ).toBeLessThanOrEqual(vp.width + 2);
  // Fix 2: the parked strip walker is not interactive mid-walk — no role,
  // no tabindex, no pointer-events, so a tap can never open a hidden
  // dialog or steal focus. The cloud's own ask button stays the gate entry.
  const walker = page.getByTestId("grandpa-walker");
  await expect(walker).not.toHaveAttribute("role", "button");
  await expect(walker).not.toHaveAttribute("tabindex", "0");
  const pe = await walker.evaluate((el) => getComputedStyle(el).pointerEvents);
  expect(pe, "walker lets taps pass through mid-walk").toBe("none");
  await expect(page.getByTestId("grandpa-bubble-ask")).toBeVisible();
  // Fix 3: the sip keyframes are synced to the 800ms dwell — no mid-drink snap.
  // Measurement note (fix phase, 2026-10-16): the duration is read by the
  // in-page watcher armed at the top of this test. Previously an
  // attribute poll and a separate evaluate were two CDP round-trips;
  // under load the read landed after the 800ms dwell ended and reported
  // the 2.4s walk-cycle duration instead (seen on this branch's runs;
  // the in-page probe shows 0.8s at every stop). The watcher re-queries
  // the tour element every tick (a captured node reference goes stale
  // when React re-renders the layer — fix-run 1 read null that way).
  // Assertion unchanged.
  const sipDur = await sipDurPromise;
  expect(sipDur, "sip-drink matches TOUR_SIP_MS").toBe("0.8s");
  expectCleanConsole(errors);
});

test("skip tour: button settles the tour immediately", async ({ page }) => {
  const errors = await loadHome(page);
  await waitForWalkStage(page);
  const skip = page.getByTestId("tour-skip");
  await expect(skip).toBeVisible();
  // ≥44px tap target, the one interactive element in the tour plane.
  const box = await skip.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.height).toBeGreaterThanOrEqual(44);
  expect(box!.width).toBeGreaterThanOrEqual(44);
  await skip.click();
  // Same end-state as a completed walk: seated finale, faint trail, the
  // parent-directed ask per normal session logic.
  await waitForSeated(page);
  await expect(page.getByTestId("grandpa-tour")).toHaveAttribute(
    "data-tour-stage",
    "settled",
    { timeout: 10_000 },
  );
  await expect(page.getByTestId("grandpa-donation-bubble")).toContainText(
    "Grown-ups — buy me a coffee? ☕",
  );
  expectCleanConsole(errors);
});

test("skip tour never covers the hamburger: menu tap works with tour visible", async ({ page }) => {
  // A returning player who already handled every first-run ask: the
  // tutorial invite, the age ask and the read-aloud ask are not part of
  // this geometry, and their buttons are interactives the tour
  // measurement must clear. Seeding tutorialSeen alone (cure attempt 1)
  // unmasked the read-aloud modal in CI — screenshot showed it covering
  // the page while the tour stepped down to seated. Seed the full
  // returning-player state (the same bytes dismissing each ask writes),
  // and clear the once-per-session / once-per-day tour flags so this
  // mount is the session's walk even if the page reloads once.
  await page.addInitScript(() => {
    localStorage.setItem("meridian.tutorialSeen", "1");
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
    localStorage.removeItem("meridian.grandpaTour.lastDate");
    sessionStorage.removeItem("meridian.grandpa.walkedSession");
  });
  const errors = await loadHome(page);
  try {
    await waitForWalkStage(page);
  } catch {
    // The tour steps down silently when its geometry refuses the layout;
    // name the measured reason instead of a bare element-not-found.
    const diag = await page.evaluate(() => {
      const rect = (el: Element | null) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return {
          left: Math.round(r.left),
          top: Math.round(r.top + window.scrollY),
          right: Math.round(r.right),
          bottom: Math.round(r.bottom + window.scrollY),
        };
      };
      const main = document.querySelector("main.home-v5");
      const crowding: string[] = [];
      main
        ?.querySelectorAll('button, a[href], input, select, textarea, [role="button"]')
        .forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.width <= 0 || r.height <= 0) return;
          // Gutter runs at x=14 and x=width-14 need 16px clearance.
          if (r.left < 30 || r.right > window.innerWidth - 30) {
            crowding.push(
              `${el.tagName.toLowerCase()}[${el.getAttribute("data-testid") ?? el.getAttribute("aria-label") ?? el.textContent?.trim().slice(0, 24)}] ${Math.round(r.left)}..${Math.round(r.right)} @${Math.round(r.top + window.scrollY)}`,
            );
          }
        });
      return {
        mode: document
          .querySelector('[data-testid="grandpa-scene"]')
          ?.getAttribute("data-mode"),
        stage: document
          .querySelector('[data-testid="grandpa-tour"]')
          ?.getAttribute("data-tour-stage"),
        reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
        walkedSession: sessionStorage.getItem("meridian.grandpa.walkedSession"),
        tourLastDate: localStorage.getItem("meridian.grandpaTour.lastDate"),
        modal: document
          .querySelector('[role="dialog"], [aria-modal="true"]')
          ?.textContent?.trim()
          .slice(0, 80),
        difficulty: rect(document.querySelector('[data-testid="tour-stop-difficulty"]')),
        mapgames: rect(document.querySelector('[data-testid="map-games-card"]')),
        journal: rect(document.querySelector('[data-testid="journal-card"]')),
        scene: rect(document.querySelector('[data-testid="grandpa-scene"]')),
        walker: rect(document.querySelector('[data-testid="grandpa-walker"]')),
        crowding,
      };
    });
    throw new Error(
      `tour never reached walk stage; measured: ${JSON.stringify(diag)}`,
    );
  }
  const skip = page.getByTestId("tour-skip");
  await expect(skip).toBeVisible();
  const menu = page.getByRole("button", { name: "Open menu" });
  await expect(menu).toBeVisible();
  const [skipBox, menuBox] = await Promise.all([skip.boundingBox(), menu.boundingBox()]);
  expect(skipBox).not.toBeNull();
  expect(menuBox).not.toBeNull();
  const overlap =
    skipBox!.x < menuBox!.x + menuBox!.width &&
    skipBox!.x + skipBox!.width > menuBox!.x &&
    skipBox!.y < menuBox!.y + menuBox!.height &&
    skipBox!.y + skipBox!.height > menuBox!.y;
  expect(overlap, "Skip tour must not overlap the hamburger").toBe(false);
  // The tap at the hamburger centre must land on the hamburger itself.
  const hit = await page.evaluate(({ x, y }) => {
    const el = document.elementFromPoint(x, y);
    return el?.closest("button")?.getAttribute("aria-label") ?? el?.textContent ?? "";
  }, { x: menuBox!.x + menuBox!.width / 2, y: menuBox!.y + menuBox!.height / 2 });
  expect(hit).toContain("Open menu");
  await menu.click();
  await expect(page.getByRole("button", { name: /PLAY/ }).first()).toBeVisible();
  expectCleanConsole(errors);
});

test("manual scroll opts out of auto-scroll; the walk continues", async ({
  page,
}) => {
  const errors = await loadHome(page);
  await waitForWalkStage(page);
  const tour = page.getByTestId("grandpa-tour");
  // Fresh load starts at top → the snap posture.
  await expect(tour).toHaveAttribute("data-tour-scroll", "snap", {
    timeout: 10_000,
  });
  // A real user scroll gesture opts out of all further auto-scroll.
  await page.mouse.wheel(0, 600);
  await expect(tour).toHaveAttribute("data-tour-scroll", "optout", {
    timeout: 10_000,
  });
  // The walk itself continues — only the camera yields to the player.
  await expect(tour).toHaveAttribute("data-tour-stage", "walk", {
    timeout: 5_000,
  });
  expectCleanConsole(errors);
});

test("no snap-to-top when the user already scrolled", async ({ page }) => {
  const errors = await loadHome(page);
  // Programmatic pre-scroll: does NOT trip the wheel/touchmove opt-out,
  // isolating the snap decision itself.
  await page.evaluate(() => window.scrollTo(0, 500));
  await waitForWalkStage(page);
  const tour = page.getByTestId("grandpa-tour");
  await expect(tour).toHaveAttribute("data-tour-scroll", "nosnap", {
    timeout: 10_000,
  });
  expectCleanConsole(errors);
});

test("origin caption appears, then fades with the tour", async ({ page }) => {
  const errors = await loadHome(page);
  await waitForWalkStage(page);
  const caption = page.getByTestId("tour-caption");
  await expect(caption).toContainText("Grandpa's rounds");
  await waitForSeated(page);
  // Faded out once settled. (Playwright's toBeHidden ignores opacity, so
  // assert computed style directly — poll because the fade is a 0.5s
  // transition.)
  const captionOpacity = () =>
    caption.evaluate((el) => parseFloat(getComputedStyle(el).opacity));
  await expect.poll(captionOpacity, { timeout: 10_000 }).toBeLessThan(0.1);
  expectCleanConsole(errors);
});

test("once per day: seeded date → seated immediately, no replay", async ({
  page,
}) => {
  const key = todayKey();
  await page.addInitScript(
    ({ k, v }: { k: string; v: string }) => localStorage.setItem(k, v),
    { k: TOUR_DATE_KEY, v: key },
  );
  const errors = await loadHome(page);
  const scene = page.getByTestId("grandpa-scene");
  // No 20s walk: seated within seconds.
  await expect(scene).toHaveAttribute("data-beat", "seated", {
    timeout: 10_000,
  });
  // The tour never walked: no walker, no sip stops observed.
  await expect(page.getByTestId("grandpa-tour-walker")).toHaveCount(0);
  await expect(page.getByTestId("grandpa-tour")).toHaveAttribute(
    "data-tour-phase",
    "walk",
    { timeout: 15_000 },
  );
  expectCleanConsole(errors);
});

test("persistent fixture: reload KEEPS the cloud (owner 2026-10-10)", async ({
  page,
}) => {
  // Owner ruling 2026-10-10: the cloud is a persistent fixture, no longer
  // once-per-session. A same-session reload (same calendar day, seeded as a
  // return visit) keeps grandpa seated AND the ask still renders — the
  // inverse of the old session-gate behavior.
  await page.addInitScript(
    ({ sessionKey, dateKey, dateVal }: { sessionKey: string; dateKey: string; dateVal: string }) => {
      // Legacy flag a previous visit would have written under the old
      // session gate — the new code must ignore it.
      sessionStorage.setItem(sessionKey, "1");
      localStorage.setItem(dateKey, dateVal);
    },
    { sessionKey: "meridian.grandpaTour.askShown", dateKey: TOUR_DATE_KEY, dateVal: todayKey() },
  );
  const errors = await loadHome(page);
  const scene = page.getByTestId("grandpa-scene");
  await expect(scene).toHaveAttribute("data-beat", "seated", {
    timeout: 10_000,
  });
  // Return visit: the cloud is still there, ask copy intact.
  const bubble = page.getByTestId("grandpa-donation-bubble");
  await expect(bubble).toHaveCount(1);
  await expect(bubble).toContainText("Grown-ups — buy me a coffee? ☕");
  expectCleanConsole(errors);
});

test.describe("reduced motion", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
    hasTouch: true,
    isMobile: true,
  });

  test("static seated scene: no trail, no walker", async ({ page }) => {
    const errors = await loadHome(page);
    const scene = page.getByTestId("grandpa-scene");
    await expect(scene).toHaveAttribute("data-beat", "seated", {
      timeout: 10_000,
    });
    // No tour layer at all — a static trail would imply motion.
    await expect(page.getByTestId("grandpa-tour")).toHaveCount(0);
    await expect(page.getByTestId("grandpa-tour-path")).toHaveCount(0);
    await expect(page.getByTestId("grandpa-tour-walker")).toHaveCount(0);
    // The seated finale + CTA are statically present.
    const seatedOpacity = await page
      .locator(".pose-seated")
      .evaluate((el) => getComputedStyle(el).opacity);
    expect(parseFloat(seatedOpacity)).toBeGreaterThan(0.9);
    const bubble = page.getByTestId("grandpa-donation-bubble");
    await expect(bubble).toContainText("Grown-ups — buy me a coffee? ☕");
    expectCleanConsole(errors);
  });
});

test("Comet plush sits static on the bench; ask copy unchanged", async ({
  page,
}) => {
  // Veeresh 2026-10-07: a static Comet plush on the bench's right end —
  // set dressing, zero animation.
  const key = todayKey();
  await page.addInitScript(
    ({ k, v }: { k: string; v: string }) => localStorage.setItem(k, v),
    { k: TOUR_DATE_KEY, v: key },
  );
  const errors = await loadHome(page);
  const scene = page.getByTestId("grandpa-scene");
  // No 20s walk: seated within seconds.
  await expect(scene).toHaveAttribute("data-beat", "seated", {
    timeout: 10_000,
  });
  // The park vignette fades in when he sits down — wait it out.
  await expect
    .poll(
      async () =>
        parseFloat(
          await page
            .getByTestId("grandpa-park")
            .evaluate((el) => getComputedStyle(el).opacity),
        ),
      { timeout: 5_000 },
    )
    .toBeGreaterThan(0.9);
  // The plush is present when seated.
  const plush = page.getByTestId("grandpa-comet-plush");
  await expect(plush).toHaveCount(1);
  const box = await plush.boundingBox();
  expect(box, "plush has a bounding box").not.toBeNull();
  expect(box!.width).toBeGreaterThan(0);
  expect(box!.height).toBeGreaterThan(0);
  // Static: no CSS animation on the plush itself.
  const animName = await plush.evaluate(
    (el) => getComputedStyle(el).animationName,
  );
  expect(animName, "plush has no CSS animation").toBe("none");
  // The Game Designer's ask copy is unchanged.
  const bubble = page.getByTestId("grandpa-donation-bubble");
  await expect(bubble).toContainText("Grown-ups — buy me a coffee? ☕");
  await expect(bubble).toContainText("Your support keeps Meridian free for kids");
  expectCleanConsole(errors);
});

test("offline hides grandpa entirely", async ({ page, context }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console.error: ${m.text()}`);
  });
  await context.setOffline(true);
  await page.goto(APP);
  await page.waitForTimeout(3000);
  await expect(page.getByTestId("grandpa-scene")).toHaveCount(0);
  await expect(page.getByTestId("grandpa-tour")).toHaveCount(0);
  await context.setOffline(false);
  const relevant = errors.filter(
    (e) =>
      !e.includes("ERR_INTERNET_DISCONNECTED") &&
      !e.includes("Minified React error #418"),
  );
  expect(relevant, `unexpected errors: ${JSON.stringify(relevant)}`).toEqual([]);
});
