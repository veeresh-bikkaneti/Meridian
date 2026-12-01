/**
 * reverse-geocode.ts — names the places behind the reveal pins.
 *
 * On a wrong-answer reveal, the card names BOTH locations ("Your pin:
 * Nebraska · True spot: District of Columbia") so the player learns
 * where their guess actually landed, not just how far off it was.
 *
 * Data sources:
 * - Country: the vendored `territoryAt()` lookup (world-atlas 50m).
 * - Admin-1, United States: `us-atlas/states-10m.json` (TopoJSON, 56
 *   geometries incl. DC and the territories; display name at
 *   `geometry.properties.name`).
 * - Admin-1, AU/BR/CA/CN/IN: `src/map/data/ne-50m-admin-1.json`
 *   (GeoJSON, 116 features; slim schema {name, iso_a2}, per-feature bbox;
 *   display name at `properties.name`).
 * - Admin-1, EG/FR/DE/IT/JP/MX/GB: `src/map/data/admin1/<iso2>.json`
 *   (TopoJSON, built by scripts/build-admin1.mjs from NE 10m, public
 *   domain; slim properties {name, iso_a2, bbox}; display name at
 *   `properties.name`). Loaded per country via preloadAdmin1ForCountry().
 *
 * The admin-1 JSONs are large enough to matter at boot, so they load ONLY
 * via dynamic `import()` inside `preloadAdmin1Boundaries()` /
 * `preloadAdmin1ForCountry()` — never at module top level (the Safari
 * jetsam lesson from territory.ts applies here too). `resolvePin` never
 * triggers loading: if the caches aren't populated it returns a
 * country-only result, and it never throws. The country source follows
 * the same rule since F2b: `territoryAt` (territory.ts) is null until
 * `preloadTerritory()` lands, so before that preload `resolvePin`
 * returns null outright — still fail-closed, still never throwing.
 */
import { territoryAt } from "./territory-preload.ts";
import { admin1At } from "./admin1.ts";
import { countryNameForIso2, countryNameForRegionId } from "./question-label.ts";
import type { LonLat } from "./types.ts";

// The admin-1 loaders and caches moved to admin1.ts (TD-06.17b) so the
// first-load run controller can start them without importing this
// module — and the territory data behind it. Re-exported here so every
// existing importer keeps working; new first-load code imports the
// leaf directly.
export {
  admin1ChunkIso2ForRegion,
  admin1ChunkLoadCounts,
  admin1LoadRuns,
  clearAdmin1ChunkCache,
  preloadAdmin1Boundaries,
  preloadAdmin1ForCountry,
  type Admin1ChunkIso2,
  type Admin1Feature,
} from "./admin1.ts";

export type ResolvedPin = { admin1: string | null; country: string | null };

/**
 * Resolve a pin to its admin-1 region and country. Synchronous and NEVER
 * throws: returns null for ocean/unresolvable points (the reveal card then
 * renders exactly as it does today — fail closed), and returns a
 * country-only result while the admin-1 boundaries are still loading.
 */
export function resolvePin(lat: number, lon: number): ResolvedPin | null {
  try {
    const point: LonLat = [lon, lat];
    const territory = territoryAt(point);
    if (!territory) return null;
    return { admin1: admin1At(point), country: territory.name };
  } catch {
    return null;
  }
}

/**
 * The one line the reveal card shows on a miss, or null when either side
 * is unresolvable (card renders as today — fail closed).
 *
 * Copy is fixed by design: kid-friendly, no shaming.
 * - same state/province, same country → "Right state, wrong town!"
 * - same country, different admin-1 → "Right country, wrong town!"
 * - different countries → "Your pin: {X} · True spot: {Y}"
 *   (admin-1 preferred, country fallback for places with no admin-1 data)
 */
export function pinCompareLine(
  player: ResolvedPin | null,
  truth: ResolvedPin | null,
): string | null {
  if (!player || !truth) return null;
  if (!player.country || !truth.country) return null;
  if (player.admin1 && truth.admin1 && player.country === truth.country) {
    if (player.admin1 === truth.admin1) return "Right state, wrong town!";
    return `Your pin: ${player.admin1} · True spot: ${truth.admin1}`;
  }
  if (player.country === truth.country) return "Right country, wrong town!";
  return `Your pin: ${player.admin1 ?? player.country} · True spot: ${truth.admin1 ?? truth.country}`;
}

// --- Nearest-place "Your pin" detail (fallback for admin-1 coverage gaps) ---
//
// Context (Veeresh's live-play diagnostic, 2026-10-04): admin1At() used to
// cover only the US (us-atlas) and AU/BR/CA/CN/IN (ne-50m-admin-1.json) —
// Italy and France had ZERO admin-1 features. The 7 narrow-scope chunks
// (EG/FR/DE/IT/JP/MX/GB, via preloadAdmin1ForCountry) close that gap, but
// this fallback stays: it covers the pre-load window, ocean pins,
// pool-coverage gaps, chunk-load failures, and any gate failure below.
// (India is the working reference: its 36 vendored features let the classic
// path name both Indian states.)
//
// This section is the graceful fallback: name the player's raw pin from the
// already-loaded region pool (whose records carry build-time subdivision
// display names at 99.7% coverage), honestly qualified as "near <city>",
// gated on same-territory and a 100 km budget. The classic pinCompareLine
// path is untouched and stays the fallback — and the regression lock — for
// state edition, ocean pins, and any gate failure.

