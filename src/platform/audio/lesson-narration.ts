/** Lesson narration — recorded audio or on-device Web Speech,
 * one voice via claimVoice, click-to-play. Recorded same-origin
 * narration (manifest + measured word timings) plays through the
 * same channel below; device speech is the fallback. No remote TTS. */
import { claimVoice, type VoiceClaim } from "../../game/audio/voice-channel.ts";
import { isSoundEnabled } from "../../game/audio/sfx.ts";

export interface NarrationWord { text: string; start: number; end: number }
export interface NarrationSentence { text: string; start: number; end: number }
export interface NarrationBlock {
  text: string; sentences?: NarrationSentence[]; words: NarrationWord[];
}
export interface NarrationManifest {
  voice: string; accent: string; sampleRate: number; contentHash: string;
  audio: string; captions?: string; duration?: number;
  blocks: NarrationBlock[];
}
/** Same-origin relative media only: no scheme, no host, no
 * backslash, no parent escape. Words must be finite, ordered,
 * non-overlapping timings with text. */
export function validNarrationManifest(value: unknown): value is NarrationManifest {
  if (!value || typeof value !== "object") return false;
  const m = value as Record<string, unknown>;
  const audioOk = typeof m.audio === "string" && /^[a-z0-9][a-z0-9/_.-]*\.(opus|mp3|m4a|ogg)$/i.test(m.audio)
    && !m.audio.includes("..") && !m.audio.includes("\\");
  const captionsOk = m.captions === undefined
    || (typeof m.captions === "string" && /^[a-z0-9][a-z0-9/_.-]*\.vtt$/i.test(m.captions)
      && !m.captions.includes("..") && !m.captions.includes("\\"));
  const durationOk = m.duration === undefined
    || (typeof m.duration === "number" && Number.isFinite(m.duration) && m.duration > 0);
  const timed = (value: unknown): boolean => {
    if (!value || typeof value !== "object") return false;
    const t = value as { text?: unknown; start?: unknown; end?: unknown };
    return typeof t.text === "string" && t.text.length > 0
      && typeof t.start === "number" && typeof t.end === "number"
      && Number.isFinite(t.start) && Number.isFinite(t.end)
      && t.start >= 0 && t.end > t.start;
  };
  return captionsOk && durationOk
    && typeof m.voice === "string" && m.voice.length > 0 && m.accent === "us"
    && typeof m.sampleRate === "number" && Number.isFinite(m.sampleRate) && m.sampleRate > 0
    && typeof m.contentHash === "string" && /^[a-f0-9]{64}$/.test(m.contentHash)
    && audioOk && Array.isArray(m.blocks) && m.blocks.length > 0
    && m.blocks.every((b) => {
      if (!b || typeof b !== "object") return false;
      const block = b as { text?: unknown; sentences?: unknown; words?: unknown };
      if (typeof block.text !== "string" || !block.text || !Array.isArray(block.words)) return false;
      if (block.sentences !== undefined
        && (!Array.isArray(block.sentences) || !block.sentences.every(timed))) return false;
      let prevEnd = 0;
      return block.words.every((w) => {
        if (!w || typeof w !== "object") return false;
        const word = w as { text?: unknown; start?: unknown; end?: unknown };
        const ok = typeof word.text === "string" && word.text.length > 0
          && typeof word.start === "number" && typeof word.end === "number"
          && Number.isFinite(word.start) && Number.isFinite(word.end)
          && word.start >= prevEnd && word.end > word.start;
        if (ok) prevEnd = word.end as number;
        return ok;
      });
    });
}

