/**
 * Journals case flow (Stream D, PR D1) — the config the journals
 * subject module's load() returns (contract I1).
 *
 * The subject's config for the shared SubjectCase. The clip movies are not
 * rendered yet, so the lead card shows the clip's caption text (the v2
 * plan's poster/caption fallback). Rows without a caption file show the
 * question only.
 */
import type { SubjectCaseConfig, UnitItem } from "../kit/types.ts";
import { ClueCard } from "@/components/ui/clue-card";
import { itemsForGroup, captionRefFor } from "./items";
import { answerFor } from "./answers";
import { captionTextFor } from "./caption-files";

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
};

export default journalsCaseConfig;
