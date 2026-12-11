import assert from "node:assert/strict";
import { describe, it } from "node:test";
import snapshotJson from "./kanban.json" with { type: "json" };
import {
  boardCensus,
  deriveBoardItems,
  loadSnapshot,
  unledgeredCards,
  type DerivedCard,
  type PullInfo,
} from "./kanban-data.ts";
import { humanTitle, RECENT_DONE_EXTRAS_CAP, selectVisibleExtras } from "./live-extras.ts";

function card(overrides: Partial<DerivedCard> = {}): DerivedCard {
  return {
    id: "unnumbered:pr:1",
    num: null,
    title: "Some work",
    lane: "product",
    col: "Done",
    prs: [{ number: 1, role: "closes", href: "https://example.test/pull/1" }],
    seatTags: [],
    unnumbered: true,
    ...overrides,
  };
}

function doneCard(pr: number): DerivedCard {
  return card({
    id: `unnumbered:pr:${pr}`,
    prs: [{ number: pr, role: "closes", href: `https://example.test/pull/${pr}` }],
  });
}

describe("case-insensitive ledger ids (BOARD-1)", () => {
  it("folds a derived TD-06.20D card into the ledger TD-06.20d row, counted once", () => {
    const snap = loadSnapshot(snapshotJson);
    const pulls = new Map<number, PullInfo>([
      [9999, { state: "closed", draft: false, merged: true, title: "TD-06.20d shell main zero" }],
    ]);
    const items = deriveBoardItems(pulls, new Set(), snap);
    assert.equal(items.length, 1);
    assert.equal(items[0].num, "TD-06.20D");
    // The ledger row already carries the pull; no second card.
    assert.deepEqual(unledgeredCards(items, snap.subtasks), []);
    // And the census counts the task once, under the ledger lane.
    const withCard = boardCensus(snap, items);
    const withoutCard = boardCensus(snap, []);
    assert.deepEqual(withCard, withoutCard);
  });
});

describe("selectVisibleExtras (BOARD-1)", () => {
  it("hides branch-only cards and counts them", () => {
    const branchOnly = card({ id: "unnumbered:branch:spike", col: "In progress", prs: [] });
    const { shown, hidden } = selectVisibleExtras([branchOnly, doneCard(5)]);
    assert.deepEqual(shown.map((c) => c.id), ["unnumbered:pr:5"]);
    assert.equal(hidden.branchOnly, 1);
  });

  it("hides cards whose every pull closed unmerged and counts them", () => {
    const closed = card({ col: "Backlog", note: "closed unmerged" });
    const { shown, hidden } = selectVisibleExtras([closed]);
    assert.deepEqual(shown, []);
    assert.equal(hidden.closedUnmerged, 1);
  });

  it("caps unnumbered Done cards to the newest ten; the eleventh is counted, not shown", () => {
    const extras = Array.from({ length: RECENT_DONE_EXTRAS_CAP + 1 }, (_, i) => doneCard(i + 1));
    const { shown, hidden } = selectVisibleExtras(extras);
    assert.equal(shown.length, 10);
    assert.equal(hidden.olderDone, 1);
    // Newest = highest PR number: #1 is the one left out.
    assert.ok(!shown.some((c) => c.prs[0].number === 1));
    assert.ok(shown.some((c) => c.prs[0].number === RECENT_DONE_EXTRAS_CAP + 1));
  });

  it("never hides open cards or numbered Done cards", () => {
    const open = (["In review", "In progress", "Blocked"] as const).map((col, i) =>
      card({ id: `unnumbered:pr:${100 + i}`, col, prs: [{ number: 100 + i, role: "closes", href: "x" }] }),
    );
    const numberedDone = card({ id: "FW-99.9", num: "FW-99.9", unnumbered: false });
    const manyDone = Array.from({ length: RECENT_DONE_EXTRAS_CAP + 5 }, (_, i) => doneCard(i + 1));
    const { shown } = selectVisibleExtras([...open, numberedDone, ...manyDone]);
    for (const c of [...open, numberedDone]) assert.ok(shown.includes(c), c.id);
  });
});

describe("humanTitle (BOARD-1)", () => {
  const cases: [string, number | undefined, string][] = [
    ["chore/slice-b-fresh-checkout", undefined, "Slice b fresh checkout"],
    [
      "feat(subjects): percent-concept puzzles move to Math, dark",
      undefined,
      "Percent-concept puzzles move to Math, dark",
    ],
    ["fix(game): stop the double voice", undefined, "Stop the double voice"],
    ["feat!: drop the old board", undefined, "Drop the old board"],
    ["TD-06.20d Leave only the shell", undefined, "Leave only the shell"],
    ["feat(lint): TD-LINT-1 game-app is wiring only", undefined, "TD-LINT-1 game-app is wiring only"],
    ["refactor/TD-06.20d-shell-main-zero", undefined, "Shell main zero"],
    ["docs/readme_tidy_up", undefined, "Readme tidy up"],
    ["already a plain title", undefined, "Already a plain title"],
    ["", 708, "Pull request #708"],
    ["feat:", 42, "Pull request #42"],
    ["", undefined, "Pull request"],
  ];
  for (const [raw, pr, expected] of cases) {
    it(`"${raw}" -> "${expected}"`, () => {
      const out = humanTitle(raw, pr);
      assert.equal(out, expected);
      assert.ok(!out.includes("feat("), "no commit prefix left");
      assert.ok(!out.includes("/"), "no branch separator left");
      assert.ok(out.length > 0, "never empty");
    });
  }
});
