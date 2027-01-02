/**
 * Narration timing and highlight. Pure: no audio element,
 * no fetch, no speech engine. The screen passes a port.
 */

export interface NarrationWord {
  text: string;
  start: number;
  end: number;
}

export interface NarrationBlock {
  text: string;
  start: number;
  end: number;
  /** Diagram step this paragraph belongs to. */
  step: number;
  words: NarrationWord[];
}

export interface NarrationManifest {
  slug: string;
  voice: string;
  accent: "en-US";
  duration: number;
  contentHash: string;
  blocks: NarrationBlock[];
}

export type NarrationPhase = "idle" | "loading" | "playing" | "paused" | "ended" | "error";

export interface NarrationPlayer {
  phase: NarrationPhase;
  blockIndex: number;
  wordIndex: number;
  /** When the engine emits no word boundaries, keep the paragraph lit. */
  highlight: "word" | "block";
  time: number;
  rate: number;
}

export const NARRATION_RATES = [0.75, 1, 1.25] as const;

export function emptyNarration(): NarrationPlayer {
  return { phase: "idle", blockIndex: 0, wordIndex: -1, highlight: "word", time: 0, rate: 1 };
}

/** Match recorded text to visible text: collapse space, % and & spoken. */
export function normalizeNarrationText(text: string): string {
  return text.replace(/%/g, " percent ").replace(/&/g, " and ").replace(/\s+/g, " ").trim();
}

export function manifestMatchesVisible(visible: readonly string[], manifest: NarrationManifest): boolean {
  if (manifest.accent !== "en-US") return false;
  if (manifest.blocks.length !== visible.length) return false;
  return manifest.blocks.every(
    (block, i) => normalizeNarrationText(block.text) === normalizeNarrationText(visible[i] ?? ""),
  );
}

export function blocksFromParagraphs(paragraphs: readonly { step: number; body: string }[]): NarrationBlock[] {
  let cursor = 0;
  return paragraphs.map((paragraph) => {
    const words = wordSpans(paragraph.body);
    const start = cursor;
    const timed: NarrationWord[] = words.map((text, index) => {
      const wordStart = start + index * 0.4;
      return { text, start: wordStart, end: wordStart + 0.4 };
    });
    const end = timed.length ? timed[timed.length - 1]!.end : start + 0.4;
    cursor = end;
    return { text: paragraph.body, start, end, step: paragraph.step, words: timed };
  });
}

export function wordSpans(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  return trimmed.split(/\s+/);
}

/** Map a speech boundary char index onto a word in the visible sentence. */
export function wordIndexFromChar(text: string, charIndex: number): number {
  if (!Number.isFinite(charIndex) || charIndex < 0) return -1;
  const pattern = /\S+/g;
  let index = 0;
  let found = -1;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text))) {
    if (charIndex < match.index) return found;
    found = index;
    if (charIndex < match.index + match[0].length) return index;
    index += 1;
  }
  return found;
}

/** Binary search the word whose [start, end) contains time. */
export function wordIndexAt(words: readonly NarrationWord[], time: number): number {
  if (!Number.isFinite(time) || words.length === 0) return -1;
  let lo = 0;
  let hi = words.length - 1;
  let found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const word = words[mid]!;
    if (time < word.start) hi = mid - 1;
    else if (time >= word.end) lo = mid + 1;
    else {
      found = mid;
      break;
    }
  }
  return found;
}

export function blockIndexAt(blocks: readonly NarrationBlock[], time: number): number {
  if (!Number.isFinite(time) || blocks.length === 0) return 0;
  let lo = 0;
  let hi = blocks.length - 1;
  let found = 0;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const block = blocks[mid]!;
    if (time < block.start) hi = mid - 1;
    else {
      found = mid;
      lo = mid + 1;
    }
  }
  return found;
}

export function applyNarrationTime(player: NarrationPlayer, blocks: readonly NarrationBlock[], time: number): NarrationPlayer {
  if (player.phase !== "playing" && player.phase !== "paused") return player;
  const blockIndex = blockIndexAt(blocks, time);
  const block = blocks[blockIndex];
  const wordIndex = block ? wordIndexAt(block.words, time) : -1;
  const stepWord = wordIndex >= 0 ? wordIndex : player.highlight === "block" ? 0 : player.wordIndex;
  return { ...player, time, blockIndex, wordIndex: stepWord };
}

