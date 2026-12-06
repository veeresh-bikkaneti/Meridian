import { Component, lazy, Suspense, type ComponentProps, type ReactNode } from "react";
import { withChunkTimeout } from "@/lib/chunk-timeout";

/**
 * The lazy satellite map, owned HERE (TD-06.15b): the play view under
 * `src/components/` must not import `@/map/**`, so the composer passes
 * this host in as a slot (`mapHost`) and the play view renders it with
 * its own internal map props. The chunk stays lazy: MapLibre loads on
 * demand, behind Suspense at the render site.
 *
 * Chunk failure renders the static fallback, never the reload card:
 * the MapLibre chunk can fail to LOAD (stale hashed URL, flaky
 * connection), TIME OUT (withChunkTimeout), or fail to PARSE (a
 * browser too old for the chunk's syntax — the older-iPhone case).
 * React.lazy caches the rejection and the browser negatively caches
 * the failed module for the life of the document, so the error
 * boundary's "Try again" reload fails the same way forever on a parse
 * error. MapChunkBoundary below catches the failure here instead and
 * swaps in ScoutFallbackMap — a playable pin-drop map — with the same
 * marks/spot/reveal/aim props the live map would have received. The
 * outer MapErrorBoundary at the render site still owns the other
 * surfaces (GeoDetective, Cold Trail) and remains the last resort if
 * the fallback chunk itself cannot load.
 */
const SatelliteMap = lazy(() =>
  withChunkTimeout(import("@/map/satellite-map"), "Satellite map"),
);

const ScoutFallbackMap = lazy(() =>
  import("@/map/scout-fallback").then((m) => ({ default: m.ScoutFallbackMap })),
);

// Load the tiny static-fallback chunk as soon as this host module is
// evaluated — before any MapLibre chunk request — so the fallback is
// already warm when a MapLibre failure needs it. Fire-and-forget: if
// the fallback chunk itself fails, the boundary's swap has nothing to
// show and the outer MapErrorBoundary card remains the last resort.
void import("@/map/scout-fallback").catch(() => {});

/**
 * Catches any failure from the lazy satellite map subtree (chunk
 * load, chunk timeout, chunk parse, or a construction/render throw
 * such as GPUInitializationError escaping the map's own catches) and
 * renders `fallback` in its place. No reload, no card: the fallback
 * is a playable map, so the run continues.
 */
export class MapChunkBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { error: Error | null }
> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error): { error: Error } {
    return { error };
  }

  render(): ReactNode {
    return this.state.error ? this.props.fallback : this.props.children;
  }
}

/**
 * Suspense fallback while the lazy satellite-map chunk downloads. Mirrors
 * the in-map tile-loading pill's spinner styling (`.meridian-spinner`).
 */
function MapLoadingFallback() {
  return (
    <div
      role="status"
      data-testid="map-loading"
      className="absolute inset-0 flex items-center justify-center bg-bg"
    >
      <div className="flex items-center gap-2.5 rounded-full border border-line bg-surface py-2.5 pr-5 pl-3.5 text-sm font-medium text-fg">
        <span
          aria-hidden="true"
          className="meridian-spinner block h-4 w-4 rounded-full border-2 border-muted/40 border-t-fg"
        />
        Loading map&hellip;
      </div>
    </div>
  );
}

export type SatelliteMapHostProps = ComponentProps<typeof SatelliteMap>;

/**
 * Renders the lazy satellite map behind its loading fallback. A
 * MapLibre chunk failure swaps in the static Scout fallback map with
 * the same props (marks, spot, revealed from variation, aim) the
 * in-map fallback render uses, so the game stays playable.
 */
export function SatelliteMapHost(props: SatelliteMapHostProps) {
  return (
    <MapChunkBoundary
      fallback={
        <Suspense fallback={<MapLoadingFallback />}>
          <ScoutFallbackMap
            marks={props.marks}
            spot={props.spot}
            revealed={props.variation != null}
            onAim={props.onAim}
          />
        </Suspense>
      }
    >
      <Suspense fallback={<MapLoadingFallback />}>
        <SatelliteMap {...props} />
      </Suspense>
    </MapChunkBoundary>
  );
}
