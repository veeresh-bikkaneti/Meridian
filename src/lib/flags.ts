/**
 * Feature flags — zero-cost, dependency-free kill-switches for Meridian.
 *
 * Why: experimental tracks merge behind flags, disabled in production until
 * proven. A redeployed `public/flags.json` flips a flag off without a new
 * client release — the change reaches clients on their next boot, never
 * waiting on a pending service-worker update; baked-in defaults always
 * equal current production behavior, so the safe fallback is byte-identical
 * to today's app.
 *
 * Boot-time, not reactive: `loadFlags()` memoizes the production fetch, so
 * concurrent callers share one request. Kill-switches MUST await the shared
 * promise before checking the flag — the `__root.tsx` pattern is
 * `loadFlags().then(() => { if (!isEnabled("x")) return; ... })`. The ~1.5s
 * timeout bounds the delay and never blocks first paint (first paint is
 * unaffected: gating happens post-commit in an effect). Pure UI gates may
 * keep the synchronous read, accepting the baked-in defaults until the load
 * resolves. Gate inside an init/effect function, never at module scope —
 * module scope always reads the baked-in defaults. Gated systems treat the
 * boot-time value as authoritative for the session; there is intentionally
 * no subscription mechanism.
 *
 * Safety contract:
 * - `isEnabled()` never throws and never returns a non-boolean.
 * - `loadFlags()` never rejects and never blocks first paint: it fetches
 *   network-first with a ~1.5s timeout, and any failure (timeout, network
 *   error, offline, invalid payload) silently leaves the baked-in defaults
 *   in place.
 * - Remote payloads are validated field-by-field: unknown flag names are
 *   ignored, non-boolean values are ignored — fail closed to defaults.
 */

/** The flag catalog. Grow it by extending this union and `FLAG_DEFAULTS`. */
export type FlagName =
  | "pwaUpdateToast"
  | "learningOutcomes"
  | "globeTierSplit"
  | "friendChallenges"
  | "scoutUpgradeTrial"
  | "detectivePair"
  | "hostsStaging"
  | "watsonWalk"
  | "detectiveFlank"
  | "pair3d"
  | "board3d"
  | "boardLiveFeed"
  | "buildKanban"
  | "scalePlay"
  | "mathTricks";

/**
 * Baked-in defaults — MUST equal current production behavior for every
 * flag, always. The app runs correctly with these alone; the remote file
 * only ever turns experiments off (or on again after proof).
 */
