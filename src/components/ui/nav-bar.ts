/**
 * The ONE navbar (issue #756): one NavBar config and one NavDropdown
 * panel, rendered by SiteHeader on Home, on every default-nav page,
 * and inside the mobile Menu / More drawer. There is no bespoke Home
 * nav and no plain-link default nav any more — the two copies drifted
 * (dead #map-games, panels on Home only, an imperative marginLeft
 * that leaked from the GROWN-UPS panel into PLAY on a direct switch).
 *
 * How to read this file, top to bottom:
 * 1. The config: NAV_BAR_ITEMS (PLAY ▾, JOURNAL, ABOUT, GROWN-UPS ▾),
 *    the panel tiles, and the JOIN pill. Every item names its real
 *    destination, so the same labels go to the same places on every
 *    page. Arrows (▾) exist only where a panel exists.
 * 2. useNavMenu: the open/close state. One panel at a time, keyed by
 *    id so switching panels can never inherit the other panel's DOM
 *    node or inline style. Escape closes and returns focus to the
 *    toggle; an outside pointer-down, a route/hash change, or a pick
 *    closes without stealing focus.
 * 3. NavBar (the row of items) and NavDropdownPanel (the overlay).
 *    SiteHeader renders NavBar inline and again in the drawer, and
 *    the panel once, absolutely positioned under the header — it
 *    covers content, it never pushes the page down (owner ruling on
 *    the #756 overlay mockup, 2026-12-18).
 *
 * Home injects in-app handlers (navHandlers on SiteHeader) so its
 * tiles keep opening the existing screens with no reload; every
 * other page uses the config's hrefs, which land on the same
 * screens/sections by deep link. A handler never changes where a
 * tile goes, only how it gets there.
 *
 * Plain .ts with createElement (like site-header-drawer.ts) so the
 * node unit harness can render it.
 */
