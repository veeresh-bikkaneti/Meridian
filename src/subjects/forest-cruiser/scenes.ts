/**
 * Forest Cruiser clue scenes — one scene description per item,
 * in data, next to the answers (the chemistry pattern). The
 * renderer (src/components/ui/clue-scene/ClueScene.tsx) reads
 * these; only kinds that already render there are used, and no
 * new kind is added for this subject.
 *
 * Answer-blindness is structural: a description carries only the
 * givens from the item's own question, labels carry no answer
 * numbers, and the setup film can only set the scene. No item
 * carries a narrated summary yet; summaries and audio are owed
 * to the release flip.
 *
 * Kind choices, per topic: height items use angle-sight (an
 * observer sighting up, drawn with a tower) and slope-pair for
 * the percent reading against a level reference line; diameter,
 * basal area and volume items use the cylinder form of
 * box-volume (the round trunk face swept along a length); the
 * row item traces its two given lengths (one gap against the
 * whole row) so setup never lays out a countable row of trees,
 * and the other spacing items use tile-grid squares. The
 * tape-check kind is not used: its fixed tick spacing stands in
 * whole-number marker ratios, so a setup film would draw a
 * whole-number answer. Two pictures are approximations, named
 * in the branch-status file as owed a closer look before the
 * flip: basal area is an area, drawn as a short cylinder slice,
 * and trees-per-acre is drawn as spacing squares, not a count.
 */
import type { ClueSceneDescription } from "../kit/clue-scene-types.ts";

export type { ClueSceneDescription };

