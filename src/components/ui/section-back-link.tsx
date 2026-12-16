/**
 * SectionBackLink: the ONE "← <Section>" way back (PT-2). Every
 * game screen carries it in SiteHeader's back slot, labelled with
 * the section the game came from — Map Games for the map games
 * and /flags, All subjects for a puzzle — so a child never has
 * to guess that the brand lockup is the way out.
 *
 * Two kinds from one data shape, like SiteHeader's nav items:
 * - `hash`: a real link to the section's screen hash
 *   (src/lib/screen-hash.ts), under the build's BASE_URL so the
 *   Pages subpath (`/Meridian/`) stays inside the site. From
 *   another route (/flags) the anchor navigates to the shell
 *   root carrying the hash and the shell router's deep-link
 *   open shows the section. Already inside the game shell
 *   (pathname at the base path), the click instead pushes the
 *   hash and fires popstate — the exact path the browser Back
 *   button takes — so the shell router shows the section
 *   without a reload. Either way it works from a direct link,
 *   with no history to go back to.
 * - `onClick`: an in-app state change (a puzzle back to its
 *   subject picker), rendered as a button with the same face.
 *
 * The face is the case screen's back control: the shared
 * .site-header-nav-link geometry with the arrow icon, tightened
 * on phone widths so lockup + back + status + mute + End game
 * fit one row without clipping the exit pill. Under 360px the
 * label hides and the arrow alone carries the link (the
 * accessible name stays the section's name): at 320px the full
 * cluster measured 349px on GeoDetective, and the word is the
 * only part that can give without shrinking a 44px target.
 */
import type { MouseEvent } from "react";
import { ArrowLeft } from "lucide-react";
import { hashForScreen } from "@/lib/screen-hash";

/**
 * A section screen's hash, from the one map in screen-hash.ts.
 * Both sections are in that map; a missing entry is a build-time
 * wiring error, so fail loudly instead of repeating the map's
 * values as fallbacks here.
 */
function sectionHash(screen: string): string {
  const hash = hashForScreen(screen);
  if (!hash) throw new Error(`screen-hash has no hash for screen "${screen}"`);
  return hash;
}

/** The Map Games section hash. */
export const MAP_GAMES_HASH = sectionHash("mapgames");
/** The Why Do We Learn This? section hash. */
export const SUBJECTS_HASH = sectionHash("subjects");

function viteBaseUrl(): string {
  // import.meta.env exists under Vite; under the node test runner
  // it is undefined and the base is the site root.
  return import.meta.env?.BASE_URL ?? "/";
}

function baseWithSlash(base: string): string {
  if (!base) return "/";
  return base.endsWith("/") ? base : `${base}/`;
}

/** The href a section hash link carries, under the build base. */
export function sectionHref(hash: string, base: string = viteBaseUrl()): string {
  return `${baseWithSlash(base)}${hash}`;
}

/** True when pathname is the game shell root for this build base. */
export function isSectionShellPath(
  pathname: string,
  base: string = viteBaseUrl(),
): boolean {
  const root = baseWithSlash(base);
  return pathname === root || pathname === root.replace(/\/$/, "");
}

/**
 * Show a section screen from inside the game shell: push its
 * hash and fire popstate, the shell router's own navigation
 * path (use-shell-router reads the hash and applies the
 * screen). Callers on another route use a plain anchor to
 * sectionHref instead — the deep-link open does the same job
 * on boot.
 */
export function openSection(hash: string): void {
  window.history.pushState(null, "", hash);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

/**
 * Anchor click for a section hash link: inside the game shell
 * (pathname at the build base) the navigation is in-app
 * (openSection); from any other route the anchor's own
 * navigation carries the hash to the shell's deep-link open.
 * Modified clicks (new tab, new window) always keep the
 * browser's behaviour — the href alone opens the section
 * there too.
 */
export function sectionLinkClick(hash: string) {
  return (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!isSectionShellPath(window.location.pathname)) return;
    event.preventDefault();
    openSection(hash);
  };
}

type SectionBackLinkProps = {
  /** The section's name, e.g. "Map Games" or "All subjects". */
  label: string;
  testId?: string;
} & ({ hash: string; onClick?: never } | { onClick: () => void; hash?: never });

export function SectionBackLink({ label, testId, hash, onClick }: SectionBackLinkProps) {
  const inner = (
    <>
      <span className="site-header-nav-icon" aria-hidden="true">
        <ArrowLeft className="size-4" />
      </span>
      <span className="max-[359.5px]:hidden max-[639.5px]:text-left max-[639.5px]:text-[11px] max-[639.5px]:leading-tight max-[639.5px]:tracking-[0.02em] max-[639.5px]:whitespace-normal">{label}</span>
    </>
  );
  const face =
    "site-header-nav-link max-[639.5px]:max-w-[64px] min-[360px]:max-[639.5px]:justify-start max-[359.5px]:min-w-[44px] max-[359.5px]:justify-center";
  if (hash) {
    return (
      <a
        href={sectionHref(hash)}
        className={face}
        aria-label={label}
        data-testid={testId}
        onClick={sectionLinkClick(hash)}
      >
        {inner}
      </a>
    );
  }
  return (
    <button type="button" className={face} aria-label={label} data-testid={testId} onClick={onClick}>
      {inner}
    </button>
  );
}
