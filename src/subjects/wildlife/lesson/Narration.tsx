/**
 * Wildlife narration — click-to-play only, never autoplay.
 * Speech goes through the injected NarrationVoicePort (see
 * voice-port.ts): no raw browser speech in this station.
 * Until the platform speech adapter is injected, narration
 * is honestly unavailable and the lesson text stands alone.
 * Sentences highlight as they are read; Stop sits beside
 * Play/Pause/Resume; speed applies from the next sentence,
 * or restarts the paused sentence on resume.
 */
import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { splitSentences } from "./narration-text.ts";
import { NarrationController } from "./narration-controller.ts";
import type { NarrationVoicePort } from "./voice-port.ts";

export function Narration({
  text,
  label,
  voice = null,
}: {
  text: string;
  label: string;
  voice?: NarrationVoicePort | null;
}) {
  const sentences = useMemo(() => splitSentences(text), [text]);
  const controllerRef = useRef<NarrationController | null>(null);
  if (!controllerRef.current) {
    controllerRef.current = new NarrationController(voice, sentences);
  }
  const controller = controllerRef.current;
  const snapshot = useSyncExternalStore(
    controller.subscribe,
    () => controller.snapshot,
    () => controller.snapshot,
  );

  useEffect(() => {
    controller.setSentences(sentences);
  }, [controller, sentences]);

  useEffect(() => () => controller.stop(), [controller]);

  const { state, active, speed } = snapshot;
  return (
    <div className="wl-narration">
      <p className="wl-narration-text" aria-label={label}>
        {sentences.map((sentence, i) => (
          <span
            key={i}
            className={i === active ? "wl-sentence wl-sentence-active" : "wl-sentence"}
          >
            {sentence}{" "}
          </span>
        ))}
      </p>
      <div className="wl-controls" role="group" aria-label="Narration controls">
        {state !== "playing" ? (
          <button type="button" className="wl-btn" onClick={() => controller.play()}>
            {state === "paused" ? "▶ Resume listening" : "🔊 Listen to this lesson"}
          </button>
        ) : (
          <button type="button" className="wl-btn" onClick={() => controller.pause()}>
            ⏸ Pause listening
          </button>
        )}
        <button
          type="button"
          className="wl-btn"
          onClick={() => controller.stop()}
          disabled={state === "idle" || state === "unavailable"}
        >
          ⏹ Stop
        </button>
        <label className="wl-speed">
          Speed
          <select
            value={speed}
            onChange={(e) => controller.setSpeed(Number(e.target.value))}
            aria-label="Narration speed"
          >
            <option value={0.75}>0.75×</option>
            <option value={1}>1×</option>
            <option value={1.25}>1.25×</option>
          </select>
        </label>
      </div>
      {state === "unavailable" && (
        <p className="wl-note">
          Narration is not available on this device yet. The lesson text
          above is yours to read.
        </p>
      )}
    </div>
  );
}
