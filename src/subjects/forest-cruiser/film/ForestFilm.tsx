/**
 * ForestFilm — realistic field-plate picture per question
 * (council standard 2026-12-21, WildlifeFilm pattern):
 * original generated photo-style plates, answer-blind,
 * no labels/digits/choice text, tick scale/context where
 * size is a field mark. Lazy chunk via case config.
 */
import "./film.css";
import dbhTapeAround from "./plates/dbh-tape-around.webp";
import spacingRow from "./plates/spacing-row.webp";
import spacingSquare from "./plates/spacing-square.webp";
import heightLookUp from "./plates/height-look-up.webp";
import heightClinometer from "./plates/height-clinometer.webp";
import heightPercentSlope from "./plates/height-percent-slope.webp";
import dbhTapeReading from "./plates/dbh-tape-reading.webp";
import basalOneTrunk from "./plates/basal-one-trunk.webp";
import basalMetric from "./plates/basal-metric.webp";
import spacingTreesPerAcre from "./plates/spacing-trees-per-acre.webp";
import volumeLog from "./plates/volume-log.webp";
import volumeBoardFeet from "./plates/volume-board-feet.webp";
import spacingPlotExpansion from "./plates/spacing-plot-expansion.webp";
import basalPerAcre from "./plates/basal-per-acre.webp";

const PLATES: Record<string, string> = {
  "forest-cruiser:dbh:tape-around-trunk": dbhTapeAround,
  "forest-cruiser:spacing:row-of-trees": spacingRow,
  "forest-cruiser:spacing:square-spaces": spacingSquare,
  "forest-cruiser:height:look-up-triangle": heightLookUp,
  "forest-cruiser:height:clinometer-sightline": heightClinometer,
  "forest-cruiser:height:percent-slope": heightPercentSlope,
  "forest-cruiser:dbh:tape-reading": dbhTapeReading,
  "forest-cruiser:basal-area:one-trunk": basalOneTrunk,
  "forest-cruiser:basal-area:metric-trunk": basalMetric,
  "forest-cruiser:spacing:trees-per-acre": spacingTreesPerAcre,
  "forest-cruiser:volume:log-cylinder": volumeLog,
  "forest-cruiser:volume:board-feet-rule": volumeBoardFeet,
  "forest-cruiser:spacing:plot-expansion": spacingPlotExpansion,
  "forest-cruiser:basal-area:per-acre": basalPerAcre,
};

export const hasForestFilmPlate = (itemId: string): boolean => itemId in PLATES;

export function ForestFilm({ itemId, labelSetup, labelSolved, phase, reduced }: {
  itemId: string; labelSetup: string; labelSolved: string;
  phase: "setup" | "solved"; reduced: boolean;
}): React.ReactElement | null {
  const src = PLATES[itemId];
  if (!src) return null;
  return (
    <img src={src} alt={phase === "solved" ? labelSolved : labelSetup}
      width={640} height={380} loading="lazy"
      className={`fcf-film${phase === "solved" ? " fcf-solved" : ""}${reduced ? " fcf-reduced" : ""}`} />
  );
}
