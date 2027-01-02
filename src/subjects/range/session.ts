/**
 * Range lesson session. One job: order the prairie path.
 * Tier rules stay in the shared progression module.
 * Nothing here touches storage, audio, or the network.
 */
import {
  ENVIROTHON_PROGRESS_KEY,
  TIER_ORDER,
  completeLesson,
  completePractice,
  emptyProgress,
  highestMasteredTier,
  recordAnswer,
  recordRevisit,
  recordTierScore,
  revisitDue,
  tierUnlocked,
  type LadderTier,
  type ProgressPort,
  type TopicProgress,
} from "../../game/envirothon/progression.ts";
import { RANGE_TOPIC_IDS } from "./items.ts";
import { applyNarrationTime, emptyNarration, pauseNarration, playNarration, seekNarration, setNarrationRate, stepNarrationBlock, stopNarration, NARRATION_RATES, type NarrationBlock, type NarrationPlayer } from "./narration.ts";

export { ENVIROTHON_PROGRESS_KEY };

export const RANGE_TOPIC_COUNT = RANGE_TOPIC_IDS.length;
export const QUIZ_PER_TIER: Record<LadderTier, number> = {
  beginner: 3,
  explorer: 3,
  "field-ready": 2,
  master: 2,
};

export type RangePhase =
  | "map"
  | "checklist"
  | "film"
  | "film-recap"
  | "lesson"
  | "practice"
  | "quiz"
  | "certificate";

export type AudioOwner = "none" | "narration" | "film";

export interface FlowPlayback {
  step: number;
  stepCount: number;
  playing: boolean;
}

export interface FilmPlayback {
  step: number;
  stepCount: number;
  playing: boolean;
  /** Unscored pause waiting for a tap. */
  pause: "predict" | "identify" | null;
  skippedOnce: boolean;
  captionsOn: boolean;
  transcriptOpen: boolean;
  rate: number;
  mediaUrl: string | null;
  mediaRequested: boolean;
}

export interface RangeSession {
  phase: RangePhase;
  topicIndex: number;
  progress: TopicProgress[];
  quizTier: LadderTier;
  quizCorrect: number;
  quizAnswered: number;
  /** First miss on this question shows a hint and does not score. */
  quizRetry: boolean;
  /** The first attempt is already scored. Further taps wait for Continue. */
  quizHold: boolean;
  practiceTried: boolean;
  flow: FlowPlayback;
  film: FilmPlayback;
  narration: NarrationPlayer;
  audioOwner: AudioOwner;
  reducedMotion: boolean;
  certificateName: string;
  feedback: string | null;
}

export interface SessionPorts {
  progress: ProgressPort;
  readCertificateName?: () => string;
  writeCertificateName?: (name: string) => void;
}

const FILM_STEPS = 6;
const DEFAULT_FLOW_STEPS = 5;
const PROGRESS_TIERS: readonly LadderTier[] = ["beginner", "explorer", "field-ready", "master"];

export const QUIZ_MISS_HINT = "Not this one. Look back at the lesson clue, then continue.";
export const CORRUPT_PROGRESS_MESSAGE = "Saved progress could not be read. This topic starts fresh.";

export function isPrimaryQuizClick(detail: number): boolean {
  return detail <= 1;
}

/** Arrow keys from a slider or field belong to that control. */
export function lessonKeysMove(target: EventTarget | null): boolean {
  if (!target || typeof target !== "object") return true;
  const tag = "tagName" in target && typeof target.tagName === "string" ? target.tagName.toUpperCase() : "";
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return false;
  if ("isContentEditable" in target && target.isContentEditable === true) return false;
  return true;
}

