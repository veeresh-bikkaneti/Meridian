/** 56 new Forest beta records, assembled from per-topic files. */
import { FOREST_MEET_THE_FOREST_RECORDS } from "./meet-the-forest/items.ts";
import { FOREST_TRUNK_DIAMETER_RECORDS } from "./trunk-diameter/items.ts";
import { FOREST_TREE_HEIGHT_RECORDS } from "./tree-height/items.ts";
import { FOREST_SUCCESSION_RECORDS } from "./succession/items.ts";
import { FOREST_SPACING_AND_PLOTS_RECORDS } from "./spacing-and-plots/items.ts";
import { FOREST_BASAL_AREA_AND_VOLUME_RECORDS } from "./basal-area-and-volume/items.ts";
import { FOREST_FIRE_AND_STEWARDSHIP_RECORDS } from "./fire-and-stewardship/items.ts";
import type { SubjectItem } from "../../kit/subject-item.ts";

export const FOREST_NEW_RECORDS: SubjectItem[] = [
  ...FOREST_MEET_THE_FOREST_RECORDS,
  ...FOREST_TRUNK_DIAMETER_RECORDS,
  ...FOREST_TREE_HEIGHT_RECORDS,
  ...FOREST_SUCCESSION_RECORDS,
  ...FOREST_SPACING_AND_PLOTS_RECORDS,
  ...FOREST_BASAL_AREA_AND_VOLUME_RECORDS,
  ...FOREST_FIRE_AND_STEWARDSHIP_RECORDS,
];
