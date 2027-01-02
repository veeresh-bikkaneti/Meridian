/**
 * SoilFilm — one warm storybook plate per question, all 70 records.
 * Slug comes from plate-map.ts (the wiring data); this module only
 * resolves slug -> bundled asset. Answer-blind plates: no labels,
 * digits or choice text. Lazy chunk via case config; FieldPlate
 * lazy-loads the single <img> a question actually shows.
 */
import { FieldPlate } from "../../kit/FieldPlate.tsx";
import { SOIL_PLATE_REUSE } from "./plate-map.ts";
import textureFeel from "./plates/texture-feel.webp";
import triangleDrag from "./plates/triangle-drag.webp";
import triangleRead from "./plates/triangle-read.webp";
import partsSum from "./plates/parts-sum.webp";
import profileTop from "./plates/profile-top.webp";
import profileBedrock from "./plates/profile-bedrock.webp";
import profileSubsoil from "./plates/profile-subsoil.webp";
import profileOrder from "./plates/profile-order.webp";
import chemistryAcid from "./plates/chemistry-acid.webp";
import phNutrients from "./plates/ph-nutrients.webp";
import chemistryTenTimes from "./plates/chemistry-ten-times.webp";
import chemistryDrain from "./plates/chemistry-drain.webp";
import stewardshipRunoff from "./plates/stewardship-runoff.webp";
import stewardshipContour from "./plates/stewardship-contour.webp";
import stewardshipTerraces from "./plates/stewardship-terraces.webp";
import formationHorizons from "./plates/formation-horizons.webp";
import structureDrainage from "./plates/structure-drainage.webp";
import erosionConservation from "./plates/erosion-conservation.webp";
import landCapability from "./plates/land-capability.webp";
import surveyMaps from "./plates/survey-maps.webp";

/** Every plate slug plate-map.ts may name. A slug missing here makes
 * hasSoilFilmPlate false, so a wiring typo fails visible in tests
 * instead of silently rendering the flat scene. */
export const SOIL_PLATE_ASSETS: Record<string, string> = {
  "texture-feel": textureFeel,
  "triangle-drag": triangleDrag,
  "triangle-read": triangleRead,
  "parts-sum": partsSum,
  "profile-top": profileTop,
  "profile-bedrock": profileBedrock,
  "profile-subsoil": profileSubsoil,
  "profile-order": profileOrder,
  "chemistry-acid": chemistryAcid,
  "ph-nutrients": phNutrients,
  "chemistry-ten-times": chemistryTenTimes,
  "chemistry-drain": chemistryDrain,
  "stewardship-runoff": stewardshipRunoff,
  "stewardship-contour": stewardshipContour,
  "stewardship-terraces": stewardshipTerraces,
  "formation-horizons": formationHorizons,
  "structure-drainage": structureDrainage,
  "erosion-conservation": erosionConservation,
  "land-capability": landCapability,
  "survey-maps": surveyMaps,
};

export const soilPlateSrc = (itemId: string): string | undefined =>
  SOIL_PLATE_ASSETS[SOIL_PLATE_REUSE[itemId] ?? ""];

export const hasSoilFilmPlate = (itemId: string): boolean => soilPlateSrc(itemId) !== undefined;

export function SoilFilm({ itemId, labelSetup, labelSolved, phase, reduced }: {
  itemId: string; labelSetup: string; labelSolved: string;
  phase: "setup" | "solved"; reduced: boolean;
}): React.ReactElement | null {
  return <FieldPlate src={soilPlateSrc(itemId)} labelSetup={labelSetup} labelSolved={labelSolved} phase={phase} reduced={reduced} classPrefix="slf" />;
}
