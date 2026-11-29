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
 * ScreenState is deliberately narrow — the two facts a screen needs
 * to claim a state. Widen it only when a real host needs more.
 */
import type { ComponentType } from "react";

/** The slice of app state a screen may look at to claim a render. */
export interface ScreenState {
  /** Id of the screen the app is currently showing. */
  readonly screen: string;
  /** Subject in play (e.g. "geography"), or null outside a subject. */
  readonly subjectId: string | null;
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
   * Lazily load the screen component. Never called at discovery
   * time, so an unclaimed screen costs no download.
   */
  load(): Promise<{ default: ComponentType<ScreenProps> }>;
}
