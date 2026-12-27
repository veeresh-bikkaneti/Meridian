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
import { applyNarrationTime, emptyNarration, pauseNarration, playNarration, seekNarration, setNarrationRate, stepNarrationBlock, stopNarration, type NarrationBlock, type NarrationPlayer } from "./narration.ts";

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

function loadAll(port: ProgressPort): TopicProgress[] {
  return RANGE_TOPIC_IDS.map((id) => port.load(id) ?? emptyProgress());
}

function persist(port: ProgressPort, progress: readonly TopicProgress[]): void {
  RANGE_TOPIC_IDS.forEach((id, index) => port.save(id, progress[index]!));
}

export function createSession(ports: SessionPorts, reducedMotion = false, flowSteps = DEFAULT_FLOW_STEPS): RangeSession {
  const progress = loadAll(ports.progress);
  const name = ports.readCertificateName?.() ?? "";
  return {
    phase: stationMastered(progress) ? "certificate" : "map",
    topicIndex: 0,
    progress,
    quizTier: "beginner",
    quizCorrect: 0,
    quizAnswered: 0,
    quizRetry: false,
    practiceTried: false,
    flow: { step: 0, stepCount: flowSteps, playing: false },
    film: { step: 0, stepCount: FILM_STEPS, playing: false, pause: null, skippedOnce: false },
    narration: emptyNarration(),
    audioOwner: "none",
    reducedMotion,
    certificateName: name,
    feedback: null,
  };
}

function withTopic(session: RangeSession, index: number, progress: TopicProgress): RangeSession {
  const next = session.progress.slice();
  next[index] = progress;
  return { ...session, progress: next };
}

export function openTopic(session: RangeSession, index: number): RangeSession {
  if (!topicUnlocked(session.progress, index)) return session;
  return {
    ...session,
    phase: "checklist",
    topicIndex: index,
    quizTier: "beginner",
    quizCorrect: 0,
    quizAnswered: 0,
    quizRetry: false,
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
  return { ...next, phase: "quiz", quizTier: "beginner", quizCorrect: 0, quizAnswered: 0, quizRetry: false, feedback: null };
}

export function answerPractice(session: RangeSession): RangeSession {
  if (session.phase !== "practice") return session;
  return { ...session, practiceTried: true, feedback: "Practice stays off the score." };
}

export function answerQuiz(session: RangeSession, ports: SessionPorts, correct: boolean, feedback: string): RangeSession {
  if (session.phase !== "quiz") return session;
  const row = session.progress[session.topicIndex]!;
  if (!tierUnlocked(row, session.quizTier)) return session;
  if (!correct && !session.quizRetry) {
    return { ...session, quizRetry: true, feedback };
  }
  const progress = recordAnswer(row, session.quizTier, correct);
  let next = withTopic(session, session.topicIndex, progress);
  const quizAnswered = session.quizAnswered + 1;
  const quizCorrect = session.quizCorrect + (correct ? 1 : 0);
  const need = QUIZ_PER_TIER[session.quizTier];
  next = { ...next, quizAnswered, quizCorrect, quizRetry: false, feedback };
  if (quizAnswered < need) {
    persist(ports.progress, next.progress);
    return next;
  }
  const fraction = quizCorrect / need;
  const scored = recordTierScore(next.progress[session.topicIndex]!, session.quizTier, fraction);
  next = withTopic(next, session.topicIndex, scored);
  persist(ports.progress, next.progress);
  const tierIndex = TIER_ORDER.indexOf(session.quizTier);
  const upcoming = TIER_ORDER[tierIndex + 1];
  if (upcoming && tierUnlocked(next.progress[session.topicIndex]!, upcoming)) {
    return { ...next, quizTier: upcoming, quizCorrect: 0, quizAnswered: 0, quizRetry: false };
  }
  if (stationMastered(next.progress)) return { ...next, phase: "certificate" };
  return { ...next, phase: "map" };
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