export const FLAG_DEFAULTS: Record<FlagName, boolean> = {
  // PWA service-worker registration + "Update available" toast.
  // true = today's behavior; false = plain web app (no SW, no toast).
  pwaUpdateToast: true,
  // Learning-outcomes prototype (per-place learning records + growth UI).
  // false = today's behavior: no records, no growth surfaces, no storage.
  learningOutcomes: false,
  // Globe fame-tier split (perf). false = today's production behavior: the
  // Globe loads ALL five tier files and deals from the full pool in canonical
  // order (the caller's filterByTier bands it). true = load only the tiers of
  // the run's learning path (Easy t1+t2, Medium t2-t4, Hard t4+t5).
  globeTierSplit: false,
  // Friend challenge links. false = no entry points and a challenge hash
  // is ignored. true = the deterministic shared run is available.
  friendChallenges: false,
  // Issue #330 Scout trial upgrade kill-switch (panel cure, PR #331).
  // true = today's behavior: an unknown-memory coarse-pointer boot that
  // started in Scout may upgrade in-session to the full map after the
  // soak. false = the trial is disarmed: the session stays in Scout,
  // the upgrade never arms or fires — Scout-first boot, manual records,
  // and every other path are untouched. Disarm by redeploying
  // public/flags.json with this flag false; no code change needed.
  scoutUpgradeTrial: true,
  // Holmes & Watson detective pair in GeoDetective (BUILD-SCOPE §2.6).
  // false = today's behavior: the pair is never mounted and the game is
  // byte-identical. true = the pair mounts in LoopScreen. Ships dark;
  // the flip is a separate owner-gated flags.json redeploy (U9).
  detectivePair: false,
  // Holmes & Watson staging rework (PR A, "Found at a Glance"): the
  // bench scene before a case's questions load, the makeover sizes,
  // the entry walk onto the map, and the gutter station. false =
  // the kill-switch: redeploy flags.json with hostsStaging false
  // and staging disappears — the pair renders its pre-A rigs (the
  // makeover halo is gated by this flag in DetectivePair, cure C5,
  // on every surface including the summary celebration). Two
  // accepted permanent deltas apply in BOTH modes and are not
  // undone by the kill-switch: (1) Holmes's dock mute alias is the
  // restored full 70 px (PR A decision; PR C shipped a 44 px
  // strip), and (2) LoopScreen mounts the detective host below
  // the map section (mount order only — the host's fixed/portal
  // surfaces are unaffected). Everything else with the flag off
  // is the pair as PR #355–#358 shipped it. The baked default
  // stays false so a failed flags fetch falls back to the shipped
  // pair, never to half-proven staging.
  hostsStaging: false,
  // Holmes & Watson staging rework (PR B, "Watson Walks"): Watson
  // walks the reserved gutter to each clue card and the clue read is
  // released only when he arrives; "Let's find some clues" plays
  // during the case-open walk only (session cap 2). A sub-flag of
  // the staging: it acts only when detectivePair AND hostsStaging
  // are also on. false = the kill-switch: redeploy flags.json with
  // watsonWalk false and Watson teleports to the active card and
  // reads at reveal again — exactly the PR A behaviour. The
  // announcement render (fixed/lets-find-clues.mp3) stays in the
  // audio manifest in both modes but is only ever enqueued while
  // this flag is on. Two host fixes from PR A's carry-ins land with
  // this PR and apply whenever hostsStaging is on, in BOTH watsonWalk
  // modes — they are staging fixes, not walk behaviour, and the
  // kill-switch does not undo them: (1) entryIntent is reset on case
  // change, and (2) a resumed case no longer flashes the bench (its
  // stage starts at "standing"). The baked default stays false so a
  // failed flags fetch falls back to the PR A pair.
  watsonWalk: false,
  // Holmes's frozen flank (STAGE, pair pivot): Holmes stands at the
  // clue card's left side — the frozen flank slot mirroring Watson's
  // right station — through the guessing phases instead of docking /
  // berthing on the map, and the Listen button plays the held clue
  // sequence on the FIRST tap in tap mode. A sub-flag of the
  // staging: it acts only when detectivePair AND hostsStaging are
  // also on. false = the kill-switch: redeploy flags.json with
  // detectiveFlank false and Holmes docks/berths as shipped —
  // exactly the pre-STAGE staging behaviour. One piece is NOT behind
  // this switch: the Listen first-tap cure (the gesture listener is
  // armed at player creation) ships ungated and stays in both
  // worlds — flag-off does not restore the old two-tap flow. The
  // baked default stays false so a failed flags fetch falls back
  // to the shipped pair.
  detectiveFlank: false,
  // 3D Holmes & Watson (owner request 2026-11-10, look approved from
  // the Blender renders): the GLB pair is painted over the SVG rigs,
  // which stay in the DOM as the fallback and the layout source. Acts
  // only where the rigs render (detectivePair on), and only on devices
  // that pass the pair3d gate (WebGL, not Save-Data, not low-memory).
  // false = the kill-switch: the SVG rigs exactly as shipped. The baked
  // default stays false so a failed flags fetch falls back to them.
  pair3d: false,
  // "Why Do We Learn This?" (scale-play): the Home card that opens the
  // subject cases (math, science, history). Ships dark: false = today's
  // Home, byte-identical. A tester turns it on for one page load with
  // `?scale=1` in the URL (see scaleParamOn below); the remote
  // flags.json can also turn it on once educator review signs off.
  // The baked default stays false so a failed flags fetch never shows
  // an unreviewed card to kids.
  scalePlay: false,
  // Math tricks cases in Why Learn (Slice 1: records + flag, dark).
  // The 9 mental-math trick cases (percent cross-out, Ticket Method)
  // join the math subject's dealt items only while this is on; the
  // records ship in the bundle either way, filtered at the subject's
  // case config. false = today's math, byte-identical: the same 53
  // items in the same deal order, and trick answers unreachable.
  // Ships dark; the flip is a separate owner-gated flags.json
  // redeploy once the drag stage (Slice 2+) has landed and passed
  // review. The baked default stays false so a failed flags fetch
  // never deals an unreviewed case to kids.
  mathTricks: false,
  // Board v3 molecular map (3D structure view on /board). true = the
  // shipped behaviour: the map view is offered beside the trail.
  // false = kill switch: the board falls back to the trail alone —
  // the DOM board is always the complete fallback (board v3 spec §3).
  board3d: true,
  // Board live feed (owner ruling, 2026-11-16: "getting the live
  // feed was the biggest requirement we had"). true = the shipped
  // behaviour: on load the board checks the repo's public PR/issue
  // state on GitHub, recomputes statuses from the live answer when
  // every linked record is covered, and labels the header honestly
  // (live with its coverage, or the snapshot when the check cannot
  // complete). false = kill switch: no GitHub fetch at all — the
  // board reads the published status file alone, exactly as board
  // v3 shipped.
  boardLiveFeed: true,
  // Build Kanban (/kanban): the internal, noindexed board of handover
  // work items for the people and agents building Meridian. false =
  // today's behavior: the route renders its not-available shell and
  // the board never mounts. true = the board is reachable at /kanban
  // (still noindex, still out of the sitemap and every nav). The
  // baked default stays false so a failed flags fetch never exposes
  // an internal surface.
  buildKanban: false,
};

