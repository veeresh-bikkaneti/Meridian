/**
 * The map's public entry: code outside src/map reaches the map only
 * through this file (feature/public-entry, TD-LINT-2b). Keep the list
 * this small: the heavy map (MapLibre, globe, presenters) stays lazy
 * inside SatelliteMapHost, so a caller using a heavy symbol from here
 * would pull it into the entry bundle (`check:entry-size` catches
 * it).
 */
export { useMapMode } from "./use-map-mode.ts";
export { SatelliteMapHost } from "./satellite-map-host.tsx";
export type { MapModeSource } from "./capability.ts";
