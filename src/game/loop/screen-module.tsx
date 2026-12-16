import type {
  ScreenModule,
  ScreenProps,
} from "../../game/screens/contract.ts";
import type { CelebrationSpec } from "@/components/ui/celebration-copy";

/**
 * GeoDetective plug-in screen (TD-06.19c).
 *
 * The frame helper discovers this module through the screen registry and
 * renders it when the shell's loop flag is open. `load()` dynamically
 * imports the host, so the host chunk (and the MapLibre payload behind
 * the host's lazy LoopScreen) loads only when the player opens
 * GeoDetective, never at discovery time.
 *
 * The adapter's callback props are optional extras on ScreenProps: a
 * component that only needs `state` still satisfies the contract, and
 * the frame helper (the one caller that knows the shell's callbacks)
 * passes them. `load()` keeps returning the contract type.
 */
type GeoDetectiveScreenProps = ScreenProps & {
  onLeave?: () => void;
  onDone?: () => void;
  onCelebrate?: (spec: CelebrationSpec) => void;
};

const geoDetectiveScreen: ScreenModule = {
  id: "geodetective",
  priority: 10,
  surface: "GeoDetective",
  loadingLabel: "Loading GeoDetective…",
  releaseFlag: "loopOpen",
  wants: (state) => state.open?.loopOpen === true,
  load: () =>
    import("./GeoDetectiveHost.tsx").then(({ GeoDetectiveHost }) => ({
      default: ({ onLeave, onDone, onCelebrate }: GeoDetectiveScreenProps) => (
        <GeoDetectiveHost
          onLeave={onLeave ?? (() => {})}
          onDone={onDone ?? onLeave ?? (() => {})}
          onCelebrate={onCelebrate ?? (() => {})}
        />
      ),
    })),
};

export default geoDetectiveScreen;