export function parseTopicProgress(value: unknown): TopicProgress | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  if (typeof row.lessonDone !== "boolean" || typeof row.practiceDone !== "boolean") return null;
  if (!row.tierBest || typeof row.tierBest !== "object" || Array.isArray(row.tierBest)) return null;
  if (typeof row.streak !== "number" || !Number.isFinite(row.streak)) return null;
  if (row.streakTier !== null && (typeof row.streakTier !== "string" || !PROGRESS_TIERS.includes(row.streakTier as LadderTier))) return null;
  if (!Array.isArray(row.earnedUnlocks) || row.earnedUnlocks.some((tier) => typeof tier !== "string" || !PROGRESS_TIERS.includes(tier as LadderTier))) return null;
  if (typeof row.revisitStep !== "number" || !Number.isFinite(row.revisitStep)) return null;
  if (row.revisitDueAt !== null && (typeof row.revisitDueAt !== "number" || !Number.isFinite(row.revisitDueAt))) return null;
  const tierBest: Partial<Record<LadderTier, number>> = {};
  for (const [key, score] of Object.entries(row.tierBest as Record<string, unknown>)) {
    if (!PROGRESS_TIERS.includes(key as LadderTier)) return null;
    if (typeof score !== "number" || !Number.isFinite(score)) return null;
    tierBest[key as LadderTier] = score;
  }
  return {
    lessonDone: row.lessonDone,
    practiceDone: row.practiceDone,
    tierBest,
    streak: row.streak,
    streakTier: (row.streakTier as LadderTier | null) ?? null,
    earnedUnlocks: [...(row.earnedUnlocks as LadderTier[])],
    revisitStep: row.revisitStep,
    revisitDueAt: row.revisitDueAt,
  };
}

/** First tier that is unlocked and not yet mastered. */
export function firstUnmasteredTier(progress: TopicProgress): LadderTier {
  const mastered = highestMasteredTier(progress);
  if (!mastered) return "beginner";
  const next = TIER_ORDER[TIER_ORDER.indexOf(mastered) + 1];
  if (next && tierUnlocked(progress, next)) return next;
  return mastered;
}

export function memoryProgressPort(): ProgressPort {
  const store = new Map<string, TopicProgress>();
  return {
    load(topicId) {
      return store.get(topicId) ?? null;
    },
    save(topicId, progress) {
      store.set(topicId, progress);
    },
  };
}

export function topicIdAt(index: number): string {
  const id = RANGE_TOPIC_IDS[index];
  if (!id) throw new Error(`range topic index ${index} is outside 0..${RANGE_TOPIC_COUNT - 1}`);
  return id;
}

export function topicUnlocked(progress: readonly TopicProgress[], index: number): boolean {
  if (index <= 0) return true;
  if (index >= RANGE_TOPIC_COUNT) return false;
  return highestMasteredTier(progress[index - 1]!) === "master";
}

export function stationMastered(progress: readonly TopicProgress[]): boolean {
  return progress.length === RANGE_TOPIC_COUNT && progress.every((row) => highestMasteredTier(row) === "master");
}

function loadAll(port: ProgressPort): { progress: TopicProgress[]; corrupt: boolean } {
  let corrupt = false;
  const progress = RANGE_TOPIC_IDS.map((id) => {
    const raw: unknown = port.load(id);
    if (raw == null) return emptyProgress();
    const parsed = parseTopicProgress(raw);
    if (!parsed) {
      corrupt = true;
      return emptyProgress();
    }
    return parsed;
  });
  return { progress, corrupt };
}

function persist(port: ProgressPort, progress: readonly TopicProgress[]): void {
  RANGE_TOPIC_IDS.forEach((id, index) => port.save(id, progress[index]!));
}

export function createSession(ports: SessionPorts, reducedMotion = false, flowSteps = DEFAULT_FLOW_STEPS): RangeSession {
  const loaded = loadAll(ports.progress);
  const name = ports.readCertificateName?.() ?? "";
  return {
    phase: stationMastered(loaded.progress) ? "certificate" : "map",
    topicIndex: 0,
    progress: loaded.progress,
    quizTier: "beginner",
    quizCorrect: 0,
    quizAnswered: 0,
    quizRetry: false,
    quizHold: false,
    practiceTried: false,
    flow: { step: 0, stepCount: flowSteps, playing: false },
    film: { step: 0, stepCount: FILM_STEPS, playing: false, pause: null, skippedOnce: false, captionsOn: true, transcriptOpen: false, rate: 1, mediaUrl: null, mediaRequested: false },
    narration: emptyNarration(),
    audioOwner: "none",
    reducedMotion,
    certificateName: name,
    feedback: loaded.corrupt ? CORRUPT_PROGRESS_MESSAGE : null,
  };
}

function withTopic(session: RangeSession, index: number, progress: TopicProgress): RangeSession {
  const next = session.progress.slice();
  next[index] = progress;
  return { ...session, progress: next };
}

