/**
 * Wildlife case flow. The scene hook gives every puzzle its
 * picture (owner order 2026-12-20), drawn by the module-owned
 * WildlifeFilm through this lazy chunk, never the entry.
 */
import type { SubjectCaseConfig } from "../kit/types.ts";
import { courseworkFor } from "../kit/coursework.ts";
import { itemsForGroup } from "./items";
import { answerFor } from "./answers";
import { clueSceneFor } from "./scenes";
import { WildlifeFilm } from "./film/WildlifeFilm";

const wildlifeCaseConfig: SubjectCaseConfig = {
  title: "Wildlife",
  subjectId: "wildlife",
  ...courseworkFor("wildlife"),
  itemsForGroup,
  answerFor,
  loseReveal: () => false,
  scene: (item, phase, reduced, band) => {
    if (band !== "7-10" && band !== "10-18" && band !== "18+") return null;
    const description = clueSceneFor(item.id);
    if (!description) return null;
    return <WildlifeFilm key={item.id} description={description} phase={phase} reduced={reduced} />;
  },
};
export default wildlifeCaseConfig;
