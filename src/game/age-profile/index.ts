/**
 * age-profile/index.ts — the module's public facade.
 *
 * Game screens import from `@/game/age-profile` (this file) ONLY.
 * The store is deliberately NOT re-exported whole.
 *
 * Read-side exports are what game screens use. Parent-gated writes
 * (`setBand`, `saveBand`, `resetProfile`) and the reset clear
 * (`clearAgeProfileForReset`) are exported for the grown-up gate UI,
 * the page band control, and reset-history only.
 * `parent-gate-boundary.test.ts` pins that allowlist.
 * Platform registration (`setAgeProfileStorageBackend`) is exported
 * for `src/platform/storage/register.ts` only; the same test pins it.
 */

export type {
  AgeGroup,
  AgeBandId,
  AgeBand,
  AgeProfile,
  LadderRung,
  LoopId,
  MappedStory,
  PlaceFacts,
  ProfileStatus,
  StoryRung,
  AudioMode,
  AgeProfileChangedEvent,
} from "./types.ts";

export { AGE_BANDS, AGE_BAND_IDS, ALL_LOOPS, FULL_ACCESS_BAND, getBand, bandHasLoop } from "./bands.ts";

export { mapStory, rungCeiling, rungIndex, RUNG_ORDER, HOOK_MIN_CHARS } from "./rungs.ts";

export {
  toleranceMultiplier,
  pinToleranceKm,
  geodetectiveConfig,
  maxGuessCap,
  roundLengths,
  audioMode,
  mapLabelDensity,
  distanceDisplayStyle,
  loopsForBand,
  isLoopLocked,
  bandScoreMultiplier,
  type GeoDetectiveConfig,
  type RoundLengths,
  type PinEdition,
} from "./difficulty.ts";

export {
  getBandConfig,
  DEFAULT_HINT_POLICY,
  isBandRunConfig,
  hintButtonState,
  canUseHint,
  mascotOffersHint,
  type BandRunConfig,
  type HintPolicy,
  type HintButtonState,
} from "./run-config.ts";

export {
  AGE_PROFILE_CHANGED,
  onAgeProfileChanged,
  type AgeProfileEventListener,
} from "./events.ts";

// Read-side store access.
export {
  PROFILE_STORAGE_KEY,
  PROFILE_SCHEMA_VERSION,
  loadProfile,
  resolveBand,
  validateProfile,
  getAgeGroup,
} from "./store.ts";
// Boundary-only event path. Game screens call this at card/round
// boundaries to fire a DEFERRED mid-run save's change event (the save
// itself wrote immediately). It is a no-op unless a save is deferred.
export { applyPendingAtBoundary } from "./store.ts";

// Parent-gated writes. Kid game screens must not import these.
export { setBand, saveBand, resetProfile, clearAgeProfileForReset } from "./store.ts";

// Kid-set read-aloud preference. Not a parent-gate write.
export {
  getReadAloudPref,
  setReadAloudPref,
  shouldAskReadAloudPref,
  shouldAutoPlayReadAloud,
  type ReadAloudPref,
  type ReadAloudPrefOrUnset,
} from "./read-aloud-pref.ts";

// Platform storage slot. Registered once, from above the domain.
export { setAgeProfileStorageBackend } from "./storage-backend.ts";
