import type {
  ScreenModule,
  ScreenProps,
} from "../../game/screens/contract.ts";

/**
 * Cold Trail plug-in screen (TD-06.19c).
 *
 * The frame helper discovers this module through the screen registry and
 * renders it when the shell's cold-trail flag is open. `load()` dynamically
 * imports the host, so the host chunk (and the MapLibre payload behind
 * the host's lazy TrailScreen) loads only when the player opens Cold
 * Trail, never at discovery time.
 *
 * The adapter's callback prop is an optional extra on ScreenProps: a
 * component that only needs `state` still satisfies the contract, and
 * the frame helper (the one caller that knows the shell's callbacks)
 * passes it. `load()` keeps returning the contract type.
 */
type ColdTrailScreenProps = ScreenProps & {
  onLeave?: () => void;
};

const coldTrailScreen: ScreenModule = {
  id: "coldtrail",
  priority: 20,
  surface: "Cold Trail",
  loadingLabel: "Loading Cold Trail…",
  releaseFlag: "coldTrailOpen",
  wants: (state) => state.open?.coldTrailOpen === true,
  load: () =>
    import("./ColdTrailHost.tsx").then(({ ColdTrailHost }) => ({
      default: ({ onLeave }: ColdTrailScreenProps) => (
        <ColdTrailHost onLeave={onLeave ?? (() => {})} />
      ),
    })),
};

export default coldTrailScreen;
