/**
 * The map's public entry: code outside src/map reaches the map only
 * through this file (feature/public-entry, TD-LINT-2b). Keep the list
 * this small: the heavy map (MapLibre, globe, presenters) stays lazy
 * inside SatelliteMapHost, so re-exporting it here would pull it into
 * the entry bundle.
 */
export { useMapMode } from "./use-map-mode.ts";
export { SatelliteMapHost } from "./satellite-map-host.tsx";
export type { MapModeSource } from "./capability.ts";
