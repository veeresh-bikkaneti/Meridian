/**
 * Journal prefetch hook (TD-06.20a): the composer's journal pre-warm
 * effect and its warmed-ids ref, moved verbatim out of
 * src/routes/-game-app.tsx so the warm can be tested alone. It sits
 * beside the composer in the shell layer, like run-storage.ts.
 *
 * The hook owns the round-active derivation (run !== null || loopOpen)
 * and the effect keys on that boolean, never on `run` itself.
 */
import { useEffect, useRef } from "react";
import type { Run } from "@/game/run";
import {
  journalSetAt,
  journalSetByIndex,
  journalSetCount,
  journalSetIndexAt,
} from "@/components/home-journal";
import {
  isJournalPrefetchAllowedNow,
  resolveJournalPrefetchEntries,
  startJournalPrefetch,
  type JournalPrefetchHandle,
} from "@/components/journal-prefetch";

export function useJournalPrefetch(run: Run | null, loopOpen: boolean): void {
  // Journal prefetch (lazy-load scenario 2): while a round is active,
  // warm the current entry's movie and the next window's (B8: one entry
  // per 30-minute window, so "the next 1–2 in the current set" is the
  // current window + the next window) in the background so a later tap
  // plays instantly. Tap-to-load is unchanged — this only pre-warms the
  // plain HTTP cache (CORS fetch + drain; see journal-prefetch.ts for
  // the real-server probe that proved zero additional transfers on the
  // tap). Warmed ids are tracked per window so an entry is never warmed
  // twice; a failed warm means the tap fetches cold, as today.
  //
  // Placement matters: the hook MUST be called from GameApp, not from
  // Choose (home). GameApp returns early with <Play>/<LoopScreen>
  // while a round is active, so Choose — which owns the journal state
  // — is unmounted during gameplay and no effect inside it could ever
  // run while playing. The entry here is therefore derived from the wall
  // clock (the same derivation Choose initialises from), not read from
  // Choose's state; it matches the displayed entry except at a window
  // boundary where Choose deferred a rotation for focus — then the
  // warm simply misses and the tap fetches cold, as today. No player
  // can be open during a run (Choose is unmounted), so there is no
  // playing entry to skip.
  //
  // The effect keys on the round-active boolean, not on `run` itself:
  // `run` is a new object on every pin drop / phase change, so keying
  // on it would abort and restart the warm mid-round. The trigger is
  // the brief's — `run !== null || loopOpen` first becoming true.
  // Warmed ids, keyed by journal window index: a rotation gets a fresh
  // window (no re-warm of the old window, no skip of the new one), and
  // a later round in the same window never re-warms what is already
  // cached. The next window's note was possibly warmed as "next"
  // during the previous window, so the previous window's warmed ids
  // also count as warmed — no entry is ever warmed twice.
  const warmedJournalIdsRef = useRef<Map<number, Set<string>>>(new Map());
  const roundActive = run !== null || loopOpen;
  useEffect(() => {
    if (!roundActive) return;
    if (!isJournalPrefetchAllowedNow()) return;
    // A round that starts in an already-hidden tab must not warm: the
    // visibilitychange listener below only fires on a transition.
    if (document.visibilityState === "hidden") return;
    const windowIndex = journalSetIndexAt(Date.now());
    const currentNotes =
      journalSetByIndex(windowIndex) ?? journalSetAt(Date.now());
    // B8: the current window's entry plus the next window's — the
    // selection limit (2) caps this at two warms.
    const nextNotes = journalSetByIndex(windowIndex + 1);
    const noteIds = [
      ...(currentNotes?.notes ?? []),
      ...(nextNotes?.notes ?? []),
    ].map((note) => note.id);
    const warmedIds =
      warmedJournalIdsRef.current.get(windowIndex) ?? new Set<string>();
    warmedJournalIdsRef.current.set(windowIndex, warmedIds);
    // A note warmed as "next" in the previous window must not warm
    // again as "current" now (B8 singletons: every note is the next
    // window's note once before it is the current one).
    const prevIndex =
      (windowIndex - 1 + journalSetCount()) % journalSetCount();
    const prevWarmed = warmedJournalIdsRef.current.get(prevIndex);
    const skipIds = prevWarmed
      ? new Set([...warmedIds, ...prevWarmed])
      : warmedIds;
    let cancelled = false;
    let handle: JournalPrefetchHandle | null = null;
    const abortController = new AbortController();
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        cancelled = true;
        handle?.abort();
        abortController.abort();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    void resolveJournalPrefetchEntries(noteIds, {
      playingJournalId: null,
      warmedIds: skipIds,
    }).then((entries) => {
      if (cancelled || entries.length === 0) return;
      const idByUrl = new Map(entries.map((entry) => [entry.url, entry.noteId]));
      handle = startJournalPrefetch(
        entries.map((entry) => entry.url),
        {
          signal: abortController.signal,
          onWarmed: (url, warmed) => {
            if (!warmed) return;
            const id = idByUrl.get(url);
            if (id) warmedIds.add(id);
          },
        },
      );
    });
    return () => {
      // Abort landmark: this cleanup runs when roundActive flips false —
      // at summary Done, not at End game (run stays non-null while the
      // summary is up, so warms keep progressing during the summary
      // and only abort at Done).
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibility);
      handle?.abort();
      abortController.abort();
    };
    // Deps are intentionally [roundActive]: `run` churns identity
    // mid-round (see above); the set is derived from the clock at
    // trigger time, and a mid-round window crossing simply leaves the
    // older set warmed — the tap after the round recomputes from the
    // clock, so a stale warm can only miss, never mislead.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundActive]);
}