/** The one URL turn-on: `?scale=1` turns scalePlay on, nothing else. */
export const SCALE_PLAY_PARAM = "scale";

/**
 * True only when the current page URL carries `?scale=1` exactly.
 * Never throws; false on the server (no window) and on any odd value.
 */
export function scaleParamOn(search?: string): boolean {
  try {
    const raw =
      search ?? (typeof window !== "undefined" ? window.location.search : "");
    return new URLSearchParams(raw).get(SCALE_PLAY_PARAM) === "1";
  } catch {
    return false;
  }
}

export const FLAGS_FETCH_TIMEOUT_MS = 1500;
const FLAGS_FILE = "flags.json";

/** Remote overrides, replaced wholesale on each successful load. */
let overrides: Partial<Record<FlagName, boolean>> = {};

/**
 * True once a remote flags.json payload has actually been applied in
 * this page load. Kill switches that must fail CLOSED (the board live
 * feed) gate on this: when the fetch times out, fails, or returns an
 * invalid payload, "defaults win" — and a default of `true` would
 * silently defeat a deployed `false`. Such a gate may only run when
 * the deployed payload positively said so.
 */
let remotePayloadApplied = false;

/** Whether a remote flags.json payload has been applied this page load. */
export function flagsRemoteApplied(): boolean {
  return remotePayloadApplied;
}

/**
 * Observability endpoint from the top-level `observabilityEndpoint` field
 * of flags.json (NOT inside `flags` — it is a URL, not a boolean flag).
 * Null = observability transport disabled (the shipped default).
 */
let observabilityEndpointValue: string | null = null;

/**
 * Grown-ups contact-form endpoint from the top-level `contactEndpoint`
 * field of flags.json (the /api/contact route on the main worker). Null =
 * the form is not switched on yet: the /contact page says so instead of posting anywhere. Same
 * validation as the observability endpoint (root-relative or https only).
 */
let contactEndpointValue: string | null = null;

/**
 * Feature-request endpoint from the top-level `featureRequestEndpoint`
 * field of flags.json (the /api/feature-request route on the main
 * worker), used by the /board page's grown-ups form on the GitHub Pages
 * mirror. Same validation as the contact endpoint.
 */
let featureRequestEndpointValue: string | null = null;

/**
 * Turnstile site key from the top-level `featureRequestTurnstileSiteKey`
 * field of flags.json. A site key is public (it ships in page HTML by
 * design). Null = the owner has not created a Turnstile widget yet, so
 * the form renders without one and the endpoint stays closed.
 */
let featureTurnstileSiteKeyValue: string | null = null;

/**
 * Memoized production load promise: concurrent `loadFlags()` callers share
 * one fetch. Cleared when the load settles, so a later explicit call
 * re-fetches rather than returning a stale promise. The `testEnv` seam
 * bypasses this entirely (always fresh) to preserve test semantics.
 */
let inflight: Promise<void> | null = null;

/**
 * Test-only reset: restores the pre-load state (no remote overrides, no
 * shared in-flight load). Production code never calls this.
 */
export function resetFlags(): void {
  overrides = {};
  remotePayloadApplied = false;
  observabilityEndpointValue = null;
  contactEndpointValue = null;
  featureRequestEndpointValue = null;
  featureTurnstileSiteKeyValue = null;
  inflight = null;
}

/**
 * Hosts allowed to receive crash/telemetry beacons (review S3, 2026-10-21).
 *
 * flags.json is remote config. Before this pin, any https URL in its
 * `observabilityEndpoint` was accepted, so a bad or compromised flags
 * deploy could quietly send children's crash reports to a third party.
 * Now an absolute endpoint must be on this list, and the only entry is our
 * own `meridian-crash-report` worker. The CSP `connect-src` in
 * src/lib/security-headers.ts names the same host.
 *
 * Keep in sync with OBSERVABILITY_INGEST_HOSTS in scripts/crash-watchdog.mjs
 * (the inline boot watchdog cannot import this module). Drift is caught by
 * scripts/crash-watchdog.test.mjs.
 */
