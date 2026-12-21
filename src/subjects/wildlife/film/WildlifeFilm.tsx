/**
 * WildlifeFilm — realistic field-plate picture per question.
 * Council standard 2026-12-21: Envirothon tests identification
 * from real specimens, pelts, skulls, tracks, scat and photos,
 * so the training picture is a photo-style field plate with
 * habitat context and a tick scale ruler where size is a field
 * mark — not a cartoon drawing. Original generated plates,
 * answer-blind: the sign is shown, never its maker when the
 * maker is a choice; no labels or digits in the plate.
 * Lazy chunk via the case config, never the entry.
 */
import "./film.css";
import type { WildlifeFilmDescription } from "../scenes.ts";
import handPrint from "./plates/hand-print.webp";
import pellets from "./plates/pellets.webp";
import habitatNeeds from "./plates/habitat-needs.webp";
import edge from "./plates/edge.webp";
import clawPrint from "./plates/claw-print.webp";
import skullTeeth from "./plates/skull-teeth.webp";
import carrying from "./plates/carrying.webp";
import foodWeb from "./plates/food-web.webp";
import buffer from "./plates/buffer.webp";
import invasives from "./plates/invasives.webp";
import rubScrape from "./plates/rub-scrape.webp";
import succession from "./plates/succession.webp";
import planOrder from "./plates/plan-order.webp";
import keyWork from "./plates/key-work.webp";

const PLATES: Record<WildlifeFilmDescription["scene"], string> = {
  "hand-print": handPrint,
  pellets,
  "habitat-needs": habitatNeeds,
  edge,
  "claw-print": clawPrint,
  "skull-teeth": skullTeeth,
  carrying,
  "food-web": foodWeb,
  buffer,
  invasives,
  "rub-scrape": rubScrape,
  succession,
  "plan-order": planOrder,
  "key-work": keyWork,
};

export function WildlifeFilm({
  description, phase, reduced,
}: {
  description: WildlifeFilmDescription;
  phase: "setup" | "solved";
  reduced: boolean;
}): React.ReactElement {
  const label = phase === "solved" ? description.labelSolved : description.labelSetup;
  return (
    <img
      src={PLATES[description.scene]}
      alt={label}
      width={640}
      height={380}
      loading="lazy"
      className={`wf-film${phase === "solved" ? " wf-solved" : ""}${reduced ? " wf-reduced" : ""}`}
    />
  );
}
