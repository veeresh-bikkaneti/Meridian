import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { storySeatTags, type PullInfo } from "./kanban-data.ts";
import {
  assembleDeskCards,
  buildDesk,
  cardFace,
  ciForSha,
  latestVerdictByPr,
  localDayKey,
  mainHealth,
  nudgeDraftColumns,
  parseReviewVerdicts,
  seatCounts,
  type ReviewVerdict,
  type WorkflowRun,
} from "./kanban-desk.ts";

const NOW = Date.parse("2026-12-17T18:00:00.000Z");

function pull(partial: Partial<PullInfo> = {}): PullInfo {
  return { state: "open", draft: false, merged: false, ...partial };
}

describe("desk", () => {
  it("moves a reviewed draft into In review and leaves an unreviewed draft", () => {
    const draft = {
      col: "In progress" as const,
      columnFrom: "github" as const,
      prs: [{ number: 751 }],
    };
    const pulls = new Map([
      [751, pull({ draft: true, state: "open", headSha: "efa24b6ccc", title: "[opera] desk" })],
    ]);
    const verdicts = new Map<number, ReviewVerdict>([
      [
        751,
        {
          pr: 751,
          kind: "REQUEST CHANGES",
          head: "efa24b6",
          seat: "chrome",
          reporter: "veeresh-bikkaneti",
          updated: "2026-12-17T18:00:00.000Z",
          commentId: 4,
        },
      ],
    ]);
    assert.equal(nudgeDraftColumns([draft], pulls, verdicts)[0].col, "In review");
    assert.equal(nudgeDraftColumns([draft], pulls, new Map())[0].col, "In progress");
    assert.equal(
      nudgeDraftColumns([{ ...draft, columnFrom: "seat" }], pulls, verdicts)[0].col,
      "In progress",
    );
    const own = new Map([[751, pull({ draft: true, state: "open", headSha: "efa24b6ccc", labels: ["C:Chrome"] })]]);
    assert.equal(nudgeDraftColumns([draft], own, verdicts)[0].col, "In progress");
    const stalePulls = new Map([[751, pull({ draft: true, state: "open", headSha: "bbbbbbb", title: "[opera] desk" })]]);
    assert.equal(nudgeDraftColumns([draft], stalePulls, verdicts)[0].col, "In progress");
  });

  it("reads a review verdict and marks it stale when the head moved", () => {
    const rows = parseReviewVerdicts([
      {
        id: 9,
        body: "[review] REQUEST CHANGES — head efa24b6c, chrome seat",
        updatedAt: "2026-12-17T18:59:00.000Z",
        login: "veeresh-bikkaneti",
        association: "OWNER",
        issueNumber: 751,
      },
      {
        id: 3,
        body: "[review] APPROVE — head aaaaaaa, opera seat",
        updatedAt: "2026-12-17T12:00:00.000Z",
        login: "stranger",
        association: "NONE",
        issueNumber: 751,
      },
    ]);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].seat, "chrome");
    assert.equal(rows[0].reporter, "veeresh-bikkaneti");
    assert.equal(rows[0].kind, "REQUEST CHANGES");
    const latest = latestVerdictByPr(rows);
    const card = { id: "751", seatLabel: "opera", seatKey: "opera", col: "In review" as const, prs: [751] };
    const stale = buildDesk({
      cards: [card],
      pulls: new Map([[751, pull({ headSha: "bbbbbbbcccc", title: "[opera] desk" })]]),
      verdicts: latest,
      runs: [],
      now: NOW,
      storyDone: 1,
      storyTotal: 4,
      runsUnavailable: false,
    });
    assert.equal(stale.verdicts[0].stale, true);
    assert.equal(stale.verdicts[0].current, false);
    assert.equal(stale.verdicts[0].reporter, "veeresh-bikkaneti");
    assert.equal(stale.reviewerOwed.length, 1);
    const own = buildDesk({
      cards: [card],
      pulls: new Map([[751, pull({ headSha: "efa24b6cccc", title: "[chrome] desk", labels: ["C:Chrome"] })]]),
      verdicts: latest,
      runs: [],
      now: NOW,
      storyDone: 1,
      storyTotal: 4,
      runsUnavailable: false,
    });
    assert.equal(own.verdicts[0].current, false);
    assert.equal(own.reviewerOwed[0].number, 751);
  });

  it("reconciles seat counts with the cards and names a blocker", () => {
    const cards = assembleDeskCards({
      live: true,
      subs: [
        { id: "a", seat: "chrome", col: "In progress", prs: [{ number: 751 }] },
        { id: "b", col: "In review" },
      ],
      extras: [],
      lane: "all",
      only: [],
      bugs: [],
    });
    const counts = seatCounts(cards);
    const sum = counts.reduce(
      (n, row) => n + row.building + row.reviewing + row.blocked + row.done + row.queued,
      0,
    );
    assert.equal(sum, cards.length);
    assert.equal(counts.find((row) => row.seat === "chrome")?.building, 1);
    assert.equal(counts.find((row) => row.seat === "Default")?.reviewing, 1);
    const runs: WorkflowRun[] = [
      {
        name: "CI",
        branch: "main",
        sha: "abc",
        status: "completed",
        conclusion: "failure",
        htmlUrl: "https://example.test/run",
        updatedAt: "2026-12-17T12:00:00.000Z",
      },
    ];
    assert.equal(ciForSha(runs, "abc"), "red");
    const face = cardFace(
      {
        num: "TD-01.1",
        col: "Blocked",
        columnFrom: "seat",
        seat: "chrome",
        reporter: "veeresh-bikkaneti",
        note: "waiting on copy",
        prs: [{ number: 751 }],
      },
      {
        pulls: new Map([[751, pull({ draft: true, mergeableState: "dirty", updatedAt: "2026-12-16T00:00:00.000Z" })]]),
        verdicts: new Map(),
        runs: [],
        now: NOW,
      },
    );
    assert.equal(face.reporter, "veeresh-bikkaneti");
    assert.equal(face.reviewer, "nobody yet");
    assert.equal(face.draft, true);
    assert.equal(face.stale, true);
    assert.match(face.blocker ?? "", /waiting on copy/);
    assert.match(face.blocker ?? "", /conflicts with main/);
    const desk = buildDesk({
      cards,
      pulls: new Map([
        [
          751,
          pull({
            draft: true,
            title: "swimlanes",
            updatedAt: "2026-12-16T00:00:00.000Z",
            mergeableState: "dirty",
            headSha: "abc",
          }),
        ],
      ]),
      verdicts: new Map(),
      runs,
      now: NOW,
      storyDone: 2,
      storyTotal: 5,
      runsUnavailable: true,
    });
    assert.equal(desk.reviewerOwed[0].number, 751);
    assert.equal(desk.blocked[0].reason.includes("conflicts with main"), true);
    assert.equal(desk.stale[0].number, 751);
    assert.equal(desk.alert?.workflow, "CI");
    assert.equal(desk.runsUnavailable, true);
    assert.equal(desk.storyDone, 2);
    assert.equal(desk.seats.reduce((n, row) => n + row.building + row.reviewing + row.blocked + row.done + row.queued, 0), cards.length);
    const folded = assembleDeskCards({
      live: true,
      subs: [
        { id: "c1", seat: "Chrome", col: "In progress", prs: [{ number: 1 }] },
        { id: "c2", seat: "CHROME", col: "Blocked", prs: [{ number: 751 }] },
        { id: "c3", seat: "chr\u03bfme", col: "Done" },
        { id: "c4", seat: "\u1D04\u029C\u0280\u1D0F\u1D0D\u1D07", col: "In review" },
      ],
      extras: [],
      lane: "all",
      only: [],
      bugs: [],
    });
    assert.equal(new Set(folded.map((card) => card.seatKey)).size, 1);
    assert.equal(folded[0].seatKey, "chrome");
    assert.equal(seatCounts(folded).length, 1);
    const visible = folded.filter((card) => card.col === "Blocked");
    const scoped = buildDesk({
      cards: visible,
      pulls: new Map([
        [1, pull({ title: "other", updatedAt: "2026-12-16T00:00:00.000Z" })],
        [751, pull({ title: "swim", updatedAt: "2026-12-16T00:00:00.000Z", mergeableState: "dirty" })],
      ]),
      verdicts: new Map(),
      runs: [],
      now: NOW,
      storyDone: 0,
      storyTotal: 0,
      runsUnavailable: false,
    });
    assert.equal(scoped.reviewerOwed.length, 1);
    assert.equal(scoped.reviewerOwed[0].number, 751);
    assert.equal(scoped.blocked.length, 1);
    assert.equal(scoped.blocked[0].number, 751);
    const zone = "America/Chicago";
    const merged = buildDesk({
      cards: [
        { id: "m1", seatLabel: "Default", seatKey: "", col: "Done", prs: [1] },
        { id: "m2", seatLabel: "Default", seatKey: "", col: "Done", prs: [2] },
        { id: "m3", seatLabel: "Default", seatKey: "", col: "Done", prs: [3] },
        { id: "m4", seatLabel: "Default", seatKey: "", col: "Done", prs: [4] },
      ],
      pulls: new Map([
        [1, pull({ state: "closed", merged: true, mergedAt: "2026-12-17T15:00:00.000Z" })],
        [2, pull({ state: "closed", merged: true, mergedAt: "2026-12-17T02:00:00.000Z" })],
        [3, pull({ state: "closed", merged: true, mergedAt: "2026-12-18T00:00:00.000Z" })],
        [4, pull({ state: "closed", merged: true, mergedAt: "2026-12-17T99:99:00.000Z" })],
      ]),
      verdicts: new Map(),
      runs: [],
      now: NOW,
      storyDone: 0,
      storyTotal: 0,
      runsUnavailable: false,
      timeZone: zone,
    });
    assert.equal(localDayKey(Date.parse("2026-12-17T02:00:00.000Z"), zone), "2026-12-16");
    assert.equal(merged.doneToday, 1);
    const green: WorkflowRun[] = [
      {
        name: "CI",
        branch: "main",
        sha: "abc",
        status: "completed",
        conclusion: "success",
        htmlUrl: "https://example.test/run",
        updatedAt: "2026-12-17T12:00:00.000Z",
      },
    ];
    const healthy = buildDesk({
      cards,
      pulls: new Map(),
      verdicts: new Map(),
      runs: green,
      now: NOW,
      storyDone: 0,
      storyTotal: 0,
      runsUnavailable: false,
    });
    assert.equal(healthy.health, "green");
    assert.equal(healthy.alert, null);
  });

  it("fails closed on unnamed, unknown-builder, and look-alike verdicts", () => {
    const verdict = (seat: string): ReviewVerdict => ({
      pr: 751,
      kind: "APPROVE",
      head: "efa24b6",
      seat,
      reporter: "veeresh-bikkaneti",
      updated: "2026-12-17T18:00:00.000Z",
      commentId: 7,
    });
    const deskFor = (info: PullInfo, seat: string) =>
      buildDesk({
        cards: [{ id: "x", seatLabel: "Default", seatKey: "", col: "In progress", prs: [751] }],
        pulls: new Map([[751, info]]),
        verdicts: new Map([[751, verdict(seat)]]),
        runs: [],
        now: NOW,
        storyDone: 0,
        storyTotal: 0,
        runsUnavailable: false,
      });
    const base = { draft: true, headSha: "efa24b6ccc" };
    // Unnamed reviewer never discharges, even with a known builder.
    assert.equal(deskFor(pull({ ...base, labels: ["C:Opera"] }), "unnamed").reviewerOwed.length, 1);
    // Unknown builder never discharges, even with a named reviewer.
    assert.equal(deskFor(pull({ ...base, title: "desk work" }), "chrome").reviewerOwed.length, 1);
    // A state label is not the builder; the seat label after it is.
    assert.equal(
      deskFor(pull({ ...base, labels: ["C:blocked", "C:Opera"] }), "chrome").reviewerOwed.length,
      0,
    );
    // Label case does not hide the builder from the own-seat check.
    assert.equal(deskFor(pull({ ...base, labels: ["c:chrome"] }), "chrome").reviewerOwed.length, 1);
    // A verdict tag before the seat tag still names the builder.
    assert.equal(deskFor(pull({ ...base, title: "[review] [opera] desk" }), "chrome").reviewerOwed.length, 0);
    assert.equal(deskFor(pull({ ...base, title: "[review] [chrome] desk" }), "chrome").reviewerOwed.length, 1);
    // Prose and look-alike seat claims parse to unnamed / the folded seat.
    const parsed = parseReviewVerdicts([
      {
        id: 1,
        body: "[review] APPROVE — head efa24b6, this seat checked it",
        updatedAt: "2026-12-17T18:00:00.000Z",
        login: "veeresh-bikkaneti",
        association: "OWNER",
        issueNumber: 751,
      },
      {
        id: 2,
        body: "[review] APPROVE — head efa24b6, chr\u03bfme seat",
        updatedAt: "2026-12-17T18:00:00.000Z",
        login: "veeresh-bikkaneti",
        association: "OWNER",
        issueNumber: 751,
      },
    ]);
    assert.equal(parsed[0].seat, "unnamed");
    assert.equal(parsed[1].seat, "chrome");
    // Seat tags fold to one chip across case, look-alikes, and hidden suffixes.
    assert.deepEqual(
      storySeatTags([
        { seatTags: ["C:Chrome", "C:CHROME", "C:Chr\u03bfme", "c:chrome\u200b", "C:blocked"] },
      ]),
      ["C:Chrome"],
    );
  });

  it("caps owed lists with a +n count and aggregates main health per workflow", () => {
    const numbers = Array.from({ length: 11 }, (_, i) => 100 + i);
    const desk = buildDesk({
      cards: numbers.map((n) => ({
        id: String(n),
        seatLabel: "Default",
        seatKey: "",
        col: "In progress" as const,
        prs: [n],
      })),
      pulls: new Map(numbers.map((n) => [n, pull({ title: `pull ${n}` })])),
      verdicts: new Map(),
      runs: [],
      now: NOW,
      storyDone: 0,
      storyTotal: 0,
      runsUnavailable: false,
    });
    assert.equal(desk.reviewerOwed.length, 8);
    assert.equal(desk.reviewerOwedMore, 3);
    const run = (name: string, conclusion: string, at: string): WorkflowRun => ({
      name,
      branch: "main",
      sha: "abc",
      status: "completed",
      conclusion,
      htmlUrl: "https://example.test/run",
      updatedAt: at,
    });
    // A newer green run of one workflow does not hide another workflow's red.
    assert.equal(
      mainHealth(
        [run("build", "failure", "2026-12-17T10:00:00.000Z"), run("e2e", "success", "2026-12-17T12:00:00.000Z")],
        false,
      ),
      "red",
    );
    assert.equal(
      mainHealth(
        [run("build", "failure", "2026-12-17T10:00:00.000Z"), run("build", "success", "2026-12-17T12:00:00.000Z")],
        false,
      ),
      "green",
    );
  });
});
