/**
 * SiteHeader: the ONE header for every screen (Stream S contract,
 * fix/ui-shared-shell). The shared home control left, an optional
 * back slot, the screen's nav, then the action slots in a fixed
 * order — status, mute, end game — so a child never relearns where
 * things live between screens.
 *
 * - Home control: BrandHomeButton from home-button.ts — the brand
 *   lockup (compass + MERIDIAN word), named exactly "Meridian home",
 *   top-left, ≥44px (owner ruling 2026-11-17, PR 529 Part 2 / N1;
 *   this supersedes the Round 2 "Home" pill in the header).
 *   In-app screens pass `onHome` and get the lockup as a button;
 *   router routes pass `to="/"` and get the same lockup as a real
 *   router Link to "/". HomeButton (the "Home" pill) never renders
 *   in a header; it still serves end-of-flow and HUD surfaces.
 * - `variant` is the surface the header sits on, a prop not a fork
 *   (PR 3 Step 2): "cream" (default) is the page header; "map" is
 *   the over-map chrome (game-chrome surface in styles.css).
 * - Slots never enter the menu panel: End game and mute stay on the
 *   line at every width, so no action can be menu-trapped.
 * - `status` and `mute` are required-but-nullable on purpose (UX
 *   seat): a screen that earns no status readout or plays no audio
 *   passes null and the omission is a visible choice in its
 *   adoption diff, not a forgotten optional prop. Status renders as
 *   a readout the host builds (GeoDetective puts "Case #N" there);
 *   this header only places it. (The slot was named `stars` until
 *   PR 3 Step 2 — it carries any status readout, not just stars.)
 * - Nav items come in two kinds from one data shape: action items
 *   (`onClick` buttons) and link items (`to` router links), either
 *   with an optional decorative `icon` before the label. A screen
 *   whose nav mixes both with bespoke markup still uses the `nav`
 *   node slot (Home does) with the shared .site-header-nav-link
 *   class — one line geometry for buttons and links alike.
 * - Every control keeps a ≥44px hit box, links included; the compact
 *   band (1024–1279px) shrinks type, never the hit box.
 * - Visual values live in styles.css as .site-header … (shell
 *   dialect: theme + atlas tokens only — the header never reads the
 *   home-scoped --hv5-* tokens).
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { BrandHomeButton } from "./home-button.ts";
import { SiteHeaderDrawer } from "./site-header-drawer.ts";
import { SiteHeaderNav } from "./site-header-nav.ts";
import { cn } from "@/lib/cn";
import { DEFAULT_NAV_ITEMS } from "./site-links.ts";

export type SiteNavItem = {
  label: string;
  testId?: string;
  ariaLabel?: string;
  /** Decorative glyph rendered before the label (aria-hidden). */
  icon?: ReactNode;
  /** Home-section id this item jumps to (N1 derived highlight): the
   *  item renders data-nav-section and is marked current —
   *  aria-current="location" + the filled-tile style — while the
   *  location hash names this section. */
  sectionId?: string;
} & ({ onClick: () => void; to?: never } | { to: string; onClick?: never });

