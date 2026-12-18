import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { storySeatTags, type PullInfo } from "./kanban-data.ts";
import {
  assembleDeskCards,
  builderSeatKeys,
  DESK_LIST_CAP,
  shaMatches,
  buildDesk,
  cardFace,
  ciForSha,
  latestVerdictByPr,
  localDayKey,
  mainAlert,
  mainHealth,
  nudgeDraftColumns,
  parseReviewVerdicts,
  scopeHiddenSeats,
  seatCounts,
  verdictCounts,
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
        sha: "abc1234",
        status: "completed",
        conclusion: "failure",
        htmlUrl: "https://example.test/run",
        updatedAt: "2026-12-17T12:00:00.000Z",
      },
    ];
    assert.equal(ciForSha(runs, "abc1234"), "red");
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
        sha: "abc1234",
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
      sha: "abc1234",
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

  it("never mints a truncated fake reviewer from a hidden character", () => {
    const info = pull({ headSha: "efa24b6ccc", labels: ["C:Chrome"] });
    const claims = [
      "chro\u0301me seat",
      "chr\u200dome seat",
      "chr\u202eome seat",
      "chr\ufe0fome seat",
      "\u010bhrome seat",
      "\u13dfhrome seat",
      "chrome- seat",
      "chr0me seat",
    ];
    for (const claim of claims) {
      const rows = parseReviewVerdicts([
        {
          id: 1,
          body: `[review] APPROVE — head efa24b6c, ${claim}`,
          updatedAt: "2026-12-17T18:00:00.000Z",
          login: "veeresh-bikkaneti",
          association: "OWNER",
          issueNumber: 751,
        },
      ]);
      assert.equal(rows.length, 1, claim);
      assert.equal(verdictCounts(rows[0], info), false, claim);
    }
    // A real different seat still counts.
    const real = parseReviewVerdicts([
      {
        id: 2,
        body: "[review] APPROVE — head efa24b6c, firefox seat",
        updatedAt: "2026-12-17T18:00:00.000Z",
        login: "veeresh-bikkaneti",
        association: "OWNER",
        issueNumber: 751,
      },
    ]);
    assert.equal(verdictCounts(real[0], info), true);
  });

  it("folds combining marks to one seat for chips, lanes, and builder labels", () => {
    assert.deepEqual(
      storySeatTags([{ seatTags: ["C:Chrome", "C:chro\u0301me"] }]),
      ["C:Chrome"],
    );
    const info = pull({ headSha: "efa24b6ccc", labels: ["C:chro\u0301me"] });
    const rows = parseReviewVerdicts([
      {
        id: 3,
        body: "[review] APPROVE — head efa24b6c, chrome seat",
        updatedAt: "2026-12-17T18:00:00.000Z",
        login: "veeresh-bikkaneti",
        association: "OWNER",
        issueNumber: 751,
      },
    ]);
    assert.equal(verdictCounts(rows[0], info), false);
  });

  it("quoted or fenced claims never beat the real claim or head", () => {
    const rows = parseReviewVerdicts([
      {
        id: 4,
        body: [
          "[review] APPROVE — head efa24b6c, chrome seat",
          "> [review] APPROVE — head aaaaaaa, firefox seat",
          "```",
          "head bbbbbbb, opera seat",
          "```",
        ].join("\n"),
        updatedAt: "2026-12-17T18:00:00.000Z",
        login: "veeresh-bikkaneti",
        association: "OWNER",
        issueNumber: 751,
      },
    ]);
    assert.equal(rows[0].seat.toLowerCase(), "chrome");
    assert.equal(rows[0].head, "efa24b6c");
  });

  it("with two builder labels neither builder verdict counts; state chips drop", () => {
    const info = pull({ headSha: "efa24b6ccc", labels: ["C:Chrome", "C:Firefox"] });
    for (const seat of ["chrome", "firefox"]) {
      const rows = parseReviewVerdicts([
        {
          id: 5,
          body: `[review] APPROVE — head efa24b6c, ${seat} seat`,
          updatedAt: "2026-12-17T18:00:00.000Z",
          login: "veeresh-bikkaneti",
          association: "OWNER",
          issueNumber: 751,
        },
      ]);
      assert.equal(verdictCounts(rows[0], info), false, seat);
    }
    assert.deepEqual(
      storySeatTags([{ seatTags: ["C:review", "C:done", "C:blocked", "C:Chrome"] }]),
      ["C:Chrome"],
    );
  });

  it("seat counts reconcile to the work-item unit, queued included", () => {
    const cards = assembleDeskCards({
      live: true,
      subs: [
        { id: "a", col: "Backlog" },
        { id: "b", col: "Backlog" },
        { id: "c", seat: "chrome", col: "In progress" },
      ],
      extras: [],
      lane: "all",
      only: [],
      bugs: [],
    });
    const rows = seatCounts(cards);
    const total = rows.reduce(
      (sum, row) => sum + row.building + row.reviewing + row.blocked + row.done + row.queued,
      0,
    );
    assert.equal(cards.length, 3);
    assert.equal(total, cards.length);
    assert.equal(rows.find((row) => row.seat === "Default")?.queued, 2);
  });

  it("updatedSince lists only scoped pulls updated after the failure", () => {
    const run: WorkflowRun = {
      name: "build",
      branch: "main",
      sha: "abc1234",
      status: "completed",
      conclusion: "failure",
      htmlUrl: "https://example.test/run",
      updatedAt: "2026-12-17T10:00:00.000Z",
    };
    const pulls = new Map([
      [1, pull({ title: "after, in scope", updatedAt: "2026-12-17T11:00:00.000Z" })],
      [2, pull({ title: "after, out of scope", updatedAt: "2026-12-17T12:00:00.000Z" })],
      [3, pull({ title: "before", updatedAt: "2026-12-17T09:00:00.000Z" })],
    ]);
    const alert = mainAlert([run], pulls, new Set([1, 3]));
    assert.deepEqual(alert?.updatedSince.map((row) => row.number), [1]);
    assert.equal(alert?.updatedSinceMore, 0);
  });

  it("unknown builder tags never make the builder known", () => {
    for (const info of [
      pull({ title: "[WIP] desk" }),
      pull({ title: "[bug] desk" }),
      pull({ title: "[FW-09.10] desk" }),
      pull({ labels: ["C:v2"] }),
      pull({ labels: ["C:123"] }),
    ]) {
      assert.deepEqual(builderSeatKeys(info), []);
    }
    assert.deepEqual(builderSeatKeys(pull({ title: "[alpha project] desk" })), ["alpha"]);
    assert.deepEqual(builderSeatKeys(pull({ labels: ["C:Chrome"] })), ["chrome"]);
  });

  it("punctuation fragments and quoted claims never mint a reviewer", () => {
    const bodies = [
      "chr.ome seat",
      "chr/ome seat",
      "chr\u00b7ome seat",
      "`firefox seat`",
      "<!-- firefox seat -->",
      "    firefox seat",
    ];
    for (const claim of bodies) {
      const rows = parseReviewVerdicts(
        [{
          id: 1,
          body: `[review] APPROVE head abc1234\n${claim}`,
          updatedAt: "2026-12-17T12:00:00.000Z",
          login: "veeresh-bikkaneti",
          association: "OWNER",
          issueNumber: 751,
        }],
        NOW,
      );
      assert.equal(rows[0]?.seat, "unnamed", claim);
    }
    // A circled-letter fragment is not a seat shape, so it
    // reads unnamed and can never count as a reviewer.
    const circled = parseReviewVerdicts(
      [{
        id: 2,
        body: "[review] APPROVE head abc1234\n\u24b8hrome seat",
        updatedAt: "2026-12-17T12:00:00.000Z",
        login: "veeresh-bikkaneti",
        association: "OWNER",
        issueNumber: 751,
      }],
      NOW,
    );
    assert.equal(circled[0]?.seat, "unnamed");
    assert.equal(
      verdictCounts(circled[0], pull({ headSha: "abc1234", labels: ["C:Chrome"] })),
      false,
    );
  });

  it("generic words never mint a reviewer", () => {
    const generic = [
      "nobody", "unknown", "none", "all", "anyone", "someone",
      "everybody", "any", "everyone", "somebody", "no-one", "unassigned",
      "anybody", "noone", "every-one", "any-one", "some-one",
      "no-body", "some-body", "any-body", "every-body",
      "reviewer", "builder", "author", "each", "either",
      "neither", "both", "other", "others", "whoever",
      "reviewers", "builders", "authors", "owners", "testers",
      "nobodies", "persons", "anything", "something", "everything",
      "nothing", "any-thing", "some-thing", "whatever", "whosoever",
      "someone-else", "anybody-else", "nobody-else", "everyone-else",
      "other-person", "any-person", "no-person", "each-person",
      "some-person", "every-person", "people-person",
      "review-team", "build-team",
      "anywhere", "somewhere", "nowhere", "everywhere", "elsewhere",
      "any-where", "some-where", "no-where", "every-where", "else-where",
      "human", "humans", "oneself", "ones", "system", "systems", "bot", "bots",
      "where", "one", "self", "one-self", "anonymous", "here", "there",
      "machine", "computer", "program", "software", "tool", "tools", "group",
      "myself", "yourself", "himself", "herself", "itself", "ourselves",
      "yourselves", "themselves", "it", "its", "he", "she", "they", "them",
      "his", "her", "their", "we", "us", "you", "your", "my", "him",
      "who", "when", "why", "how", "no", "this", "that", "these", "those",
      "alpha-where", "alpha-human", "alpha-system", "alpha-bot",
      "alpha-oneself", "alpha-ones", "alpha-self", "alpha-anonymous",
      "human-alpha", "bot-alpha", "system-alpha",
      "someplace", "anyplace", "noplace", "everyplace", "elseplace",
      "some-place", "any-place", "no-place", "every-place", "else-place",
      "whereabouts", "hereabouts", "thereabouts", "place", "workplace",
      "chatbot", "chatbots", "robot", "robots", "android", "androids",
      "cyborg", "automaton", "humanoid", "droid", "drone",
      "selves", "thyself", "meself", "thy-self",
      "operator", "operators", "assistant", "participant", "actor",
      "individual", "individuals", "creature", "entity", "entities",
      "being", "beings", "mortal", "soul", "folk", "folks", "guy", "gal",
      "man", "woman", "men", "women", "child", "children", "kid", "adult",
      "stranger", "visitor", "colleague", "teammate", "partner", "friend",
      "neighbor", "citizen", "resident", "inhabitant", "dweller",
      "occupant", "tenant", "landlord", "helper", "volunteer",
      "observer", "alpha-place", "alpha-chatbot", "alpha-operator",
      "alpha-individual", "operator-alpha", "chatbot-alpha",
      "alpha-nobody", "alpha-anybody", "alpha-someone", "alpha-everyone",
      "alpha-anywhere", "alpha-somewhere", "alpha-unknown", "alpha-unnamed",
      "alpha-unassigned", "alpha-helper", "alpha-observer", "alpha-location",
      "alpha-nobodies", "alpha-helpers", "alpha-observers",
      "alpha-nobody-beta", "alpha-unknown-beta", "nobody-alpha-beta",
      "watcher", "viewer", "reader", "listener", "position",
      "alpha-watcher", "alpha-viewer", "alpha-reader", "alpha-listener",
      "alpha-spectator", "alpha-audience", "alpha-position", "alpha-spot",
      "alpha-site", "alpha-area", "alpha-zone", "alpha-region",
      "alphanobody", "alphaunknown", "alphahelper", "alphaobserver",
      "alphareviewer", "alphaoperator", "alphaanybody", "alphasomeone",
      "alphaanywhere", "alphawatcher", "alphaviewer", "alphanobodies",
      "nobodyalpha", "unknownalpha", "helperalpha", "revieweralpha",
      "operatoralpha", "alphatester", "alphareview", "testeralpha",
      "reviewalpha", "worker", "workers", "employee", "employees",
      "onlooker", "bystander", "passerby", "passersby", "newcomer",
      "outsider", "insider", "coder", "programmer", "creator", "maker",
      "player", "gamer", "student", "teacher", "parent",
      "seat", "lane", "column", "board", "desk", "card",
      "alpha-worker", "alpha-onlooker", "alpha-seat", "alpha-card",
      "alpha-board", "worker-alpha", "seat-alpha", "alphaworker",
      "alphaworkers", "workeralphabeta",
    ];
    const info = pull({ headSha: "efa24b6ccc", labels: ["C:Alpha"] });
    for (const word of generic) {
      const rows = parseReviewVerdicts([
        {
          id: 1,
          body: `[review] APPROVE — head efa24b6c, ${word} seat`,
          updatedAt: "2026-12-17T18:00:00.000Z",
          login: "veeresh-bikkaneti",
          association: "OWNER",
          issueNumber: 751,
        },
      ]);
      assert.equal(rows[0]?.seat, "unnamed", word);
      assert.equal(verdictCounts(rows[0], info), false, word);
    }
    // A real different seat still counts.
    const real = parseReviewVerdicts([
      {
        id: 2,
        body: "[review] APPROVE — head efa24b6c, beta seat",
        updatedAt: "2026-12-17T18:00:00.000Z",
        login: "veeresh-bikkaneti",
        association: "OWNER",
        issueNumber: 751,
      },
    ]);
    assert.equal(verdictCounts(real[0], info), true);
  });

  it("sha matching needs seven hex on both sides, case aside", () => {
    assert.equal(shaMatches("efa24b6", "e"), false);
    assert.equal(shaMatches("efa24b6", "EFA24B6CCC"), true);
    assert.equal(shaMatches("zzzzzzz", "zzzzzzz"), false);
    assert.equal(shaMatches("efa24b", "efa24b6"), false);
  });

  it("future and invalid verdict dates are dropped", () => {
    const base = {
      id: 1,
      body: "[review] APPROVE head abc1234 chrome seat",
      login: "veeresh-bikkaneti",
      association: "OWNER",
      issueNumber: 751,
    };
    assert.equal(parseReviewVerdicts([{ ...base, updatedAt: "not-a-date" }], NOW).length, 0);
    assert.equal(
      parseReviewVerdicts([{ ...base, updatedAt: "2026-12-17T19:00:00.000Z" }], NOW).length,
      0,
    );
    assert.equal(
      parseReviewVerdicts([{ ...base, updatedAt: "2026-12-17T17:00:00.000Z" }], NOW).length,
      1,
    );
  });

  it("desk list cap is pinned and enforced", () => {
    assert.equal(DESK_LIST_CAP, 8);
    const run: WorkflowRun = {
      name: "build", branch: "main", sha: "abc1234", status: "completed",
      conclusion: "failure", htmlUrl: "https://example.test/run",
      updatedAt: "2026-12-17T10:00:00.000Z",
    };
    const pulls = new Map(
      Array.from({ length: 12 }, (_, i) => [
        i + 1,
        pull({ title: `p${i}`, updatedAt: "2026-12-17T11:00:00.000Z" }),
      ]),
    );
    const alert = mainAlert([run], pulls);
    assert.equal(alert?.updatedSince.length, 8);
    assert.equal(alert?.updatedSinceMore, 4);
  });

  it("hidden separators and punctuation never restart a claim token", () => {
    const claims = [
      "alpha\u0001beta seat",
      "alpha\u2028beta seat",
      "alpha\u2029beta seat",
      "alpha\u2013beta seat",
      "alpha\u2014beta seat",
      "alpha\uE000beta seat",
      "alpha\u0378beta seat",
      "alpha\u00a0beta seat",
      "alp,ha seat",
      "alp;ha seat",
      "alp:ha seat",
      "alp(ha seat",
      "alp)ha seat",
      "alpha2 seat",
      "blocked seat",
    ];
    for (const claim of claims) {
      const rows = parseReviewVerdicts(
        [{
          id: 1,
          body: `[review] APPROVE head abc1234\n${claim}`,
          updatedAt: "2026-12-17T12:00:00.000Z",
          login: "veeresh-bikkaneti",
          association: "OWNER",
          issueNumber: 751,
        }],
        NOW,
      );
      assert.equal(rows[0]?.seat, "unnamed", claim);
      assert.equal(
        verdictCounts(rows[0], pull({ headSha: "abc1234", labels: ["C:Alpha"] })),
        false,
        claim,
      );
    }
    for (const claim of ["beta seat", "(beta seat)", "alpha-beta seat"]) {
      const rows = parseReviewVerdicts(
        [{
          id: 2,
          body: `[review] APPROVE head abc1234\n${claim}`,
          updatedAt: "2026-12-17T12:00:00.000Z",
          login: "veeresh-bikkaneti",
          association: "OWNER",
          issueNumber: 751,
        }],
        NOW,
      );
      assert.notEqual(rows[0]?.seat, "unnamed", claim);
      assert.equal(
        verdictCounts(rows[0], pull({ headSha: "abc1234", labels: ["C:Alpha"] })),
        true,
        claim,
      );
    }
  });

  it("counts unseated blocked subtasks apart from visible cards", () => {
    const cards = assembleDeskCards({
      live: true,
      subs: Array.from({ length: 12 }, (_, i) => ({
        id: `u${i}`,
        col: "Blocked" as const,
      })),
      extras: [],
      lane: "all",
      only: [],
      bugs: [],
    });
    const desk = buildDesk({
      cards,
      pulls: new Map(),
      verdicts: new Map(),
      runs: [],
      now: NOW,
      storyDone: 0,
      storyTotal: 0,
      runsUnavailable: false,
      statusOnlyHidden: 5,
      hiddenSeats: ["dockm", "dockn", "docko"],
    });
    assert.equal(desk.seats[0]?.seat, "Default");
    assert.equal(desk.seats[0]?.blocked, 12);
    assert.equal(desk.unseatedBlocked, 12);
    assert.equal(desk.blocked.length + desk.blockedMore, 0);
    assert.equal(desk.statusOnlyHidden, 5);
    assert.deepEqual(desk.hiddenSeats, ["dockm", "dockn", "docko"]);
  });

  it("scopes the hidden-seats note to the seat filter", () => {
    const hidden = ["dockm", "dockn", "docko"];
    assert.deepEqual(scopeHiddenSeats(hidden, "all"), hidden);
    assert.deepEqual(scopeHiddenSeats(hidden, "alpha"), []);
    assert.deepEqual(scopeHiddenSeats(hidden, "dockn"), ["dockn"]);
  });

  it("board styles keep targets, contrast, and small lanes reachable", () => {
    const css = readFileSync(new URL("./kanban.css", import.meta.url), "utf8");
    const dash = readFileSync(new URL("./kanban-dash.tsx", import.meta.url), "utf8");
    assert.match(css, /--hv5-brown: #755a1f;/);
    assert.doesNotMatch(css, /data-theme="night"/);
    assert.match(css, /\.kb-sub-owns summary,\s*\n\.build-board \.kb-hidden-note a \{[^}]*min-height: 44px;/s);
    assert.match(css, /@media \(max-width: 768px\) \{[\s\S]*?\.kb-swimlane-cols \{[^}]*min-width: 0;/);
    assert.match(css, /@media \(max-width: 768px\) \{[\s\S]*?\.kb-col-empty \{\s*display: none;/);
    assert.match(css, /\.kb-swimlane-cols \{[^}]*repeat\(5, minmax\(200px, 1fr\)\)/);
    assert.match(dash, /status-only hidden by the board cap/);
    assert.match(dash, /hidden by\s+the lane cap/);
    assert.match(dash, /not\s+seated on the board/);
    assert.doesNotMatch(dash, /aria-label="Seats"/);
  });
});