/** Honesty budget: farthest a pin may be from its named nearest place. */
export const NEAREST_PLACE_MAX_KM = 100;

/** Structural subset of Starter — the only fields the matcher reads. */
export type PoolPlace = {
  lon: number;
  lat: number;
  name: string;
  subdivision?: string;
};

export type NearestPoolPlace = {
  name: string;
  subdivision: string | null;
  distanceKm: number;
};

export type PlayerPinDetail = {
  /** world-atlas numeric key, e.g. "380" — exact-match, never name-compared. */
  territoryKey: string;
  /** world-atlas display name, e.g. "Italy". */
  territoryName: string;
  nearest: NearestPoolPlace;
};

/** Mean earth radius, km. */
const EARTH_RADIUS_KM = 6371;

/**
 * Haversine distance. Antimeridian-safe: sin²(Δlon/2) is periodic in Δlon,
 * so a raw Δlon needs no ±180° wrapping.
 */
function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const rLat1 = (lat1 * Math.PI) / 180;
  const rLat2 = (lat2 * Math.PI) / 180;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rLat1) * Math.cos(rLat2) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(Math.min(1, a)));
}

/** Non-empty-string subdivision pass-through (the question-label convention). */
function cleanSubdivision(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Names the player's raw pin from the already-loaded region pool.
 * Returns null when: the pin is ocean/unresolvable (territoryAt null);
 * no pool place shares the pin's territory (country not covered by the
 * pool — e.g. the 13 country-chunk nations in globe edition); or the
 * nearest same-territory place is farther than NEAREST_PLACE_MAX_KM.
 * Synchronous, never throws. Needs NO admin-1 preload — the subdivision
 * comes from the chunk pipeline, so this works even in the first 10 s of
 * a run before preloadAdmin1Boundaries() resolves (an improvement over
 * the classic path, which degrades to country-only meanwhile).
 */
export function nearestPoolPlace(
  lat: number,
  lon: number,
  pool: ReadonlyArray<PoolPlace>,
): PlayerPinDetail | null {
  try {
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
    const pinTerritory = territoryAt([lon, lat]);
    if (!pinTerritory) return null;
    let best: PoolPlace | null = null;
    let bestKm = Infinity;
    for (const candidate of pool) {
      if (!candidate) continue;
      if (!Number.isFinite(candidate.lat) || !Number.isFinite(candidate.lon)) {
        continue;
      }
      const distanceKm = haversineKm(lat, lon, candidate.lat, candidate.lon);
      if (distanceKm < bestKm) {
        bestKm = distanceKm;
        best = candidate;
      }
    }
    if (!best || bestKm > NEAREST_PLACE_MAX_KM) return null;
    // Territory gate: numeric keys, never name-compared ("United States of
    // America" vs "United States" must never be string-matched).
    const candidateTerritory = territoryAt([best.lon, best.lat]);
    if (!candidateTerritory || candidateTerritory.key !== pinTerritory.key) {
      return null;
    }
    return {
      territoryKey: pinTerritory.key,
      territoryName: pinTerritory.name,
      nearest: {
        name: best.name,
        subdivision: cleanSubdivision(best.subdivision),
        distanceKm: bestKm,
      },
    };
  } catch {
    return null;
  }
}

export type RevealPinLineInput = {
  edition: "state" | "country" | "globe";
  playerLat: number;
  playerLon: number;
  truth: {
    name: string;
    lat: number;
    lon: number;
    subdivision?: string;
    iso2?: string;
    regionId: string;
    originRegionId?: string;
  };
  pool: ReadonlyArray<PoolPlace>;
};

/**
 * Truth-side country for the globe pin-compare line — the same funnel the
 * question bubble uses (countryNameForIso2 → regionId → originRegionId), so
 * the reveal matches what was asked. Fail-closed: null when unresolvable.
 */
function truthCountryName(truth: RevealPinLineInput["truth"]): string | null {
  return (
    countryNameForIso2(truth.iso2) ??
    countryNameForRegionId(truth.regionId) ??
    countryNameForRegionId(truth.originRegionId)
  );
}

/** "city" + optional ", state" segment. */
function cityStateSegment(name: string, subdivision: string | null): string {
  return subdivision ? `${name}, ${subdivision}` : name;
}

