/**
 * Run flow (TD-06.20b): the composer's session actions — banking a
 * scored place, opening GeoDetective, ending the game, and the two
 * reload actions — moved verbatim out of src/routes/-game-app.tsx
 * into a named hook so each can be tested alone. It sits beside the
 * composer in the shell layer, like use-boot-effects.ts: the
 * composer is its only consumer.
 *
 * Call order is load-bearing: the hook needs useShellSession's
 * updateSession / getSession, so it is called where
 * refreshForNewBuild used to sit — after the shell session and the
 * overlay queue exist, before every use (the notice builders and
 * the frame contexts), and above the composer's `if (!ready)`
 * early return. The run-start state itself lives in
 * use-run-start-state.ts: it must be created BEFORE useShellSession,
 * so one hook cannot own both without a cycle.
 */
import {
  useCallback,
  type Dispatch,
  type MouseEvent as ReactMouseEvent,
  type SetStateAction,
} from "react";
import type { Edition } from "@/game/run";
import type { PickerDifficulty } from "@/game/tier-filter";
import type { Session, SessionSummary } from "@/game/session";
import {
  bankPlace,
  clearDiscardedShadow,
  endSession,
  isSessionLive,
  startSession,
  summarizeSession,
} from "@/game/session-facade";
import { trailDate } from "@/game/shell-helpers";
import { playCardTap, playWin } from "@/game/audio/sfx";
import { playCelebrationSound, safePlay, soundAudible } from "@/game/audio/play-guards";
import {
  celebrationSpec,
  hasCelebratedFirstWin,
  markFirstWinCelebrated,
  type CelebrationSpec,
} from "@/components/ui/celebration-copy";
import { isLoopLocked, type AgeBandId } from "@/game/age-profile";
import { writeLoopOpen } from "@/game/loop/store";
import { STORAGE_KEYS } from "@/platform/storage/keys.ts";
import { setSessionStorageItem } from "@/platform/storage/browser-storage.ts";

/** Edition card press: the cartographer's tap, then open (SFX audio spec §2.6). */
export function withCardTap(edition: string, open: () => void) {
  return (e: ReactMouseEvent) => {
    playCardTap();
    open();
  };
}

export type RunFlowDeps = {
  updateSession: (fn: (prev: Session | null) => Session | null) => void;
  getSession: () => Session | null;
  setCelebration: Dispatch<SetStateAction<CelebrationSpec | null>>;
  setLoopOpen: Dispatch<SetStateAction<boolean>>;
  ageBand: AgeBandId | null;
};

export type RunFlow = {
  refreshForNewBuild: () => void;
  retryLastOpen: () => void;
  bankScoredPlace: (input: {
    edition: Edition;
    score: number;
    hit: boolean;
    distanceKm: number;
    streakAfter: number;
    difficultyChoice: PickerDifficulty;
    regionId: string;
    regionName: string;
  }) => void;
  openGeoDetective: () => boolean;
  handleEndGame: () => SessionSummary | null;
};

