/**
 * Edition-picker menu state (TD-06.18b): the Menu union, moved
 * verbatim out of the game composer (src/routes/-game-app.tsx). It
 * sits beside the composer in the shell layer; the composer is its
 * only consumer. This is NOT the router's own local Menu type in
 * src/components/use-shell-router.ts — the two stay separate.
 */
/**
 * Where the player is in the edition picker. The picker drills down
 * Globe -> Country -> State: `countries` lists the playable countries, and
 * `admin1` lists one country's states/provinces (each level is playable).
 * The run's `Edition` type is unchanged — only the menu needs the extra
 * level.
 */
export type Menu =
  | { kind: "countries" }
  | { kind: "states" }
  | { kind: "challengeRegions" }
  | { kind: "admin1"; countryId: string; countryName: string; from: "countries" | "states" };
