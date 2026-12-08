/**
 * Issue #333, the boundary-band arrival order.
 *
 * The region index and the territory preload already share one
 * countries conversion (atlas-geometry-once / atlas-geometry-share).
 * The boundary bands paint in the map's load handler and on zoom —
 * they must share that same conversion too, not walk the countries
 * (or states) arcs again and retain a second polygon copy.
 *
 * The count that matters is retained copies: the shared collection
 * plus every distinct FeatureCollection the band paint hands to the
 * map. On the un-fixed tree the countries band retains a second copy
 * (this test fails); after the fix there is exactly one.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { preloadTerritory, territoryAt } from "../game/territory.ts";
import {
  atlasCountryConversionRuns,
  atlasStateConversionRuns,
  cachedCountriesAtlas,
} from "../lib/atlas-geometry.ts";
import { paintBoundaryBand } from "./boundary-bands.ts";
import { buildRegionIndex, lookupRegion } from "./region-index.ts";

function createMockMap() {
  const layers = new Map<string, unknown>();
  const sources = new Map<string, { data: unknown }>();
  return {
    layers,
    sources,
    getLayer: (id: string) => layers.get(id),
    getSource: (id: string) => sources.get(id),
    addSource: (id: string, spec: { data: unknown }) => {
      sources.set(id, spec);
    },
    addLayer: (spec: { id: string }) => {
      layers.set(spec.id, spec);
    },
    removeLayer: (id: string) => {
      layers.delete(id);
    },
    removeSource: (id: string) => {
      sources.delete(id);
    },
  };
}

async function paintAndWaitForSource(
  map: ReturnType<typeof createMockMap>,
  band: "countries" | "admin1",
  sourceId: string,
): Promise<{ data: unknown }> {
  paintBoundaryBand(map as never, band);
  for (let i = 0; i < 100; i += 1) {
    const source = map.sources.get(sourceId);
    if (source) return source;
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  throw new Error(`source ${sourceId} never painted`);
}

test("boundary bands share the one countries and states conversion", async () => {
  // Boot path first: region index (map construction) + territory preload.
  const index = buildRegionIndex();
  await preloadTerritory();
  assert.equal(atlasCountryConversionRuns(), 1);
  assert.equal(atlasStateConversionRuns(), 1);

  const shared = cachedCountriesAtlas();
  assert.ok(shared);

  // Countries band: the map must receive the shared collection itself,
  // not a second retained conversion of the same atlas.
  const map = createMockMap();
  const countriesSource = await paintAndWaitForSource(map, "countries", "boundary-src-countries");
  const retainedCountryCopies = countriesSource.data === shared ? 1 : 2;
  assert.equal(
    retainedCountryCopies,
    1,
    "the countries band must retain the shared conversion, not a second copy",
  );
  assert.equal(atlasCountryConversionRuns(), 1);

  const france = lookupRegion(index, "France");
  assert.ok(france);
  const bandFrance = (countriesSource.data as typeof shared).features.find(
    (item) => item.properties?.name === "France",
  );
  assert.equal(bandFrance?.geometry?.coordinates, france.polygonCoords.coordinates);

  // Admin-1 band: the merged source's US features are shallow copies
  // (iso_a2 tagging), but their geometry must be the shared states
  // conversion's geometry — the region DTO for Georgia carries the
  // same coordinates array by reference.
  const adminMap = createMockMap();
  const adminSource = await paintAndWaitForSource(adminMap, "admin1", "boundary-src-admin1");
  assert.equal(atlasStateConversionRuns(), 1, "the admin-1 band must not convert states again");
  const georgia = lookupRegion(index, "Georgia");
  assert.equal(georgia?.id, "13");
  const merged = adminSource.data as {
    features: { id?: string | number; geometry?: { coordinates?: unknown } }[];
  };
  const bandGeorgia = merged.features.find((item) => String(item.id) === "13");
  assert.ok(bandGeorgia);
  assert.equal(
    bandGeorgia.geometry?.coordinates,
    georgia.polygonCoords.coordinates,
    "the admin-1 band must retain the shared states polygons, not a second copy",
  );

  // Hyderabad gate: the shared polygons still resolve the point.
  assert.equal(territoryAt([78.4867, 17.385])?.name, "India");
});
