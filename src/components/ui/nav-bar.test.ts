/**
 * The one navbar (#756), negative first. What must NEVER happen:
 * - a panel switch leaks the other panel's DOM node or inline style
 *   (the marginLeft bug: GROWN-UPS -> PLAY shifted PLAY right);
 * - a nav destination is dead (#map-games named no element) or
 *   differs between Home and a default page;
 * - an arrow promises a panel that does not exist, or a label with
 *   a panel has no arrow;
 * - hover opens a panel; a dark subject gets a tile;
 * - the panel pushes the page down (it is an overlay: absolute,
 *   container-aligned, transform/opacity motion only);
 * - imperative anchoring creeps back (marginLeft / querySelector
 *   toggle lookup in the nav code).
 * Then the positive contract: config order, aria wiring, handler
 * tiles pick through the host's existing handlers exactly once.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  NAV_BAR_ITEMS,
  NAV_GROWNUP_TILES,
  NAV_JOIN,
  NAV_MAP_TILES,
  NAV_SUBJECTS,
  NavBar,
  NavDropdownPanel,
  navHref,
  type NavHandlers,
  type NavMenu,
} from "./nav-bar.ts";
import { PLANNED_SUBJECTS } from "../../subjects/shared/picker-rows.ts";

function fakeMenu(openId: NavMenu["openId"]): NavMenu {
  return {
    openId,
    toggle: () => () => {},
    close: () => {},
    closeWithFocus: () => {},
    pickAndClose: (pick) => pick,
    registerToggle: () => () => {},
    panelRef: { current: null },
  } as NavMenu;
}

function releasedSubjectIds(): string[] {
  const ids: string[] = [];
  for (const folder of readdirSync(new URL("../../subjects/", import.meta.url))) {
    let source: string;
    try {
      source = readFileSync(new URL(`../../subjects/${folder}/index.ts`, import.meta.url), "utf8");
    } catch {
      continue;
    }
    if (/^\s*released:\s*true,/m.test(source)) ids.push(folder);
  }
  return ids;
}

describe("nav bar config (#756)", () => {
  it("never points at a dead destination: the destination table is exact", () => {
    // Top-level items + JOIN: real Home sections, never #map-games
    // (no element carries that id; it was the dead PLAY/JOIN hash).
    const links = NAV_BAR_ITEMS.filter((i) => i.kind === "link");
    assert.deepEqual(
      links.map((i) => [i.label, i.kind === "link" ? i.href : null]),
      [
        ["JOURNAL", "#home-journal"],
        ["ABOUT", "#home-about"],
      ],
    );
    assert.equal(NAV_JOIN.href, "#home-map-games");
    assert.deepEqual(
      NAV_MAP_TILES.map((t) => [t.testId, t.href]),
      [
        ["nav-tile-expeditions", "#home-map-games"],
        ["nav-tile-geodetective", "#geodetective"],
        ["nav-tile-cold-trail", "#coldtrail"],
        ["nav-tile-capitals-flags", "#home-map-games"],
        ["nav-tile-review-misses", "#home-map-games"],
      ],
    );
    assert.deepEqual(
      NAV_GROWNUP_TILES.map((t) => [t.testId, t.to ?? t.href]),
      [
        ["nav-board-link", "/board"],
        ["nav-contact-link", "/contact"],
        ["nav-credits-link", "/credits"],
        ["nav-privacy-link", "/privacy"],
        ["nav-get-involved", "#home-grownups"],
      ],
    );
    const allHrefs = [
      NAV_JOIN.href,
      ...links.map((i) => (i.kind === "link" ? i.href : "")),
      ...NAV_MAP_TILES.map((t) => t.href ?? ""),
      ...NAV_GROWNUP_TILES.map((t) => t.href ?? ""),
    ];
    assert.ok(!allHrefs.includes("#map-games"), "dead #map-games must never return");
    // Hash hrefs ride under the build base (Pages subpath).
    assert.equal(navHref("#home-map-games", "/Meridian/"), "/Meridian/#home-map-games");
    assert.equal(navHref("#home-map-games", "/"), "/#home-map-games");
    assert.equal(navHref("#home-journal", ""), "/#home-journal");
  });

  it("arrows only where a panel exists; every dropdown has one", () => {
    const html = renderToStaticMarkup(createElement(NavBar, { menu: fakeMenu(null) }));
    assert.equal(html.split("▾").length - 1, 2, "exactly PLAY and GROWN-UPS carry ▾");
    for (const item of NAV_BAR_ITEMS) {
      assert.match(html, new RegExp(`data-testid="${item.testId}"`), item.label);
      if (item.kind === "dropdown") {
        assert.match(html, new RegExp(`aria-controls="nav-panel-${item.id}"`));
        assert.match(html, /aria-haspopup="true"/);
        assert.match(html, /aria-expanded="false"/);
      }
    }
    // Link items are real anchors to their sections (default pages).
    assert.match(html, /href="\/#home-journal"/);
    assert.match(html, /href="\/#home-about"/);
    assert.match(html, /data-nav-section="home-journal"/);
    assert.match(html, /data-nav-section="home-about"/);
  });

  it("closed panel renders nothing; open panels are keyed, labelled, tile-complete", () => {
    const closed = renderToStaticMarkup(
      createElement(NavDropdownPanel, { menu: fakeMenu(null) }),
    );
    assert.equal(closed, "");
    const play = renderToStaticMarkup(
      createElement(NavDropdownPanel, { menu: fakeMenu("play") }),
    );
    assert.match(play, /id="nav-panel-play"/);
    assert.match(play, /aria-label="Play menu"/);
    for (const tile of NAV_MAP_TILES) assert.match(play, new RegExp(`data-testid="${tile.testId}"`));
    for (const subject of NAV_SUBJECTS) {
      assert.match(play, new RegExp(`data-testid="nav-tile-subject-${subject.id}"`));
    }
    assert.doesNotMatch(play, /Mental Math|Water/);
    // No inline style on the panel: a switch can leak nothing.
    assert.doesNotMatch(play, /<section[^>]*style=/);
    // The GROWN-UPS panel's route tiles are router Links, which need
    // a router the node harness does not have (the SiteFooter test
    // has the same limit): its tiles are pinned by the destination
    // table above and rendered for real in the e2e spec.
    assert.deepEqual(
      NAV_GROWNUP_TILES.map((t) => t.testId),
      ["nav-board-link", "nav-contact-link", "nav-credits-link", "nav-privacy-link", "nav-get-involved"],
    );
  });

  it("never tiles a dark subject; tiles exactly the released planned subjects", () => {
    const released = new Set(releasedSubjectIds());
    const expected = PLANNED_SUBJECTS.map((s) => s.id).filter((id) => released.has(id));
    assert.deepEqual(
      NAV_SUBJECTS.map((s) => s.id),
      expected,
    );
  });

  it("host handlers replace hrefs without changing destinations; disabled stays disabled", () => {
    const handlers: NavHandlers = { journal: () => {}, subject: undefined };
    const bar = renderToStaticMarkup(
      createElement(NavBar, { menu: fakeMenu(null), handlers }),
    );
    // JOURNAL is a button on Home (scroll handler), still labelled.
    assert.match(bar, /<button[^>]*data-testid="nav-journal-link"/);
    assert.doesNotMatch(bar, /href="\/#home-journal"/);
    const play = renderToStaticMarkup(
      createElement(NavDropdownPanel, {
        menu: fakeMenu("play"),
        handlers: { expeditions: () => {} },
        disabledActions: ["subject"],
      }),
    );
    assert.match(play, /<button[^>]*data-testid="nav-tile-expeditions"/);
    assert.match(play, /data-testid="nav-tile-subject-math"[^>]*disabled=""/);
    // Tiles without a handler keep their real href on the same panel.
    assert.match(play, /href="\/#coldtrail"/);
  });

  it("no imperative anchoring, no hover-open, overlay CSS only", () => {
    const raw = readFileSync(new URL("./nav-bar.ts", import.meta.url), "utf8");
    const source = raw.replace(/\/\*[\s\S]*?\*\//g, ""); // code only, not the history in comments
    assert.doesNotMatch(source, /marginLeft/, "the #756 leak must never return");
    assert.doesNotMatch(source, /querySelector/, "toggles register; nothing searches the DOM");
    assert.doesNotMatch(source, /onMouseEnter|onPointerEnter|onHover/, "hover must never open");
    assert.match(source, /key: openId/, "panels are keyed by id (fresh node per switch)");
    const css = readFileSync(new URL("../../styles.css", import.meta.url), "utf8");
    const panel = css.match(/\.nav-dropdown-panel \{([^}]*)\}/)?.[1] ?? "";
    assert.match(panel, /position: absolute/, "overlay, never in flow");
    assert.match(panel, /left: 0/);
    assert.match(panel, /right: 0/);
    assert.doesNotMatch(panel, /margin/, "no margin anchoring");
    const grownups = css.match(/\.nav-dropdown-panel-grownups \{([^}]*)\}/)?.[1] ?? "";
    assert.match(grownups, /left: auto/);
    assert.doesNotMatch(grownups, /margin/);
    assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{\s*\.nav-dropdown-panel \{ animation: none; \}/);
    const drawer = css.match(/\.site-header-panel \{([^}]*)\}/)?.[1] ?? "";
    assert.match(drawer, /position: absolute/, "drawer overlays too: zero page movement");
  });
});
