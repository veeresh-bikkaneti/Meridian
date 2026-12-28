/** Platform lesson speech: the one place raw speech synthesis
 * lives for lesson narration. Local en-US voices only; nothing
 * speaks until speakLessonSentences is called from a tap. */
export interface LessonSpeechHandle { pause(): void; resume(): void; stop(): void }
export interface LessonSpeechOptions {
  rate: number;
  onSentence(index: number): void;
  onDone(): void;
  onUnavailable(): void;
}
interface VoiceLike { name: string; lang: string; localService: boolean; default?: boolean }
export function pickLocalUsVoice<T extends VoiceLike>(voices: readonly T[]): T | null {
  const local = voices.filter((v) => v.localService && v.lang.replace("_", "-").toLowerCase().startsWith("en-us"));
  const score = (v: T) => (v.name.toLowerCase().includes("natural") ? 3 : 0)
    + (v.name.toLowerCase().includes("neural") ? 2 : 0) + (v.default ? 1 : 0);
  return [...local].sort((a, b) => score(b) - score(a))[0] ?? null;
}
export function speakLessonSentences(texts: string[], opts: LessonSpeechOptions): LessonSpeechHandle | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) { opts.onUnavailable(); return null; }
  const synth = window.speechSynthesis;
  const voice = pickLocalUsVoice(synth.getVoices());
  if (!voice) { opts.onUnavailable(); return null; }
  let stopped = false; let started = false; let ended = 0;
  const handle: LessonSpeechHandle = {
    pause: () => synth.pause(),
    resume: () => synth.resume(),
    stop: () => { stopped = true; synth.cancel(); },
  };
  texts.forEach((text, i) => {
    const utter = new SpeechSynthesisUtterance(text);
    utter.voice = voice as SpeechSynthesisVoice; utter.lang = "en-US"; utter.rate = opts.rate;
    utter.onstart = () => { if (!stopped) { started = true; opts.onSentence(i); } };
    utter.onend = () => { if (!stopped && ++ended >= texts.length) opts.onDone(); };
    synth.speak(utter);
  });
  window.setTimeout(() => {
    if (!stopped && !started) { handle.stop(); opts.onUnavailable(); }
  }, 5000);
  return handle;
}
export function cancelLessonSpeech(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
}
