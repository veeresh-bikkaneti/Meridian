/**
 * PR number backfill (TD-08.5). Part A derives a card's key from
 * the PR title, then `head.ref`, then the branch name — but the
 * older PRs predate those numbers, so they landed in the
 * Unnumbered group even though the work has a planning number.
 * This checked-in map pins those PRs to the id (or ids) their
 * work actually carries. It is reviewable on purpose: one row
 * per PR, with the evidence for the number.
 *
 * Resolution order for a pull:
 *  1. A row here wins over title, `head.ref` and branch. This
 *     is also how clashes are fixed: #614's branch and commits
 *     say `td-10.1` (#595's id) while its title says TD-10.5,
 *     so the map pins it to TD-10.5.
 *  2. Else the derived key (`extractItemKey` on title, then
 *     `head.ref`, then the branch name).
 *  3. Else the card is Unnumbered.
 *
 * A row with an empty `ids` list is a deliberate exclusion: the
 * PR must stay Unnumbered even when its title or branch carries
 * a number (#612 is titled TD-06.3, but #610 shipped that id).
 *
 * Rules kept when editing this file:
 *  - Map only when the id is determinable from evidence: the
 *    ledger (`kanban.json`) listing the PR with role `closes`,
 *    the story index, or the PR's own title/branch/body.
 *  - Never steal an id when the ledger lists the PR only as
 *    `ref`, or when a closed-unmerged PR was superseded (for
 *    example #545, replaced by #548, stays Unnumbered).
 *  - One PR may carry several ids (#605); it then appears as a
 *    chip on each of those cards.
 */

export interface PrNumberMapping {
  pr: number;
  /** Planning ids this PR belongs to; empty = deliberately Unnumbered. */
  ids: readonly string[];
  /** Short evidence for the row, named so a reviewer can check it. */
  evidence: string;
}