import {
  createElement,
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { Link } from "@tanstack/react-router";
import { usePanelTrap } from "./site-header-drawer.ts";

export type NavDropdownId = "play" | "grownups";

/** Actions a host page may handle in-app instead of by href. */
export type NavActionId =
  | "journal"
  | "about"
  | "expeditions"
  | "geodetective"
  | "cold-trail"
  | "capitals-flags"
  | "review-misses"
  | "subject"
  | "get-involved";

export type NavHandlers = Partial<
  Record<NavActionId, (event: ReactMouseEvent) => void>
>;

/* ------------------------------------------------------------------ */
/* 1. The one config                                                   */
/* ------------------------------------------------------------------ */

export type NavBarItem =
  | { kind: "dropdown"; id: NavDropdownId; label: string; testId: string }
  | {
      kind: "link";
      id: NavActionId;
      label: string;
      testId: string;
      /** Hash destination on Home, e.g. "#home-journal". */
      href: string;
      /** Home section id, for the header's current-section highlight. */
      sectionId: string;
    };

export const NAV_BAR_ITEMS: readonly NavBarItem[] = [
  { kind: "dropdown", id: "play", label: "PLAY", testId: "nav-play-button" },
  {
    kind: "link",
    id: "journal",
    label: "JOURNAL",
    testId: "nav-journal-link",
    href: "#home-journal",
    sectionId: "home-journal",
  },
  {
    kind: "link",
    id: "about",
    label: "ABOUT",
    testId: "nav-about-link",
    href: "#home-about",
    sectionId: "home-about",
  },
  { kind: "dropdown", id: "grownups", label: "GROWN-UPS", testId: "nav-grownups-button" },
];

/** The JOIN pill: same destination on every page. */
export const NAV_JOIN = {
  testId: "nav-join",
  href: "#home-map-games",
} as const;

type NavTile = {
  /** Handler key, when a host handles this tile in-app. */
  action?: NavActionId;
  testId: string;
  title: string;
  sub: string | null;
  icon: string;
  /** Hash destination (Home section or screen deep link). */
  href?: string;
  /** Router destination. */
  to?: string;
};

/** PLAY panel, left column. Expeditions and Capitals & Flags land on
 * the Map Games section of Home (where their cards live); GeoDetective
 * and Cold Trail deep-link straight into their screens; Review lands
 * on the Map Games section, where its chip lives. */
export const NAV_MAP_TILES: readonly NavTile[] = [
  {
    action: "expeditions",
    testId: "nav-tile-expeditions",
    title: "Expeditions",
    sub: "State · Country · Globe maps",
    icon: "🧭",
    href: "#home-map-games",
  },
  {
    action: "geodetective",
    testId: "nav-tile-geodetective",
    title: "GeoDetective",
    sub: "Holmes & Watson mystery cases",
    icon: "🕵️",
    href: "#geodetective",
  },
  {
    action: "cold-trail",
    testId: "nav-tile-cold-trail",
    title: "Cold Trail",
    sub: "Follow Jolly's snowy trail",
    icon: "🐾",
    href: "#coldtrail",
  },
  {
    action: "capitals-flags",
    testId: "nav-tile-capitals-flags",
    title: "Capitals & Flags",
    sub: "110 capital puzzles",
    icon: "🏳️",
    href: "#home-map-games",
  },
  {
    action: "review-misses",
    testId: "nav-tile-review-misses",
    title: "Review my misses",
    sub: "Practice what you missed",
    icon: "🔁",
    href: "#home-map-games",
  },
];

/** Released planned subjects, in picker order. Pinned by test against
 * each subject module's released flag: a dark subject (Mental Math,
 * Water) never gets a tile. */
export const NAV_SUBJECTS: readonly { id: string; title: string; icon: string }[] = [
  { id: "math", title: "Math", icon: "🔢" },
  { id: "physics", title: "Physics", icon: "⚛️" },
  { id: "chemistry", title: "Chemistry", icon: "🧪" },
  { id: "general-knowledge", title: "General Knowledge", icon: "💡" },
  { id: "social-studies", title: "Social Studies", icon: "🌍" },
  { id: "journals", title: "Journals", icon: "📓" },
];

/** GROWN-UPS panel: the grown-up routes, then Get involved on Home. */
export const NAV_GROWNUP_TILES: readonly NavTile[] = [
  {
    testId: "nav-board-link",
    title: "What's coming",
    sub: "Public board of what's next",
    icon: "🛤️",
    to: "/board",
  },
  {
    testId: "nav-contact-link",
    title: "Contact",
    sub: "Write to us",
    icon: "✉️",
    to: "/contact",
  },
  {
    testId: "nav-credits-link",
    title: "Credits",
    sub: "Sources & licences",
    icon: "📜",
    to: "/credits",
  },
  {
    testId: "nav-privacy-link",
    title: "Privacy",
    sub: "No accounts, no ads",
    icon: "🔒",
    to: "/privacy",
  },
  {
    action: "get-involved",
    testId: "nav-get-involved",
    title: "Get involved",
    sub: "For grown-ups",
    icon: "🤝",
    href: "#home-grownups",
  },
];

/** The href a hash destination carries, under the build base so the
 * Pages subpath (/Meridian/) stays inside the site. Pure, for tests. */
export function navHref(hash: string, base: string = import.meta.env?.BASE_URL ?? "/"): string {
  const root = !base ? "/" : base.endsWith("/") ? base : `${base}/`;
  return `${root}${hash}`;
}

/* ------------------------------------------------------------------ */
/* 2. Open/close state                                                 */
/* ------------------------------------------------------------------ */

/**
 * One panel open at a time. `fallbackFocus` is where focus lands when
 * the toggle that opened the panel is no longer visible (it was in
 * the mobile drawer, which closed on the tap) — SiteHeader passes its
 * Menu button. Toggle elements register themselves by id, so focus
 * return never has to search the document for a toggle.
 */
export function useNavMenu(fallbackFocus?: () => void) {
  const [openId, setOpenId] = useState<NavDropdownId | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const togglesRef = useRef(new Map<NavDropdownId, Set<HTMLElement>>());
  const panelRef = useRef<HTMLElement | null>(null);
  const fallbackRef = useRef(fallbackFocus);
  fallbackRef.current = fallbackFocus;

  const registerToggle = useCallback(
    (id: NavDropdownId) => (el: HTMLButtonElement | null) => {
      const set = togglesRef.current.get(id) ?? new Set<HTMLElement>();
      togglesRef.current.set(id, set);
      if (el) set.add(el);
      else for (const node of [...set]) if (!node.isConnected) set.delete(node);
    },
    [],
  );

  const toggle = useCallback(
    (id: NavDropdownId) => (event: ReactMouseEvent<HTMLButtonElement>) => {
      openerRef.current = event.currentTarget;
      setOpenId((open) => (open === id ? null : id));
    },
    [],
  );

  /** Close without moving focus: a pick, an outside tap, a route
   * change — focus is already where the player put it. */
  const close = useCallback(() => setOpenId(null), []);

  /** Close and return focus (Escape): to the opener when it is still
   * visible, else to a visible toggle for the same panel, else to
   * the host's fallback (the Menu button). */
  const closeWithFocus = useCallback(() => {
    setOpenId((open) => {
      const opener = openerRef.current;
      if (opener && opener.getClientRects().length > 0) {
        opener.focus();
      } else {
        const visible = open
          ? [...(togglesRef.current.get(open) ?? [])].find(
              (el) => el.getClientRects().length > 0,
            )
          : undefined;
        if (visible) visible.focus();
        else fallbackRef.current?.();
      }
      return null;
    });
  }, []);

  const pickAndClose = useCallback(
    (pick: (event: ReactMouseEvent) => void) => (event: ReactMouseEvent) => {
      setOpenId(null);
      pick(event);
    },
    [],
  );

  /* Outside pointer-down closes; so does leaving the page (Back /
   * Forward, a hash deep link). A pointer-down on a toggle is not
   * "outside" — the toggle's own click switches or closes. */
  useEffect(() => {
    if (openId === null) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (!target) return;
      if (panelRef.current?.contains(target)) return;
      if (target.closest("[data-nav-toggle]")) return;
      setOpenId(null);
    };
    const onLeave = () => setOpenId(null);
    document.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("popstate", onLeave);
    window.addEventListener("hashchange", onLeave);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("popstate", onLeave);
      window.removeEventListener("hashchange", onLeave);
    };
  }, [openId]);

  return { openId, toggle, close, closeWithFocus, pickAndClose, registerToggle, panelRef };
}

