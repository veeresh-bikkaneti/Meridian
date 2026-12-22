/**
 * Field Maps clue scenes — one picture per puzzle from its
 * own givens (owner order 2026-12-20). Contour lines, the
 * compass rose, the map ruler and the pacing footprints are
 * drawn; the answer is never drawn. The azimuth dial stage rides with its picture.
 * Module-owned descriptions, Water pattern.
 */
type FilmLabels = { labelSetup: string; labelSolved: string };

export type FieldMapsFilmDescription = (
  | { scene: "contour-close" }
  | { scene: "contour-interval" }
  | { scene: "index-lines" }
  | { scene: "cardinal" }
  | { scene: "convert-ruler" }
  | { scene: "map-ruler" }
  | { scene: "back-azimuth" }
  | { scene: "elevation-gain" }
  | { scene: "valley-v" }
  | { scene: "pacing" }
  | { scene: "acre-thermo" }
  | { scene: "slope" }
  | { scene: "chains" }
) &
  FilmLabels;

export const FIELD_MAPS_FILMS: Record<string, FieldMapsFilmDescription> = {
  "field-maps:contour:steep-or-gentle": {
    scene: "contour-close",
    labelSetup: "Contour lines packed close on one side of a hill",
    labelSolved: "The close lines glow",
  },
  "field-maps:contour:interval-steps": {
    scene: "contour-interval",
    labelSetup: "Two neighbouring contour lines with labels",
    labelSolved: "The step between them glows",
  },
  "field-maps:compass:four-directions": {
    scene: "cardinal",
    labelSetup: "A compass rose with four long points",
    labelSolved: "The rose turns slowly",
  },
  "field-maps:convert:feet-meters": {
    scene: "convert-ruler",
    labelSetup: "A long ruler measured two ways",
    labelSolved: "The ruler marks glow",
  },
  "field-maps:scale:quad-inches": {
    scene: "map-ruler",
    labelSetup: "A ruler laid across a topographic map",
    labelSolved: "The ruler span glows",
  },
  "field-maps:compass:azimuth-dial": {
    scene: "back-azimuth",
    labelSetup: "A compass needle turned toward a landmark",
    labelSolved: "The needle rests on its heading",
  },
  "field-maps:compass:back-azimuth": {
    scene: "back-azimuth",
    labelSetup: "A compass arrow pointing one way with a dashed way back",
    labelSolved: "The dashed arrow glows",
  },
  "field-maps:contour:elevation-gain": {
    scene: "elevation-gain",
    labelSetup: "A climb from a low contour to a high contour",
    labelSolved: "The climb path glows",
  },
  "field-maps:contour:valley-v": {
    scene: "valley-v",
    labelSetup: "Contour lines bending where a stream crosses",
    labelSolved: "The stream flows through the bend",
  },
  "field-maps:pace:known-course": {
    scene: "pacing",
    labelSetup: "Footprints pacing across level ground",
    labelSolved: "The footprints march on",
  },
  "field-maps:convert:acres-and-celsius": {
    scene: "acre-thermo",
    labelSetup: "A square field beside a stream thermometer",
    labelSolved: "The thermometer column glows",
  },
  "field-maps:contour:slope-percent": {
    scene: "slope",
    labelSetup: "A hillside with its rise and run marked",
    labelSolved: "The rise and run glow",
  },
  "field-maps:scale:ground-meters": {
    scene: "map-ruler",
    labelSetup: "A ruler laid along a trail on a map",
    labelSolved: "The ruler span glows",
  },
  "field-maps:pace:chains": {
    scene: "chains",
    labelSetup: "A survey chain stretched across a field",
    labelSolved: "The chain links glow",
  },
};

export const clueSceneFor = (itemId: string): FieldMapsFilmDescription | null =>
  FIELD_MAPS_FILMS[itemId] ?? null;
