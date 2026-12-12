/**
 * Cold Trail public entry (TD-LINT-2): the STORE API only.
 *
 * Outside code reaches Cold Trail through this file, never through
 * store.ts or any other module inside the feature. Only the names
 * the five outside callers use are exported here; the screens and
 * the map stay reached lazily through the screen registry, so this
 * entry pulls no React or maplibre into the bundle.
 */
export { clearColdtrailStore, loadColdtrail, writeColdTrailOpen } from "./store.ts";
