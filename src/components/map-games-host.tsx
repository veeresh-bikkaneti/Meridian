/**
 * MapGamesHost — the Map Games shelf host (the SubjectsHost pattern).
 *
 * Owns the React.lazy shelf screen so frame-home (entry) carries only
 * this wrapper: the shelf, its globe layer, and its card copy load
 * when the umbrella card is tapped or a #map-games deep link lands.
 * The load is raced against the chunk timeout inside withChunkTimeout
 * — a hung import rejects into MapErrorBoundary's recoverable card
 * instead of spinning the fallback forever.
 */
import { lazy, type ComponentProps, type JSX } from "react";
import { withChunkTimeout } from "@/lib/chunk-timeout";

const loadShelf = () => import("./map-games-shelf");
const MapGamesShelfScreen = lazy(() =>
  withChunkTimeout(loadShelf(), "Map Games shelf").then((m) => ({
    default: m.MapGamesShelf,
  })),
);

type MapGamesHostProps = ComponentProps<
  (typeof import("./map-games-shelf"))["MapGamesShelf"]
>;

export function MapGamesHost(props: MapGamesHostProps): JSX.Element {
  return <MapGamesShelfScreen {...props} />;
}