export function openTopic(session: RangeSession, index: number): RangeSession {
  if (!topicUnlocked(session.progress, index)) return session;
  const row = session.progress[index] ?? emptyProgress();
  return {
    ...session,
    phase: "checklist",
    topicIndex: index,
    quizTier: firstUnmasteredTier(row),
    quizCorrect: 0,
    quizAnswered: 0,
    quizRetry: false,
    quizHold: false,
    practiceTried: false,
    feedback: null,
    film: { ...session.film, step: 0, playing: false, pause: null, skippedOnce: false },
    flow: { ...session.flow, step: 0, playing: false },
    narration: stopNarration(session.narration),
    audioOwner: "none",
  };
}

export function continueToFilm(session: RangeSession): RangeSession {
  if (session.phase !== "checklist") return session;
  return { ...session, phase: "film", audioOwner: "none" };
}

export function toggleFilm(session: RangeSession): RangeSession {
  if (session.phase !== "film") return session;
  if (session.reducedMotion) return { ...session, film: { ...session.film, playing: false } };
  const playing = !session.film.playing;
  return {
    ...session,
    film: { ...session.film, playing, pause: playing ? session.film.pause : session.film.pause },
    narration: playing ? stopNarration(session.narration) : session.narration,
    audioOwner: playing ? "film" : "none",
  };
}

export function filmStep(session: RangeSession, delta: number): RangeSession {
  if (session.phase !== "film" && session.phase !== "film-recap") return session;
  const step = Math.min(session.film.stepCount - 1, Math.max(0, session.film.step + delta));
  const pause = step === 2 ? "predict" : step === 4 ? "identify" : null;
  return {
    ...session,
    film: { ...session.film, step, pause, playing: false },
    audioOwner: session.audioOwner === "film" ? "none" : session.audioOwner,
  };
}

/** Skipping the film is allowed. The first skip shows a short recap. */
export function skipFilm(session: RangeSession): RangeSession {
  if (session.phase !== "film") return session;
  if (!session.film.skippedOnce) {
    return {
      ...session,
      phase: "film-recap",
      film: { ...session.film, playing: false, pause: null, skippedOnce: true },
      audioOwner: session.audioOwner === "film" ? "none" : session.audioOwner,
    };
  }
  return enterLesson({ ...session, film: { ...session.film, playing: false, pause: null } });
}

export function leaveRecap(session: RangeSession): RangeSession {
  if (session.phase !== "film-recap") return session;
  return enterLesson(session);
}

export function enterLesson(session: RangeSession): RangeSession {
  return {
    ...session,
    phase: "lesson",
    flow: { ...session.flow, step: 0, playing: false },
    film: { ...session.film, playing: false, pause: null },
    audioOwner: session.audioOwner === "film" ? "none" : session.audioOwner,
  };
}

export function finishLesson(session: RangeSession, ports: SessionPorts, nowMs?: number): RangeSession {
  if (session.phase !== "lesson") return session;
  const id = session.topicIndex;
  const progress = completeLesson(session.progress[id]!, nowMs);
  const next = withTopic(session, id, progress);
  persist(ports.progress, next.progress);
  return { ...next, phase: "practice", narration: stopNarration(next.narration), audioOwner: "none" };
}

/** One tap back to the lesson. Progress stays. */
export function returnToLesson(session: RangeSession): RangeSession {
  if (session.phase === "map" || session.phase === "checklist") return session;
  return {
    ...session,
    phase: "lesson",
    feedback: null,
    narration: stopNarration(session.narration),
    film: { ...session.film, playing: false },
    audioOwner: "none",
  };
}

export function finishPractice(session: RangeSession, ports: SessionPorts): RangeSession {
  if (session.phase !== "practice") return session;
  const id = session.topicIndex;
  const progress = completePractice(session.progress[id]!);
  const next = withTopic({ ...session, practiceTried: true }, id, progress);
  persist(ports.progress, next.progress);
  return { ...next, phase: "quiz", quizTier: firstUnmasteredTier(next.progress[id] ?? emptyProgress()), quizCorrect: 0, quizAnswered: 0, quizRetry: false, quizHold: false, feedback: null };
}

export function answerPractice(session: RangeSession): RangeSession {
  if (session.phase !== "practice") return session;
  return { ...session, practiceTried: true, feedback: "Practice stays off the score." };
}

