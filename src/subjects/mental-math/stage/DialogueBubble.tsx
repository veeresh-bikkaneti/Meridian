/**
 * The Teacher/Student wrong-answer beat: one component, one job.
 * It plays ONLY on a wrong answer, the board stays live under it,
 * and a tap skips it. First offence plays the full clip; the same
 * slip again plays the short stub (the ladder). Clips are static
 * files under public/audio/mental-math/ (0 B bundle, listed in
 * that folder's manifest.json) and sound through the shared voice
 * channel only — claimVoice() first, then the platform voice port
 * adopts the claim, exactly as SubjectCase's lose-support line
 * does. One voice at a time: a wrong pick is the player's own tap,
 * so the claim takes the channel from whoever holds it.
 *
 * Sound off (or a clip that fails) never hides the beat: the
 * bubble still shows and walks its lines on a timer, because the
 * words are the teaching and the voice is the enhancement.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { claimVoice, type VoiceClaim } from "@/game/audio/voice-channel";
import { createVoice } from "../../../platform/audio/browser-voice.ts";
import type { VoiceHandle } from "../../../platform/audio/voice.ts";
import { StudentSvg, TeacherSvg } from "./parts";

export type DialogueDef = {
  slug: string;
  lines: [string, string][];
  stubLines: [string, string][];
};

/** Lines verbatim from the approved prototype's dialogue scripts. */
export const TICKET_DIALOGUES: Record<string, DialogueDef> = {
  "extras-not-multiplied": {
    slug: "extras-not-multiplied",
    lines: [
      ["Student", "Two times three? That's five — I added them!"],
      ["Teacher", "In the right box, do the extras add — or multiply?"],
      ["Student", "Multiply! Two times three is six."],
      ["Student", "Your turn — multiply the extras!"],
    ],
    stubLines: [["Student", "Wait — extras multiply in the right box. Not add!"]],
  },
  "cross-add-own-extra": {
    slug: "cross-add-own-extra",
    lines: [
      ["Student", "Left box: twelve plus two — I used twelve's own extra!"],
      ["Teacher", "Whose extra rides up onto the first number — its own, or the other number's?"],
      ["Student", "The other number's! Twelve plus three is fifteen."],
      ["Student", "Your turn — cross-add the other extra!"],
    ],
    stubLines: [["Student", "Careful — cross-add the OTHER number's extra!"]],
  },
};

function clipUrl(slug: string, stub: boolean): string {
  const base = import.meta.env.BASE_URL ?? "/";
  const withSlash = base.endsWith("/") ? base : `${base}/`;
  return `${withSlash}audio/mental-math/case2-${slug}${stub ? "-stub" : ""}.mp3`;
}

/** The beat never holds the screen past this, clip or no clip. */
const DIALOGUE_CAP_MS = 15_000;
/** Silent line walk when no voice sounds: reading pace per word. */
const SILENT_MS_PER_WORD = 420;

