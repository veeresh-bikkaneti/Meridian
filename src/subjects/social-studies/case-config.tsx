/**
 * Social studies case flow — the config the social-studies subject
 * module's load() returns (contract I1). The subject's config for the
 * shared SubjectCase, passing the subject's title, subject id,
 * band items and answer lookup.
 *
 * Clue scenes (expansion wave 9): social studies' config also passes
 * the scene hook, mirroring the chemistry config. For ages 7-10,
 * 10-18 and 18+, an item that carries a scene description
 * (scenes.ts, in data next to the answers) gets a short
 * live-drawn film above its clue card; every item carries one
 * since wave 9 completed Social studies 12/12. The hook is
 * answer-blind — SubjectCase hands it the phase from the case's
 * own state, never the answer.
 *
 * Act 3: social studies' config also passes the resultExtra hook — for
 * the same items whose description carries a summary, the
 * solved result section gains the summary's full script as
 * standing text (the narrated performance itself lives in the
 * scene).
 */
import type { SubjectCaseConfig } from "../kit/types.ts";
import { ClueScene, ClueSummaryText } from "@/components/ui/clue-scene/ClueScene";
import { itemsForGroup } from "./items";
import { answerFor } from "./answers";
import { clueSceneFor } from "./scenes";

const socialStudiesCaseConfig: SubjectCaseConfig = {
  title: "Social studies",
  subjectId: "social-studies",
  itemsForGroup,
  answerFor,
  scene: (item, phase, reduced, band) => {
    if (band !== "7-10" && band !== "10-18" && band !== "18+") return null;
    const description = clueSceneFor(item.id);
    if (!description) return null;
    return <ClueScene key={item.id} description={description} phase={phase} reduced={reduced} />;
  },
  resultExtra: (item, _reduced, band) => {
    if (band !== "7-10" && band !== "10-18" && band !== "18+") return null;
    const description = clueSceneFor(item.id);
    if (!description?.summary) return null;
    return <ClueSummaryText summary={description.summary} />;
  },
};

export default socialStudiesCaseConfig;