type SiteHeaderSlots = {
  /** "inline" (default): nav on the line from 1024px, behind Menu below
   *  that. "menu": nav behind Menu at every width — for narrow
   *  read-column screens that can never fit the full nav. */
  navMode?: "inline" | "menu";
  /** Required nav choice (FW-09.14): "default" = full nav from
   * site-links (choosing/reading surfaces), a node = bespoke nav
   * (Home), null = slim chrome for mid-case screens only — pass a
   * reason comment at the call site. Omission is a type error, so a
   * surface can never silently lose its nav again. */
  nav: ReactNode | "default" | null;
  /** The default nav link row, built from data when `nav` is absent. */
  navItems?: readonly SiteNavItem[];
  /** Optional back control, placed between Home and the nav. The
   *  host builds it (its label and behaviour are the screen's); the
   *  header only reserves the slot so back lives in one place. */
  back?: ReactNode;
  /** Status readout where the screen has one (GeoDetective: "Case
   *  #N"; star counts elsewhere), null where it does not. */
  status: ReactNode | null;
  /** Sound toggle on screens that play audio, null on silent screens. */
  mute: ReactNode | null;
  /** The screen's exit cluster (Button variant="secondary"); home
   *  passes its Join pill here. Exactly one control in the cluster
   *  leaves the screen, and no second exit renders at the bottom; a
   *  screen may ride an in-place companion beside it (the Why Learn
   *  case header's band-scoped Start over restarts where it stands —
   *  it never leaves the screen). */
  endGame?: ReactNode;
  /** The surface the header sits on: "cream" (default) or "map"
   *  (over-map chrome). In the map variant the home control defaults
   *  to its secondary variant unless homeVariant says otherwise. */
  variant?: "cream" | "map";
  /** Sticky bar (PR 3 Step 3.11): the header pins to the top of the
   *  viewport while the screen scrolls under it, on the shell's own
   *  treatment (styles.css, data-sticky) — GeoDetective's case screen
   *  is the user; it previously hand-rolled this with a className
   *  override (screen-home-bar + a negative-margin bleed). The shell
   *  carries the layout now: the row's geometry is the header's, the
   *  page gutter is the column's. Since Part 2 (N1) every shell
   *  header is sticky (the frozen bar); this prop now only adds the
   *  data-sticky bar background treatment. */
  sticky?: boolean;
  className?: string;
  style?: CSSProperties;
};

export type SiteHeaderProps = SiteHeaderSlots &
  ({ onHome: () => void; to?: never } | { to: "/"; onHome?: never });

