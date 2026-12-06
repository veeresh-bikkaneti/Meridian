/**
 * Screen discovery (TD-06.20b, the line-gate lever): the composer's
 * once-at-mount screen-registry discovery, moved verbatim out of
 * src/routes/-game-app.tsx into a named hook so it can be tested
 * alone. It sits beside the composer in the shell layer, like
 * use-boot-effects.ts: the composer is its only consumer.
 */
import { useEffect, useState } from "react";
import { discoverScreens } from "@/routes/-game-app/screen-registry";
import type { ScreenModule } from "@/game/screens/contract";

export type ScreenDiscovery = {
  screens: ScreenModule[] | null;
  screensError: unknown;
};

export function useScreenDiscovery(): ScreenDiscovery {
  // TD-06.19d: the screen registry is discovered once at mount. The
  // frame helper cannot import the registry (shell layer) and cannot
  // await discovery during render, so the composer owns the state.
  // Home does not wait on it. A failure is stored and thrown from
  // the session frame only when a registry flag is actually open —
  // a stale descriptor must not take Home down. The glob stays lazy
  // (screen-registry.ts); this effect is still the only caller.
  // BootSplash below covers !ready only.
  const [screens, setScreens] = useState<ScreenModule[] | null>(null);
  const [screensError, setScreensError] = useState<unknown>(null);
  useEffect(() => {
    let alive = true;
    void discoverScreens().then(
      (found) => {
        if (alive) setScreens(found);
      },
      (error: unknown) => {
        if (alive) setScreensError(error);
      },
    );
    return () => {
      alive = false;
    };
  }, []);

  return { screens, screensError };
}
