/**
 * Journals case flow (Stream D, PR D1) — the config the journals
 * subject module's load() returns (contract I1).
 *
 * The subject's config for the shared SubjectCase. The clip movies are not
 * rendered yet, so the lead card shows the clip's caption text (the v2
 * plan's poster/caption fallback). Rows without a caption file show the
 * question only.
 *
 * Clue scenes (issue #692, phase 2): journals' config also passes
 * the scene hook, mirroring the social-studies config. For ages
 * 7-10, 10-18 and 18+, an item that carries a scene description
 * (scenes.ts, in data next to the answers) gets a short
 * live-drawn film above its clue card; every item carries one
 * since phase 2 completed Journals at 16/16. The caption lead
 * stays beside the film as the readable fallback. The hook is
 * answer-blind — SubjectCase hands it the phase from the case's
 * own state, never the answer. The descriptions are
 * animation-only (no summary), so there is no resultExtra hook.
 */
import type { SubjectCaseConfig, UnitItem } from "../kit/types.ts";
import { ClueCard } from "@/components/ui/clue-card";
import { ClueScene } from "@/components/ui/clue-scene/ClueScene";
import { itemsForGroup, captionRefFor } from "./items";
import { answerFor } from "./answers";
import { captionTextFor } from "./caption-files";
import { clueSceneFor } from "./scenes";

function captionLead(item: UnitItem, reduced: boolean) {
  const text = captionTextFor(captionRefFor(item.id));
  if (!text) return null;
  return (
    <div data-testid="journals-caption">
      <ClueCard tier="Clip captions" index={0} text={text} revealed reduced={reduced} />
    </div>
  );
}

const journalsCaseConfig: SubjectCaseConfig = {
  title: "Journals",
  subjectId: "journals",
  itemsForGroup,
  answerFor,
  lead: captionLead,
  scene: (item, phase, reduced, band) => {
    if (band !== "7-10" && band !== "10-18" && band !== "18+") return null;
    const description = clueSceneFor(item.id);
    if (!description) return null;
    return <ClueScene key={item.id} description={description} phase={phase} reduced={reduced} />;
  },
};

export default journalsCaseConfig;
