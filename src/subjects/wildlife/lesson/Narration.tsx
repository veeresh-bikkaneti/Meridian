/**
 * Wildlife device-voice narration — the fallback when the
 * recorded Kokoro narration cannot play on this device.
 * Click-to-play only, never autoplay. Speech goes through
 * the injected NarrationVoicePort (see voice-port.ts); the
 * case config injects the device speech adapter, so
 * narration speaks wherever the device can and is honestly
 * unavailable only where it cannot. Sentences highlight as
 * they are read, the current paragraph is marked, any
 * paragraph can be read from its start, fast-forward jumps
 * ahead, and another voice taking the channel (the film
 * preview) pauses this instead of talking over it.
 */
import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { splitSentences } from "./narration-text.ts";
import { NarrationController } from "./narration-controller.ts";
import type { NarrationVoicePort } from "./voice-port.ts";
import type { NarrationParagraph } from "./RecordedNarration.tsx";

export function Narration({
  paragraphs,
  label,
  voice = null,
}: {
  paragraphs: readonly NarrationParagraph[];
  label: string;
  voice?: NarrationVoicePort | null;
}) {
  // Sentences in reading order, each tagged with its paragraph
  // and the sentence index read-from-here starts at.
  const { sentences, paragraphOf, paragraphStartSentence } = useMemo(() => {
    const all: string[] = [];
    const owner: number[] = [];
    const starts: number[] = [];
    paragraphs.forEach((paragraph, p) => {
      starts.push(all.length);
      for (const sentence of splitSentences(paragraph.text)) {
        all.push(sentence);
        owner.push(p);
      }
    });
    return {
      sentences: all,
      paragraphOf: owner,
      paragraphStartSentence: starts,
    };
  }, [paragraphs]);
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
  const activeParagraph = active >= 0 ? paragraphOf[active] : -1;
  return (
    <div className="wl-narration">
      {paragraphs.map((paragraph, p) => {
        const isActive = p === activeParagraph;
        const own = sentences
          .map((sentence, i) => ({ sentence, i }))
          .filter(({ i }) => paragraphOf[i] === p);
        return (
          <div
            key={paragraph.label}
            className={isActive ? "wl-para wl-para-active" : "wl-para"}
            aria-current={isActive ? "true" : undefined}
          >
            <p className="wl-narration-text" aria-label={label}>
              {own.map(({ sentence, i }) => (
                <span
                  key={i}
                  className={
                    i === active ? "wl-sentence wl-sentence-active" : "wl-sentence"
                  }
                >
                  {sentence}{" "}
                </span>
              ))}
            </p>
            <button
              type="button"
              className="wl-btn wl-read-from"
              aria-label={`Read from here: ${paragraph.label} paragraph`}
              onClick={() => controller.playFrom(paragraphStartSentence[p] ?? 0)}
            >
              ▶ Read from {paragraph.label}
            </button>
          </div>
        );
      })}
      <div className="wl-controls" role="group" aria-label="Narration controls">
        {state !== "playing" ? (
          <button
            type="button"
            className="wl-btn"
            aria-label={`Play ${label}`}
            onClick={() => controller.play()}
          >
            {state === "paused" ? "▶ Resume listening" : "🔊 Listen to this lesson"}
          </button>
        ) : (
          <button
            type="button"
            className="wl-btn"
            aria-label={`Pause ${label}`}
            aria-pressed="true"
            onClick={() => controller.pause()}
          >
            ⏸ Pause listening
          </button>
        )}
        <button
          type="button"
          className="wl-btn"
          aria-label="Fast forward in the narration"
          onClick={() => controller.skipForward()}
        >
          ⏩ Forward
        </button>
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