export const PR_NUMBER_MAP: readonly PrNumberMapping[] = [
  { pr: 543, ids: ["TD-01.1"], evidence: "kanban.json closes TD-01.1" },
  { pr: 544, ids: ["TD-01.2"], evidence: "kanban.json closes TD-01.2" },
  { pr: 548, ids: ["TD-01.2"], evidence: "kanban.json closes TD-01.2" },
  { pr: 549, ids: ["TD-01.2"], evidence: "kanban.json closes TD-01.2" },
  {
    pr: 552,
    ids: ["TD-01.2"],
    evidence: "kanban.json closes TD-01.2; it is only a ref for TD-12.1, which #596 owns",
  },
  { pr: 559, ids: ["TD-02.1"], evidence: "kanban.json closes TD-02.1" },
  {
    pr: 563,
    ids: ["TD-02.2"],
    evidence: "kanban.json closes TD-02.2; it is only a ref for TD-16.1, which #603 owns",
  },
  {
    pr: 565,
    ids: ["TD-02.3"],
    evidence: "kanban.json closes TD-02.3; it is only a ref for TD-10.3, which #579 owns",
  },
  { pr: 569, ids: ["TD-02.4"], evidence: "kanban.json closes TD-02.4" },
  {
    pr: 571,
    ids: ["TD-02.5"],
    evidence: "kanban.json closes TD-02.5; game-app onto the storage port",
  },
  { pr: 555, ids: ["TD-03.1"], evidence: "kanban.json closes TD-03.1" },
  { pr: 562, ids: ["TD-03.1"], evidence: "kanban.json closes TD-03.1" },
  { pr: 566, ids: ["TD-03.1"], evidence: "kanban.json closes TD-03.1" },
  { pr: 568, ids: ["TD-03.1"], evidence: "kanban.json closes TD-03.1" },
  { pr: 572, ids: ["TD-03.1"], evidence: "kanban.json closes TD-03.1" },
  { pr: 573, ids: ["TD-04.1"], evidence: "kanban.json closes TD-04.1" },
  { pr: 600, ids: ["TD-04.2", "TD-04.3"], evidence: "open rulings PR (Slice G)" },
  { pr: 561, ids: ["TD-05.1"], evidence: "kanban.json closes TD-05.1" },
  { pr: 564, ids: ["TD-05.1"], evidence: "kanban.json closes TD-05.1" },
  { pr: 607, ids: ["TD-05.2"], evidence: "Slice J, shared page shell" },
  { pr: 570, ids: ["TD-06.1"], evidence: "kanban.json closes TD-06.1" },
  { pr: 550, ids: ["TD-07.1"], evidence: "kanban.json closes TD-07.1" },
  { pr: 558, ids: ["TD-07.1"], evidence: "kanban.json closes TD-07.1" },
  { pr: 554, ids: ["TD-07.1"], evidence: "kanban.json closes TD-07.1" },
  {
    pr: 560,
    ids: ["TD-07.1"],
    evidence: "kanban.json closes TD-07.1; it is only a ref for TD-16.2, still an owner redeploy",
  },
  { pr: 574, ids: ["TD-08.1"], evidence: "story index: finishes #574; the first live board" },
  { pr: 581, ids: ["TD-09.2"], evidence: "branch chore/drop-github-io-links; chips with #608" },
  { pr: 606, ids: ["TD-10.4"], evidence: "Slice K, test-seam remainder after #586" },
  {
    pr: 614,
    ids: ["TD-10.5"],
    evidence:
      "PR title TD-10.5; its branch, commits and a docs file still say td-10.1, which is #595's id — the map pins TD-10.5",
  },
  {
    pr: 605,
    ids: ["TD-11.1", "TD-11.2"],
    evidence: "contact and board forms through the transport port",
  },
  { pr: 602, ids: ["TD-14.1"], evidence: "Slice C, detective CI flake" },
  {
    pr: 612,
    ids: [],
    evidence:
      "titled TD-06.3, but #610 already shipped that id, and it is not TD-06.5 either; stays Unnumbered until it is closed",
  },
  {
    pr: 708,
    ids: ["TD-17.1"],
    evidence: "kanban.json closes TD-17.1; the title carries TD-LINT-1, which the id pattern cannot see",
  },
  {
    pr: 642,
    ids: ["TD-04.4a", "TD-04.4b", "TD-04.4c"],
    evidence: "kanban.json closes TD-04.4a, TD-04.4b and TD-04.4c",
  },
  { pr: 577, ids: ["TD-09.1", "TD-13.2"], evidence: "kanban.json closes TD-09.1 and TD-13.2" },
  { pr: 579, ids: ["TD-10.3"], evidence: "kanban.json closes TD-10.3" },
  { pr: 596, ids: ["TD-12.1"], evidence: "kanban.json closes TD-12.1" },
  { pr: 602, ids: ["TD-14.1"], evidence: "kanban.json closes TD-14.1" },
  { pr: 645, ids: ["TD-06.19a"], evidence: "kanban.json closes TD-06.19a" },
  { pr: 647, ids: ["TD-06.18a"], evidence: "kanban.json closes TD-06.18a" },
  { pr: 648, ids: ["TD-06.18b"], evidence: "kanban.json closes TD-06.18b" },
  { pr: 649, ids: ["TD-06.19b"], evidence: "kanban.json closes TD-06.19b" },
  { pr: 651, ids: ["TD-04.4d"], evidence: "kanban.json closes TD-04.4d" },
  { pr: 652, ids: ["TD-04.4d"], evidence: "kanban.json closes TD-04.4d" },
  { pr: 653, ids: ["TD-06.19c"], evidence: "kanban.json closes TD-06.19c" },
  { pr: 662, ids: ["TD-06.19d"], evidence: "kanban.json closes TD-06.19d" },
  { pr: 666, ids: ["TD-06.20a"], evidence: "kanban.json closes TD-06.20a" },
  { pr: 673, ids: ["TD-06.20b"], evidence: "kanban.json closes TD-06.20b" },
  { pr: 678, ids: ["TD-06.20c"], evidence: "kanban.json closes TD-06.20c" },
  { pr: 684, ids: ["TD-06.20d"], evidence: "kanban.json closes TD-06.20d" },
  { pr: 697, ids: ["FW-10.5"], evidence: "kanban.json closes FW-10.5" },
  { pr: 698, ids: ["FW-10.5"], evidence: "kanban.json closes FW-10.5" },
  { pr: 703, ids: ["FW-10.5"], evidence: "kanban.json closes FW-10.5" },
  { pr: 706, ids: ["FW-10.6"], evidence: "kanban.json closes FW-10.6" },
  { pr: 713, ids: ["TD-17.2a"], evidence: "kanban.json closes TD-17.2a; the title carries TD-LINT-2, which the id pattern cannot see" },
  { pr: 715, ids: ["FW-10.8"], evidence: "kanban.json lists it on FW-10.8 (ref, hidden until released); the title carries ENV-FOREST-1, which the id pattern cannot see" },
  { pr: 971, ids: ["FW-10.8"], evidence: "kanban.json lists it on FW-10.8 (ref, in progress); the title does not carry FW-10.8" },
  { pr: 716, ids: ["FW-10.9"], evidence: "kanban.json closes FW-10.9" },
  { pr: 717, ids: ["FW-10.13"], evidence: "kanban.json closes FW-10.13" },
  { pr: 720, ids: ["FW-10.13"], evidence: "kanban.json closes FW-10.13" },
  { pr: 721, ids: ["FW-10.12"], evidence: "kanban.json closes FW-10.12; it finishes the Map Games umbrella that #718 started" },
  { pr: 724, ids: ["FW-10.10"], evidence: "kanban.json lists it on FW-10.10 (ref, hidden until released); the title carries ENV-WATER-1, which the id pattern cannot see" },
  { pr: 725, ids: ["FW-10.14"], evidence: "kanban.json closes FW-10.14; the title carries issue 680, which the id pattern cannot see" },
  { pr: 727, ids: ["TD-17.2b"], evidence: "kanban.json closes TD-17.2b; the title carries TD-LINT-2b, which the id pattern cannot see" },
  { pr: 731, ids: ["FW-09.3"], evidence: "kanban.json lists it on FW-09.3 (ref, in progress); the title carries PT-1, which the id pattern cannot see" },
  { pr: 732, ids: ["FW-09.5"], evidence: "kanban.json lists it on FW-09.5 (ref); PT-3 geography under Map Games" },
  { pr: 733, ids: ["FW-09.4"], evidence: "kanban.json lists it on FW-09.4 (ref, in progress); the title carries PT-2, which the id pattern cannot see" },
  { pr: 734, ids: ["FW-09.6"], evidence: "kanban.json lists it on FW-09.6 (ref, in progress); PT-4 overlay rule" },
  { pr: 741, ids: ["FW-09.10", "TD-24.1"], evidence: "kanban.json closes TD-24.1 (done, merged) and lists it on FW-09.10 (ref, in progress); pair drawings and endings" },
  { pr: 738, ids: ["FW-09.8"], evidence: "kanban.json lists it on FW-09.8 (closes, done); bench cups leave with the seated scene" },
  { pr: 739, ids: ["FW-09.9"], evidence: "kanban.json lists it on FW-09.9 (closes, done); PLAY mega menu and GROWN-UPS nav panel" },
  { pr: 743, ids: ["FW-09.11"], evidence: "kanban.json lists it on FW-09.11 (closes, done); pity clues extra clue card after two lost cases" },
  { pr: 745, ids: ["FW-09.12"], evidence: "kanban.json lists it on FW-09.12 (closes, done); GeoDetective live-play fixes from the report on #743, merged in PR #745" },
  { pr: 746, ids: ["FW-09.7"], evidence: "kanban.json lists it on FW-09.7 (closes, done); the FW-09.7 tidy-up after PT-2, merged in PR #746" },
  { pr: 747, ids: ["FW-09.13"], evidence: "kanban.json lists it on FW-09.13 (closes, done); live-check fixes after the nav merge, merged in PR #747, renumbered from FW-09.12 which PR #745 keeps" },
  { pr: 750, ids: ["TD-19.1"], evidence: "kanban.json lists it on TD-19.1 (closes, done); chrome review task for #749, APPROVE recorded" },
  { pr: 753, ids: ["TD-19.2"], evidence: "kanban.json closes TD-19.2; chrome review task for #751, card first, round-6 REQUEST CHANGES recorded" },
  { pr: 754, ids: ["TD-19.3"], evidence: "kanban.json closes TD-19.3; chrome review task for #741, card first, REQUEST CHANGES verdict recorded" },
  { pr: 755, ids: ["TD-20.1"], evidence: "kanban.json lists it on TD-20.1 (closes); board claim for the review of #741" },
  { pr: 748, ids: ["FW-09.14"], evidence: "kanban.json lists it on FW-09.14 (closes, done); nav on every choosing screen, grown-ups panel anchored to trigger" },
  { pr: 749, ids: ["TD-18.1", "TD-18.2", "TD-18.3", "TD-18.4", "TD-18.5", "TD-18.6"], evidence: "kanban.json closes TD-18.1-TD-18.6 (opera review tasks); reviewed PRs are ref links only" },
  { pr: 752, ids: ["FW-09.15"], evidence: "kanban.json lists it on FW-09.15 (closes, in progress); ring label beside its X, far-ring words, one-world clamp" },
  { pr: 751, ids: ["TD-22.1"], evidence: "kanban.json closes TD-22.1; edge build/cure of seat swimlanes, ledger card #757 is ref only" },
  { pr: 761, ids: ["FW-09.17"], evidence: "kanban.json lists it on FW-09.17 (closes, in progress); JOURNAL/ABOUT section scroll from every page" },
  { pr: 759, ids: ["FW-09.16"], evidence: "kanban.json lists it on FW-09.16 (closes, in progress); one NavBar config, overlay dropdowns, issue #756" },
  { pr: 762, ids: ["FW-09.18"], evidence: "kanban.json lists it on FW-09.18 (closes, in progress); resumed case announces guesses on map" },
  { pr: 763, ids: ["FW-09.19"], evidence: "kanban.json lists it on FW-09.19 (closes, in progress); Skip-tour clear of hamburger + detective rules truth" },
  { pr: 758, ids: ["TD-21.1"], evidence: "kanban.json closes TD-21.1; edge review task for #741, reviewed PR is ref link only" },
  { pr: 764, ids: ["FW-09.20"], evidence: "kanban.json lists it on FW-09.20 (closes, in progress); scout minZoom crash clamp" },
  { pr: 766, ids: ["TD-22.2"], evidence: "kanban.json closes TD-22.2; project board phase 1, claim card first" },
  { pr: 765, ids: ["FW-09.21"], evidence: "kanban.json lists it on FW-09.21 (closes, in progress); PWA update pill boot discovery" },
  { pr: 769, ids: ["TD-22.4"], evidence: "kanban.json closes TD-22.4; project management board, claim card first" },
  { pr: 768, ids: ["TD-23.1"], evidence: "kanban.json closes TD-23.1; chrome board Done sync, claim card first" },
  { pr: 775, ids: ["TD-24.2"], evidence: "kanban.json closes TD-24.2 (done, merged); firefox detectivePair flag flip on" },
  { pr: 913, ids: ["TD-24.3"], evidence: "kanban.json closes TD-24.3 (done, merged); firefox painted pair on every surface" },
  { pr: 915, ids: ["TD-24.4"], evidence: "kanban.json lists it on TD-24.4 (ref, in progress); firefox bench behind the pair, mugs deleted" },
  { pr: 946, ids: ["TD-17.2e"], evidence: "kanban.json closes TD-17.2e; detective game loop public entry" },
  { pr: 952, ids: ["TD-04.5", "TD-04.6"], evidence: "kanban.json closes TD-04.5 and TD-04.6 (in progress); pair guards and PairHost layering, claim cards in same push" },
  { pr: 963, ids: ["TD-24.5"], evidence: "kanban.json closes TD-24.5 (in progress); firefox pair dialogue clips in cases, pair off home card" },
  { pr: 966, ids: ["FW-09.23"], evidence: "kanban.json lists it on FW-09.23 (closes, in progress); update pill visible on Home and every page" },
];

const BY_PR: ReadonlyMap<number, readonly string[]> = new Map(
  PR_NUMBER_MAP.map((row) => [row.pr, row.ids]),
);

/**
 * The mapped ids for one PR number, or undefined when the PR
 * has no row. An empty list is a deliberate exclusion: the PR
 * stays Unnumbered even if its title or branch carries a
 * number that belongs to another PR.
 */
export function mappedIdsFor(pr: number): readonly string[] | undefined {
  return BY_PR.get(pr);
}
