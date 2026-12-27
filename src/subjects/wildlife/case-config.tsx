/**
 * Wildlife case flow. The scene hook gives every puzzle its
 * storybook plate; the lead hook offers the teach-first
 * lesson trail. The shared coursework read-more (external
 * link + unverified external video) is deliberately omitted:
 * no external media reaches a child from this station.
 * Everything here rides the lazy chunk, never the entry.
 */
import type { SubjectCaseConfig } from "../kit/types.ts";
import { courseworkFor } from "../kit/coursework.ts";
import { itemsForGroup } from "./items";
import { answerFor } from "./answers";
import { clueSceneFor } from "./scenes";
import { WildlifeFilm } from "./film/WildlifeFilm";
import { WildlifeTrail } from "./lesson/WildlifeTrail";

const coursework = courseworkFor("wildlife");
const certificate =
  "certificate" in coursework ? coursework.certificate : undefined;

const wildlifeCaseConfig: SubjectCaseConfig = {
  title: "Wildlife",
  subjectId: "wildlife",
  ...(certificate ? { certificate } : {}),
  itemsForGroup,
  answerFor,
  loseReveal: () => false,
  lead: (_item, reduced) => <WildlifeTrail reduced={reduced} />,
  scene: (item, phase, reduced, band) => {
    if (band !== "7-10" && band !== "10-18" && band !== "18+") return null;
    const description = clueSceneFor(item.id);
    if (!description) return null;
    return <WildlifeFilm key={item.id} description={description} phase={phase} reduced={reduced} />;
  },
};
export default wildlifeCaseConfig;