export const OBSERVABILITY_INGEST_HOSTS: readonly string[] = Object.freeze([
  "meridian-crash-report.knowledgetest.workers.dev",
]);

/**
 * Validate an observability endpoint candidate: a string of at most 2048
 * chars that is either a root-relative path ("/…", never protocol-relative
 * "//…") on the game's own origin, or an absolute https: URL whose host is
 * in OBSERVABILITY_INGEST_HOSTS (an exact hostname match, so look-alike
 * prefixes and suffixes fail).
 * Anything else is rejected, so a bad flags.json deploy fails closed to
 * "no endpoint" (transport disabled).
 */
export function isValidObservabilityEndpoint(value: unknown): value is string {
  if (!isValidEndpointShape(value)) return false;
  const v = value.trim();
  if (v.startsWith("/")) return true;
  try {
    const url = new URL(v);
    return OBSERVABILITY_INGEST_HOSTS.includes(url.hostname);
  } catch {
    return false;
  }
}

/**
 * Shape check shared by every flags.json endpoint: a string of at most
 * 2048 chars with no whitespace, control chars or backslashes that is
 * either a root-relative single-slash path or an absolute https: URL.
 * The contact endpoint uses only this. The observability endpoint adds
 * the host pin above.
 */
export function isValidEndpointShape(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const v = value.trim();
  if (!v || v.length > 2048 || /[\s\u0000-\u001f]/.test(v)) return false;
  // Reject any backslash before the slash/protocol branches below: WHATWG
  // URL parsing treats "\" as "/" in special schemes, so "/\host" is a
  // protocol-relative URL in disguise (it resolves to host "host"), and a
  // "\" inside an absolute URL can likewise rewrite its path. Endpoints
  // never legitimately contain a backslash.
  if (v.includes("\\")) return false;
  if (v.startsWith("/")) return !v.startsWith("//");
  try {
    return new URL(v).protocol === "https:";
  } catch {
    return false;
  }
}

/** Current observability endpoint, or null when unset/invalid. Never throws. */
export function getObservabilityEndpoint(): string | null {
  try {
    return observabilityEndpointValue;
  } catch {
    return null;
  }
}

/** Current contact-form endpoint, or null when unset/invalid. Never throws. */
export function getContactEndpoint(): string | null {
  try {
    return contactEndpointValue;
  } catch {
    return null;
  }
}

/** Current feature-request endpoint, or null when unset/invalid. Never throws. */
export function getFeatureRequestEndpoint(): string | null {
  try {
    return featureRequestEndpointValue;
  } catch {
    return null;
  }
}

/** Current Turnstile site key for the feature-request form, or null. Never throws. */
export function getFeatureTurnstileSiteKey(): string | null {
  try {
    return featureTurnstileSiteKeyValue;
  } catch {
    return null;
  }
}

function viteBaseUrl(): string | undefined {
  const env = (import.meta as unknown as { env?: { BASE_URL?: string } })
    .env;
  return env?.BASE_URL;
}

function flagsUrl(baseUrl: string | undefined): string {
  // Same pattern as src/lib/pwa.ts's swUrl: respect the Vite base path
  // ("/Meridian/" on GitHub Pages, "/" locally).
  const base = baseUrl ?? "/";
  const normalized = base.endsWith("/") ? base : `${base}/`;
  return `${normalized}${FLAGS_FILE}`;
}

export interface LoadFlagsEnv {
  /** Overrides `import.meta.env.BASE_URL`. */
  BASE_URL?: string;
  /** Fetch implementation (tests inject a fake; defaults to global fetch). */
  fetch?: (url: string, init?: RequestInit) => Promise<Response>;
  /** Fetch timeout override (tests inject a tiny value). */
  timeoutMs?: number;
}

/**
 * Read a flag's current value. Synchronous and total: returns the loaded
 * remote override when present and valid, otherwise the baked-in default.
 * Never throws.
 */
export function isEnabled(flag: FlagName): boolean {
  try {
    if (flag === "scalePlay" && scaleParamOn()) return true;
    const override = overrides[flag];
    if (typeof override === "boolean") return override;
    const def = FLAG_DEFAULTS[flag];
    return typeof def === "boolean" ? def : false;
  } catch {
    // Paranoia: a corrupt module state must never break a flag check.
    return false;
  }
}

