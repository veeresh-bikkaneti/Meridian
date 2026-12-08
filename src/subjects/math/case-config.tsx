/**
 * Math case flow (scale-play wave 1) — the config the math subject
 * module's load() returns (contract I1).
 *
 * The flow itself (ClueCard
 * -> AnswerCard -> result with "You just used this in…") lives in
 * src/subjects/shared/SubjectCase.tsx, extracted from the original math case with no
 * visual change. The config passes math's title, its subject id (so the
 * wave-1 e2e ids stay math-case / math-answer-card / math-result), its
 * band items and its answer lookup.
 *
 * Clue scene pilot (feat/clue-scene-pilot): math's config also passes the
 * scene hook. For ages 7-10, 10-18 and 18+, an item that carries a
 * scene description (scenes.ts, in data next to the answers) gets
 * a short live-drawn film above its clue card; every other item
 * and band is exactly as before (ages 18+ descriptions exist only
 * for the two covered items — the held survey-check item carries
 * none, so it stays scene-less). The hook is answer-blind —
 * SubjectCase hands it the phase from the case's own state, never
 * the answer.
 *
 * Act 3: math's config also passes the resultExtra hook — for the same
 * items whose description carries a summary, the solved
 * result section gains the summary's full script as standing
 * text (the narrated performance itself lives in the scene).
 *
 * L1 lose path (feat/fair-share-lose-path, generalised by
 * feat/lose-path-all-items, widened by the owner's decision of
 * 2026-11-19): math's config also passes the loseReveal hook. Passing it
 * opts math in: the second distinct wrong answer on EVERY item
 * reveals — the supportive line, the answer line, and the same
 * act-3 summary the win path plays where the item has one
 * (showsSummaryOnWrong, in scenes.ts, now names which items'
 * summaries play as the explanation — a property of the item,
 * not a named list); an item with no summary reveals with the
 * supportive and answer lines alone. The first wrong answer
 * keeps the plain "Not quite" feedback (owner decision,
 * 2026-11-19).
 *
 * Math tricks (Slice 1): the config's item and answer lookups are
 * the flag-composed ones from ./tricks — while the `mathTricks`
 * flag is off (the default), they return exactly the shipped items
 * and answers; while it is on, each band also deals its 3 trick
 * cases, appended after the shipped order. The trick cases carry
 * no scene description, so they play text-only until the trick
 * stage lands (Slice 2).
 */
import type { SubjectCaseConfig } from "../kit/types.ts";
import { ClueScene, ClueSummaryText } from "@/components/ui/clue-scene/ClueScene";
import { answerForWithTricks, itemsForGroupWithTricks } from "./tricks";
import { clueSceneFor, showsSummaryOnWrong } from "./scenes";

const mathCaseConfig: SubjectCaseConfig = {
  title: "Math",
  subjectId: "math",
  itemsForGroup: itemsForGroupWithTricks,
  answerFor: answerForWithTricks,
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
  loseReveal: (item, band) => showsSummaryOnWrong(item.id, band),
};

export default mathCaseConfig;