export type NavMenu = ReturnType<typeof useNavMenu>;

/* ------------------------------------------------------------------ */
/* 3. The row and the overlay panel                                    */
/* ------------------------------------------------------------------ */

type NavBarProps = {
  menu: NavMenu;
  handlers?: NavHandlers;
};

/** The nav items themselves, from the one config. SiteHeader renders
 * this inline and again inside the drawer; both copies share the
 * menu state, so aria-expanded never disagrees between them. */
export function NavBar({ menu, handlers }: NavBarProps) {
  return createElement(
    Fragment,
    null,
    ...NAV_BAR_ITEMS.map((item) => {
      if (item.kind === "dropdown") {
        const open = menu.openId === item.id;
        return createElement(
          "button",
          {
            key: item.id,
            ref: menu.registerToggle(item.id),
            type: "button",
            className: "site-header-nav-link nav-dropdown-toggle",
            "data-testid": item.testId,
            "data-nav-toggle": item.id,
            "data-open": open ? "true" : "false",
            "aria-haspopup": "true",
            "aria-expanded": open,
            "aria-controls": `nav-panel-${item.id}`,
            onClick: menu.toggle(item.id),
          },
          item.label,
          createElement("span", { "aria-hidden": "true", className: "nav-dropdown-chevron" }, "▾"),
        );
      }
      const handler = handlers?.[item.id];
      if (handler) {
        return createElement(
          "button",
          {
            key: item.id,
            type: "button",
            className: "site-header-nav-link",
            "data-testid": item.testId,
            "data-nav-section": item.sectionId,
            onClick: menu.pickAndClose(handler),
          },
          item.label,
        );
      }
      return createElement(
        "a",
        {
          key: item.id,
          href: navHref(item.href),
          className: "site-header-nav-link",
          "data-testid": item.testId,
          "data-nav-section": item.sectionId,
          onClick: menu.close,
        },
        item.label,
      );
    }),
  );
}

function tileBody(tile: NavTile): ReactNode[] {
  return [
    createElement("span", { key: "icon", "aria-hidden": "true", className: "nav-dropdown-tile-icon" }, tile.icon),
    createElement(
      "span",
      { key: "text", className: "nav-dropdown-tile-text" },
      createElement("span", { className: "nav-dropdown-tile-title" }, tile.title),
      tile.sub ? createElement("span", { className: "nav-dropdown-tile-sub" }, tile.sub) : null,
    ),
  ];
}

