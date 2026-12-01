/**
 * Screen plug-in contract (TD-06.19a).
 *
 * A screen is a folder with a screen-module.tsx whose default export
 * is a ScreenModule. The shell registry (src/routes/-game-app/
 * screen-registry.ts) discovers those modules by glob, so adding a
 * screen never edits a shared file. This file is pure types (domain
 * layer): a screen module (.tsx, feature layer) may import it, and it
 * imports nothing from any screen.
 *
 * ScreenState is deliberately narrow. `open` is the shell flags a
 * module may claim (loopOpen, coldTrailOpen). The frame helper does
 * not invent a screen id; the module's `wants` reads `open`. Widen
 * this again only when a real host needs another fact.
 */
import type { ComponentType } from "react";

/** The slice of app state a screen may look at to claim a render. */
export interface ScreenState {
  /** Id of the screen the app is currently showing, or "" when the helper has not chosen one yet. */
  readonly screen: string;
  /** Subject in play (e.g. "geography"), or null outside a subject. */
  readonly subjectId: string | null;
  /**
   * Shell open-flags. A module claims itself from these
   * (`state.open?.loopOpen === true`). Absent when a caller only
   * has an id.
   */
  readonly open?: Readonly<Record<string, boolean>>;
}

/** Props every screen component receives when it is rendered. */
export interface ScreenProps {
  readonly state: ScreenState;
}

/** One plug-in screen, as its screen-module.tsx default-exports it. */
export interface ScreenModule {
  /** Unique screen id; duplicates fail discovery. */
  readonly id: string;
  /** Lower wins when two screens both want the same state. */
  readonly priority: number;
  /** True when this screen wants to render for the given state. */
  wants(state: ScreenState): boolean;
  /**
   * Player-facing error-card name. Discovery does not require it;
   * render fails loud when it is missing.
   */
  readonly surface?: string;
  /** Session-fallback label while the host chunk loads. */
  readonly loadingLabel?: string;
  /**
   * Shell flag cleared on leave (`loopOpen` or `coldTrailOpen`).
   * The helper's setter map is the allowlist; an unknown flag throws.
   */
  readonly releaseFlag?: string;
  /**
   * Lazily load the screen component. Never called at discovery
   * time, so an unclaimed screen costs no download.
   */
  load(): Promise<{ default: ComponentType<ScreenProps> }>;
}