export function useDialogue() {
  const [current, setCurrent] = useState<{ slug: string; line: number; stub: boolean } | null>(null);
  const voiceRef = useRef<VoiceHandle | null>(null);
  const claimRef = useRef<VoiceClaim | null>(null);
  const timersRef = useRef<number[]>([]);
  const countsRef = useRef<Record<string, number>>({});
  const genRef = useRef(0);

  const stop = useCallback(() => {
    genRef.current += 1;
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
    if (voiceRef.current) {
      voiceRef.current.stop();
      voiceRef.current = null;
    }
    claimRef.current?.release();
    claimRef.current = null;
    setCurrent(null);
  }, []);

  useEffect(() => stop, [stop]);

  const fire = useCallback(
    (slug: string) => {
      const def = TICKET_DIALOGUES[slug];
      if (!def) return;
      stop();
      const gen = genRef.current;
      const n = countsRef.current[slug] ?? 0;
      countsRef.current[slug] = n + 1;
      const stub = n > 0;
      const lines = stub ? def.stubLines : def.lines;
      setCurrent({ slug, line: 0, stub });

      // Walk the visible line with the voices by word share. With a
      // sounding clip the share rides its real duration (read on
      // each time update, once metadata lands); silent, the same
      // share rides a reading-pace estimate.
      const totalWords = lines.reduce((acc, l) => acc + l[1].split(/\s+/).length, 0);
      const lineAt = (fraction: number) => {
        let acc = 0;
        for (let i = 0; i < lines.length; i += 1) {
          acc += lines[i][1].split(/\s+/).length / totalWords;
          if (fraction < acc) return i;
        }
        return lines.length - 1;
      };
      const silentWalk = () => {
        let accMs = 0;
        lines.forEach((l, i) => {
          accMs += l[1].split(/\s+/).length * SILENT_MS_PER_WORD;
          if (i === lines.length - 1) {
            timersRef.current.push(window.setTimeout(stop, accMs + 600));
          } else {
            timersRef.current.push(
              window.setTimeout(
                () => setCurrent((d) => (d?.slug === slug ? { slug, line: i + 1, stub } : d)),
                accMs,
              ),
            );
          }
        });
      };

      // Claim first, synchronously in the tap's own call stack, so
      // the play() below keeps the gesture on iOS. The channel's
      // stop is this beat's own stop: another voice taking over
      // dismisses the bubble with the sound.
      const claim = claimVoice("mental-math-dialogue", stop, { userInitiated: true });
      if (!claim) {
        silentWalk();
        return;
      }
      claimRef.current = claim;
      const voice = createVoice(clipUrl(slug, stub), {
        owner: "mental-math-dialogue",
        userInitiated: true,
        claim,
        onEnded: () => {
          if (genRef.current === gen) stop();
        },
        onError: () => {
          if (genRef.current !== gen) return;
          claimRef.current?.release();
          claimRef.current = null;
          voiceRef.current = null;
          silentWalk();
        },
        onTimeUpdate: () => {
          if (genRef.current !== gen || !voiceRef.current) return;
          const duration = voiceRef.current.duration();
          if (!duration || !Number.isFinite(duration)) return;
          const line = lineAt(voiceRef.current.currentTime() / duration);
          setCurrent((d) => (d?.slug === slug && d.line !== line ? { slug, line, stub } : d));
        },
      });
      if (!voice) {
        // Sound off or no audio element: the words still play.
        claim.release();
        claimRef.current = null;
        silentWalk();
        return;
      }
      voiceRef.current = voice;
      timersRef.current.push(window.setTimeout(stop, DIALOGUE_CAP_MS));
      voice.play();
    },
    [stop],
  );

  return { current, fire, stop };
}

export function DialogueBubble({
  current,
  onSkip,
}: {
  current: { slug: string; line: number; stub: boolean } | null;
  onSkip: () => void;
}) {
  if (!current) return null;
  const def = TICKET_DIALOGUES[current.slug];
  if (!def) return null;
  const lines = current.stub ? def.stubLines : def.lines;
  const line = lines[Math.min(current.line, lines.length - 1)];
  return (
    <div className="mm-dlg" data-testid="mm-dialogue" data-slug={current.slug}>
      <button type="button" className="mm-dlg-card" onClick={onSkip} aria-label="Skip the chat">
        <span className="mm-dlg-head">
          <span className={`mm-dlg-face${line[0] === "Student" ? " student" : ""}`} aria-hidden="true">
            {line[0] === "Student" ? <StudentSvg /> : <TeacherSvg />}
          </span>
          <span>
            <span className="mm-dlg-who">{line[0]}</span>
            <svg className="mm-dlg-stroke" viewBox="0 0 130 8" preserveAspectRatio="none" aria-hidden="true">
              <path key={`${current.slug}-${current.line}`} d="M3 5 Q 34 1 66 5 T 127 4" />
            </svg>
          </span>
        </span>
        <span className="mm-dlg-text" style={{ display: "block" }}>{line[1]}</span>
        <span className="mm-dlg-skip">⏹ Skip</span>
      </button>
    </div>
  );
}
