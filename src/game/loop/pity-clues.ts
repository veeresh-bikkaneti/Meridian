/**
 * pity-clues.ts — the extra-clue offer after hard cases (FW-09.11).
 *
 * Pure session logic, no React, no storage, no speech: the screen owns
 * the session copy and feeds case outcomes in. The offer is help, never
 * a verdict — it fires only after two CONSECUTIVE lost GeoDetective
 * cases, a win resets the count, and accepting deals the next case with
 * one more of its OWN ladder cards open (startingClues + 1). Guesses,
 * streak and score are never read or written here. Cold Trail never
 * imports this module.
 *
 * Dosage: once per trigger. Accepting consumes the offer into the next
 * deal; declining (or dealing the next case without answering) hides it
 * and resets the count, so only two FRESH consecutive losses re-arm it.
 * Nothing here carries a place, a clue text, or any answer-bearing
 * value — outcomes and counts only.
 */

/** Consecutive lost cases that trigger Watson's offer. */
export const PITY_LOSS_TRIGGER = 2;

/** Watson's offer, verbatim from the approved mockup. */
export const PITY_OFFER_LINE =
  "That one slipped past us, detective. Every great detective has hard cases. Shall Holmes and I bring an extra clue card to the next case?";

/** Holmes's line when the extra card is on the table, verbatim. */
export const PITY_OPEN_LINE =
  "One more card on the table, as promised. The rest is your detective work.";

/** Fixed-line ids for the speech queue; both clips are rendered fixed
 * lines (scripts/detective/render-plan.mjs), so tap-to-hear resolves. */
export const PITY_OFFER_FIXED_ID = "pity-offer-watson" as const;
export const PITY_OPEN_FIXED_ID = "pity-open-holmes" as const;

export interface PityClueState {
  /** Consecutive lost cases since the last win, offer, or deal. */
  losses: number;
  /** Watson's offer is on screen, waiting for the player's choice. */
  offer: boolean;
  /** The player accepted: the next deal opens one extra ladder card. */
  extraNext: boolean;
}

export const initialPityClues: PityClueState = {
  losses: 0,
  offer: false,
  extraNext: false,
};

/**
 * One finished case. A win resets the count and can never raise the
 * offer. A loss counts toward the trigger; reaching it raises the
 * offer exactly once — further losses while it waits (or while an
 * accepted extra card is still undealt) never stack a second offer.
 */
export function recordPityOutcome(
  state: PityClueState,
  outcome: "won" | "lost",
): PityClueState {
  if (outcome === "won") return { ...state, losses: 0, offer: false };
  if (state.offer || state.extraNext) return state;
  const losses = state.losses + 1;
  return { losses, offer: losses >= PITY_LOSS_TRIGGER, extraNext: false };
}

/** Accept the offer: the next deal carries the extra card. No offer,
 * no change — accepting can never manufacture help. */
export function acceptPityOffer(state: PityClueState): PityClueState {
  if (!state.offer) return state;
  return { losses: 0, offer: false, extraNext: true };
}

/** Decline the offer: it hides, the count resets, and only two fresh
 * consecutive losses bring it back. Never punished, never re-nagged. */
export function declinePityOffer(state: PityClueState): PityClueState {
  if (!state.offer) return state;
  return { losses: 0, offer: false, extraNext: false };
}

/**
 * A fresh case is being dealt. Reports whether this deal opens the
 * extra card and settles the state: an accepted offer is consumed by
 * this deal (once, never carried further), and an unanswered offer is
 * treated as a decline so it cannot nag into the new case.
 */
export function consumePityForDeal(state: PityClueState): {
  state: PityClueState;
  extra: boolean;
} {
  if (state.extraNext) return { state: initialPityClues, extra: true };
  if (state.offer) return { state: initialPityClues, extra: false };
  return { state, extra: false };
}

/** Starting clues for a deal: the band's own count, plus the extra
 * ladder card when accepted, never past the ladder's last card. */
export function pityStartingClues(
  baseStartingClues: number,
  extra: boolean,
  maxClues: number,
): number {
  return Math.min(maxClues, baseStartingClues + (extra ? 1 : 0));
}