export function playNarration(player: NarrationPlayer): NarrationPlayer {
  if (player.phase === "ended" || player.phase === "error") {
    return { ...emptyNarration(), phase: "playing", rate: player.rate };
  }
  return { ...player, phase: "playing" };
}

export function pauseNarration(player: NarrationPlayer): NarrationPlayer {
  if (player.phase !== "playing" && player.phase !== "loading") return player;
  return { ...player, phase: "paused" };
}

export function stopNarration(player: NarrationPlayer): NarrationPlayer {
  return { ...emptyNarration(), rate: player.rate };
}

export function seekNarration(player: NarrationPlayer, blocks: readonly NarrationBlock[], time: number): NarrationPlayer {
  const safe = Number.isFinite(time) ? Math.max(0, time) : 0;
  const base = player.phase === "idle" ? { ...player, phase: "paused" as const } : player;
  return applyNarrationTime(base, blocks, safe);
}

export function setNarrationRate(player: NarrationPlayer, rate: number): NarrationPlayer {
  if (!NARRATION_RATES.includes(rate as (typeof NARRATION_RATES)[number])) return player;
  return { ...player, rate };
}

export function stepNarrationBlock(player: NarrationPlayer, blocks: readonly NarrationBlock[], delta: number): NarrationPlayer {
  if (blocks.length === 0) return player;
  const next = Math.min(blocks.length - 1, Math.max(0, player.blockIndex + delta));
  const block = blocks[next]!;
  return seekNarration({ ...player, blockIndex: next, wordIndex: 0 }, blocks, block.start);
}

/** No boundary events: light the whole paragraph and leave the word index unset. */
export function markBlockHighlight(player: NarrationPlayer): NarrationPlayer {
  return { ...player, highlight: "block", wordIndex: -1 };
}

export interface SpeechVoiceInfo {
  name: string;
  lang: string;
  localService: boolean;
}

/** Higher is better. Remote voices are unusable (text would leave the device). */
export function rankUsVoice(voice: SpeechVoiceInfo): number | null {
  if (!voice.localService) return null;
  if (!voice.lang.toLowerCase().startsWith("en-us")) return null;
  const name = voice.name.toLowerCase();
  let score = 1;
  if (name.includes("natural")) score += 3;
  if (name.includes("neural")) score += 2;
  return score;
}

export function pickUsVoice(voices: readonly SpeechVoiceInfo[]): SpeechVoiceInfo | null {
  let best: SpeechVoiceInfo | null = null;
  let bestScore = 0;
  for (const voice of voices) {
    const score = rankUsVoice(voice);
    if (score !== null && score > bestScore) {
      best = voice;
      bestScore = score;
    }
  }
  return best;
}

export interface SpeechRequest {
  text: string;
  rate: number;
  voiceName: string | null;
  /** Character index to start at so resume and seek do not replay earlier words. */
  charOffset: number;
}

export interface SpeechHandle {
  cancel(): void;
}

/**
 * Injected speech engine. The station never calls a browser
 * speech API itself. A local en-US voice is required; a missing
 * voice is a plain message, not a remote voice.
 */
export interface SpeechPort {
  listVoices(): SpeechVoiceInfo[];
  onVoicesChanged(listener: () => void): () => void;
  speak(request: SpeechRequest, handlers: {
    onStart?: () => void;
    onBoundary?: (charIndex: number) => void;
    onEnd?: () => void;
    onError?: () => void;
  }): SpeechHandle;
  /** Keep the utterance and its spoken offset. */
  pause(): void;
  /** Continue the paused utterance from that offset. */
  resume(): void;
  cancel(): void;
}

/** Recorded-audio load. Null means "missing", which selects speech fallback. */
export interface NarrationLoadPort {
  loadManifest(slug: string): Promise<NarrationManifest | null>;
}

export const NO_LOCAL_VOICE_MESSAGE = "A local US voice is not available on this device. You can still read the lesson.";

export interface SpeechCue {
  text: string;
  rate: number;
  voiceName: string | null;
  charOffset: number;
}

/** Spoken position for one paragraph. `live` moves with boundaries; `anchor` is where this utterance began. */
export interface SpeechEngine {
  mode: "idle" | "speaking" | "paused";
  blockIndex: number;
  anchor: number;
  live: number;
  rate: number;
  anchorTime: number;
  /** False after a seek while paused: the next play must speak, not resume a dead utterance. */
  utterance: boolean;
}