export function useRunFlow(deps: RunFlowDeps): RunFlow {
  const { updateSession, getSession, setCelebration, setLoopOpen, ageBand } = deps;

  const refreshForNewBuild = useCallback(() => {
    try {
      // F6: a timestamp, not "1" — readers honour the mark only
      // inside the freshness window (staleRefreshRecentlyUsed).
      // The stamp also prevents a refresh loop when a chunk is
      // genuinely missing rather than merely outdated. The port
      // stores the number as JSON text — the same digit bytes
      // String(Date.now()) wrote here before the port.
      setSessionStorageItem(STORAGE_KEYS.staleRefresh, Date.now());
    } catch {
      // Storage unavailable — reload anyway; the prompt simply reappears.
    }
    window.location.reload();
  }, []);

  // "Try again" on the in-run start-failure box. A failed dynamic import() is
  // remembered by the browser for the lifetime of the document (Chromium does
  // not even request the URL again), so calling openRun again in THIS document
  // cannot recover once a tier file failed to load: reload instead. The picker
  // opens with the chosen band still selected (onPlayBand persisted it). Do NOT
  // reuse refreshForNewBuild: it arms the stale-refresh stamp, which would disable
  // later stale-build detection.
  const retryLastOpen = useCallback(() => window.location.reload(), []);

  // Bank one scored place into the session (exactly-once: called only from
  // the pin-commit path, which appends exactly one result per commit).
  const bankScoredPlace = useCallback(
    (input: { edition: Edition; score: number; hit: boolean; distanceKm: number; streakAfter: number; difficultyChoice: PickerDifficulty; regionId: string; regionName: string }) => {
      const dateKey = trailDate();
      const prevBest = getSession()?.bestStreak ?? 0;
      updateSession((prev) => {
        // Sessions are date-scoped like runs: a UTC-midnight rollover starts
        // a fresh session rather than silently dropping banks into a stale one.
        if (!prev || prev.ended) return prev;
        const base =
          prev.dateKey === dateKey ? prev : (startSession(dateKey, Date.now()) ?? prev);
        return bankPlace(base, input);
      });
      // Celebration audio (spec §3): streak milestones + first-ever win.
      // Only hits celebrate — a miss resets the streak, never a milestone.
      if (input.hit) {
        // Streak milestones 10/25/50: one small cheer per crossing of the
        // live streak, with the 5 s anti-annoyance spacing in the guard.
        const crossed = [10, 25, 50].find(
          (m) => input.streakAfter >= m && prevBest < m,
        );
        if (crossed !== undefined) playCelebrationSound("smallCheer");
        // First-ever win in any edition, once per lifetime: the Parade
        // overlay. The endless game plays its own playWin here (GeoDetective
        // already played its win on the solve — the mystery-solved variant
        // plays nothing more, so it never doubles).
        if (!hasCelebratedFirstWin()) {
          markFirstWinCelebrated();
          if (soundAudible()) safePlay(playWin);
          setCelebration(celebrationSpec("mystery-solved", "first-win"));
        }
      }
    },
    [updateSession, getSession],
  );

  // GeoDetective tap-in, shared by Home's GeoDetective card and the
  // Why Learn resume control (fix/case-navigation amendment, owner
  // decision 2026-11-14): opening is all either surface does — the
  // loop screen resumes-or-deals from the saved loop store, so a
  // mystery mid-play comes back exactly where it left off. Locked
  // bands never open it (Home renders the locked card instead, and
  // the resume control is absent for them too). Returns whether it
  // opened, so a caller leaving another screen can stay put when
  // the guard refuses.
  const openGeoDetective = useCallback((): boolean => {
    // Locked for young bands (age-profile): the dossier renders the
    // locked variant instead, so this guard is belt-and-braces.
    if (isLoopLocked(ageBand, "geodetective")) return false;
    // Storyteller home handoff (H1): the loop's locked send-off line
    // rides along ≤2.5s while the loop loads — navigation never waits
    // (copy G3). No locked line exists for Cold Trail, so none is sent.
    window.dispatchEvent(
      new CustomEvent("meridian:storyteller-sendoff", {
        detail: { loop: "geodetective" },
      }),
    );
    writeLoopOpen(true);
    setLoopOpen(true);
    return true;
  }, [ageBand]);

  // End game: the session's totals (not the run's) become the summary, and
  // the session ends — the next game starts a fresh one.
  const handleEndGame = useCallback((): SessionSummary | null => {
    // Wave 1 P0 Item 1: a deliberate end never leaves a discarded-game
    // record — the ended session is finished, not lost. (The ended
    // write below clears the shadow too; this is belt-and-braces.)
    clearDiscardedShadow();
    const dateKey = trailDate();
    const now = Date.now();
    let summary: SessionSummary | null = null;
    updateSession((prev) => {
      const base =
        prev && isSessionLive(prev, dateKey) ? prev : startSession(dateKey, now);
      if (!base) return prev;
      summary = summarizeSession(base);
      const ended = endSession(base);
      return ended;
    });
    return summary;
  }, [updateSession]);

  return {
    refreshForNewBuild,
    retryLastOpen,
    bankScoredPlace,
    openGeoDetective,
    handleEndGame,
  };
}