function settleQuiz(session: RangeSession, ports: SessionPorts): RangeSession {
  const need = QUIZ_PER_TIER[session.quizTier];
  let next: RangeSession = { ...session, quizHold: false, feedback: null };
  if (next.quizAnswered < need) {
    persist(ports.progress, next.progress);
    return next;
  }
  const fraction = next.quizCorrect / need;
  const scored = recordTierScore(next.progress[next.topicIndex]!, next.quizTier, fraction);
  next = withTopic(next, next.topicIndex, scored);
  persist(ports.progress, next.progress);
  const tierIndex = TIER_ORDER.indexOf(next.quizTier);
  const upcoming = TIER_ORDER[tierIndex + 1];
  if (upcoming && tierUnlocked(next.progress[next.topicIndex]!, upcoming)) {
    return { ...next, quizTier: upcoming, quizCorrect: 0, quizAnswered: 0, quizRetry: false, quizHold: false };
  }
  if (stationMastered(next.progress)) return { ...next, phase: "certificate" };
  return { ...next, phase: "map" };
}

export function answerQuiz(session: RangeSession, ports: SessionPorts, correct: boolean, _feedback: string): RangeSession {
  if (session.phase !== "quiz" || session.quizHold) return session;
  const row = session.progress[session.topicIndex]!;
  if (!tierUnlocked(row, session.quizTier)) return session;
  const progress = recordAnswer(row, session.quizTier, correct);
  const next = withTopic(session, session.topicIndex, progress);
  if (!correct) {
    const held = { ...next, quizRetry: true, quizHold: true, feedback: QUIZ_MISS_HINT };
    persist(ports.progress, held.progress);
    return held;
  }
  const quizAnswered = session.quizAnswered + 1;
  const quizCorrect = session.quizCorrect + 1;
  return settleQuiz({ ...next, quizAnswered, quizCorrect, quizRetry: false }, ports);
}

/** Leave the hint. The miss is already on the score. */
export function continueAfterMiss(session: RangeSession, ports: SessionPorts): RangeSession {
  if (session.phase !== "quiz" || !session.quizHold) return session;
  return settleQuiz({ ...session, quizAnswered: session.quizAnswered + 1, quizHold: false }, ports);
}

export function flowStep(session: RangeSession, step: number): RangeSession {
  if (session.phase !== "lesson" && session.phase !== "practice") return session;
  const clamped = Math.min(session.flow.stepCount - 1, Math.max(0, step));
  const playing = session.reducedMotion ? false : session.flow.playing && clamped !== session.flow.step;
  return { ...session, flow: { ...session.flow, step: clamped, playing: session.reducedMotion ? false : playing } };
}

export function flowDelta(session: RangeSession, delta: number): RangeSession {
  return flowStep(session, session.flow.step + delta);
}

export function toggleFlow(session: RangeSession): RangeSession {
  if (session.reducedMotion) return { ...session, flow: { ...session.flow, playing: false } };
  if (session.phase !== "lesson") return session;
  if (session.flow.step >= session.flow.stepCount - 1 && !session.flow.playing) {
    return session;
  }
  return { ...session, flow: { ...session.flow, playing: !session.flow.playing } };
}

/** Play advances one cause, then stops on the last step. No autoplay. */
export function advanceFlow(session: RangeSession): RangeSession {
  if (!session.flow.playing || session.reducedMotion) return { ...session, flow: { ...session.flow, playing: false } };
  if (session.flow.step >= session.flow.stepCount - 1) {
    return { ...session, flow: { ...session.flow, playing: false } };
  }
  return { ...session, flow: { ...session.flow, step: session.flow.step + 1 } };
}

export function replayFlow(session: RangeSession): RangeSession {
  return { ...session, flow: { ...session.flow, step: 0, playing: false } };
}

export function applyReducedMotion(session: RangeSession, reducedMotion: boolean): RangeSession {
  if (!reducedMotion) {
    if (session.reducedMotion === false) return session;
    return { ...session, reducedMotion: false };
  }
  if (session.reducedMotion && !session.flow.playing && !session.film.playing) return session;
  return {
    ...session,
    reducedMotion: true,
    flow: { ...session.flow, playing: false },
    film: { ...session.film, playing: false },
  };
}

export function advanceFilm(session: RangeSession): RangeSession {
  if (!session.film.playing || session.reducedMotion || session.film.pause) {
    if (session.reducedMotion && session.film.playing) return { ...session, film: { ...session.film, playing: false } };
    return session;
  }
  if (session.film.step >= session.film.stepCount - 1) {
    return { ...session, film: { ...session.film, playing: false } };
  }
  const step = session.film.step + 1;
  const pause = step === 2 ? "predict" : step === 4 ? "identify" : null;
  return { ...session, film: { ...session.film, step, pause, playing: pause ? false : true } };
}