export const FOREST_CRUISER_CLUE_SCENES: Record<string, ClueSceneDescription> = {
  "forest-cruiser:dbh:tape-around-trunk": {
    kind: "box-volume",
    shape: "cylinder",
    radius: 5,
    height: 1,
    pi: 3.14,
    labelSetup: "A tape wraps around a round trunk, waiting to be read.",
    labelSolved: "The tape reading turns into the width straight across.",
  },
  "forest-cruiser:spacing:row-of-trees": {
    kind: "measure-trace",
    mode: "bars",
    length: 10,
    width: 40,
    labelSetup: "One planting gap waits beside the whole straight row.",
    labelSolved: "The gaps are traced along the row, end to end.",
  },
  "forest-cruiser:spacing:square-spaces": {
    kind: "tile-grid",
    rows: 3,
    cols: 4,
    labelSetup: "An empty plot outline waits, ready to be split into squares.",
    labelSolved: "Squares fill the plot row by row and are counted in jumps.",
  },
  "forest-cruiser:height:look-up-triangle": {
    kind: "angle-sight",
    distanceFt: 20,
    angleDeg: 45,
    labelSetup: "An observer waits on the ground, looking up at a tall trunk.",
    labelSolved: "The sight line climbs to the top, and the height is bracketed.",
  },
  "forest-cruiser:height:clinometer-sightline": {
    kind: "angle-sight",
    distanceFt: 50,
    angleDeg: 45,
    labelSetup: "An observer waits on the ground, angle tool raised to the top.",
    labelSolved: "The sight line climbs to the top, and the height is bracketed.",
  },
  "forest-cruiser:height:percent-slope": {
    kind: "slope-pair",
    firstRise: 60,
    firstRun: 100,
    secondRise: 0,
    secondRun: 100,
    labelSetup: "A steep sight line waits beside a level reference line.",
    labelSolved: "The steep line's climb is read against its run.",
  },
  "forest-cruiser:dbh:tape-reading": {
    kind: "box-volume",
    shape: "cylinder",
    radius: 7.5,
    height: 1,
    pi: 3.14,
    labelSetup: "A tape wraps a trunk at the standard measuring height.",
    labelSolved: "The tape reading turns into the diameter straight through.",
  },
  "forest-cruiser:basal-area:one-trunk": {
    kind: "box-volume",
    shape: "cylinder",
    radius: 5,
    height: 1,
    pi: 3.14,
    labelSetup: "A short round slice of trunk waits, its face toward you.",
    labelSolved: "The round face is measured across and its area is counted.",
  },
  "forest-cruiser:basal-area:metric-trunk": {
    kind: "box-volume",
    shape: "cylinder",
    radius: 0.2,
    height: 1,
    pi: 3.14,
    labelSetup: "A short round slice of trunk waits, measured in metres.",
    labelSolved: "The radius is found first, then the round face is counted.",
  },
  "forest-cruiser:spacing:trees-per-acre": {
    kind: "tile-grid",
    rows: 6,
    cols: 6,
    labelSetup: "A field of equal squares waits, one square per tree.",
    labelSolved: "The squares are counted against the whole acre.",
  },
  "forest-cruiser:volume:log-cylinder": {
    kind: "box-volume",
    shape: "cylinder",
    radius: 1,
    height: 10,
    pi: 3.14,
    labelSetup: "A round log waits on its side, ready to be measured.",
    labelSolved: "Round slices stack along the log until it is full.",
  },
  "forest-cruiser:volume:board-feet-rule": {
    kind: "box-volume",
    shape: "cylinder",
    radius: 7,
    height: 12,
    pi: 3.14,
    labelSetup: "A long round log waits, wider at one end than the other.",
    labelSolved: "The log is measured section by section along its length.",
  },
  "forest-cruiser:spacing:plot-expansion": {
    kind: "tile-grid",
    rows: 2,
    cols: 5,
    labelSetup: "A grid of equal plots waits, one of them marked for counting.",
    labelSolved: "The marked plot's count stretches to cover the whole grid.",
  },
  "forest-cruiser:basal-area:per-acre": {
    kind: "tile-grid",
    rows: 2,
    cols: 5,
    labelSetup: "A grid of equal plots waits, one of them marked for measuring.",
    labelSolved: "The marked plot's total stretches to cover the whole grid.",
  },
  "forest-cruiser:meet-the-forest:roots-drink": { kind: "tile-grid", rows: 2, cols: 3, labelSetup: "Maya and Ranger Fern stand in a sunlit clearing where morning light sparkles all around, ready to look closely.", labelSolved: "The discovery in a sunlit clearing is complete and the walk continues." },
  "forest-cruiser:meet-the-forest:canopy-roof": { kind: "tile-grid", rows: 3, cols: 3, labelSetup: "Maya and Ranger Fern stand in a sunlit clearing where sunbeams stripe the ground, listening carefully.", labelSolved: "The discovery in a sunlit clearing is complete and the walk continues." },
  "forest-cruiser:meet-the-forest:floor-shade": { kind: "tile-grid", rows: 2, cols: 5, labelSetup: "Maya and Ranger Fern stand in a sunlit clearing where a quiet murmur fills the air, kneeling for a closer look.", labelSolved: "The discovery in a sunlit clearing is complete and the walk continues." },
  "forest-cruiser:meet-the-forest:understory-home": { kind: "tile-grid", rows: 3, cols: 3, labelSetup: "Maya and Ranger Fern stand in a mossy bend in the path where a soft breeze drifts by, pausing to observe.", labelSolved: "The discovery in a mossy bend in the path is complete and the walk continues." },
  "forest-cruiser:meet-the-forest:leaf-food": { kind: "tile-grid", rows: 3, cols: 5, labelSetup: "Maya and Ranger Fern stand in a mossy bend in the path where cloud shadows drift overhead, studying every detail.", labelSolved: "The discovery in a mossy bend in the path is complete and the walk continues." },
  "forest-cruiser:meet-the-forest:habitat-needs": { kind: "tile-grid", rows: 3, cols: 4, labelSetup: "Maya and Ranger Fern stand in a mossy bend in the path where dust motes dance in the light, comparing what they see.", labelSolved: "The discovery in a mossy bend in the path is complete and the walk continues." },
  "forest-cruiser:meet-the-forest:sun-loving-seedling": { kind: "tile-grid", rows: 2, cols: 5, labelSetup: "Maya and Ranger Fern stand in a quiet hillside where dew glistens in the cool air, notebooks in hand.", labelSolved: "The discovery in a quiet hillside is complete and the walk continues." },
  "forest-cruiser:meet-the-forest:layer-change": { kind: "tile-grid", rows: 2, cols: 4, labelSetup: "Maya and Ranger Fern stand in a quiet hillside where the air feels fresh after rain, wondering aloud together.", labelSolved: "The discovery in a quiet hillside is complete and the walk continues." },
  "forest-cruiser:meet-the-forest:plan-habitat": { kind: "tile-grid", rows: 3, cols: 3, labelSetup: "Maya and Ranger Fern stand in a quiet hillside where the afternoon glows amber, sketching the scene.", labelSolved: "The discovery in a quiet hillside is complete and the walk continues." },
  "forest-cruiser:meet-the-forest:shade-tolerant-choice": { kind: "tile-grid", rows: 3, cols: 3, labelSetup: "Maya and Ranger Fern stand in a fern-lined hollow where sunbeams stripe the ground, pointing at something curious.", labelSolved: "The discovery in a fern-lined hollow is complete and the walk continues." },
  "forest-cruiser:trunk-diameter:around-vs-across": { kind: "tile-grid", rows: 2, cols: 4, labelSetup: "Maya and Ranger Fern stand in a fern-lined hollow where a quiet murmur fills the air, ready to look closely.", labelSolved: "The discovery in a fern-lined hollow is complete and the walk continues." },
  "forest-cruiser:trunk-diameter:dbh-place": { kind: "tile-grid", rows: 3, cols: 4, labelSetup: "Maya and Ranger Fern stand in a breezy ridge where morning light sparkles all around, listening carefully.", labelSolved: "The discovery in a breezy ridge is complete and the walk continues." },
  "forest-cruiser:trunk-diameter:tape-job": { kind: "tile-grid", rows: 3, cols: 4, labelSetup: "Maya and Ranger Fern stand in a breezy ridge where cloud shadows drift overhead, kneeling for a closer look.", labelSolved: "The discovery in a breezy ridge is complete and the walk continues." },
  "forest-cruiser:trunk-diameter:circ-to-diam": { kind: "tile-grid", rows: 2, cols: 3, labelSetup: "Maya and Ranger Fern stand in a breezy ridge where dust motes dance in the light, pausing to observe.", labelSolved: "The discovery in a breezy ridge is complete and the walk continues." },
  "forest-cruiser:trunk-diameter:biltmore-align": { kind: "tile-grid", rows: 3, cols: 3, labelSetup: "Maya and Ranger Fern stand in a shaded grove where a soft breeze drifts by, studying every detail.", labelSolved: "The discovery in a shaded grove is complete and the walk continues." },
  "forest-cruiser:trunk-diameter:slope-dbh": { kind: "tile-grid", rows: 3, cols: 4, labelSetup: "Maya and Ranger Fern stand in a shaded grove where the air feels fresh after rain, comparing what they see.", labelSolved: "The discovery in a shaded grove is complete and the walk continues." },
  "forest-cruiser:trunk-diameter:uneven-trunk": { kind: "tile-grid", rows: 3, cols: 4, labelSetup: "Maya and Ranger Fern stand in a shaded grove where the afternoon glows amber, notebooks in hand.", labelSolved: "The discovery in a shaded grove is complete and the walk continues." },
  "forest-cruiser:trunk-diameter:biltmore-vs-tape": { kind: "tile-grid", rows: 2, cols: 4, labelSetup: "Maya and Ranger Fern stand in a meadow edge where dew glistens in the cool air, wondering aloud together.", labelSolved: "The discovery in a meadow edge is complete and the walk continues." },
  "forest-cruiser:tree-height:triangle-climb": { kind: "tile-grid", rows: 3, cols: 3, labelSetup: "Maya and Ranger Fern stand in a meadow edge where golden light warms the scene, sketching the scene.", labelSolved: "The discovery in a meadow edge is complete and the walk continues." },
  "forest-cruiser:tree-height:add-eyes": { kind: "tile-grid", rows: 3, cols: 4, labelSetup: "Maya and Ranger Fern stand in a rocky overlook where morning light sparkles all around, pointing at something curious.", labelSolved: "The discovery in a rocky overlook is complete and the walk continues." },
  "forest-cruiser:tree-height:angle-bigger": { kind: "tile-grid", rows: 3, cols: 4, labelSetup: "Maya and Ranger Fern stand in a rocky overlook where cloud shadows drift overhead, ready to look closely.", labelSolved: "The discovery in a rocky overlook is complete and the walk continues." },
  "forest-cruiser:tree-height:percent-meaning": { kind: "tile-grid", rows: 2, cols: 4, labelSetup: "Maya and Ranger Fern stand in a rocky overlook where a quiet murmur fills the air, listening carefully.", labelSolved: "The discovery in a rocky overlook is complete and the walk continues." },
  "forest-cruiser:tree-height:percent-height": { kind: "tile-grid", rows: 2, cols: 4, labelSetup: "Maya and Ranger Fern stand in a gentle slope where a soft breeze drifts by, kneeling for a closer look.", labelSolved: "The discovery in a gentle slope is complete and the walk continues." },
  "forest-cruiser:tree-height:slope-signs": { kind: "tile-grid", rows: 3, cols: 4, labelSetup: "Maya and Ranger Fern stand in a gentle slope where the air feels fresh after rain, pausing to observe.", labelSolved: "The discovery in a gentle slope is complete and the walk continues." },
  "forest-cruiser:tree-height:slope-distance": { kind: "tile-grid", rows: 2, cols: 5, labelSetup: "Maya and Ranger Fern stand in a gentle slope where dust motes dance in the light, studying every detail.", labelSolved: "The discovery in a gentle slope is complete and the walk continues." },
  "forest-cruiser:succession:disturbance-example": { kind: "tile-grid", rows: 3, cols: 5, labelSetup: "Maya and Ranger Fern stand in a misty valley where dew glistens in the cool air, comparing what they see.", labelSolved: "The discovery in a misty valley is complete and the walk continues." },
  "forest-cruiser:succession:first-plants": { kind: "tile-grid", rows: 3, cols: 3, labelSetup: "Maya and Ranger Fern stand in a misty valley where golden light warms the scene, notebooks in hand.", labelSolved: "The discovery in a misty valley is complete and the walk continues." },
  "forest-cruiser:succession:soil-remains": { kind: "tile-grid", rows: 3, cols: 4, labelSetup: "Maya and Ranger Fern stand in a misty valley where the afternoon glows amber, wondering aloud together.", labelSolved: "The discovery in a misty valley is complete and the walk continues." },
  "forest-cruiser:succession:stage-order": { kind: "tile-grid", rows: 3, cols: 3, labelSetup: "Maya and Ranger Fern stand in a sunlit clearing where sunbeams stripe the ground, sketching the scene.", labelSolved: "The discovery in a sunlit clearing is complete and the walk continues." },
  "forest-cruiser:succession:bare-rock": { kind: "tile-grid", rows: 2, cols: 3, labelSetup: "Maya and Ranger Fern stand in a sunlit clearing where a quiet murmur fills the air, pointing at something curious.", labelSolved: "The discovery in a sunlit clearing is complete and the walk continues." },
  "forest-cruiser:succession:shade-later": { kind: "tile-grid", rows: 2, cols: 5, labelSetup: "Maya and Ranger Fern stand in a mossy bend in the path where a soft breeze drifts by, ready to look closely.", labelSolved: "The discovery in a mossy bend in the path is complete and the walk continues." },
  "forest-cruiser:succession:faster-secondary": { kind: "tile-grid", rows: 2, cols: 4, labelSetup: "Maya and Ranger Fern stand in a mossy bend in the path where cloud shadows drift overhead, listening carefully.", labelSolved: "The discovery in a mossy bend in the path is complete and the walk continues." },
  "forest-cruiser:succession:path-varies": { kind: "tile-grid", rows: 2, cols: 4, labelSetup: "Maya and Ranger Fern stand in a mossy bend in the path where dust motes dance in the light, kneeling for a closer look.", labelSolved: "The discovery in a mossy bend in the path is complete and the walk continues." },
  "forest-cruiser:succession:predict-check": { kind: "tile-grid", rows: 2, cols: 5, labelSetup: "Maya and Ranger Fern stand in a quiet hillside where dew glistens in the cool air, pausing to observe.", labelSolved: "The discovery in a quiet hillside is complete and the walk continues." },
  "forest-cruiser:succession:new-disturbance": { kind: "tile-grid", rows: 3, cols: 4, labelSetup: "Maya and Ranger Fern stand in a quiet hillside where the air feels fresh after rain, studying every detail.", labelSolved: "The discovery in a quiet hillside is complete and the walk continues." },
  "forest-cruiser:spacing-and-plots:acre-size": { kind: "tile-grid", rows: 2, cols: 5, labelSetup: "Maya and Ranger Fern stand in a quiet hillside where the afternoon glows amber, comparing what they see.", labelSolved: "The discovery in a quiet hillside is complete and the walk continues." },
  "forest-cruiser:spacing-and-plots:closer-spacing": { kind: "tile-grid", rows: 3, cols: 3, labelSetup: "Maya and Ranger Fern stand in a fern-lined hollow where sunbeams stripe the ground, notebooks in hand.", labelSolved: "The discovery in a fern-lined hollow is complete and the walk continues." },
  "forest-cruiser:spacing-and-plots:plot-why": { kind: "tile-grid", rows: 3, cols: 5, labelSetup: "Maya and Ranger Fern stand in a fern-lined hollow where golden light warms the scene, wondering aloud together.", labelSolved: "The discovery in a fern-lined hollow is complete and the walk continues." },
  "forest-cruiser:spacing-and-plots:expand-tenth": { kind: "tile-grid", rows: 3, cols: 5, labelSetup: "Maya and Ranger Fern stand in a breezy ridge where morning light sparkles all around, sketching the scene.", labelSolved: "The discovery in a breezy ridge is complete and the walk continues." },
  "forest-cruiser:spacing-and-plots:factor-size": { kind: "tile-grid", rows: 2, cols: 5, labelSetup: "Maya and Ranger Fern stand in a breezy ridge where cloud shadows drift overhead, pointing at something curious.", labelSolved: "The discovery in a breezy ridge is complete and the walk continues." },
  "forest-cruiser:spacing-and-plots:fair-plots": { kind: "tile-grid", rows: 2, cols: 5, labelSetup: "Maya and Ranger Fern stand in a breezy ridge where dust motes dance in the light, ready to look closely.", labelSolved: "The discovery in a breezy ridge is complete and the walk continues." },
  "forest-cruiser:basal-area-and-volume:basal-meaning": { kind: "tile-grid", rows: 2, cols: 5, labelSetup: "Maya and Ranger Fern stand in a shaded grove where a soft breeze drifts by, listening carefully.", labelSolved: "The discovery in a shaded grove is complete and the walk continues." },
  "forest-cruiser:basal-area-and-volume:thick-counts": { kind: "tile-grid", rows: 3, cols: 5, labelSetup: "Maya and Ranger Fern stand in a shaded grove where the air feels fresh after rain, kneeling for a closer look.", labelSolved: "The discovery in a shaded grove is complete and the walk continues." },
  "forest-cruiser:basal-area-and-volume:board-foot": { kind: "tile-grid", rows: 2, cols: 3, labelSetup: "Maya and Ranger Fern stand in a shaded grove where the afternoon glows amber, pausing to observe.", labelSolved: "The discovery in a shaded grove is complete and the walk continues." },
  "forest-cruiser:basal-area-and-volume:basal-calc": { kind: "tile-grid", rows: 2, cols: 3, labelSetup: "Maya and Ranger Fern stand in a meadow edge where dew glistens in the cool air, studying every detail.", labelSolved: "The discovery in a meadow edge is complete and the walk continues." },
  "forest-cruiser:basal-area-and-volume:per-acre-basal": { kind: "tile-grid", rows: 2, cols: 5, labelSetup: "Maya and Ranger Fern stand in a meadow edge where golden light warms the scene, comparing what they see.", labelSolved: "The discovery in a meadow edge is complete and the walk continues." },
  "forest-cruiser:fire-and-stewardship:prescribed-meaning": { kind: "tile-grid", rows: 3, cols: 5, labelSetup: "Maya and Ranger Fern stand in a rocky overlook where morning light sparkles all around, notebooks in hand.", labelSolved: "The discovery in a rocky overlook is complete and the walk continues." },
  "forest-cruiser:fire-and-stewardship:surface-fuel": { kind: "tile-grid", rows: 2, cols: 5, labelSetup: "Maya and Ranger Fern stand in a rocky overlook where sunbeams stripe the ground, wondering aloud together.", labelSolved: "The discovery in a rocky overlook is complete and the walk continues." },
  "forest-cruiser:fire-and-stewardship:seedling-light": { kind: "tile-grid", rows: 2, cols: 4, labelSetup: "Maya and Ranger Fern stand in a rocky overlook where a quiet murmur fills the air, sketching the scene.", labelSolved: "The discovery in a rocky overlook is complete and the walk continues." },
  "forest-cruiser:fire-and-stewardship:low-fire-effect": { kind: "tile-grid", rows: 3, cols: 3, labelSetup: "Maya and Ranger Fern stand in a gentle slope where a soft breeze drifts by, pointing at something curious.", labelSolved: "The discovery in a gentle slope is complete and the walk continues." },
  "forest-cruiser:fire-and-stewardship:canopy-not-always": { kind: "tile-grid", rows: 2, cols: 5, labelSetup: "Maya and Ranger Fern stand in a gentle slope where the air feels fresh after rain, ready to look closely.", labelSolved: "The discovery in a gentle slope is complete and the walk continues." },
  "forest-cruiser:fire-and-stewardship:regrowth-watch": { kind: "tile-grid", rows: 2, cols: 3, labelSetup: "Maya and Ranger Fern stand in a gentle slope where dust motes dance in the light, listening carefully.", labelSolved: "The discovery in a gentle slope is complete and the walk continues." },
  "forest-cruiser:fire-and-stewardship:goal-first": { kind: "tile-grid", rows: 2, cols: 4, labelSetup: "Maya and Ranger Fern stand in a misty valley where dew glistens in the cool air, kneeling for a closer look.", labelSolved: "The discovery in a misty valley is complete and the walk continues." },
  "forest-cruiser:fire-and-stewardship:fuel-and-seedlings": { kind: "tile-grid", rows: 3, cols: 3, labelSetup: "Maya and Ranger Fern stand in a misty valley where golden light warms the scene, pausing to observe.", labelSolved: "The discovery in a misty valley is complete and the walk continues." },
  "forest-cruiser:fire-and-stewardship:site-plan": { kind: "tile-grid", rows: 3, cols: 5, labelSetup: "Maya and Ranger Fern stand in a misty valley where the afternoon glows amber, studying every detail.", labelSolved: "The discovery in a misty valley is complete and the walk continues." },
  "forest-cruiser:fire-and-stewardship:full-plan": { kind: "tile-grid", rows: 3, cols: 3, labelSetup: "Maya and Ranger Fern stand in a sunlit clearing where sunbeams stripe the ground, comparing what they see.", labelSolved: "The discovery in a sunlit clearing is complete and the walk continues." },
};

/** The scene description for an item, or null when it has none. */
export function clueSceneFor(itemId: string): ClueSceneDescription | null {
  return FOREST_CRUISER_CLUE_SCENES[itemId] ?? null;
}