function renderTile(
  tile: NavTile,
  menu: NavMenu,
  handlers: NavHandlers | undefined,
  disabledActions: readonly NavActionId[] | undefined,
): ReactNode {
  const handler = tile.action ? handlers?.[tile.action] : undefined;
  const disabled = tile.action ? (disabledActions?.includes(tile.action) ?? false) : false;
  if (disabled || handler) {
    return createElement(
      "button",
      {
        key: tile.testId,
        type: "button",
        className: "nav-dropdown-tile",
        "data-testid": tile.testId,
        disabled,
        onClick: handler ? menu.pickAndClose(handler) : undefined,
      },
      ...tileBody(tile),
    );
  }
  if (tile.to) {
    return createElement(
      Link,
      // Link's prop types omit data-* attributes; it forwards them.
      {
        key: tile.testId,
        to: tile.to,
        className: "nav-dropdown-tile",
        "data-testid": tile.testId,
        onClick: menu.close,
      } as { to: string; className: string },
      ...tileBody(tile),
    );
  }
  return createElement(
    "a",
    {
      key: tile.testId,
      href: navHref(tile.href ?? "#home-map-games"),
      className: "nav-dropdown-tile",
      "data-testid": tile.testId,
      onClick: menu.close,
    },
    ...tileBody(tile),
  );
}

type NavDropdownPanelProps = {
  menu: NavMenu;
  handlers?: NavHandlers;
  /** Actions the host has switched off (Home's Why Learn, when dark):
   * their tiles render disabled instead of linking anywhere. */
  disabledActions?: readonly NavActionId[];
};

/**
 * The overlay panel, rendered once by SiteHeader as a direct header
 * child. Keyed by panel id: switching PLAY ↔ GROWN-UPS mounts a fresh
 * node, so no style or state can leak across the switch (the #756
 * marginLeft bug). Positioning is CSS only (styles.css,
 * .nav-dropdown-panel): absolute under the header, container-aligned,
 * transform/opacity motion, reduced-motion safe.
 */
export function NavDropdownPanel({ menu, handlers, disabledActions }: NavDropdownPanelProps) {
  const { openId, panelRef } = menu;
  usePanelTrap(openId !== null, panelRef as RefObject<HTMLElement | null>, menu.closeWithFocus, openId);
  if (openId === null) return null;

  const panelProps = {
    key: openId,
    ref: panelRef,
    id: `nav-panel-${openId}`,
    className: `nav-dropdown-panel nav-dropdown-panel-${openId}`,
    "data-testid": `nav-panel-${openId}`,
  };

  if (openId === "grownups") {
    return createElement(
      "section",
      { ...panelProps, "aria-label": "Grown-ups menu" },
      createElement("h2", { className: "nav-dropdown-panel-heading" }, "👨‍👩‍👧 GROWN-UPS"),
      ...NAV_GROWNUP_TILES.map((tile) => renderTile(tile, menu, handlers, disabledActions)),
    );
  }

  return createElement(
    "section",
    { ...panelProps, "aria-label": "Play menu" },
    createElement(
      "div",
      { className: "nav-dropdown-cols" },
      createElement(
        "div",
        null,
        createElement("h2", { className: "nav-dropdown-panel-heading" }, "🗺️ MAP GAMES"),
        ...NAV_MAP_TILES.map((tile) => renderTile(tile, menu, handlers, disabledActions)),
      ),
      createElement(
        "div",
        null,
        createElement("h2", { className: "nav-dropdown-panel-heading" }, "🧩 PUZZLES · WHY LEARN"),
        createElement(
          "div",
          { className: "nav-dropdown-subjects" },
          ...NAV_SUBJECTS.map((subject) =>
            renderTile(
              {
                action: "subject",
                testId: `nav-tile-subject-${subject.id}`,
                title: subject.title,
                sub: null,
                icon: subject.icon,
                href: "#why-learn",
              },
              menu,
              handlers,
              disabledActions,
            ),
          ),
        ),
      ),
    ),
  );
}
