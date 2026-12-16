/**
 * The Map Games shelf heading's DOM id — one source of truth for the
 * lazy shelf screen (which renders the heading) and the shell's
 * focus-landing effect (which focuses it after a shelf-opened game's
 * summary Done). Kept in this light module so the entry bundle never
 * imports the lazy shelf just to name its heading.
 */
export const SHELF_TITLE_ID = "shelf-title";

/**
 * The Map Games shelf's games, one list for the shelf sub-line and
 * the Home umbrella card (count + names), so the two can never
 * drift. Light module: Home imports this without pulling the lazy
 * shelf into the entry bundle.
 */
export const MAP_GAME_NAMES: readonly string[] = [
  "Expeditions Map",
  "GeoDetective",
  "Cold Trail",
  "Capitals & Flags",
  "Pick the flag",
  "Review my misses",
];

export const MAP_GAMES_LINE = MAP_GAME_NAMES.join(" · ");
