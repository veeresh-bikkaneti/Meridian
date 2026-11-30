import type { ScreenModule } from "../../game/screens/contract.ts";

/**
 * Fixture plug-in screen (TD-06.19c, #645 nit 2 proof).
 *
 * A valid screen module that the production glob must NEVER discover:
 * it lives under the fixtures folder, so the registry's fixture filter
 * drops its path before loading it. The production-path test asserts
 * this module is absent from the discovered list.
 */
const fixtureScreen: ScreenModule = {
  id: "fixture",
  priority: 1,
  wants: (state) => state.screen === "fixture",
  load: () =>
    Promise.resolve({
      default: () => null,
    }),
};

export default fixtureScreen;
