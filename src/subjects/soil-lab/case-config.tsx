/**
 * Soil Lab case flow — the config the soil-lab subject
 * module's load() returns (contract I1). The subject's
 * config for the shared SubjectCase, passing Soil Lab's
 * title, subject id, band items and answer lookup.
 *
 * Clue scenes: the config passes the scene hook,
 * mirroring the chemistry config. For ages 7-10, 10-18
 * and 18+, an item that carries a scene description
 * (scenes.ts, in data next to the answers) gets a short
 * live-drawn film above its clue card; every item
 * carries one. The hook is answer-blind — SubjectCase
 * hands it the phase from the case's own state, never
 * the answer. resultExtra records the case outcome into
 * shared progression (gameplay.ts): only a first-try solve
 * extends the streak; a miss-then-solve or a lose reveal
 * resets it. Dealing is gated the same way: entry tier plus
 * earned tiers per topic, locked tiers never deal.
 *
 * The texture triangle drag stage: the stage hook
 * returns the SoilStage board for the one stage item
 * and null for every other, which keeps the remaining
 * items on the standard choice form. The stage rides
 * this lazy chunk (load()), never the entry. It honours
 * the reduced-motion flag the shell hands it, unlike
 * the ticket stage, which ignores it.
 *
 * Lose path: the config passes the loseReveal hook,
 * opting the subject into the production lose path
 * (owner ruling, 2026-12-08: the second distinct wrong
 * answer reveals). No soil item carries an act-3
 * summary, so the hook names no summaries: a reveal
 * shows the supportive line and the answer line alone.
 * On the stage, wrong counting is per landing: the
 * first distinct wrong region is feedback, and the
 * second distinct wrong region is the shell's reveal,
 * naming that round's answer.
 */
import { createElement, useEffect, useRef, useState } from "react";
import type { AgeGroup, ResultOutcome, SubjectCaseConfig } from "../kit/types.ts";
import { courseworkFor } from "../kit/coursework.ts";
import { ClueScene } from "@/components/ui/clue-scene/ClueScene";
import { TEXTURE_DRAG_ITEM_ID } from "./items";
import { gatedItemsForGroup, recordSoilOutcome, soilHasLockedTiers, unlockedTiersFor } from "./gameplay";
import { answerFor } from "./answers";
import { clueSceneFor } from "./scenes";
import { SoilStage } from "./stage/SoilStage";
import { SoilFilm, hasSoilFilmPlate } from "./film/SoilFilm";
import { SoilLessonPanel } from "./lesson/SoilLessonPanel";
import { SOIL_LAB_RECORDS } from "./items";
import { browserEnvirothonProgressStore } from "../../platform/storage/envirothon-progress.ts";
import { emptyProgress } from "../../game/envirothon/progression.ts";

/** Post-case: record the outcome into shared progression and show
 * what is now unlocked. A first-try solve extends the streak
 * (3 in a row earns the next tier); any miss resets it. */
function SoilProgressNote({ itemId, band, outcome }: {
  itemId: string; band: AgeGroup; outcome: ResultOutcome;
}) {
  const record = SOIL_LAB_RECORDS.find((r) => r.id === itemId);
  const recorded = useRef(false);
  const [note, setNote] = useState<string | null>(null);
  useEffect(() => {
    if (!record?.topicId || !record.tier || recorded.current) return;
    recorded.current = true;
    const store = browserEnvirothonProgressStore();
    const current = store.load(record.topicId) ?? emptyProgress();
    const next = recordSoilOutcome(current, record.tier, band, outcome, record.topicId);
    store.save(record.topicId, next);
    // The message comes from what actually happened: whether the
    // lesson was done (pre-lesson picks earn no streak) and
    // whether storage accepted the write.
    const firstTry = outcome.kind === "solved" && outcome.wrongCount === 0;
    const streakLine = !current.lessonDone
      ? "Finish the lesson first — this pick does not count toward a streak yet."
      : firstTry
        ? "First-try pick — streak grows; 3 in a row (or 80% of the tier) earns the next tier."
        : "That one resets the streak — 3 first-try picks in a row (or 80% of the tier) earn the next tier.";
    const savedLine = store.storageNotice()
      ? "This device would not save progress, so it is kept for this visit only."
      : "🌱 Soil progress saved on this device.";
    setNote(`${savedLine} ${streakLine} Unlocked tiers: ${unlockedTiersFor(next, band).join(", ")}.`);
  }, [record, band, outcome]);
  if (!record?.topicId) return null;
  return <p role="status">{note ?? "🌱 Saving your Soil progress…"}</p>;
}

const soilLabCaseConfig: SubjectCaseConfig = {
  title: "Soil Lab",
  subjectId: "soil-lab",
  ...courseworkFor("soil-lab"),
  itemsForGroup: (group) =>
    gatedItemsForGroup(group, (topicId) => browserEnvirothonProgressStore().load(topicId)),
  answerFor,
  lessonGate: (item, reduced, onGateChange) => {
    const record = SOIL_LAB_RECORDS.find((r) => r.id === item.id);
    return record?.topicId
      ? <SoilLessonPanel key={record.topicId} topicId={record.topicId} reduced={reduced} onGateChange={onGateChange} />
      : null;
  },
  hasMoreToEarn: (band) =>
    soilHasLockedTiers(band, (topicId) => browserEnvirothonProgressStore().load(topicId)),
  loseReveal: () => false,
  resultExtra: (item, _reduced, band, outcome) => (
    <SoilProgressNote key={item.id} itemId={item.id} band={band} outcome={outcome} />
  ),
  scene: (item, phase, reduced, band) => {
    if (band !== "7-10" && band !== "10-18" && band !== "18+") return null;
    const description = clueSceneFor(item.id);
    if (!description) return null;
    return hasSoilFilmPlate(item.id) ? <SoilFilm key={item.id} itemId={item.id} labelSetup={description.labelSetup} labelSolved={description.labelSolved} phase={phase} reduced={reduced} /> : <ClueScene key={item.id} description={description} phase={phase} reduced={reduced} />;
  },
  stage: (item, ctx) =>
    item.id === TEXTURE_DRAG_ITEM_ID
      ? createElement(SoilStage, {
          // Keyed by item so a re-deal (Start over) remounts a
          // fresh board instead of keeping a solved one.
          key: item.id,
          onCorrect: ctx.onCorrect,
          onWrong: ctx.onWrong,
          reduced: ctx.reduced,
        })
      : null,
};

export default soilLabCaseConfig;