/**
 * Structured pin-compare for the Cartographer's Plate ledger (spec §5):
 * the same layered, fail-closed funnel as revealPinLine, but returning
 * the two sides separately so the reveal card can render a real `<dl>`
 * (stacked YOUR PIN / TRUE SPOT entries) instead of one compounding
 * text line.
 *
 * - `{ kind: "named", pin, truth, near }`: the pin side is a place label
 *   ("Nebraska", "Cagliari, Sardinia", "Brazil"); `near` is true when the
 *   honest "near <place>" qualifier applies (country edition only).
 * - `{ kind: "verdict", text }`: the classic verdict copy ("Right state,
 *   wrong town!") — no pin/truth names to split.
 * - null: either side unresolvable — the card renders no ledger, fail
 *   closed, exactly as today.
 */
export type PinCompare =
  | { kind: "named"; pin: string; truth: string; near: boolean }
  | { kind: "verdict"; text: string };

export function revealPinCompare(input: RevealPinLineInput): PinCompare | null {
  let classic: string | null = null;
  try {
    classic = pinCompareLine(
      resolvePin(input.playerLat, input.playerLon),
      resolvePin(input.truth.lat, input.truth.lon),
    );
    if (input.edition === "state") return classic ? splitClassic(classic) : null;
    if (input.edition === "globe") {
      const playerCountry = resolvePin(
        input.playerLat,
        input.playerLon,
      )?.country;
      const truthCountry =
        truthCountryName(input.truth) ??
        resolvePin(input.truth.lat, input.truth.lon)?.country;
      if (!playerCountry || !truthCountry) return null;
      return { kind: "named", pin: playerCountry, truth: truthCountry, near: false };
    }
    const detail = nearestPoolPlace(
      input.playerLat,
      input.playerLon,
      input.pool,
    );
    if (!detail) return classic ? splitClassic(classic) : null;
    const truth = input.truth;
    const pinSide = cityStateSegment(
      detail.nearest.name,
      detail.nearest.subdivision,
    );
    const truthSide = cityStateSegment(truth.name, cleanSubdivision(truth.subdivision));
    // Same-country check: numeric territory keys. A null truth territory
    // counts as different-country (the suffix direction is the more
    // informative one).
    const sameCountry =
      territoryAt([truth.lon, truth.lat])?.key === detail.territoryKey;
    if (input.edition === "country") {
      return sameCountry
        ? { kind: "named", pin: pinSide, truth: truthSide, near: true }
        : {
            kind: "named",
            pin: `${pinSide}, ${detail.territoryName}`,
            truth: truthSide,
            near: true,
          };
    }
    // Unreachable: edition is "state" | "country" | "globe" and the first
    // two returned above. Kept as the fail-closed default.
    return classic ? splitClassic(classic) : null;
  } catch {
    return classic ? splitClassic(classic) : null;
  }
}

/**
 * Split a classic pinCompareLine string into structured sides. Verdict
 * copy ("Right state, wrong town!") has no " · " separator and stays a
 * verdict; "Your pin: X · True spot: Y" splits into named sides (with
 * the "near " qualifier detected, never duplicated downstream).
 */
function splitClassic(classic: string): PinCompare {
  const sep = " · ";
  const sepIdx = classic.indexOf(sep);
  if (sepIdx === -1) return { kind: "verdict", text: classic };
  const pinPart = classic.slice("Your pin: ".length, sepIdx);
  const truthPart = classic.slice(sepIdx + sep.length);
  const truth = truthPart.startsWith("True spot: ")
    ? truthPart.slice("True spot: ".length)
    : truthPart;
  const near = pinPart.startsWith("near ");
  return {
    kind: "named",
    pin: near ? pinPart.slice("near ".length) : pinPart,
    truth,
    near,
  };
}

/**
 * The pin-compare line for a MISS reveal. Layered, fail-closed:
 *  1. state edition → classic pinCompareLine (byte-identical; regression lock).
 *  2. globe edition → symmetric COUNTRY-level names ("Your pin: Brazil ·
 *     True spot: Angola"). Admin-1 and city-level ("near <city>") naming
 *     are deliberately not used here — Veeresh approved country-level for
 *     globe (2026-10-05); the city-level follow-up is parked in
 *     docs/globe-naming-followup.md, not built. Null when either side is
 *     unresolvable (card renders no line — fail closed).
 *  3. country edition → the detail line when nearestPoolPlace is honest.
 *  4. otherwise → classic pinCompareLine (today's copy; ocean → null).
 * Miss-only: the hit card never calls this.
 *
 * The "near" qualifier (country edition only) is unconditional — the pin
 * is a raw lat/lon, never presented as an exact pick, even at distance ≈ 0.
 *
 * Implemented on top of revealPinCompare: the string contract is
 * unchanged (byte-identical copy), while the card renders the structured
 * ledger from revealPinCompare directly.
 */
export function revealPinLine(input: RevealPinLineInput): string | null {
  const compared = revealPinCompare(input);
  if (!compared) return null;
  if (compared.kind === "verdict") return compared.text;
  return `Your pin: ${compared.near ? "near " : ""}${compared.pin} · True spot: ${compared.truth}`;
}
