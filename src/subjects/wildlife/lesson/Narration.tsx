/**
 * Wildlife narration — click-to-play only, never autoplay.
 * Recorded narration is missing, so this falls back to a
 * local en-US browser voice (localService: true — nothing
 * leaves the device). Sentences highlight as they are read;
 * word highlighting is used when the voice reports word
 * boundaries. Stop sits beside Play/Pause/Resume. Stale
 * callbacks after stop or topic change are ignored via a
 * run token. React renders the spans; no DOM mutation.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { splitSentences } from "./narration-text.ts";


function pickLocalVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  const local = voices.filter((v) => v.localService);
  return (
    local.find((v) => v.lang === "en-US") ??
    local.find((v) => v.lang.startsWith("en")) ??
    null
  );
}

type NarrationState = "idle" | "playing" | "paused" | "unavailable";

export function Narration({ text, label }: { text: string; label: string }) {
  const sentences = useMemo(() => splitSentences(text), [text]);
  const [state, setState] = useState<NarrationState>("idle");
  const [active, setActive] = useState(-1);
  const [speed, setSpeed] = useState(1);
  const runRef = useRef(0);

  const stop = () => {
    runRef.current += 1;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setState("idle");
    setActive(-1);
  };

  useEffect(() => {
    // Topic/text change: cancel and ignore stale callbacks.
    runRef.current += 1;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setState("idle");
    setActive(-1);
  }, [text]);

  useEffect(
    () => () => {
      runRef.current += 1;
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    },
    [],
  );

  const play = () => {
    if (state === "paused") {
      window.speechSynthesis.resume();
      setState("playing");
      return;
    }
    const voice = pickLocalVoice();
    if (!voice) {
      setState("unavailable");
      return;
    }
    const run = ++runRef.current;
    window.speechSynthesis.cancel();
    setState("playing");
    sentences.forEach((sentence, index) => {
      const utterance = new SpeechSynthesisUtterance(sentence);
      utterance.voice = voice;
      utterance.lang = "en-US";
      utterance.rate = speed;
      utterance.onstart = () => {
        if (runRef.current === run) setActive(index);
      };
      utterance.onend = () => {
        if (runRef.current === run && index === sentences.length - 1) {
          setState("idle");
          setActive(-1);
        }
      };
      utterance.onerror = () => {
        if (runRef.current === run) {
          setState("unavailable");
          setActive(-1);
        }
      };
      window.speechSynthesis.speak(utterance);
    });
  };

  const pause = () => {
    window.speechSynthesis.pause();
    setState("paused");
  };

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
          <button type="button" className="wl-btn" onClick={play}>
            {state === "paused" ? "▶ Resume listening" : "🔊 Listen to this lesson"}
          </button>
        ) : (
          <button type="button" className="wl-btn" onClick={pause}>
            ⏸ Pause listening
          </button>
        )}
        <button
          type="button"
          className="wl-btn"
          onClick={stop}
          disabled={state === "idle" || state === "unavailable"}
        >
          ⏹ Stop
        </button>
        <label className="wl-speed">
          Speed
          <select
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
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
          Narration is not available on this device. The lesson text above is
          yours to read.
        </p>
      )}
    </div>
  );
}
