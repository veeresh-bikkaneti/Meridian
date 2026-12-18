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
 * - The nav is the ONE NavBar config (nav-bar.ts, issue #756):
 *   PLAY / GROWN-UPS dropdowns and JOURNAL / ABOUT links, identical
 *   on Home, on default pages, and in the mobile drawer. A host may
 *   inject in-app handlers (Home does) so tiles open screens without
 *   a reload; the destinations never change. The dropdown panel is
 *   an overlay under the header — it never pushes the page down.
 * - Every control keeps a ≥44px hit box, links included; the compact
 *   band (1024–1279px) shrinks type, never the hit box.
 * - Visual values live in styles.css as .site-header … (shell
 *   dialect: theme + atlas tokens only — the header never reads the
 *   home-scoped --hv5-* tokens).
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Menu } from "lucide-react";
import { BrandHomeButton } from "./home-button.ts";
import { SiteHeaderDrawer } from "./site-header-drawer.ts";
import { SiteHeaderNav } from "./site-header-nav.ts";
import { cn } from "@/lib/cn";
import {
  NAV_JOIN,
  NavBar,
  NavDropdownPanel,
  navHref,
  useNavMenu,
  type NavActionId,
  type NavHandlers,
} from "./nav-bar.ts";

type SiteHeaderSlots = {
  /** "inline" (default): nav on the line from 1024px, behind Menu below
   *  that. "menu": nav behind Menu at every width — for narrow
   *  read-column screens that can never fit the full nav. */
  navMode?: "inline" | "menu";
  /** Required nav choice (FW-09.14, #756): "default" = the one
   * NavBar config (nav-bar.ts) with its dropdown panels, on Home and
   * every choosing/reading surface alike; null = slim chrome for
   * mid-case screens only — pass a reason comment at the call site.
   * Omission is a type error, so a surface can never silently lose
   * its nav again. There is no bespoke-nav slot any more. */
  nav: "default" | null;
  /** In-app handlers for nav actions (Home): a tile with a handler
   * opens its screen in place instead of following its href. The
   * destination is the config's either way. */
  navHandlers?: NavHandlers;
  /** Nav actions switched off on this surface (Home's Why Learn
   * while dark): their tiles render disabled. */
  navDisabledActions?: readonly NavActionId[];
  /** Optional back control, placed after the nav (DOM + visual). The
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
  navHandlers,
  navDisabledActions,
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
  const headerRef = useRef<HTMLElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  /* The dropdown panels (PLAY / GROWN-UPS). Focus fallback is the
   * Menu button: a panel opened from the drawer outlives the drawer,
   * so Escape cannot always return to the toggle that opened it. */
  const moreButtonRef = useRef<HTMLButtonElement | null>(null);
  const navMenu = useNavMenu(() => {
    const menu = menuButtonRef.current;
    if (menu && menu.getClientRects().length > 0) menu.focus();
    else moreButtonRef.current?.focus();
  });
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
        // Truth, not just the hash: the pill lights only while its
        // section is actually in view. A hash whose section is
        // off-screen (or absent, on another page) must not claim
        // "you are here" (owner bug 2026-12-18).
        const section = hash ? document.getElementById(hash) : null;
        const rect = section?.getBoundingClientRect();
        const inView = !!rect && rect.bottom > 0 && rect.top < window.innerHeight;
        const on = hash !== "" && el.dataset.navSection === hash && inView;
        el.dataset.current = on ? "true" : "false";
        if (on) el.setAttribute("aria-current", "location");
        else el.removeAttribute("aria-current");
      });
    };
    update();
    const onClick = () => requestAnimationFrame(update);
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        update();
      });
    };
    window.addEventListener("hashchange", update);
    window.addEventListener("click", onClick);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("hashchange", update);
      window.removeEventListener("click", onClick);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
  const navNode: ReactNode =
    nav === null ? null : <NavBar menu={navMenu} handlers={navHandlers} />;
  const hasNav = navNode !== null && navNode !== undefined;

  return (
    <header
      ref={headerRef}
      className={cn("site-header", className)}
      style={style}
      data-variant={variant}
      data-sticky={sticky ? "true" : undefined}
      data-nav-mode={navMode}
      data-has-back={back ? "true" : undefined}
      data-nav-collapsed={navCollapsed ? "true" : undefined}
      data-nav-compact={navCompact ? "true" : undefined}
      data-menu-open={menuOpen || navMenu.openId !== null ? "true" : "false"}
    >
      <div className="site-header-row">
        {home.to ? <BrandHomeButton to="/" /> : <BrandHomeButton onHome={home.onHome} />}
        {navMode === "inline" && hasNav ? (
          <SiteHeaderNav navNode={navNode} onCollapseChange={onNavCollapse} onCompactChange={setNavCompact} moreButtonRef={moreButtonRef} />
        ) : null}
        {/* Back after the nav in DOM as well as visually (CSS order
            2): tab order must equal visual order, never jump back
            across the bar (#759 opera). Geometry is CSS-owned and
            unchanged by the DOM move. */}
        {back ? <span className="site-header-back">{back}</span> : null}
        <div className="site-header-actions">
          {status}
          {mute}
          {endGame ? (
            <span className="site-header-exit">{endGame}</span>
          ) : nav === "default" ? (
            <span className="site-header-exit">
              <a
                className="site-header-join"
                data-testid={NAV_JOIN.testId}
                href={navHref(NAV_JOIN.href)}
                onClick={navMenu.close}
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
        <NavDropdownPanel menu={navMenu} handlers={navHandlers} disabledActions={navDisabledActions} />
      ) : null}
      {hasNav ? (
        <SiteHeaderDrawer open={menuOpen} onClose={closeMenu}>
          {navNode}
        </SiteHeaderDrawer>
      ) : null}
    </header>
  );
}
