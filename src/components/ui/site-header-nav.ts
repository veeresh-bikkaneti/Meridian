/**
 * SiteHeaderNav: the header's inline nav row with the responsive
 * "More" split (TD-06.16, commit 2). In the 820–1364px band the row
 * shows the full nav only if it fits on one line; otherwise the
 * first MORE_VISIBLE_COUNT links stay inline and the rest move
 * behind a "More" button (ChevronDown) that opens the shared drawer
 * panel. Below 820px the whole row is hidden by CSS and the Menu
 * button owns the nav.
 * (The band starts at 820px, not 768px: at 768px only two links
 * fit the row, so CONTACT — fourth in Home's nav — fell behind
 * More with no Menu button to reach it, and the grownups spec
 * times out on the hidden Menu button. At 820px three links +
 * More fit, and below that the Menu button is the right pattern.
 * The band runs to 1364px, not 1023px: the full row needs 1365px
 * of viewport, so at 1024px the squeezed full nav (613px) overflows
 * its 510px box and the last link overlaps Join — the More split
 * is the mechanism for "doesn't fit" at every width below 1365px.
 * It only splits where the row actually overflows; where the full
 * row fits (e.g. 1280px) it stays full.)
 *
 * Above the band the fit is still measured, never assumed from the
 * viewport: a page column can cap the row well below the window
 * (Home's column is 1208px at every viewport ≥1280px), so at a
 * 2400px window the full-spacing row can overflow its box while
 * every viewport breakpoint says it fits — on prod GET INVOLVED
 * slid under the Join pill with the Menu button display:none.
 * The fit ladder there, each step measured (never viewport-keyed):
 *   1. full spacing; if the row overflows,
 *   2. compact spacing — the band's values, set through
 *      data-nav-compact on the header (styles.css); if it still
 *      overflows,
 *   3. collapse: onCollapseChange reports it and the shell hides the
 *      row behind the Menu button (the data-nav-collapsed rules in
 *      styles.css), the same owner as below 820px.
 * Where the row fits at full spacing it stays full, and where it
 * fits compact it stays inline, at any window width.
 *
 * The fit is a real overflow check, not a width guess: the row
 * renders full, a layout effect compares scrollWidth to clientWidth
 * (the row is min-width: 0 so it can shrink to the space the header
 * gives it), and only then splits, compacts or collapses.
 *
 * Settling. A change to the header's data-nav-* attribute reaches
 * the nav's and the Menu button's computed style two to three
 * animation frames late (measured in the browser). Measuring in the
 * same task reads the old geometry and makes the wrong step: a Menu
 * button still shown widens the actions block and re-collapses a
 * row that fits. So every such change goes through settle(): the nav
 * is hidden (visibility only, its layout kept) until the computed
 * styles match the refs, then one re-probe runs on them. The nav is
 * never painted in a state that was not measured.
 *
 * The re-probe is driven by the ROW's inline size, which does not
 * depend on the nav's state: a resize, a font load, or a change in
 * the row's width re-probes by rendering full again first. Watching
 * the nav's own box instead would loop (compact → full → overflow →
 * compact), and would stop watching while collapsed, where the box is 0.
 *
 * Plain .ts with createElement (like home-button.ts) so the node
 * unit harness can render it.
 */
