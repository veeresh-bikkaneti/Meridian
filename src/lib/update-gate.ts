/**
 * Claim-based block on PWA update reloads.
 *
 * A screen that owns live, unsaved play (a map-quiz run, a GeoDetective
 * or Cold Trail case, a Why Learn case) holds a claim while that play
 * is in progress. `src/lib/pwa.ts` checks the gate before posting
 * SKIP_WAITING: while any claim is held the update is deferred, and it
 * proceeds only when the last claim is released — the moment the game
 * reaches a safe boundary.
 *
 * In-memory module state only: a reload clears every claim, which is
 * correct — after a reload there is no live play left to protect.
 * Listeners fire only on blocked<->unblocked transitions, never on
 * individual claims or partial releases.
 */

type Listener = () => void;

const claims = new Map<string, number>();
const listeners = new Set<Listener>();

export function isUpdateBlocked(): boolean {
  return claims.size > 0;
}

function notifyIfFlipped(wasBlocked: boolean): void {
  if (isUpdateBlocked() === wasBlocked) return;
  for (const listener of [...listeners]) listener();
}

/**
 * Hold an update block under `owner`'s name. Returns the release
 * function; releasing is idempotent, and one owner may hold several
 * claims at once (each claim needs its own release).
 */
export function claimUpdateBlock(owner: string): () => void {
  const wasBlocked = isUpdateBlocked();
  claims.set(owner, (claims.get(owner) ?? 0) + 1);
  notifyIfFlipped(wasBlocked);
  let released = false;
  return () => {
    if (released) return;
    released = true;
    const was = isUpdateBlocked();
    const remaining = (claims.get(owner) ?? 1) - 1;
    if (remaining <= 0) claims.delete(owner);
    else claims.set(owner, remaining);
    notifyIfFlipped(was);
  };
}

/** Subscribe to blocked<->unblocked transitions. Returns unsubscribe. */
export function subscribeUpdateBlock(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
