/**
 * admin1.ts — the admin-1 (state/province) boundary data: lazy loaders
 * plus the synchronous lookup, on their own leaf.
 *
 * Why a leaf (TD-06.17b, issue #621): the run controller — first-load
 * code — starts these loads when a run opens, but the module that used
 * to hold them (reverse-geocode.ts) also reads the lazy territory data,
 * so importing the preloaders dragged the territory chunk into the
 * entry preload set. Everything here loads its JSON only through
 * dynamic import() and never touches territory.ts; reverse-geocode.ts
 * imports `admin1At` from here and re-exports the loaders, so existing
 * importers keep working.
 *
 * The data sources and the fail-closed contract are unchanged from
 * reverse-geocode.ts (see its header): caches populate ONLY through
 * the preloaders, readers treat "not loaded" as "admin1 unknown", and
 * failed loads evict so the next preload retries.
 */
import { geoBounds, geoContains } from "d3-geo";
import { feature } from "topojson-client";
import type { LonLat } from "./types.ts";

/**
 * Slim admin-1 feature shape shared by all three sources:
 * - us-atlas: bbox computed at load (geoBounds); name at properties.name.
 * - ne-50m-admin-1.json: GeoJSON-native top-level bbox.
 * - admin1/<iso2>.json chunks: bbox inside properties (TopoJSON-safe).
 */
export type Admin1Feature = {
  properties?: { name?: string | null; iso_a2?: string; bbox?: BBox };
  bbox?: BBox;
  type: "Feature";
  geometry: unknown;
};

/** [west, south, east, north] in degrees. */
type BBox = [number, number, number, number];

// --- Lazy admin-1 caches ----------------------------------------------
//
// Populated ONLY by preloadAdmin1Boundaries() / preloadAdmin1ForCountry().
// resolvePin reads them synchronously and treats "not loaded" as "admin1
// unknown" — it never starts a load itself.

let usStatesCache: Admin1Feature[] | null = null;
let neAdmin1Cache: Admin1Feature[] | null = null;
let usStatesPromise: Promise<Admin1Feature[]> | null = null;
let neAdmin1Promise: Promise<Admin1Feature[]> | null = null;
let preloadPromise: Promise<void> | null = null;

/** Helper (see territoryConversionRuns precedent): how many times
 * the admin-1 loads have started. Must stay 1 per source no matter how many
 * times preloadAdmin1Boundaries() is called. */
let usLoadRuns = 0;
let neLoadRuns = 0;
export function admin1LoadRuns(): { us: number; ne: number } {
  return { us: usLoadRuns, ne: neLoadRuns };
}

function getUsStates(): Promise<Admin1Feature[]> {
  if (!usStatesPromise) {
    usLoadRuns += 1;
    usStatesPromise = import("us-atlas/states-10m.json", { with: { type: "json" } }).then(
      (mod) => {
        const topo = mod.default as unknown as { objects: { states: unknown } };
        const feats = (
          feature(topo, topo.objects.states) as unknown as {
            features: Admin1Feature[];
          }
        ).features;
        // us-atlas carries no per-feature bbox — compute once at load so
        // admin1At's bbox pre-filter applies uniformly to every source.
        for (const f of feats) {
          const [[w, s], [e, n]] = geoBounds(f as never);
          f.bbox = [w, s, e, n];
        }
        return feats;
      },
    );
  }
  return usStatesPromise;
}

function getNeAdmin1(): Promise<Admin1Feature[]> {
  if (!neAdmin1Promise) {
    neLoadRuns += 1;
    neAdmin1Promise = import("./data/ne-50m-admin-1.json", {
      with: { type: "json" },
    }).then((mod) => (mod.default as unknown as { features: Admin1Feature[] }).features);
  }
  return neAdmin1Promise;
}

/**
 * Idempotent: starts the admin-1 loads on the first call and reuses the
 * settled promise afterwards (no double parse). The app fire-and-forgets
 * this once per session; tests await it before calling resolvePin.
 *
 * A failed load never rejects: resolvePin degrades gracefully to
 * country-only results, and the next preload call retries.
 */
export function preloadAdmin1Boundaries(): Promise<void> {
  if (!preloadPromise) {
    preloadPromise = Promise.all([getUsStates(), getNeAdmin1()])
      .then(([usStates, neAdmin1]) => {
        usStatesCache = usStates;
        neAdmin1Cache = neAdmin1;
      })
      .catch(() => {
        // Degrade to country-only; reset so a later call retries.
        preloadPromise = null;
        usStatesPromise = null;
        neAdmin1Promise = null;
      });
  }
  return preloadPromise;
}

