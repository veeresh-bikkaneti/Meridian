/** ForestFilm — warm storybook plate per question, answer-blind,
 * no text or digits in the image. Lazy chunk via case config. */
import { FieldPlate } from "../../kit/FieldPlate.tsx";
import plate0 from "./plates/basal-calc.webp";
import plate1 from "./plates/basal-meaning.webp";
import plate2 from "./plates/board-foot.webp";
import plate3 from "./plates/per-acre-basal.webp";
import plate4 from "./plates/thick-counts.webp";
import plate5 from "./plates/basal-metric.webp";
import plate6 from "./plates/basal-one-trunk.webp";
import plate7 from "./plates/basal-per-acre.webp";
import plate8 from "./plates/dbh-tape-around.webp";
import plate9 from "./plates/dbh-tape-reading.webp";
import plate10 from "./plates/canopy-not-always.webp";
import plate11 from "./plates/fuel-and-seedlings.webp";
import plate12 from "./plates/full-plan.webp";
import plate13 from "./plates/goal-first.webp";
import plate14 from "./plates/low-fire-effect.webp";
import plate15 from "./plates/prescribed-meaning.webp";
import plate16 from "./plates/regrowth-watch.webp";
import plate17 from "./plates/seedling-light.webp";
import plate18 from "./plates/site-plan.webp";
import plate19 from "./plates/surface-fuel.webp";
import plate20 from "./plates/height-clinometer.webp";
import plate21 from "./plates/height-look-up.webp";
import plate22 from "./plates/height-percent-slope.webp";
import plate23 from "./plates/canopy-roof.webp";
import plate24 from "./plates/floor-shade.webp";
import plate25 from "./plates/habitat-needs.webp";
import plate26 from "./plates/layer-change.webp";
import plate27 from "./plates/leaf-food.webp";
import plate28 from "./plates/plan-habitat.webp";
import plate29 from "./plates/roots-drink.webp";
import plate30 from "./plates/shade-tolerant-choice.webp";
import plate31 from "./plates/sun-loving-seedling.webp";
import plate32 from "./plates/understory-home.webp";
import plate33 from "./plates/acre-size.webp";
import plate34 from "./plates/closer-spacing.webp";
import plate35 from "./plates/expand-tenth.webp";
import plate36 from "./plates/factor-size.webp";
import plate37 from "./plates/fair-plots.webp";
import plate38 from "./plates/plot-why.webp";
import plate39 from "./plates/spacing-plot-expansion.webp";
import plate40 from "./plates/spacing-row.webp";
import plate41 from "./plates/spacing-square.webp";
import plate42 from "./plates/spacing-trees-per-acre.webp";
import plate43 from "./plates/bare-rock.webp";
import plate44 from "./plates/disturbance-example.webp";
import plate45 from "./plates/faster-secondary.webp";
import plate46 from "./plates/first-plants.webp";
import plate47 from "./plates/new-disturbance.webp";
import plate48 from "./plates/path-varies.webp";
import plate49 from "./plates/predict-check.webp";
import plate50 from "./plates/shade-later.webp";
import plate51 from "./plates/soil-remains.webp";
import plate52 from "./plates/stage-order.webp";
import plate53 from "./plates/add-eyes.webp";
import plate54 from "./plates/angle-bigger.webp";
import plate55 from "./plates/percent-height.webp";
import plate56 from "./plates/percent-meaning.webp";
import plate57 from "./plates/slope-distance.webp";
import plate58 from "./plates/slope-signs.webp";
import plate59 from "./plates/triangle-climb.webp";
import plate60 from "./plates/around-vs-across.webp";
import plate61 from "./plates/biltmore-align.webp";
import plate62 from "./plates/biltmore-vs-tape.webp";
import plate63 from "./plates/circ-to-diam.webp";
import plate64 from "./plates/dbh-place.webp";
import plate65 from "./plates/slope-dbh.webp";
import plate66 from "./plates/tape-job.webp";
import plate67 from "./plates/uneven-trunk.webp";
import plate68 from "./plates/volume-board-feet.webp";
import plate69 from "./plates/volume-log.webp";
const PLATES: Record<string, string> = {
  "forest-cruiser:basal-area-and-volume:basal-calc": plate0,
  "forest-cruiser:basal-area-and-volume:basal-meaning": plate1,
  "forest-cruiser:basal-area-and-volume:board-foot": plate2,
  "forest-cruiser:basal-area-and-volume:per-acre-basal": plate3,
  "forest-cruiser:basal-area-and-volume:thick-counts": plate4,
  "forest-cruiser:basal-area:metric-trunk": plate5,
  "forest-cruiser:basal-area:one-trunk": plate6,
  "forest-cruiser:basal-area:per-acre": plate7,
  "forest-cruiser:dbh:tape-around-trunk": plate8,
  "forest-cruiser:dbh:tape-reading": plate9,
  "forest-cruiser:fire-and-stewardship:canopy-not-always": plate10,
  "forest-cruiser:fire-and-stewardship:fuel-and-seedlings": plate11,
  "forest-cruiser:fire-and-stewardship:full-plan": plate12,
  "forest-cruiser:fire-and-stewardship:goal-first": plate13,
  "forest-cruiser:fire-and-stewardship:low-fire-effect": plate14,
  "forest-cruiser:fire-and-stewardship:prescribed-meaning": plate15,
  "forest-cruiser:fire-and-stewardship:regrowth-watch": plate16,
  "forest-cruiser:fire-and-stewardship:seedling-light": plate17,
  "forest-cruiser:fire-and-stewardship:site-plan": plate18,
  "forest-cruiser:fire-and-stewardship:surface-fuel": plate19,
  "forest-cruiser:height:clinometer-sightline": plate20,
  "forest-cruiser:height:look-up-triangle": plate21,
  "forest-cruiser:height:percent-slope": plate22,
  "forest-cruiser:meet-the-forest:canopy-roof": plate23,
  "forest-cruiser:meet-the-forest:floor-shade": plate24,
  "forest-cruiser:meet-the-forest:habitat-needs": plate25,
  "forest-cruiser:meet-the-forest:layer-change": plate26,
  "forest-cruiser:meet-the-forest:leaf-food": plate27,
  "forest-cruiser:meet-the-forest:plan-habitat": plate28,
  "forest-cruiser:meet-the-forest:roots-drink": plate29,
  "forest-cruiser:meet-the-forest:shade-tolerant-choice": plate30,
  "forest-cruiser:meet-the-forest:sun-loving-seedling": plate31,
  "forest-cruiser:meet-the-forest:understory-home": plate32,
  "forest-cruiser:spacing-and-plots:acre-size": plate33,
  "forest-cruiser:spacing-and-plots:closer-spacing": plate34,
  "forest-cruiser:spacing-and-plots:expand-tenth": plate35,
  "forest-cruiser:spacing-and-plots:factor-size": plate36,
  "forest-cruiser:spacing-and-plots:fair-plots": plate37,
  "forest-cruiser:spacing-and-plots:plot-why": plate38,
  "forest-cruiser:spacing:plot-expansion": plate39,
  "forest-cruiser:spacing:row-of-trees": plate40,
  "forest-cruiser:spacing:square-spaces": plate41,
  "forest-cruiser:spacing:trees-per-acre": plate42,
  "forest-cruiser:succession:bare-rock": plate43,
  "forest-cruiser:succession:disturbance-example": plate44,
  "forest-cruiser:succession:faster-secondary": plate45,
  "forest-cruiser:succession:first-plants": plate46,
  "forest-cruiser:succession:new-disturbance": plate47,
  "forest-cruiser:succession:path-varies": plate48,
  "forest-cruiser:succession:predict-check": plate49,
  "forest-cruiser:succession:shade-later": plate50,
  "forest-cruiser:succession:soil-remains": plate51,
  "forest-cruiser:succession:stage-order": plate52,
  "forest-cruiser:tree-height:add-eyes": plate53,
  "forest-cruiser:tree-height:angle-bigger": plate54,
  "forest-cruiser:tree-height:percent-height": plate55,
  "forest-cruiser:tree-height:percent-meaning": plate56,
  "forest-cruiser:tree-height:slope-distance": plate57,
  "forest-cruiser:tree-height:slope-signs": plate58,
  "forest-cruiser:tree-height:triangle-climb": plate59,
  "forest-cruiser:trunk-diameter:around-vs-across": plate60,
  "forest-cruiser:trunk-diameter:biltmore-align": plate61,
  "forest-cruiser:trunk-diameter:biltmore-vs-tape": plate62,
  "forest-cruiser:trunk-diameter:circ-to-diam": plate63,
  "forest-cruiser:trunk-diameter:dbh-place": plate64,
  "forest-cruiser:trunk-diameter:slope-dbh": plate65,
  "forest-cruiser:trunk-diameter:tape-job": plate66,
  "forest-cruiser:trunk-diameter:uneven-trunk": plate67,
  "forest-cruiser:volume:board-feet-rule": plate68,
  "forest-cruiser:volume:log-cylinder": plate69,
};
/** Same-origin plate file for a record, for lesson section
 * pictures. Alt text and captions live with the caller/manifest. */
export const forestPlateSrc = (itemId: string): string | undefined => PLATES[itemId];
export const hasForestFilmPlate = (itemId: string): boolean => itemId in PLATES;
export function ForestFilm({ itemId, labelSetup, labelSolved, phase, reduced }: {
  itemId: string; labelSetup: string; labelSolved: string;
  phase: "setup" | "solved"; reduced: boolean;
}): React.ReactElement | null {
  return <FieldPlate src={PLATES[itemId]} labelSetup={labelSetup} labelSolved={labelSolved} phase={phase} reduced={reduced} classPrefix="fcf" />;
}
