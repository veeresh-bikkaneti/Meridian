/**
 * Soil scene data (layer 1: description shapes only, no
 * subject imports, no runtime logic beyond one frame
 * constant).
 *
 * A soil scene is a small SVG drawing whose layout data is
 * always the item's own givens: the pin sits where the
 * question's mix points, the strip marks the question's
 * readings, the cut highlights the layer the question
 * asks about only once the child has answered. Nothing
 * here names a region, a class or an answer word, so the
 * setup film cannot leak the solve.
 *
 * SOIL_SCENE_TRIANGLE is the one frame every triangle
 * drawing shares: the subject's scenes module computes
 * pin positions against it, and the renderer draws it.
 * One source of truth, in the kit, because layers point
 * down — the renderer may not import the subject, and
 * the subject may not import the renderer.
 */

export type SoilSceneData =
  | { scene: "texture-jar" }
  | { scene: "texture-triangle"; pinX: number; pinY: number }
  | { scene: "profile-cut"; focus: "O" | "A" | "E" | "B" | "C" | "R" | "all" }
  | { scene: "ph-strip"; readings: number[] }
  | { scene: "water-pour" }
  | { scene: "slope-rain"; rows: "none" | "across" }
  | { scene: "terrace-steps" }
  | { scene: "soil-map" };

/** The texture triangle's corners in the 320x190 scene frame. */
export const SOIL_SCENE_TRIANGLE = {
  top: { x: 160, y: 22 },
  bottomLeft: { x: 34, y: 166 },
  bottomRight: { x: 286, y: 166 },
} as const;
