/**
 * Wildlife case flow. The teach-first lesson trail is the
 * ONLY Wildlife play surface: it rides the `stage` slot,
 * which replaces the shared case screen's clue card, answer
 * card and result band, so no shell puzzle (with a plate
 * from a different question) ever shows under or before the
 * lesson. The trail never reports a shell correct/wrong —
 * its own ladder owns progression — so the shell never
 * advances to a next shell puzzle. The shared coursework
 * read-more (external link + unverified external video) is
 * deliberately omitted: no external media reaches a child
 * from this station. Everything here rides the lazy chunk,
 * never the entry.
 *
 * Narration speaks through the in-fence device adapter
 * (lesson/device-voice.ts, claimVoice channel); moving that
 * adapter into src/platform/audio is an integrator follow-up.
 *
 * Integrator note: the shell header still prints its own
 * "Puzzle n of N · Ages band" line above the stage. Hiding
 * that count for stage-owned stations needs a shell hook
 * (out of this station's fence); no shell question, clue,
 * plate or answer renders.
 */
import type { SubjectCaseConfig } from "../kit/types.ts";
import { courseworkFor } from "../kit/coursework.ts";
import { itemsForGroup } from "./items";
import { answerFor } from "./answers";
import { WildlifeTrail } from "./lesson/WildlifeTrail";
import { deviceNarrationVoice } from "./lesson/device-voice.ts";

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
  stage: (_item, ctx) => (
    <WildlifeTrail reduced={ctx.reduced} voice={deviceNarrationVoice} />
  ),
};
export default wildlifeCaseConfig;