export function emptySpeechEngine(): SpeechEngine {
  return { mode: "idle", blockIndex: 0, anchor: 0, live: 0, rate: 1, anchorTime: 0, utterance: false };
}

/** Character where `time` falls inside the visible paragraph. */
export function charOffsetAt(block: NarrationBlock, time: number): number {
  const words = block.words;
  if (words.length === 0 || !Number.isFinite(time)) return 0;
  let cursor = 0;
  const text = block.text;
  for (let i = 0; i < words.length; i += 1) {
    const word = words[i]!;
    const at = text.indexOf(word.text, cursor);
    const start = at < 0 ? cursor : at;
    if (time < word.end) return start;
    cursor = start + word.text.length;
    while (cursor < text.length && text[cursor] === " ") cursor += 1;
  }
  return text.length;
}

export function noteSpeechBoundary(engine: SpeechEngine, charIndex: number): SpeechEngine {
  if (engine.mode !== "speaking" || !Number.isFinite(charIndex) || charIndex < 0) return engine;
  return { ...engine, live: charIndex };
}

export type SpeechAct = "none" | "speak" | "pause" | "resume" | "cancel";

const TIME_SLACK = 0.001;

/**
 * Decide the next speech-port call from the player clock.
 * Pause and resume keep the utterance. Seek and speed start at the spoken character.
 */
export function planSpeech(
  engine: SpeechEngine,
  phase: NarrationPhase,
  blockIndex: number,
  block: NarrationBlock | undefined,
  time: number,
  rate: number,
  voiceName: string | null,
): { engine: SpeechEngine; act: SpeechAct; cue: SpeechCue | null } {
  if (!block) {
    return { engine: emptySpeechEngine(), act: engine.mode === "idle" ? "none" : "cancel", cue: null };
  }
  const fromTime = charOffsetAt(block, time);
  const timeMoved = Math.abs(time - engine.anchorTime) > TIME_SLACK;
  const blockMoved = engine.mode === "idle" || engine.blockIndex !== blockIndex;
  const rateMoved = engine.mode !== "idle" && engine.rate !== rate;
  const startAt = !timeMoved && !blockMoved ? engine.live : fromTime;
  const cue = (offset: number): SpeechCue => ({ text: block.text, rate, voiceName, charOffset: offset });
  if (phase !== "playing") {
    if (engine.mode === "speaking" && !timeMoved && !blockMoved && !rateMoved) {
      return { engine: { ...engine, mode: "paused" }, act: "pause", cue: cue(engine.live) };
    }
    if (timeMoved || blockMoved || rateMoved) {
      return {
        engine: {
          mode: engine.mode === "idle" ? "idle" : "paused",
          blockIndex,
          anchor: fromTime,
          live: fromTime,
          rate,
          anchorTime: time,
          utterance: false,
        },
        act: engine.mode === "speaking" ? "pause" : "none",
        cue: cue(fromTime),
      };
    }
    return { engine, act: "none", cue: cue(engine.live) };
  }
  const same = !timeMoved && !blockMoved && !rateMoved;
  if (engine.mode === "paused" && same && engine.utterance) {
    return { engine: { ...engine, mode: "speaking" }, act: "resume", cue: cue(engine.live) };
  }
  if (engine.mode === "speaking" && same) {
    return { engine, act: "none", cue: cue(engine.live) };
  }
  return {
    engine: { mode: "speaking", blockIndex, anchor: startAt, live: startAt, rate, anchorTime: time, utterance: true },
    act: "speak",
    cue: cue(startAt),
  };
}

export function driveSpeech(
  port: SpeechPort,
  engine: SpeechEngine,
  player: NarrationPlayer,
  block: NarrationBlock | undefined,
  voiceName: string | null,
  handlers: {
    onStart?: () => void;
    onBoundary?: (charIndex: number) => void;
    onEnd?: () => void;
    onError?: () => void;
  },
): SpeechEngine {
  const planned = planSpeech(engine, player.phase, player.blockIndex, block, player.time, player.rate, voiceName);
  if (planned.act === "pause") port.pause();
  else if (planned.act === "resume") port.resume();
  else if (planned.act === "cancel") port.cancel();
  else if (planned.act === "speak" && planned.cue) {
    port.cancel();
    port.speak(planned.cue, handlers);
  }
  return planned.engine;
}
