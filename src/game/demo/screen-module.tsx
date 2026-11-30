import type { ScreenModule } from "../../game/screens/contract.ts";

/**
 * Demo plug-in screen (TD-06.19c, G3 proof).
 *
 * This module exists to prove the registry seam: it is discovered by the
 * production glob with no composer edit, and nothing in the app ever maps
 * a flag to the "demo" id, so it is never rendered. A new Holmes scene
 * plugs in the same way — drop in its folder, give it an id and a
 * priority, and the frame helper finds it.
 *
 * It has no host to fetch, so `load()` resolves its inline component
 * directly; the component itself is a placeholder, never shown.
 */
const demoScreen: ScreenModule = {
  id: "demo",
  priority: 30,
  wants: (state) => state.screen === "demo",
  load: () =>
    Promise.resolve({
      default: () => null,
    }),
};

export default demoScreen;
