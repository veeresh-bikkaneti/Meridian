/**
 * WildlifeFilm — painted storybook plate per question
 * (Dec 27 requirement: warm storybook scenes supersede the
 * older photo-style plates). Original SVG plates, answer-
 * blind: the sign or scene is shown, never its maker when
 * the maker is a choice; no labels or digits in the plate.
 * Lazy chunk via the case config, never the entry.
 */
import { FieldPlate } from "../../kit/FieldPlate.tsx";
import type { WildlifeFilmDescription } from "../scenes.ts";

const PLATE_URLS = import.meta.glob<string>("./plates/*.svg", {
  eager: true,
  query: "?url",
  import: "default",
});

function plateUrl(scene: string): string | undefined {
  return PLATE_URLS[`./plates/${scene}.svg`];
}

export function WildlifeFilm({
  description, phase, reduced,
}: {
  description: WildlifeFilmDescription;
  phase: "setup" | "solved";
  reduced: boolean;
}): React.ReactElement | null {
  return (
    <FieldPlate src={plateUrl(description.scene)} labelSetup={description.labelSetup}
      labelSolved={description.labelSolved} phase={phase} reduced={reduced} classPrefix="wf" />
  );
}
