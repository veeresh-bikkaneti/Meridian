/**
 * Biology case flow — the config the biology subject module's load()
 * returns (contract I1). The subject's config for the shared
 * SubjectCase, passing biology's title, subject id, band items and
 * answer lookup.
 *
 * No clue scenes exist yet for biology items. When a later wave adds
 * scenes, they are passed here as the scene hook, mirroring the
 * physics config.
 */
import type { SubjectCaseConfig } from "../kit/types.ts";
import { itemsForGroup, answerFor } from "./items";

const biologyCaseConfig: SubjectCaseConfig = {
  title: "Biology",
  subjectId: "biology",
  itemsForGroup,
  answerFor,
};

export default biologyCaseConfig;