/** Pause choices are unscored. A tap moves the storyboard on. */
export function chooseFilmPause(session: RangeSession, _choice: string): RangeSession {
  if (session.phase !== "film" || !session.film.pause) return session;
  const step = Math.min(session.film.stepCount - 1, session.film.step + 1);
  const pause = step === 2 ? "predict" : step === 4 ? "identify" : null;
  return { ...session, film: { ...session.film, step, pause, playing: pause ? false : true } };
}

export function toggleFilmCaptions(session: RangeSession): RangeSession {
  return { ...session, film: { ...session.film, captionsOn: !session.film.captionsOn } };
}

export function toggleFilmTranscript(session: RangeSession): RangeSession {
  return { ...session, film: { ...session.film, transcriptOpen: !session.film.transcriptOpen } };
}

export function setFilmRate(session: RangeSession, rate: number): RangeSession {
  if (!NARRATION_RATES.includes(rate as (typeof NARRATION_RATES)[number])) return session;
  return { ...session, film: { ...session.film, rate } };
}

export function attachFilmMedia(session: RangeSession, url: string | null): RangeSession {
  return { ...session, film: { ...session.film, mediaUrl: url, mediaRequested: true } };
}

export function startNarration(session: RangeSession): RangeSession {
  return {
    ...session,
    narration: playNarration(session.narration),
    film: { ...session.film, playing: false },
    flow: { ...session.flow, playing: false },
    audioOwner: "narration",
  };
}

export function pauseSessionNarration(session: RangeSession): RangeSession {
  return { ...session, narration: pauseNarration(session.narration), audioOwner: "narration" };
}

export function stopSessionNarration(session: RangeSession): RangeSession {
  return {
    ...session,
    narration: stopNarration(session.narration),
    audioOwner: session.audioOwner === "narration" ? "none" : session.audioOwner,
  };
}

export function narrationBlocksStep(session: RangeSession, blocks: readonly NarrationBlock[], delta: number): RangeSession {
  const narration = stepNarrationBlock(session.narration, blocks, delta);
  const block = blocks[narration.blockIndex];
  const flow = block ? { ...session.flow, step: Math.min(session.flow.stepCount - 1, block.step), playing: false } : session.flow;
  return { ...session, narration, flow, audioOwner: "narration", film: { ...session.film, playing: false } };
}

/** Move the highlight and the flow to the narration time. Stops on the last word. */
export function tickNarration(session: RangeSession, blocks: readonly NarrationBlock[], time: number): RangeSession {
  if (session.narration.phase !== "playing") return session;
  const last = blocks[blocks.length - 1];
  const narration = applyNarrationTime(session.narration, blocks, time);
  const block = blocks[narration.blockIndex];
  const flow = block ? { ...session.flow, step: Math.min(session.flow.stepCount - 1, block.step), playing: false } : session.flow;
  if (last && time >= last.end) {
    return { ...session, narration: { ...narration, phase: "ended" }, flow, audioOwner: "none" };
  }
  return { ...session, narration, flow };
}

export function seekSessionNarration(session: RangeSession, blocks: readonly NarrationBlock[], time: number): RangeSession {
  const narration = seekNarration(session.narration, blocks, time);
  const block = blocks[narration.blockIndex];
  const flow = block ? { ...session.flow, step: Math.min(session.flow.stepCount - 1, block.step), playing: false } : session.flow;
  return { ...session, narration, flow };
}

export function setSessionNarrationRate(session: RangeSession, rate: number): RangeSession {
  return { ...session, narration: setNarrationRate(session.narration, rate) };
}

export function setCertificateName(session: RangeSession, ports: SessionPorts, name: string): RangeSession {
  ports.writeCertificateName?.(name);
  return { ...session, certificateName: name };
}

export function noteRevisit(session: RangeSession, ports: SessionPorts, success: boolean, nowMs: number): RangeSession {
  const row = session.progress[session.topicIndex];
  if (!row || !revisitDue(row, nowMs)) return session;
  const progress = recordRevisit(row, success, nowMs);
  const next = withTopic(session, session.topicIndex, progress);
  persist(ports.progress, next.progress);
  return next;
}

export function goMap(session: RangeSession): RangeSession {
  return {
    ...session,
    phase: stationMastered(session.progress) ? "certificate" : "map",
    narration: stopNarration(session.narration),
    film: { ...session.film, playing: false },
    flow: { ...session.flow, playing: false },
    audioOwner: "none",
  };
}