export interface VoiceLike { name: string; lang: string; localService: boolean; default?: boolean }
/** Reference scoring, restricted to on-device voices. */
export function pickLocalVoice(voices: readonly VoiceLike[]): VoiceLike | null {
  const local = voices.filter((v) => v.localService && v.lang.toLowerCase().startsWith("en"));
  const score = (v: VoiceLike) => {
    const name = v.name.toLowerCase();
    let s = v.lang.toLowerCase().startsWith("en-us") ? 100 : v.lang.toLowerCase().startsWith("en-gb") ? 50 : 10;
    if (name.includes("natural")) s += 3;
    if (name.includes("neural")) s += 2;
    if (name.startsWith("google us") || name.startsWith("google uk")) s += 2;
    else if (name.includes("google")) s += 1;
    if (v.default) s += 0.5;
    return s;
  };
  return [...local].sort((a, b) => score(b) - score(a))[0] ?? null;
}

export function splitSentences(text: string): string[] {
  // No regex lookbehind (Safari 15 floor): capture the ending mark and
  // re-attach it to the sentence it closes.
  const parts = text.split(/([.!?…])\s+/);
  const sentences: string[] = [];
  for (let i = 0; i < parts.length; i += 2) {
    const sentence = (parts[i] + (parts[i + 1] ?? "")).trim();
    if (sentence) sentences.push(sentence);
  }
  return sentences;
}

export type NarrationState = "idle" | "waiting" | "playing" | "paused" | "stopped" | "ended" | "unavailable";
export interface NarrationHandle {
  play(fromSentence?: number): void; pause(): void; resume(): void; stop(): void;
  seek(sentence: number): void;
}
export function createLessonNarration(
  sentences: readonly string[],
  onSentence: (index: number) => void,
  onState: (state: NarrationState) => void,
): NarrationHandle {
  let claim: VoiceClaim | null = null;
  let generation = 0;
  let current = 0;
  let paused = false;
  let started = false;
  let seekedWhilePaused = false;
  let pendingRetry: (() => void) | null = null;
  let waitTimer: ReturnType<typeof setTimeout> | null = null;
  const synth = () => (typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null);
  const cancelPending = () => {
    if (waitTimer) { clearTimeout(waitTimer); waitTimer = null; }
    if (!pendingRetry) return;
    synth()?.removeEventListener?.("voiceschanged", pendingRetry);
    pendingRetry = null;
  };
  const speakFrom = (index: number) => {
    const s = synth();
    if (!s || !isSoundEnabled()) { onState("unavailable"); return; }
    const voice = pickLocalVoice(s.getVoices());
    if (!voice) {
      // Voices often load late: wait for voiceschanged, but the
      // wait is cancellable — Stop/Pause/unmount must never let a
      // delayed voice start speaking afterwards.
      if (s.getVoices().length === 0) {
        cancelPending();
        const gen = generation;
        started = true; paused = false; current = index;
        const retry = () => {
          cancelPending();
          if (gen !== generation || paused || !started) return;
          speakFrom(index);
        };
        pendingRetry = retry;
        s.addEventListener?.("voiceschanged", retry);
        // No voices ever arriving (headless/voiceless device) must
        // not wait silently forever: surface unavailable so the
        // panel shows its read-along message (blackbox 2026-12-29).
        waitTimer = setTimeout(() => {
          cancelPending();
          if (gen !== generation || paused || !started) return;
          started = false;
          onState("unavailable");
        }, 4000);
        onState("waiting");
        return;
      }
      onState("unavailable"); return;
    }
    cancelPending();
    const gen = ++generation;
    // Settle the guard synchronously before cancel(): Chrome fires the
    // cancelled utterance's end event synchronously from cancel().
    s.cancel();
    claim?.release();
    claim = claimVoice("soil-lesson-narration", () => { generation++; cancelPending(); s.cancel(); onState("stopped"); }, { userInitiated: true });
    current = index; paused = false; started = true; seekedWhilePaused = false;
    const speakNext = (i: number) => {
      if (gen !== generation) return;
      if (i >= sentences.length) { claim?.release(); started = false; onSentence(-1); onState("ended"); return; }
      current = i; onSentence(i);
      const utterance = new SpeechSynthesisUtterance(sentences[i]);
      utterance.lang = "en-US"; utterance.rate = 1; utterance.pitch = 1;
      const match = s.getVoices().find((v) => v.name === voice.name && v.localService);
      if (match) utterance.voice = match;
      utterance.onend = () => speakNext(i + 1);
      utterance.onerror = () => { if (gen === generation) onState("stopped"); };
      s.speak(utterance);
    };
    onState("playing");
    speakNext(index);
  };
  return {
    play: (from = 0) => speakFrom(from),
    pause: () => {
      if (!started || paused) return;
      cancelPending();
      synth()?.pause(); paused = true; onState("paused");
    },
    resume: () => {
      if (!started || !paused) return;
      paused = false;
      // A seek while paused moved the highlight only; the engine
      // still holds the old utterance, so speak the selected
      // sentence fresh instead of resuming the previous one.
      if (seekedWhilePaused) { seekedWhilePaused = false; speakFrom(current); return; }
      synth()?.resume(); onState("playing");
    },
    stop: () => {
      generation++; cancelPending();
      started = false; paused = false; seekedWhilePaused = false;
      synth()?.cancel(); claim?.release(); onSentence(-1); onState("stopped");
    },
    seek: (sentence) => {
      const target = Math.max(0, Math.min(sentence, sentences.length - 1));
      if (paused) {
        current = target; seekedWhilePaused = true;
        onSentence(target); onState("paused"); return;
      }
      speakFrom(target);
    },
  };
}

