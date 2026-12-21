/**
 * Detective game-loop public entry (TD-17.2e).
 *
 * Code outside src/game/loop reaches the loop only through this file.
 * Domain contracts only: no screen, no stylesheet. Play screens stay
 * lazy behind GeoDetectiveHost, so this entry does not pull them into
 * the first load.
 */
export {
  clearLoopStore,
  freshLoopUnlimitedStore,
  peekLoopProgress,
  readLoopStoreV2,
  setActiveDeck,
  writeLoopOpen,
  writeLoopStoreV2,
} from "./store.ts";
export { detectiveRulesLine } from "./rules-copy.ts";
export { LOOP_LABELS_ATTRIBUTION, LOOP_LABELS_TILES } from "./map-labels.ts";
export { buildPlaceGrid, nearestPlace, type PlaceGrid } from "./place-resolve.ts";
export {
  farRingWords,
  guessArrow,
  ringLabelAnchor,
  ringPolygon,
  worldFillZoom,
} from "./rings.ts";
export { fetchLoopIndex, nearPlaceEntry, unlabeledSpotEntry } from "./evaluate.ts";
export {
  LOOP_MAX_GUESSES,
  type LoopGuess,
  type LoopNameEntry,
  type LoopStatus,
} from "./types.ts";
export type { TrailEvidenceMark, TrailEvidenceRing } from "./trail-evidence.ts";
export {
  PAIR_SCRIPTS,
  expeditionPairMoment,
  flagsPairMoment,
  type PairMoment,
  type PairSurface,
} from "./detective/pair-scripts.ts";
export type { HolmesPose, WatsonPose } from "./detective/detective-poses.ts";
export {
  CELEBRATE_JUMP_MS,
  CLAP_HOLD_MS,
  HIGH_FIVE_HOLD_MS,
  type SpeakRef,
} from "./detective/detective-state.ts";
export { readConnectionSignals, resolveSummaryCelebrationMode } from "./detective/detective-degradation.ts";
export {
  createDetectiveSpeech,
  detectiveCanAutoPlay,
  loadDetectiveManifest,
  resolveDetectiveClip,
  type DetectiveManifest,
  type DetectiveSpeaker,
  type DetectiveSpeechPlayer,
} from "./detective/detective-audio.ts";
export { HOLMES_POSES_3D, WATSON_POSES_3D } from "./detective/pair3d-poses.ts";