export function SiteHeader({
  navMode = "inline",
  nav,
  navItems,
  back,
  status,
  mute,
  endGame,
  variant = "cream",
  sticky = false,
  className,
  style,
  ...home
}: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  /* Container-fit collapse (SiteHeaderNav measures it): the full
   * nav row does not fit the row this header actually gets — a
   * capped page column can starve it at any window width — so the
   * inline row hides and the Menu button owns the nav, exactly as
   * below 820px. The styles.css data-nav-collapsed rules do the
   * showing/hiding; this state only carries the measurement. */
  const [navCollapsed, setNavCollapsed] = useState(false);
  /* Compact spacing (SiteHeaderNav's ladder step 2): outside the More
   * band the full row overflowed and the header switches to the
   * band's values through data-nav-compact. Only styles.css reads it. */
  const [navCompact, setNavCompact] = useState(false);
  /* Derived current-section highlight (N1, as staged in Phase A):
   * the host writes the section id into the hash with replaceState
   * (GameApp's scrollTo), which fires no event — so this mirrors the
   * hash onto the nav items that carry data-nav-section on mount, on
   * hashchange, and after any click (a nav click is what changes
   * it). ~0 JS: no scroll-spy, no router change. Exactly the item
   * whose section matches carries aria-current="location" and the
   * data-current hook the filled-tile style keys on. */
  const headerRef = useRef<HTMLElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeMenu = () => {
    setMenuOpen(false);
    menuButtonRef.current?.focus();
  };
  /* The nav reports the container-fit collapse. When the nav UNFOLDS
   * while the menu is open, the menu closes: its panel hides at 820px
   * and would otherwise re-appear already open on the next collapse.
   * closeMenu() is not used — its focus() targets the Menu button,
   * which is hidden by then. Focus that was inside the panel moves to
   * the first inline link once the row has rendered. This runs from
   * SiteHeaderNav's first-render closure, so it reads refs and
   * stable setters only. */
  const menuOpenRef = useRef(false);
  menuOpenRef.current = menuOpen;
  const onNavCollapse = (collapsed: boolean) => {
    setNavCollapsed(collapsed);
    if (collapsed || !menuOpenRef.current) return;
    const root = headerRef.current;
    const focusInPanel = !!root?.querySelector(".site-header-panel")?.contains(document.activeElement);
    setMenuOpen(false);
    if (focusInPanel) {
      requestAnimationFrame(() =>
        root?.querySelector<HTMLElement>(".site-header-row > nav.site-header-nav .site-header-nav-link")?.focus(),
      );
    }
  };
  useEffect(() => {
    const update = () => {
      const root = headerRef.current;
      if (!root || !window.location) return;
      const hash = window.location.hash.replace(/^#/, "");
      root.querySelectorAll<HTMLElement>("[data-nav-section]").forEach((el) => {
        const on = hash !== "" && el.dataset.navSection === hash;
        el.dataset.current = on ? "true" : "false";
        if (on) el.setAttribute("aria-current", "location");
        else el.removeAttribute("aria-current");
      });
    };
    update();
    const onClick = () => requestAnimationFrame(update);
    window.addEventListener("hashchange", update);
    window.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", update);
      window.removeEventListener("click", onClick);
    };
  }, []);
  const items = navItems ?? DEFAULT_NAV_ITEMS;
  const navNode: ReactNode =
    nav === null ? null : nav !== "default" ? nav : (
      <>
        {items.map((item) => {
          const inner = (
            <>
              {"icon" in item && item.icon ? (
                <span className="site-header-nav-icon" aria-hidden="true">
                  {item.icon}
                </span>
              ) : null}
              {item.label}
            </>
          );
          const hash = "hash" in item ? item.hash : undefined;
          if (hash) {
            const base = import.meta.env?.BASE_URL ?? "/";
            return (
              <a
                key={item.label}
                href={`${base.endsWith("/") ? base : `${base}/`}${hash}`}
                className="site-header-nav-link"
                data-testid={item.testId}
              >
                {inner}
              </a>
            );
          }
          return item.to ? (
            <Link
              key={item.label}
              to={item.to}
              className="site-header-nav-link"
              data-testid={item.testId}
              aria-label={"ariaLabel" in item ? item.ariaLabel : undefined}
              data-nav-section={"sectionId" in item ? item.sectionId : undefined}
            >
              {inner}
            </Link>
          ) : (
            <button
              key={item.label}
              type="button"
              className="site-header-nav-link"
              onClick={"onClick" in item ? item.onClick : undefined}
              data-testid={item.testId}
              aria-label={"ariaLabel" in item ? item.ariaLabel : undefined}
              data-nav-section={"sectionId" in item ? item.sectionId : undefined}
            >
              {inner}
            </button>
          );
        })}
      </>
    );
  const hasNav = navNode !== null && navNode !== undefined;

  return (
    <header
      ref={headerRef}
      className={cn("site-header", className)}
      style={style}
      data-variant={variant}
      data-sticky={sticky ? "true" : undefined}
      data-nav-mode={navMode}
      data-nav-collapsed={navCollapsed ? "true" : undefined}
      data-nav-compact={navCompact ? "true" : undefined}
      data-menu-open={menuOpen ? "true" : "false"}
    >
      <div className="site-header-row">
        {home.to ? <BrandHomeButton to="/" /> : <BrandHomeButton onHome={home.onHome} />}
        {back}
        {navMode === "inline" && hasNav ? (
          <SiteHeaderNav navNode={navNode} onCollapseChange={onNavCollapse} onCompactChange={setNavCompact} />
        ) : null}
        <div className="site-header-actions">
          {status}
          {mute}
          {endGame ? (
            <span className="site-header-exit">{endGame}</span>
          ) : nav === "default" ? (
            <span className="site-header-exit">
              <a
                className="site-header-join"
                data-testid="nav-default-join"
                href={`${(import.meta.env?.BASE_URL ?? "/").replace(/\/?$/, "/")}#map-games`}
              >
                <span className="site-header-join-label">JOIN THE JOURNEY</span>
                <span className="site-header-join-label-short">Join</span>
                <span aria-hidden="true">→</span>
              </a>
            </span>
          ) : null}
          {hasNav ? (
            <button
              ref={menuButtonRef}
              type="button"
              className="site-header-menu-button"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              data-open={menuOpen ? "true" : "false"}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <Menu className="site-header-menu-icon size-5" aria-hidden="true" />
              <span className="site-header-menu-label">Menu</span>
            </button>
          ) : null}
        </div>
      </div>
      {hasNav ? (
        <SiteHeaderDrawer open={menuOpen} onClose={closeMenu}>
          {navNode}
        </SiteHeaderDrawer>
      ) : null}
    </header>
  );
}
