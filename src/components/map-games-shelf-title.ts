/**
 * The Map Games shelf heading's DOM id — one source of truth for the
 * lazy shelf screen (which renders the heading) and the shell's
 * focus-landing effect (which focuses it after a shelf-opened game's
 * summary Done). Kept in this light module so the entry bundle never
 * imports the lazy shelf just to name its heading.
 */
export const SHELF_TITLE_ID = "shelf-title";
