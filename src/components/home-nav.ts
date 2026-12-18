/**
 * Home header nav menus (FW-09.9, owner-approved mockup 2026-12-16):
 * PLAY and GROWN-UPS are tap-open disclosures — never hover — and
 * their panel renders in flow below the header (Choose places it),
 * so it pushes the hero down instead of covering the heading or the
 * JOIN pill, the same no-cover rule the first-visit prompts follow.
 *
 * Every tile reuses an existing entry handler: no new routes, no
 * second entry logic. Expeditions and Capitals & Flags land on the
 * Map Games shelf, where their edition/deck cards live; GeoDetective,
 * Cold Trail and Review start directly; subject tiles open the Why
 * Learn picker through its one entry. The subject list is the
 * released planned subjects only — a dark subject (Mental Math,
 * Water) never gets a tile; home-nav.test.ts pins the list against
 * each subject module's released flag so a flip fails the test until
 * the tile lands with it.
 *
 * Plain .ts with createElement (like site-header-drawer.ts) so the
 * node unit harness can render it.
 */
import {
  createElement,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { Link } from "@tanstack/react-router";
import { usePanelTrap } from "./ui/site-header-drawer.ts";

export type HomeNavMenuId = "play" | "grownups";

export interface HomeNavHandlers {
  onMapGames: (e: ReactMouseEvent) => void;
  onLoop: (e: ReactMouseEvent) => void;
  onColdTrail: (e: ReactMouseEvent) => void;
  onReview: () => void;
  onWhyLearn?: (e: ReactMouseEvent) => void;
  scrollTo: (id: string) => void;
}

/** Released planned subjects, in picker order. Pinned by test. */
export const NAV_SUBJECTS: readonly { id: string; title: string; icon: string }[] = [
  { id: "math", title: "Math", icon: "🔢" },
  { id: "physics", title: "Physics", icon: "⚛️" },
  { id: "chemistry", title: "Chemistry", icon: "🧪" },
  { id: "general-knowledge", title: "General Knowledge", icon: "💡" },
  { id: "social-studies", title: "Social Studies", icon: "🌍" },
  { id: "journals", title: "Journals", icon: "📓" },
];

type MapTile = {
  id: string;
  title: string;
  sub: string;
  icon: string;
  pick: (handlers: HomeNavHandlers) => (e: ReactMouseEvent) => void;
};

export const NAV_MAP_TILES: readonly MapTile[] = [
  {
    id: "expeditions",
    title: "Expeditions",
    sub: "State · Country · Globe maps",
    icon: "🧭",
    pick: (h) => h.onMapGames,
  },
  {
    id: "geodetective",
    title: "GeoDetective",
    sub: "Holmes & Watson mystery cases",
    icon: "🕵️",
    pick: (h) => h.onLoop,
  },
  {
    id: "cold-trail",
    title: "Cold Trail",
    sub: "Follow Jolly's snowy trail",
    icon: "🐾",
    pick: (h) => h.onColdTrail,
  },
  {
    id: "capitals-flags",
    title: "Capitals & Flags",
    sub: "110 capital puzzles",
    icon: "🏳️",
    pick: (h) => h.onMapGames,
  },
  {
    id: "review-misses",
    title: "Review my misses",
    sub: "Practice what you missed",
    icon: "🔁",
    pick: (h) => () => h.onReview(),
  },
];

/**
 * Open-menu state for the home header. One menu at a time; closing
 * returns focus to the toggle that opened it (the inline row and
 * the drawer render separate toggle instances, so the opener is
 * remembered from the click, never looked up by id).
 */
export function useHomeNavMenu() {
  const [openMenu, setOpenMenu] = useState<HomeNavMenuId | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const toggleMenu = useCallback(
    (id: HomeNavMenuId) => (event: ReactMouseEvent<HTMLButtonElement>) => {
      openerRef.current = event.currentTarget;
      setOpenMenu((open) => (open === id ? null : id));
    },
    [],
  );
  const closeMenu = useCallback(() => {
    setOpenMenu(null);
    const opener = openerRef.current;
    // Mobile: the opener was the drawer toggle, hidden once the
    // drawer closed on the pick — focus would fall to <body>.
    // Land on the Menu button, the visible way back into the nav.
    if (opener && opener.getClientRects().length > 0) {
      opener.focus();
    } else {
      document.querySelector<HTMLElement>(".site-header-menu-button")?.focus();
    }
  }, []);
  const pickAndClose = useCallback(
    (pick: (e: ReactMouseEvent) => void) => (event: ReactMouseEvent) => {
      setOpenMenu(null);
      pick(event);
    },
    [],
  );
  return { openMenu, toggleMenu, closeMenu, pickAndClose };
}

export function HomeNavToggle({
  id,
  label,
  openMenu,
  onToggle,
}: {
  id: HomeNavMenuId;
  label: string;
  openMenu: HomeNavMenuId | null;
  onToggle: (id: HomeNavMenuId) => (event: ReactMouseEvent<HTMLButtonElement>) => void;
}) {
  const open = openMenu === id;
  return createElement(
    "button",
    {
      type: "button",
      className: "site-header-nav-link home-nav-toggle",
      "data-testid": `nav-${id}-button`,
      "data-open": open ? "true" : "false",
      "aria-haspopup": "true",
      "aria-expanded": open,
      "aria-controls": `home-nav-panel-${id}`,
      onClick: onToggle(id),
    },
    label,
    createElement("span", { "aria-hidden": "true", className: "home-nav-chevron" }, "▾"),
  );
}

function tile(
  testId: string,
  icon: string,
  title: string,
  sub: string | null,
  onClick: (e: ReactMouseEvent) => void,
): ReactNode {
  return createElement(
    "button",
    {
      key: testId,
      type: "button",
      className: "home-nav-tile",
      "data-testid": testId,
      onClick,
    },
    createElement("span", { "aria-hidden": "true", className: "home-nav-tile-icon" }, icon),
    createElement(
      "span",
      { className: "home-nav-tile-text" },
      createElement("span", { className: "home-nav-tile-title" }, title),
      sub ? createElement("span", { className: "home-nav-tile-sub" }, sub) : null,
    ),
  );
}

/**
 * The in-flow panel below the header. Escape closes and returns
 * focus to the toggle; Tab cycles inside while focus is inside
 * (the shared panel trap). A pick closes first, then runs the
 * existing entry handler.
 */
export function HomeNavPanel({
  openMenu,
  handlers,
  onClose,
  pickAndClose,
}: {
  openMenu: HomeNavMenuId | null;
  handlers: HomeNavHandlers;
  onClose: () => void;
  pickAndClose: (pick: (e: ReactMouseEvent) => void) => (event: ReactMouseEvent) => void;
}) {
  const panelRef = useRef<HTMLElement>(null);
  usePanelTrap(openMenu !== null, panelRef, onClose);
  /* Anchor the grown-ups panel to its trigger (FW-09.14): left edge
   * = trigger left, right edge clamped inside the column with a
   * 16px margin. Measured, never margin-left:auto (that detached
   * the panel under JOIN). PLAY stays the full-width mega panel. */
  useLayoutEffect(() => {
    if (openMenu !== "grownups") return;
    const anchor = () => {
      const panel = panelRef.current;
      const parent = panel?.parentElement;
      const toggle = [...document.querySelectorAll<HTMLElement>('[data-testid="nav-grownups-button"]')]
        .find((el) => el.getClientRects().length > 0);
      if (!panel || !parent || !toggle) return;
      panel.style.marginLeft = "0px";
      const parentBox = parent.getBoundingClientRect();
      const padLeft = parseFloat(getComputedStyle(parent).paddingLeft) || 0;
      const padRight = parseFloat(getComputedStyle(parent).paddingRight) || 0;
      const contentWidth = parentBox.width - padLeft - padRight;
      const wanted = toggle.getBoundingClientRect().left - parentBox.left - padLeft;
      const max = Math.max(0, contentWidth - panel.offsetWidth - 16);
      panel.style.marginLeft = `${Math.min(Math.max(0, wanted), max)}px`;
    };
    anchor();
    window.addEventListener("resize", anchor);
    return () => window.removeEventListener("resize", anchor);
  }, [openMenu]);
  if (openMenu === null) return null;

  if (openMenu === "grownups") {
    return createElement(
      "section",
      {
        ref: panelRef,
        id: "home-nav-panel-grownups",
        className: "home-nav-panel home-nav-panel-grownups",
        "aria-label": "Grown-ups menu",
        "data-testid": "home-nav-panel-grownups",
      },
      createElement("h2", { className: "home-nav-panel-heading" }, "👨‍👩‍👧 GROWN-UPS"),
      createElement(
        Link,
        // Link's prop types omit data-* attributes; it forwards them.
        {
          to: "/board",
          className: "home-nav-tile",
          "data-testid": "nav-board-link",
          onClick: () => onClose(),
        } as { to: "/board"; className: string },
        createElement("span", { "aria-hidden": "true", className: "home-nav-tile-icon" }, "🛤️"),
        createElement(
          "span",
          { className: "home-nav-tile-text" },
          createElement("span", { className: "home-nav-tile-title" }, "What's coming"),
          createElement("span", { className: "home-nav-tile-sub" }, "Public board of what's next"),
        ),
      ),
      createElement(
        Link,
        // Link's prop types omit data-* attributes; it forwards them.
        {
          to: "/contact",
          className: "home-nav-tile",
          "data-testid": "nav-contact-link",
          onClick: () => onClose(),
        } as { to: "/contact"; className: string },
        createElement("span", { "aria-hidden": "true", className: "home-nav-tile-icon" }, "✉️"),
        createElement(
          "span",
          { className: "home-nav-tile-text" },
          createElement("span", { className: "home-nav-tile-title" }, "Contact"),
          createElement("span", { className: "home-nav-tile-sub" }, "Write to us"),
        ),
      ),
      tile(
        "nav-get-involved",
        "🤝",
        "Get involved",
        "For grown-ups",
        pickAndClose(() => handlers.scrollTo("home-grownups")),
      ),
    );
  }

  const onWhyLearn = handlers.onWhyLearn;
  return createElement(
    "section",
    {
      ref: panelRef,
      id: "home-nav-panel-play",
      className: "home-nav-panel home-nav-panel-play",
      "aria-label": "Play menu",
      "data-testid": "home-nav-panel-play",
    },
    createElement(
      "div",
      { className: "home-nav-cols" },
      createElement(
        "div",
        null,
        createElement("h2", { className: "home-nav-panel-heading" }, "🗺️ MAP GAMES"),
        NAV_MAP_TILES.map((t) =>
          tile(`nav-tile-${t.id}`, t.icon, t.title, t.sub, pickAndClose(t.pick(handlers))),
        ),
      ),
      createElement(
        "div",
        null,
        createElement("h2", { className: "home-nav-panel-heading" }, "🧩 PUZZLES · WHY LEARN"),
        createElement(
          "div",
          { className: "home-nav-subjects" },
          NAV_SUBJECTS.map((subject) =>
            createElement(
              "button",
              {
                key: subject.id,
                type: "button",
                className: "home-nav-tile home-nav-subject",
                "data-testid": `nav-tile-subject-${subject.id}`,
                disabled: !onWhyLearn,
                onClick: onWhyLearn ? pickAndClose(onWhyLearn) : undefined,
              },
              createElement(
                "span",
                { "aria-hidden": "true", className: "home-nav-tile-icon" },
                subject.icon,
              ),
              createElement("span", { className: "home-nav-tile-title" }, subject.title),
            ),
          ),
        ),
      ),
    ),
  );
}
