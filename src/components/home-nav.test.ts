/**
 * Home nav mega menu (FW-09.9): negative first — a dark subject
 * never gets a tile, hover never opens a panel, every tile picks
 * through an existing handler, and the closed panel renders
 * nothing. The subject list is pinned against each subject
 * module's released flag on disk, so a flip (Mental Math, Water)
 * fails here until its tile lands in the same change.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  HomeNavPanel,
  HomeNavToggle,
  NAV_MAP_TILES,
  NAV_SUBJECTS,
  type HomeNavHandlers,
} from "./home-nav.ts";
import { PLANNED_SUBJECTS } from "../subjects/shared/picker-rows.ts";

const noopHandlers: HomeNavHandlers = {
  onMapGames: () => {},
  onLoop: () => {},
  onColdTrail: () => {},
  onReview: () => {},
  onWhyLearn: () => {},
  scrollTo: () => {},
};

function releasedSubjectIds(): string[] {
  const ids: string[] = [];
  for (const folder of readdirSync(new URL("../subjects/", import.meta.url))) {
    let source: string;
    try {
      source = readFileSync(new URL(`../subjects/${folder}/index.ts`, import.meta.url), "utf8");
    } catch {
      continue;
    }
    if (/^\s*released:\s*true,/m.test(source)) ids.push(folder);
  }
  return ids;
}

describe("home nav mega menu", () => {
  it("never tiles a dark subject; tiles exactly the released planned subjects", () => {
    const released = new Set(releasedSubjectIds());
    const expected = PLANNED_SUBJECTS.map((s) => s.id).filter((id) => released.has(id));
    assert.deepEqual(
      NAV_SUBJECTS.map((s) => s.id),
      expected,
    );
    assert.ok(!NAV_SUBJECTS.some((s) => s.id === "mental-math"), "Mental Math stays dark");
    assert.ok(!NAV_SUBJECTS.some((s) => s.id === "water-watershed"), "Water stays dark");
  });

  it("closed panel renders nothing; open PLAY panel lists every tile", () => {
    const closed = renderToStaticMarkup(
      createElement(HomeNavPanel, {
        openMenu: null,
        handlers: noopHandlers,
        onClose: () => {},
        pickAndClose: (pick) => pick,
      }),
    );
    assert.equal(closed, "");
    const open = renderToStaticMarkup(
      createElement(HomeNavPanel, {
        openMenu: "play",
        handlers: noopHandlers,
        onClose: () => {},
        pickAndClose: (pick) => pick,
      }),
    );
    for (const tile of NAV_MAP_TILES) {
      assert.match(open, new RegExp(`data-testid="nav-tile-${tile.id}"`), tile.id);
      assert.match(open, new RegExp(tile.title.replace("&", "&amp;")), tile.title);
    }
    for (const subject of NAV_SUBJECTS) {
      assert.match(open, new RegExp(`data-testid="nav-tile-subject-${subject.id}"`), subject.id);
    }
    assert.doesNotMatch(open, /Mental Math|Water/);
  });

  it("every map tile picks through its existing handler, once", () => {
    const calls: string[] = [];
    const handlers: HomeNavHandlers = {
      onMapGames: () => calls.push("map-games"),
      onLoop: () => calls.push("loop"),
      onColdTrail: () => calls.push("cold-trail"),
      onReview: () => calls.push("review"),
      onWhyLearn: () => calls.push("why-learn"),
      scrollTo: (id) => calls.push(`scroll:${id}`),
    };
    const expected: Record<string, string> = {
      expeditions: "map-games",
      geodetective: "loop",
      "cold-trail": "cold-trail",
      "capitals-flags": "map-games",
      "review-misses": "review",
    };
    for (const tile of NAV_MAP_TILES) {
      calls.length = 0;
      tile.pick(handlers)({} as never);
      assert.deepEqual(calls, [expected[tile.id]], tile.id);
    }
  });

  it("toggle is a tap disclosure: aria-expanded/haspopup, no hover handler", () => {
    const html = renderToStaticMarkup(
      createElement(HomeNavToggle, {
        id: "play",
        label: "PLAY",
        openMenu: null,
        onToggle: () => () => {},
      }),
    );
    assert.match(html, /aria-haspopup="true"/);
    assert.match(html, /aria-expanded="false"/);
    assert.match(html, /aria-controls="home-nav-panel-play"/);
    const source = readFileSync(new URL("./home-nav.ts", import.meta.url), "utf8");
    assert.doesNotMatch(source, /onMouseEnter|onPointerEnter|onHover/, "hover must never open");
  });
});