// --- Per-country admin-1 chunks (narrow scope: EG/FR/DE/IT/JP/MX/GB) -------
//
// Mirrors loadRegionChunk (generated-places.ts): fail-closed per-country
// cache, failed loads evicted so the next call retries. resolvePin scans
// every loaded chunk; chunks never loaded (or failed) simply contribute
// nothing — the PR #58 nearestPoolPlace fallback stays the honesty layer.

/** ISO2 codes with a vendored admin1 chunk (lowercase, matches filenames). */
const ADMIN1_CHUNK_ISO2 = ["eg", "fr", "de", "it", "jp", "mx", "gb"] as const;
export type Admin1ChunkIso2 = (typeof ADMIN1_CHUNK_ISO2)[number];

/** Country-edition regionId → chunk iso2. Null for editions without a chunk. */
export function admin1ChunkIso2ForRegion(regionId: string): Admin1ChunkIso2 | null {
  switch (regionId) {
    case "egypt":
      return "eg";
    case "france":
      return "fr";
    case "germany":
      return "de";
    case "italy":
      return "it";
    case "japan":
      return "jp";
    case "mexico":
      return "mx";
    case "united-kingdom":
      return "gb";
    default:
      return null;
  }
}

const admin1ChunkCache = new Map<string, Promise<Admin1Feature[]>>();
const admin1ChunkFeatures = new Map<string, Admin1Feature[]>();
const admin1ChunkLoadRuns = new Map<string, number>();

/** Helper: per-chunk load counts (mirrors admin1LoadRuns). */
export function admin1ChunkLoadCounts(): Record<string, number> {
  return Object.fromEntries(admin1ChunkLoadRuns);
}

/** Helper: drop cached chunks so tests can observe fresh loads. */
export function clearAdmin1ChunkCache(): void {
  admin1ChunkCache.clear();
  admin1ChunkFeatures.clear();
}

/**
 * Loads one country's admin-1 chunk (TopoJSON → features with
 * properties.bbox). Idempotent per country; never throws.
 *
 * Fail-closed: unknown iso2 resolves null with no fetch attempted; a
 * failed fetch evicts the cache entry (next call retries) and resolves
 * null. Callers must treat null as "admin1 unknown for this country".
 */
export function preloadAdmin1ForCountry(iso2: string): Promise<Admin1Feature[] | null> {
  const code = iso2.trim().toLowerCase();
  if (!(ADMIN1_CHUNK_ISO2 as readonly string[]).includes(code)) {
    return Promise.resolve(null);
  }
  let pending = admin1ChunkCache.get(code);
  if (!pending) {
    admin1ChunkLoadRuns.set(code, (admin1ChunkLoadRuns.get(code) ?? 0) + 1);
    pending = import(`../map/data/admin1/${code}.json`, { with: { type: "json" } })
      .then((mod) => {
        const topo = mod.default as unknown as { objects: { admin1: unknown } };
        const feats = (
          feature(topo, topo.objects.admin1) as unknown as { features: Admin1Feature[] }
        ).features;
        admin1ChunkFeatures.set(code, feats);
        return feats;
      })
      .catch((err: unknown) => {
        // Retry eviction (loadRegionChunk precedent): a failed load must
        // not poison the cache.
        admin1ChunkCache.delete(code);
        admin1ChunkFeatures.delete(code);
        throw err;
      });
    admin1ChunkCache.set(code, pending);
  }
  return pending.catch(() => null);
}

/** bbox for the pre-filter: GeoJSON-native or TopoJSON-properties form. */
function featureBbox(f: Admin1Feature): BBox | null {
  return f.bbox ?? f.properties?.bbox ?? null;
}

export function admin1At(point: LonLat): string | null {
  const [lon, lat] = point;
  const lists: (Admin1Feature[] | null)[] = [usStatesCache, neAdmin1Cache];
  for (const chunk of admin1ChunkFeatures.values()) lists.push(chunk);
  for (const list of lists) {
    if (!list) continue;
    for (const item of list) {
      // Bbox pre-filter before the expensive geoContains: every source
      // carries a bbox (native, in-properties, or computed at load).
      // A missing bbox degrades to the plain scan — never to a wrong answer.
      const b = featureBbox(item);
      if (b && (lon < b[0] || lon > b[2] || lat < b[1] || lat > b[3])) continue;
      if (geoContains(item as never, point)) {
        // name can be null in the source (one MX feature) → fail closed
        // to country-only rather than naming the pin wrong.
        return item.properties?.name ?? null;
      }
    }
  }
  return null;
}