import {
  Children,
  createElement,
  Fragment,
  isValidElement,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { ChevronDown } from "lucide-react";
import { SiteHeaderDrawer } from "./site-header-drawer.ts";
import { observeResize } from "../../lib/observe-resize.ts";

/** Links kept inline when the row splits. This is the STARTING
 * count, not a promise: where the header gives the nav little room
 * the row still overflows with four links, and the nav shrinks the
 * count until the row fits. */
export const MORE_VISIBLE_COUNT = 4;
/** The band where the More split applies. */
export const MORE_BAND = "(min-width: 820px) and (max-width: 1364.5px)";
/** Below this width CSS hides the inline nav and the Menu button
 * owns it, so the measured collapse only applies at or above it. */
export const MENU_MIN = "(min-width: 820px)";
/** Frames the probe waits for the styles to settle before it measures
 * anyway. A guard only: the predicate normally settles in two or three. */
const SETTLE_MAX_FRAMES = 12;

export function splitNavItems(items: ReactNode[], visibleCount: number = MORE_VISIBLE_COUNT) {
  return { visible: items.slice(0, visibleCount), rest: items.slice(visibleCount) };
}

export type SiteHeaderNavRowProps = {
  items: ReactNode[];
  mode: "full" | "more";
  moreOpen: boolean;
  onMoreToggle: (open: boolean) => void;
  navRef: RefObject<HTMLElement | null>;
  /** Links kept inline in "more" mode (the adaptive count). */
  visibleCount: number;
  /** True while the header's attribute-driven styles settle: the nav
   * keeps its layout but is not painted. */
  settling?: boolean;
  /** The host's ref for the More button, so focus can return to it
   * when a dropdown opened from the More panel closes (#756). */
  moreButtonRef?: RefObject<HTMLButtonElement | null>;
};

/** The row itself, mode-driven so the node harness can render both. */
export function SiteHeaderNavRow({
  items,
  mode,
  moreOpen,
  onMoreToggle,
  navRef,
  visibleCount,
  settling = false,
  moreButtonRef: hostMoreButtonRef,
}: SiteHeaderNavRowProps) {
  const ownMoreButtonRef = useRef<HTMLButtonElement>(null);
  const moreButtonRef = hostMoreButtonRef ?? ownMoreButtonRef;
  const { visible, rest } =
    mode === "more"
      ? splitNavItems(items, visibleCount)
      : { visible: items, rest: [] as ReactNode[] };
  const showMore = rest.length > 0;
  const closeMore = () => {
    onMoreToggle(false);
    moreButtonRef.current?.focus();
  };
  const navStyle: CSSProperties | undefined = settling ? { visibility: "hidden" } : undefined;
  return createElement(
    Fragment,
    null,
    createElement(
      "nav",
      { ref: navRef, className: "site-header-nav", "aria-label": "Site", style: navStyle },
      ...visible,
      showMore
        ? createElement(
            "button",
            {
              ref: moreButtonRef,
              type: "button",
              className: "site-header-nav-link site-header-more-button",
              "aria-expanded": moreOpen,
              "aria-haspopup": true,
              onClick: () => onMoreToggle(!moreOpen),
            },
            "More",
            createElement(ChevronDown, { className: "site-header-more-chevron size-4", "aria-hidden": true }),
          )
        : null,
    ),
    createElement(
      SiteHeaderDrawer,
      { open: moreOpen, onClose: closeMore, className: "site-header-more-panel" },
      ...rest,
    ),
  );
}

export function SiteHeaderNav({
  navNode,
  onCollapseChange,
  onCompactChange,
  moreButtonRef,
}: {
  moreButtonRef?: RefObject<HTMLButtonElement | null>;
  navNode: ReactNode;
  /** Reports the container-fit collapse: true when the row still
   * overflows at compact spacing outside the More band, so the shell
   * hides the inline row and shows the Menu button. Called only on a
   * change; a re-probe clears it first. */
  onCollapseChange?: (collapsed: boolean) => void;
  /** Reports the compact spacing (ladder step 2): true when the full
   * row overflows outside the More band and the header switches to
   * the band's values. Called only on a change. */
  onCompactChange?: (compact: boolean) => void;
}) {
  /* Unwrap a top-level fragment: The NavBar node
   * pass the nav as <>…</>, and Children.toArray of a fragment
   * element returns the fragment itself, not its items — the split
   * would see one item and never fire. */
  const frag =
    isValidElement<{ children?: ReactNode }>(navNode) && navNode.type === Fragment ? navNode : null;
  const inner = frag ? frag.props.children : navNode;
  const items = Children.toArray(inner);
  const navRef = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<"full" | "more">("full");
  const [moreOpen, setMoreOpen] = useState(false);
  /* Visible links while in "more" mode. Starts at MORE_VISIBLE_COUNT
   * and only ever shrinks (see the layout effect below). */
  const [visibleCount, setVisibleCount] = useState(MORE_VISIBLE_COUNT);
  const [probe, setProbe] = useState(0);
  /* Settling (see the file header): while the attribute-driven styles
   * catch up, the probe waits and the nav is not painted. */
  const [settling, setSettling] = useState(false);
  const settlingRef = useRef(false);
  const settleFrame = useRef(0);
  /* Container-fit collapse (see the file header): outside the More
   * band, a row that still overflows at compact spacing collapses
   * behind the Menu button instead of splitting. The ref mirrors the
   * state so the callback fires once per change, never per render. */
  const [collapsed, setCollapsed] = useState(false);
  const collapsedRef = useRef(false);
  /* True once the computed styles show what the refs say: the nav is
   * hidden exactly when collapsed, the Menu button is shown exactly
   * then, and outside the More band the nav gap is the compact value
   * or the full one. The header's attribute lag varies by element
   * (measured: the nav and the Menu button updated three frames after
   * the attribute), so a fixed frame count is not enough. Below 820px
   * CSS owns the whole row and there is nothing to wait for. */
  const stylesSettled = () => {
    const nav = navRef.current;
    const menu = nav?.closest("header")?.querySelector<HTMLElement>(".site-header-menu-button");
    if (!nav || !menu || !window.matchMedia(MENU_MIN).matches) return true;
    const navHidden = getComputedStyle(nav).display === "none";
    const menuHidden = getComputedStyle(menu).display === "none";
    if (navHidden !== collapsedRef.current || menuHidden === collapsedRef.current) return false;
    if (!collapsedRef.current && !window.matchMedia(MORE_BAND).matches) {
      return getComputedStyle(nav).columnGap === (compactRef.current ? "10px" : "34px");
    }
    return true;
  };
  const settle = () => {
    settlingRef.current = true;
    setSettling(true);
    cancelAnimationFrame(settleFrame.current);
    let frames = 0;
    const step = () => {
      frames += 1;
      if (frames >= SETTLE_MAX_FRAMES || stylesSettled()) {
        settleFrame.current = 0;
        settlingRef.current = false;
        setSettling(false);
        setProbe((p) => p + 1);
        return;
      }
      settleFrame.current = requestAnimationFrame(step);
    };
    settleFrame.current = requestAnimationFrame(step);
  };
  const applyCollapsed = (next: boolean) => {
    if (collapsedRef.current === next) return;
    collapsedRef.current = next;
    setCollapsed(next);
    onCollapseChange?.(next);
    settle();
  };
  /* Compact spacing (ladder step 2): outside the More band the full
   * row can overflow while the band's compact values fit. Same
   * change-only contract as the collapse above. */
  const [compact, setCompact] = useState(false);
  const compactRef = useRef(false);
  const applyCompact = (next: boolean) => {
    if (compactRef.current === next) return;
    compactRef.current = next;
    setCompact(next);
    onCompactChange?.(next);
    settle();
  };
  /* One re-probe for every trigger below: render full first
   * (compact and collapse cleared, so the shell shows the row), then
   * the layout effect decides once the styles have settled. */
  const recheck = () => {
    setMode("full");
    applyCompact(false);
    applyCollapsed(false);
    settle();
  };

  // Measure only the full row: in "more" mode the row is short by
  // construction, so its scrollWidth says nothing about the full row.
  // Then, in "more" mode, measure the shortened row too: four links
  // + More is 382px at the compact gap and the nav only has ~306px
  // at 820px, so the More button would land under the Join pill and
  // never be clickable. Shrink the count until the row fits; the
  // count only ever decreases here, so this converges.
  // While collapsed the shell hides the row (its widths read 0), so
  // the measurement waits for a re-probe to render it full again.
  // Outside the band the ladder runs: full → compact → collapsed.
  // Each step changes an attribute, so the next step's measurement
  // waits for settle() — a step fires only on settled geometry.
  useLayoutEffect(() => {
    const el = navRef.current;
    if (!el) return;
    if (settlingRef.current) return;
    if (collapsed) return;
    if (mode === "full") {
      if (el.scrollWidth > el.clientWidth + 1) {
        if (window.matchMedia(MORE_BAND).matches) {
          setMode("more");
          setVisibleCount(MORE_VISIBLE_COUNT);
        } else if (window.matchMedia(MENU_MIN).matches) {
          if (!compactRef.current) applyCompact(true);
          else applyCollapsed(true);
        }
      }
      return;
    }
    if (el.scrollWidth > el.clientWidth + 1 && visibleCount > 1) {
      setVisibleCount((c) => Math.max(1, c - 1));
    }
  }, [mode, probe, visibleCount, collapsed, compact]);

  // A resize or a font load re-probes.
  // fonts.ready alone is not enough: it resolves with the first
  // batch, so a face that swaps in afterwards widens the row (the
  // brand lockup and the link text both grow, the nav box shrinks)
  // with no re-probe pending — measured on the layout-overflow
  // spec as a nav stuck overflowing at 1920px until a manual
  // resize. loadingdone fires for every later batch too.
  // A resize also gets ONE trailing re-probe two frames later:
  // the trailing measurement reads the settled geometry and agrees
  // with whatever state it leaves. One-shot per resize, so it
  // cannot loop.
  useEffect(() => {
    let frames = 0;
    const onResize = () => {
      recheck();
      cancelAnimationFrame(frames);
      frames = requestAnimationFrame(() => {
        frames = requestAnimationFrame(recheck);
      });
    };
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(recheck).catch(() => {});
    document.fonts?.addEventListener?.("loadingdone", recheck);
    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(frames);
      cancelAnimationFrame(settleFrame.current);
      document.fonts?.removeEventListener?.("loadingdone", recheck);
    };
  }, []);

  // The row's inline size is the last word on fit. Home's row is
  // capped below the window, so a container can widen or narrow with
  // no window resize: a change in the row's width re-probes from the
  // settled geometry — whether or not the nav is collapsed (the
  // collapsed nav is hidden, so the row is the one box still
  // measurable and the only one that can unfold it).
  // Watching the nav's OWN box instead would loop: compact and full
  // change that box, so each probe would re-trigger the next. The
  // row's width does not depend on the nav's state, so this fires
  // only when the container really changed. observeResize defers to
  // the next frame, past the settle.
  useEffect(() => {
    const row = navRef.current?.closest<HTMLElement>(".site-header-row");
    if (!row) return;
    let inline = -1;
    return observeResize(row, () => {
      const next = row.clientWidth;
      if (next === inline) return;
      inline = next;
      recheck();
    });
  }, []);

  return createElement(SiteHeaderNavRow, {
    items,
    mode,
    moreOpen,
    onMoreToggle: setMoreOpen,
    navRef,
    visibleCount,
    settling,
    moreButtonRef,
  });
}
