import { test, expect } from "playwright/test";
import { serveBuiltArtifact, seedAgeBand } from "./helpers";
import {
  fulfillFlagsOn,
  installDetectiveRecorder,
  openSeamCase,
  waitForSearchIdle,
} from "./detective-u10";

/**
 * FW-09.15 — ring label beside its ✕, far-ring words, one world.
 *
 * Owner screenshot 2026-12-17: a 12,788 km miss drew its "7,946 mi"
 * label over the US west coast while the ✕ sat over Arabia, and the
 * world duplicated at both edges (Australia ×2, Arctic ×3). Negative
 * list pinned here, played at 390px with a real far guess:
 * - NEVER a distance label farther than 2,500 km from its ✕.
 * - NEVER a far miss (> quarter of the planet) without kid-words
 *   far-side copy visible under the map.
 * - NEVER more than one world on screen: zoom-out spam stops at the
 *   one-world floor, visible longitude span stays ≤ 360°.
 * - NEVER the far ring clipped by the clamp: ring features still
 *   render after clamping (renderWorldCopies stays on for the
 *   unwrapped longitudes).
 */

test.setTimeout(300_000);

const CASE = 5; // Beersheba, Israel — core deck seam case.

test.beforeEach(async ({ context }) => {
  await serveBuiltArtifact(context);
  await seedAgeBand(context);
});

test("far guess: label beside its X, far words shown, world never duplicates", async ({
  page,
  context,
}) => {
  await installDetectiveRecorder(context, 3);
  await fulfillFlagsOn(context);
  await openSeamCase(page, CASE);
  await waitForSearchIdle(page);

  // Far wrong guess via the real search: Honolulu is >12,000 km from
  // Beersheba — past the quarter-planet far-ring threshold.
  const box = page.getByRole("combobox", { name: "Search the map" });
  await box.click();
  await box.fill("Honolulu");
  const option = page.locator('li[role="option"]').first();
  await expect(option).toBeVisible({ timeout: 30_000 });
  await option.click();
  await expect(page.getByRole("dialog")).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "Guess this place" }).click();

  // Far-ring kid words visible under the map (not screen-reader only).
  await expect(page.getByTestId("far-ring-words")).toBeVisible({ timeout: 15_000 });
  await expect(page.getByTestId("far-ring-words")).toContainText("far side of the world");

  // Pull the camera back to the one-world view first: querySourceFeatures
  // only sees loaded tiles, and the search left the camera zoomed in on
  // Honolulu with the far ring's tiles unloaded.
  await page.evaluate(() => {
    const el = document.querySelector('[data-testid="loop-map"]') as unknown as {
      __loopMap: {
        getMinZoom(): number;
        jumpTo(o: unknown): void;
      };
    };
    el.__loopMap.jumpTo({ center: [0, 20], zoom: el.__loopMap.getMinZoom() });
  });

  // Geometry from the live map: label-to-✕ distance, ring presence,
  // and the zoom-out floor.
  const geo = await page.waitForFunction(() => {
    const el = document.querySelector('[data-testid="loop-map"]') as unknown as {
      __loopMap?: {
        querySourceFeatures(id: string): Array<{
          properties: Record<string, unknown>;
          geometry: { type: string; coordinates: unknown };
        }>;
        getMinZoom(): number;
        getZoom(): number;
        zoomTo(z: number): void;
        getBounds(): { getWest(): number; getEast(): number };
        getContainer(): { clientWidth: number; clientHeight: number };
      };
    };
    const map = el.__loopMap;
    if (!map) return null;
    const ringFeats = map.querySourceFeatures("loop-rings");
    const label = ringFeats.find((f) => f.properties.kind === "ring-label");
    const ring = ringFeats.find((f) => f.geometry.type === "Polygon");
    const marks = map.querySourceFeatures("loop-marks");
    const x = marks.find((f) => f.properties.kind === "x");
    if (!label || !ring || !x) return null;
    const [labelLon, labelLat] = label.geometry.coordinates as [number, number];
    const [xLon, xLat] = x.geometry.coordinates as [number, number];
    const rad = Math.PI / 180;
    const dLat = (labelLat - xLat) * rad;
    const dLon = (labelLon - xLon) * rad;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(xLat * rad) * Math.cos(labelLat * rad) * Math.sin(dLon / 2) ** 2;
    const labelFromXKm = 2 * 6371 * Math.asin(Math.sqrt(a));
    // Zoom-out spam: ask for zoom 0, the floor must refuse.
    map.zoomTo(0);
    const bounds = map.getBounds();
    return {
      labelFromXKm,
      ringVertices: (ring.geometry.coordinates as number[][][])[0]!.length,
      minZoom: map.getMinZoom(),
      zoomAfterSpam: map.getZoom(),
      lonSpan: bounds.getEast() - bounds.getWest(),
      containerW: map.getContainer().clientWidth,
      containerH: map.getContainer().clientHeight,
    };
  });
  const g = await geo.jsonValue();
  expect(g, "ring geometry readable from live map").not.toBeNull();
  expect(g!.labelFromXKm, "label beside its X, never half a planet away").toBeLessThanOrEqual(2505);
  expect(g!.ringVertices, "far ring still drawn under the clamp").toBeGreaterThan(10);
  const fillZoom = Math.log2(Math.max(g!.containerW, g!.containerH) / 512);
  expect(g!.minZoom, "zoom-out floor is the one-world fill zoom").toBeCloseTo(fillZoom, 5);
  expect(g!.zoomAfterSpam, "zoom-out spam stops at the floor").toBeGreaterThanOrEqual(fillZoom - 0.001);
  expect(g!.lonSpan, "never more than one world wide").toBeLessThanOrEqual(360.5);
});
