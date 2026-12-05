/**
 * Boot effects (TD-06.20a): the composer's start-up listeners, moved
 * verbatim out of src/routes/-game-app.tsx into named hooks so each can
 * be tested alone. They sit beside the composer in the shell layer,
 * like run-storage.ts: the composer is their only consumer.
 *
 * Call order is load-bearing: useBootEffects is called first in
 * GameApp, exactly where the audio-gate and palette effects used to
 * sit; useBfcacheHomeReset is called where the pageshow effect used to
 * sit, after the age-profile host exists (its clearAgeAsk is one of
 * the reset's actors). Neither hook may move across the composer's
 * `if (!ready)` early return.
 */
import { useEffect } from "react";
import { initAudio } from "@/game/audio/sfx";
import { applyPalettePreference } from "@/game/palette-preference";

export function useBootEffects(): void {
  // SFX autoplay gate (audio spec §7): the AudioContext is created on the
  // first user gesture ONLY. `{ once: true }` listeners — load-bearing, not
  // optional: creating the context before a gesture leaves it `suspended`
  // and every sound silently no-ops. StrictMode-safe: the cleanup removes
  // the listeners on the double-mount's unmount, the remount re-registers.
  useEffect(() => {
    const boot = () => initAudio();
    window.addEventListener("pointerdown", boot, { once: true });
    window.addEventListener("keydown", boot, { once: true });
    return () => {
      window.removeEventListener("pointerdown", boot);
      window.removeEventListener("keydown", boot);
    };
  }, []);
  // High-contrast view (manifest 2026-10-27, D7): apply the stored
  // palette once at boot so a persisted "high-contrast" reaches the
  // --map-* vars on every GameApp-hosted screen (home, the quiz
  // editions, and GeoDetective's LoopScreen) without waiting for a
  // toggle tap. Fail-closed inside the module: corrupt → standard.
  useEffect(() => {
    applyPalettePreference();
  }, []);
}

export function useBfcacheHomeReset(restoreHome: () => void): void {
  // A page restored from the browser's back/forward cache keeps its
  // frozen React state, so a tap-in screen left open when the page
  // was frozen (a subject case, the GeoDetective loop) resurrects on
  // what feels like a fresh load — the owner-reported "the game
  // loads with a clue open". These screens are session-only by rule
  // (B7: a new session always lands on Home; the composer's picker
  // comment says the same), and a cache restore is a new arrival, so
  // the composer closes them and lands on Home via restoreHome. Cold
  // Trail is deliberately not closed there: its open state is
  // persisted on purpose (readColdTrailOpen in @/game/coldtrail/store).
  useEffect(() => {
    const onPageShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      restoreHome();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, [restoreHome]);
}