/** Where the measured timings say the voice is: paragraph, word and
 * sentence indexes within that paragraph. Pauses keep the last word
 * lit; before the first word the first word is lit. */
export function narrationPositionAt(
  manifest: NarrationManifest, seconds: number,
): { paragraph: number; word: number; sentence: number } {
  let found = { paragraph: 0, word: 0, sentence: 0 };
  manifest.blocks.forEach((block, paragraph) => {
    block.words.forEach((word, index) => {
      if (word.start <= seconds) {
        const sentence = (block.sentences ?? []).findIndex(
          (s) => word.start >= s.start && word.end <= s.end);
        found = { paragraph, word: index, sentence: Math.max(0, sentence) };
      }
    });
  });
  return found;
}

/** The slice of HTMLAudioElement the recorded player uses; tests
 * stub it, other stations reuse the same player. */
export interface RecordedAudioLike {
  src: string; currentTime: number; duration: number; paused: boolean;
  preload: string;
  play(): Promise<void> | void; pause(): void;
  addEventListener(type: string, fn: () => void): void;
  removeEventListener(type: string, fn: () => void): void;
}
export interface RecordedNarrationHandle {
  play(fromParagraph?: number): void; pause(): void; resume(): void;
  toggle(): void; stop(): void; seekParagraph(paragraph: number): void;
  fastForward(seconds?: number): void; rewind(seconds?: number): void;
  position(): number; leave(): void;
}
const SAVE_EVERY_SECONDS = 5;
const FAST_FORWARD_SECONDS = 10;

/** Recorded lesson narration: one same-origin audio file, measured
 * word timings, one voice via claimVoice (a second source stops the
 * first). Pause, leaving, seeking and a periodic save report the
 * position through onSavePosition; the caller persists it on-device
 * per topic and hands it back as initialPosition to resume. */