interface FlagsPayload {
  version?: unknown;
  flags?: unknown;
  observabilityEndpoint?: unknown;
  contactEndpoint?: unknown;
  featureRequestEndpoint?: unknown;
  featureRequestTurnstileSiteKey?: unknown;
}

/**
 * Merge a decoded remote payload into `overrides`. Only known flag names
 * with boolean values are accepted; everything else is ignored so a bad
 * deploy of flags.json fails closed to the baked-in defaults.
 */
function applyPayload(data: unknown): void {
  if (typeof data !== "object" || data === null) return;
  // Top-level observability endpoint: validated independently of `flags`
  // so an endpoint-only payload still applies, and an invalid/missing
  // endpoint resolves to null (transport disabled — the safe default).
  const endpointCandidate = (data as FlagsPayload).observabilityEndpoint;
  observabilityEndpointValue = isValidObservabilityEndpoint(endpointCandidate)
    ? (endpointCandidate as string).trim()
    : null;
  const contactCandidate = (data as FlagsPayload).contactEndpoint;
  contactEndpointValue = isValidEndpointShape(contactCandidate)
    ? (contactCandidate as string).trim()
    : null;
  const featureCandidate = (data as FlagsPayload).featureRequestEndpoint;
  featureRequestEndpointValue = isValidEndpointShape(featureCandidate)
    ? (featureCandidate as string).trim()
    : null;
  const turnstileCandidate = (data as FlagsPayload).featureRequestTurnstileSiteKey;
  featureTurnstileSiteKeyValue =
    typeof turnstileCandidate === "string" &&
    turnstileCandidate.trim().length > 0 &&
    turnstileCandidate.trim().length <= 128 &&
    !/[\s\\]/.test(turnstileCandidate)
      ? turnstileCandidate.trim()
      : null;
  const flags = (data as FlagsPayload).flags;
  if (typeof flags !== "object" || flags === null) return;
  const next: Partial<Record<FlagName, boolean>> = {};
  const record = flags as Record<string, unknown>;
  for (const name of Object.keys(FLAG_DEFAULTS) as FlagName[]) {
    const value = record[name];
    if (typeof value === "boolean") next[name] = value;
  }
  overrides = next;
  remotePayloadApplied = true;
}

/**
 * Load remote flag overrides. Network-first with a timeout — never blocks
 * first paint and never rejects. On timeout / network failure / offline /
 * invalid payload, the baked-in defaults win silently.
 *
 * Kill-switches MUST await this before checking the flag; the production
 * promise is memoized so the boot-time kickoff and every gated effect share
 * one fetch. (`testEnv` is a test seam: under `node --test`,
 * `import.meta.env` is undefined, so unit tests inject `BASE_URL`, a fake
 * `fetch`, and a `timeoutMs` here — and that path always runs fresh, never
 * sharing the memoized promise.) Production callers omit it.
 */
export function loadFlags(testEnv?: LoadFlagsEnv): Promise<void> {
  if (testEnv) return doLoad(testEnv);
  // SSR without a DOM: no fetch is safe to share across modules — defaults win.
  if (typeof window === "undefined") return Promise.resolve();
  if (!inflight) {
    inflight = doLoad().finally(() => {
      inflight = null;
    });
  }
  return inflight;
}

/** One load attempt: fetch, validate, and merge the remote payload. */
async function doLoad(env: LoadFlagsEnv = {}): Promise<void> {
  const fetchFn =
    env.fetch ?? (typeof fetch === "function" ? fetch : undefined);
  if (!fetchFn) return; // no fetch available — defaults win

  const timeoutMs = env.timeoutMs ?? FLAGS_FETCH_TIMEOUT_MS;
  const controller =
    typeof AbortController === "function" ? new AbortController() : null;
  const timer =
    controller && Number.isFinite(timeoutMs)
      ? setTimeout(() => controller.abort(), Math.max(0, timeoutMs))
      : null;

  try {
    const res = await fetchFn(flagsUrl(env.BASE_URL ?? viteBaseUrl()), {
      signal: controller?.signal,
      // The SW serves flags.json network-first with its own small cache;
      // no-store here keeps the browser HTTP cache out of the kill path.
      cache: "no-store",
    });
    if (!res.ok) return;
    applyPayload(await res.json());
  } catch {
    // Timeout, network failure, offline, invalid JSON — defaults win, silently.
  } finally {
    if (timer) clearTimeout(timer);
  }
}
