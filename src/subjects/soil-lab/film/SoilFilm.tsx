/**
 * SoilFilm — realistic field-plate picture per question
 * (council standard 2026-12-21, WildlifeFilm pattern):
 * original generated photo-style plates, answer-blind,
 * no labels/digits/choice text, tick scale/context where
 * size is a field mark. Lazy chunk via case config.
 */
import "./film.css";
import textureFeel from "./plates/texture-feel.webp";
import triangleDrag from "./plates/triangle-drag.webp";
import triangleRead from "./plates/triangle-read.webp";
import partsSum from "./plates/parts-sum.webp";
import profileTop from "./plates/profile-top.webp";
import profileBedrock from "./plates/profile-bedrock.webp";
import profileSubsoil from "./plates/profile-subsoil.webp";
import profileOrder from "./plates/profile-order.webp";
import chemistryAcid from "./plates/chemistry-acid.webp";
import chemistryTenTimes from "./plates/chemistry-ten-times.webp";
import chemistryDrain from "./plates/chemistry-drain.webp";
import stewardshipRunoff from "./plates/stewardship-runoff.webp";
import stewardshipContour from "./plates/stewardship-contour.webp";
import stewardshipTerraces from "./plates/stewardship-terraces.webp";

const PLATES: Record<string, string> = {
  "soil-lab:texture:feel": textureFeel,
  "soil-lab:texture:triangle-drag": triangleDrag,
  "soil-lab:texture:triangle-read": triangleRead,
  "soil-lab:texture:parts-sum": partsSum,
  "soil-lab:profile:top": profileTop,
  "soil-lab:profile:bedrock": profileBedrock,
  "soil-lab:profile:subsoil": profileSubsoil,
  "soil-lab:profile:order": profileOrder,
  "soil-lab:chemistry:acid": chemistryAcid,
  "soil-lab:chemistry:ten-times": chemistryTenTimes,
  "soil-lab:chemistry:drain": chemistryDrain,
  "soil-lab:stewardship:runoff": stewardshipRunoff,
  "soil-lab:stewardship:contour": stewardshipContour,
  "soil-lab:stewardship:terraces": stewardshipTerraces,
};

export const hasSoilFilmPlate = (itemId: string): boolean => itemId in PLATES;

export function SoilFilm({ itemId, labelSetup, labelSolved, phase, reduced }: {
  itemId: string; labelSetup: string; labelSolved: string;
  phase: "setup" | "solved"; reduced: boolean;
}): React.ReactElement | null {
  const src = PLATES[itemId];
  if (!src) return null;
  return (
    <img src={src} alt={phase === "solved" ? labelSolved : labelSetup}
      width={640} height={380} loading="lazy"
      className={`slf-film${phase === "solved" ? " slf-solved" : ""}${reduced ? " slf-reduced" : ""}`} />
  );
}