export function createRecordedLessonNarration(
  manifest: NarrationManifest,
  callbacks: {
    onPosition: (paragraph: number, word: number, sentence: number) => void;
    onState: (state: NarrationState) => void;
    onSavePosition: (seconds: number | null) => void;
  },
  options: {
    initialPosition?: number | null;
    baseUrl?: string;
    createAudio?: (src: string) => RecordedAudioLike;
    soundEnabled?: () => boolean;
  } = {},
): RecordedNarrationHandle {
  const src = `${options.baseUrl ?? ""}${manifest.audio}`;
  const audio = options.createAudio
    ? options.createAudio(src)
    : (new Audio(src) as unknown as RecordedAudioLike);
  audio.preload = "none";
  if (!audio.src) audio.src = src;
  const soundEnabled = options.soundEnabled ?? isSoundEnabled;
  let claim: VoiceClaim | null = null;
  let started = false;
  let ended = false;
  let positionSet = false;
  let left = false;
  let lastSaved = -SAVE_EVERY_SECONDS;
  const highlight = () => {
    const at = narrationPositionAt(manifest, audio.currentTime);
    callbacks.onPosition(at.paragraph, at.word, at.sentence);
  };
  const save = () => {
    lastSaved = audio.currentTime;
    callbacks.onSavePosition(audio.currentTime > 0 ? audio.currentTime : null);
  };
  const onTimeUpdate = () => {
    highlight();
    if (!audio.paused && audio.currentTime - lastSaved >= SAVE_EVERY_SECONDS) save();
  };
  const onEnded = () => {
    ended = true; started = false;
    claim?.release(); claim = null;
    callbacks.onSavePosition(null);
    callbacks.onPosition(-1, -1, -1);
    callbacks.onState("ended");
  };
  audio.addEventListener("timeupdate", onTimeUpdate);
  audio.addEventListener("ended", onEnded);
  const start = () => {
    if (!soundEnabled()) { callbacks.onState("unavailable"); return; }
    claim?.release();
    claim = claimVoice("lesson-narration-recorded", () => {
      if (!audio.paused) { audio.pause(); save(); }
      callbacks.onState("stopped");
    }, { userInitiated: true });
    started = true; ended = false;
    callbacks.onState("playing");
    highlight();
    const played = audio.play();
    if (played) played.catch(() => callbacks.onState("unavailable"));
  };
  const seekTo = (seconds: number) => {
    positionSet = true; ended = false;
    const limit = manifest.duration ?? audio.duration;
    audio.currentTime = Math.max(0, Number.isFinite(limit) ? Math.min(seconds, limit) : seconds);
    highlight();
    save();
  };
  const handle: RecordedNarrationHandle = {
    play: (fromParagraph) => {
      if (fromParagraph !== undefined) {
        const block = manifest.blocks[Math.max(0, Math.min(fromParagraph, manifest.blocks.length - 1))];
        seekTo(block?.words[0]?.start ?? 0);
      } else if (!positionSet && ended) {
        audio.currentTime = 0;
      } else if (!positionSet && !started && (options.initialPosition ?? 0) > 0) {
        audio.currentTime = options.initialPosition ?? 0;
      }
      start();
    },
    pause: () => {
      if (audio.paused) return;
      audio.pause(); save(); callbacks.onState("paused");
    },
    resume: () => handle.play(),
    toggle: () => { if (audio.paused) handle.play(); else handle.pause(); },
    stop: () => {
      audio.pause(); audio.currentTime = 0; started = false; ended = false; positionSet = true;
      claim?.release(); claim = null;
      callbacks.onSavePosition(null);
      callbacks.onPosition(-1, -1, -1);
      callbacks.onState("stopped");
    },
    seekParagraph: (paragraph) => handle.play(paragraph),
    fastForward: (seconds = FAST_FORWARD_SECONDS) => seekTo(audio.currentTime + seconds),
    rewind: (seconds = FAST_FORWARD_SECONDS) => seekTo(audio.currentTime - seconds),
    position: () => audio.currentTime,
    leave: () => {
      if (left) return;
      left = true;
      if (started && !ended) save();
      audio.pause();
      claim?.release(); claim = null;
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("ended", onEnded);
    },
  };
  return handle;
}

/** Fetch and validate a same-origin narration manifest. Any failure
 * is null: the caller falls back to device speech or reading. */
export async function loadNarrationManifest(
  url: string,
  fetchFn: (url: string) => Promise<{ ok: boolean; json(): Promise<unknown> }>
    = (u) => fetch(u),
): Promise<NarrationManifest | null> {
  try {
    const response = await fetchFn(url);
    if (!response.ok) return null;
    const value: unknown = await response.json();
    return validNarrationManifest(value) ? value : null;
  } catch {
    return null;
  }
}
