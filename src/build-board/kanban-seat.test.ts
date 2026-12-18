import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  applyOverlay,
  applyStatusToDerived,
  columnForAgentStatus,
  newestStatusByNum,
  parseStatusReports as parseStatus,
  seatLaneBoard,
  seatLanes,
  statusOnlyBoard,
  statusOnlyCards,
  storyRollup,
  type DerivedCard,
  type PullInfo,
  type StatusComment,
  type StatusReport,
  type Subtask,
} from "./kanban-data.ts";
import {
  MAX_SEAT_LANES,
  MAX_STATUS_OBJECT_BYTES,
  MAX_STATUS_ONLY,
  MAX_STATUS_PER_COMMENT,
  MAX_STATUS_REPORTS,
  MAX_STATUS_SCAN_ATTEMPTS,
  scanJsonObject,
  statusReportsFromComments,
} from "./kanban-status.ts";

const NOW = Date.parse("2026-12-31T00:00:00.000Z");

function owned(
  body: string,
  commentId = 1,
  updatedAt = "2026-12-17T16:00:00.000Z",
  association = "OWNER",
  login = "veeresh-bikkaneti",
): StatusReport[] {
  return parseStatus(
    {
      id: commentId,
      body: body.replaceAll("STATUS: {", 'STATUS: {"v":1,'),
      updatedAt,
      login,
      association,
    } satisfies StatusComment,
    NOW,
  );
}

function makeSubtask(overrides: Partial<Subtask> = {}): Subtask {
  return {
    id: "story.task",
    story: "story",
    lane: "architecture",
    title: "Task",
    col: "Backlog",
    phase: null,
    prompt: null,
    owner: "unassigned",
    owns: [],
    ownsStatus: "known",
    ownsNote: null,
    dependsOn: [],
    blockedBy: null,
    gate: null,
    prs: [],
    issues: [],
    branches: [],
    evidence: "",
    v1: { index: 0, id: "task", title: "Task", dep: "" },
    num: "TD-01.1",
    ...overrides,
  };
}

function pullsOf(...entries: [number, Partial<PullInfo>][]): Map<number, PullInfo> {
  return new Map(
    entries.map(([number, info]) => [
      number,
      { state: "open", draft: false, merged: false, ...info } as PullInfo,
    ]),
  );
}

function statusMap(body: string, commentId = 1, updatedAt = "2026-12-17T16:00:00.000Z"): Map<string, StatusReport> {
  return newestStatusByNum(owned(body, commentId, updatedAt));
}

const PROBE =
  'STATUS: {"num":"TD-08.1","seat":"Alpha","status":"in-progress","note":"validation probe","updated":"2026-12-17T16:00:00.000Z"}';

describe("parseStatusReports", () => {
  it("reads the contract example and maps the column", () => {
    const [report] = owned(
      'note before\nSTATUS: {"num":"FW-09.12","seat":"Educator","status":"in-progress","note":"content accurate","updated":"2026-12-17T15:04:00.000Z"}',
      4,
    );
    assert.equal(report.num, "FW-09.12");
    assert.equal(report.seat, "Educator");
    assert.equal(report.seatKey, "educator");
    assert.equal(report.note, "content accurate");
    assert.equal(report.commentId, 4);
    assert.equal(columnForAgentStatus(report.status), "In progress");
    assert.equal(columnForAgentStatus("blocked"), "Blocked");
    assert.equal(columnForAgentStatus("review"), "In review");
    assert.equal(columnForAgentStatus("done"), "Done");
  });

  it("skips malformed blocks and keeps a later valid one", () => {
    const reports = owned(
      'STATUS: {"num":"nope","seat":"X","status":"nope","updated":"nope"}\nSTATUS: not-json\nSTATUS: {"num":"td-08.1","seat":" alpha ","status":"review","updated":"2026-12-17T16:00:00Z"}',
    );
    assert.equal(reports.length, 1);
    assert.equal(reports[0].num, "TD-08.1");
    assert.equal(reports[0].seat, "alpha");
    assert.equal(reports[0].status, "review");
  });

  it("newest updated wins, then the higher comment id", () => {
    const older = owned(
      'STATUS: {"num":"FW-09.12","seat":"Educator","status":"in-progress","updated":"2026-12-01T00:00:00Z"}',
      1,
    );
    const newer = owned(
      'STATUS: {"num":"fw-09.12","seat":"educator","status":"done","note":"checked","updated":"2026-12-17T00:00:00Z"}',
      2,
    );
    const map = newestStatusByNum([...older, ...newer]);
    assert.equal(map.size, 1);
    assert.equal(map.get("FW-09.12")?.status, "done");
    assert.equal(map.get("FW-09.12")?.seat, "educator");

    const tieA = owned(
      'STATUS: {"num":"TD-02.2","seat":"Backend","status":"blocked","updated":"2026-12-17T00:00:00Z"}',
      5,
    );
    const tieB = owned(
      'STATUS: {"num":"TD-02.2","seat":"game-tester","status":"review","updated":"2026-12-17T00:00:00Z"}',
      9,
    );
    assert.equal(newestStatusByNum([...tieA, ...tieB]).get("TD-02.2")?.seat, "game-tester");
  });

  it("keeps a brace inside a note and a later block after an unclosed one", () => {
    const reports = owned(
      'STATUS: {"num":"TD-08.1","seat":"Alpha","status":"in-progress","note":"fixed } brace"}\nSTATUS: {"num":"TD-01.1","seat":"Backend","status":"blocked"}',
    );
    assert.equal(reports.length, 2);
    assert.equal(reports[0].note, "fixed } brace");
    assert.equal(reports[1].num, "TD-01.1");
    const later = owned(
      'STATUS: {"num":"TD-02.2","seat":"Backend","status":"done"\nSTATUS: {"num":"FW-09.12","seat":"Educator","status":"in-progress"}',
    );
    assert.equal(later.length, 1);
    assert.equal(later[0].num, "FW-09.12");
    const swallowed = owned(
      'STATUS: {"num":"TD-08.1","seat":"chrome","status":"done"\nSTATUS: {"num":"TD-08.2","seat":"chrome","status":"in-progress"}\n}',
    );
    assert.equal(swallowed.length, 1);
    assert.equal(swallowed[0].num, "TD-08.2");
  });

  it("folds look-alike seats into one lane and stops a marker flood", () => {
    const cyr = "\u0441hrome";
    const wide = "\uFF43\uFF48\uFF52\uFF4F\uFF4D\uFF45";
    const greek = "chr\u03bfme";
    const small = "\u1D04\u029C\u0280\u1D0F\u1D0D\u1D07";
    const invisible = "chrome\u034F\uFE0E";
    const reports = owned(
      `STATUS: {"num":"TD-08.1","seat":"${cyr}","status":"done"}\nSTATUS: {"num":"TD-08.2","seat":"${wide}","status":"review"}\nSTATUS: {"num":"TD-08.3","seat":"${greek}","status":"blocked"}\nSTATUS: {"num":"TD-08.4","seat":"${small}","status":"in-progress"}\nSTATUS: {"num":"TD-08.5","seat":"${invisible}","status":"done"}`,
    );
    assert.equal(reports.length, 5);
    assert.equal(reports.every((row) => row.seatKey === "chrome"), true);
    assert.equal(reports[0].author, "veeresh-bikkaneti");
    const started = Date.now();
    const flood = owned(`STATUS:{`.repeat(8000));
    assert.equal(flood.length, 0);
    assert.ok(Date.now() - started < 200);
  });

  it("drops an untrusted author, a Default seat, and a future server time", () => {
    assert.equal(owned(PROBE, 1, "2026-12-17T16:00:00.000Z", "NONE", "stranger").length, 0);
    assert.equal(
      owned('STATUS: {"num":"TD-08.1","seat":"Default","status":"done"}').length,
      0,
    );
    assert.equal(owned(PROBE, 1, "9999-01-01T00:00:00.000Z").length, 0);
  });
});

describe("applyOverlay STATUS comments", () => {
  it("moves a subtask with no PR and no branch", () => {
    const [out] = applyOverlay(
      [makeSubtask({ num: "FW-09.12", col: "Backlog" })],
      new Map(),
      new Set(),
      statusMap(
        'STATUS: {"num":"FW-09.12","seat":"Educator","status":"in-progress","note":"content accurate","updated":"2026-12-17T15:04:00.000Z"}',
      ),
    );
    assert.equal(out.col, "In progress");
    assert.equal(out.seat, "Educator");
    assert.equal(out.note, "content accurate");
  });

  it("an open pull keeps the GitHub column and still records the seat", () => {
    const [out] = applyOverlay(
      [
        makeSubtask({
          num: "TD-01.1",
          col: "Backlog",
          prs: [{ number: 10, role: "closes", href: "https://example.test/10" }],
        }),
      ],
      pullsOf([10, { state: "open", draft: false, merged: false }]),
      new Set(),
      statusMap(
        'STATUS: {"num":"TD-01.1","seat":"Backend","status":"blocked","note":"waiting","updated":"2026-12-17T15:00:00Z"}',
      ),
    );
    assert.equal(out.col, "In review");
    assert.equal(out.seat, "Backend");
    assert.notEqual(out.note, "waiting");
  });

  it("a live work branch beats the status column", () => {
    const [out] = applyOverlay(
      [
        makeSubtask({
          num: "TD-02.1",
          col: "Backlog",
          branches: [{ name: "feat/td-02.1", role: "work", match: "exact", href: null }],
        }),
      ],
      new Map(),
      new Set(["feat/td-02.1"]),
      statusMap(
        'STATUS: {"num":"TD-02.1","seat":"code-review","status":"done","updated":"2026-12-17T15:00:00Z"}',
      ),
    );
    assert.equal(out.col, "In progress");
    assert.equal(out.seat, "code-review");
  });

  it("a merged pull does not beat a newer STATUS", () => {
    const [out] = applyOverlay(
      [
        makeSubtask({
          num: "TD-08.1",
          col: "Done",
          prs: [
            {
              number: 574,
              role: "closes",
              href: "https://github.com/veeresh-bikkaneti/Meridian/pull/574",
            },
          ],
        }),
      ],
      pullsOf([574, { state: "closed", merged: true, draft: false, mergedAt: "2026-12-01T00:00:00.000Z" }]),
      new Set(),
      statusMap(PROBE),
    );
    assert.equal(out.col, "In progress");
    assert.equal(out.seat, "Alpha");
    assert.equal(out.note, "validation probe");
    assert.equal(out.columnFrom, "seat");
  });

  it("a stale or undated STATUS does not beat a merged pull", () => {
    const sub = makeSubtask({
      num: "TD-08.1",
      col: "Done",
      prs: [
        {
          number: 574,
          role: "closes",
          href: "https://github.com/veeresh-bikkaneti/Meridian/pull/574",
        },
      ],
    });
    const [stale] = applyOverlay(
      [sub],
      pullsOf([574, { state: "closed", merged: true, draft: false, mergedAt: "2026-12-20T00:00:00.000Z" }]),
      new Set(),
      statusMap(PROBE, 1, "2026-12-17T16:00:00.000Z"),
    );
    assert.equal(stale.col, "Done");
    assert.equal(stale.columnFrom, "github");
    assert.equal(stale.seat, "Alpha");
    const [undated] = applyOverlay(
      [sub],
      pullsOf([574, { state: "closed", merged: true, draft: false }]),
      new Set(),
      statusMap(PROBE),
    );
    assert.equal(undated.col, "Done");
    assert.equal(undated.columnFrom, "github");
  });

  it("rolls a story up from seats that report on their own", () => {
    const statuses = newestStatusByNum([
      ...owned(
        'STATUS: {"num":"FW-09.1","seat":"Educator","status":"done","note":"checked","updated":"2026-12-17T15:00:00Z"}',
        1,
      ),
      ...owned(
        'STATUS: {"num":"FW-09.2","seat":"Frontend","status":"in-progress","note":"building","updated":"2026-12-17T15:01:00Z"}',
        2,
      ),
    ]);
    const out = applyOverlay(
      [
        makeSubtask({ id: "a", num: "FW-09.1", story: "fw-09", col: "Backlog" }),
        makeSubtask({ id: "b", num: "FW-09.2", story: "fw-09", col: "Backlog" }),
      ],
      new Map(),
      new Set(),
      statuses,
    );
    const byId = new Map(out.map((sub) => [sub.id, sub]));
    const rollup = storyRollup({ subtasks: ["a", "b"] }, byId);
    assert.equal(byId.get("a")?.col, "Done");
    assert.equal(byId.get("a")?.seat, "Educator");
    assert.equal(byId.get("b")?.col, "In progress");
    assert.equal(byId.get("b")?.seat, "Frontend");
    assert.equal(rollup.col, "In progress");
    assert.equal(rollup.done, 1);
    assert.equal(rollup.total, 2);
  });
});

describe("seat lanes and status-only cards", () => {
  it("puts Default first and folds seat case", () => {
    const lanes = seatLanes(["Frontend", "educator", "Educator"]);
    assert.deepEqual(
      lanes.map((lane) => lane.key),
      ["", "educator", "frontend"],
    );
    assert.equal(lanes[0].label, "Default");
    assert.equal(lanes[1].label, "educator");
  });

  it("keeps an open derived card's column and moves a merged one", () => {
    const open: DerivedCard = {
      id: "TD-01.1",
      num: "TD-01.1",
      title: "Open work",
      lane: "tech-debt",
      col: "In review",
      prs: [{ number: 10, role: "closes", href: "https://example.test/10" }],
      seatTags: [],
      unnumbered: false,
    };
    const merged: DerivedCard = {
      id: "TD-08.1",
      num: "TD-08.1",
      title: "Live build kanban",
      lane: "product",
      col: "Done",
      prs: [{ number: 574, role: "closes", href: "https://example.test/574" }],
      seatTags: [],
      unnumbered: false,
    };
    const statuses = newestStatusByNum([
      ...owned(
        'STATUS: {"num":"TD-01.1","seat":"Backend","status":"blocked","updated":"2026-12-17T15:00:00Z"}',
        1,
      ),
      ...owned(PROBE, 2),
    ]);
    const [kept, moved] = applyStatusToDerived(
      [open, merged],
      pullsOf(
        [10, { state: "open", draft: false, merged: false }],
        [574, { state: "closed", merged: true, draft: false, mergedAt: "2026-12-01T00:00:00.000Z" }],
      ),
      statuses,
    );
    assert.equal(kept.col, "In review");
    assert.equal(kept.seat, "Backend");
    assert.equal(moved.col, "In progress");
    assert.equal(moved.seat, "Alpha");
  });

  it("builds a card when the num is not on the ledger or a pull", () => {
    const cards = statusOnlyCards(
      statusMap(
        'STATUS: {"num":"FW-11.4","seat":"game-tester","status":"blocked","note":"save bug","updated":"2026-12-17T15:00:00Z"}',
      ),
      [makeSubtask()],
      [],
      null,
    );
    assert.equal(cards.length, 1);
    assert.equal(cards[0].num, "FW-11.4");
    assert.equal(cards[0].col, "Blocked");
    assert.equal(cards[0].seat, "game-tester");
    assert.equal(cards[0].lane, "product");
    assert.equal(cards[0].title, "save bug");
    const story = statusOnlyCards(
      statusMap('STATUS: {"num":"TD-01","seat":"Educator","status":"done","updated":"2026-12-17T15:00:00Z"}'),
      [],
      [],
      { stories: [{ num: "TD-01" }] } as never,
    );
    assert.equal(story.length, 0);
  });

  it("quoted, fenced, inline, and indented STATUS blocks never move a card", () => {
    const block = 'STATUS: {"num":"TD-08.1","seat":"chrome","status":"done"}';
    for (const body of [`> ${block}`, "```\n" + block + "\n```", "`" + block + "`", `    ${block}`, `<!-- ${block} -->`]) {
      assert.equal(owned(body).length, 0, body.slice(0, 24));
    }
    assert.equal(owned(block).length, 1);
    assert.equal(owned(block)[0]?.authorTrusted, true);
  });

  it("cap constants are pinned and enforced", () => {
    assert.equal(MAX_SEAT_LANES, 12);
    assert.equal(MAX_STATUS_PER_COMMENT, 8);
    assert.equal(MAX_STATUS_REPORTS, 40);
    assert.equal(MAX_STATUS_ONLY, 20);
    assert.equal(MAX_STATUS_SCAN_ATTEMPTS, 32);
    assert.equal(MAX_STATUS_OBJECT_BYTES, 4_000);
    const lanes = seatLanes(Array.from({ length: 20 }, (_, i) => `dock${"abcdefghijklmnopqrst"[i]}`));
    assert.equal(lanes.length, 13);
    const many = Array.from({ length: 12 }, (_, i) =>
      `STATUS: {"num":"TD-08.${i + 1}","seat":"chrome","status":"review"}`).join("\n");
    assert.equal(owned(many).length, 8);
    const comments = Array.from({ length: 45 }, (_, i) => ({
      id: i + 1,
      body: `STATUS: {"v":1,"num":"TD-${String(10 + i)}","seat":"chrome","status":"review"}`,
      updatedAt: "2026-12-17T16:00:00.000Z",
      login: "veeresh-bikkaneti",
      association: "OWNER",
    }));
    assert.equal(statusReportsFromComments(comments, NOW).length, 40);
    assert.equal(scanJsonObject(`{"x":"${"a".repeat(4_100)}"}`, 0), null);
    assert.ok(scanJsonObject('{"x":"ok"}', 0));
  });

  it("rejects exotic marks, reserved words, digits, and spaced seats", () => {
    const marks = ["\u20D0", "\u05B0", "\u1DC0", "\uFE20", "\u0600", "\uFFF9", "\u1D173"];
    for (const mark of marks) {
      const seat = `alp${mark}ha`;
      assert.equal(
        owned(`STATUS: {"num":"TD-08.1","seat":"${seat}","status":"done"}`).length,
        0,
        seat,
      );
      assert.deepEqual(
        seatLanes(["alpha", seat]).map((lane) => lane.key),
        ["", "alpha"],
        seat,
      );
    }
    for (const seat of ["blocked", "review", "done", "alpha2", "alpha house", "unnamed"]) {
      assert.equal(
        owned(`STATUS: {"num":"TD-08.1","seat":"${seat}","status":"done"}`).length,
        0,
        seat,
      );
      assert.deepEqual(
        seatLanes([seat]).map((lane) => lane.key),
        [""],
        seat,
      );
    }
  });

  it("generic words never mint a lane or a STATUS seat", () => {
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
    for (const seat of generic) {
      assert.equal(
        owned(`STATUS: {"num":"TD-08.1","seat":"${seat}","status":"done"}`).length,
        0,
        seat,
      );
      assert.deepEqual(seatLanes([seat]).map((lane) => lane.key), [""], seat);
    }
    // Case folds before the reserved check, so shouting mints nothing.
    assert.deepEqual(seatLanes(["Nobody", "UNKNOWN"]).map((lane) => lane.key), [""]);
    // A specific prefix with a role tail is still a named seat.
    // The tester/review exception is tail-only: opening or
    // sitting inside a compound, the same words stay generic.
    assert.deepEqual(
      seatLanes(["beta", "game-tester", "code-review"]).map((lane) => lane.key),
      ["", "beta", "code-review", "game-tester"],
    );
    // Board owners stay seats under the joined-stem rule.
    assert.deepEqual(
      seatLanes(["opera", "chrome", "firefox", "grok", "edge", "grok-edge"])
        .map((lane) => lane.key),
      ["", "chrome", "edge", "firefox", "grok", "grok-edge", "opera"],
    );
    for (const seat of [
      "tester-alpha", "alpha-tester-beta", "review-alpha", "alpha-review-beta",
    ]) {
      assert.deepEqual(seatLanes([seat]).map((lane) => lane.key), [""], seat);
    }
  });

  it("names seats past the lane cap instead of dropping them", () => {
    const seats = Array.from({ length: 15 }, (_, i) => `dock${"abcdefghijklmno"[i]}`);
    const board = seatLaneBoard(seats);
    assert.equal(board.lanes.length, 13);
    assert.equal(board.lanes[0].key, "");
    assert.deepEqual(
      board.hidden.map((seat) => seat.key),
      ["dockm", "dockn", "docko"],
    );
    assert.deepEqual(
      board.hidden.map((seat) => seat.label),
      ["dockm", "dockn", "docko"],
    );
    // Duplicates and generic words never consume a lane slot.
    const mixed = seatLaneBoard([...seats.slice(0, 12), "docka", "nobody", "unknown"]);
    assert.equal(mixed.lanes.length, 13);
    assert.deepEqual(mixed.hidden, []);
    // Order in does not choose who hides: key order decides.
    const reversed = seatLaneBoard([...seats].reverse());
    assert.deepEqual(reversed.hidden.map((seat) => seat.key), ["dockm", "dockn", "docko"]);
  });

  it("reports status-only cards the cap held back", () => {
    const statuses = new Map<string, StatusReport>(
      Array.from({ length: 25 }, (_, i) => {
        const num = `TD-90.${i + 1}`;
        return [
          num,
          {
            num,
            seat: "alpha",
            seatKey: "alpha",
            status: "review" as const,
            updated: "2026-12-17T16:00:00.000Z",
            commentId: i + 1,
            author: "veeresh-bikkaneti",
            authorTrusted: true as const,
          },
        ];
      }),
    );
    const board = statusOnlyBoard(statuses, [], [], null);
    assert.equal(board.cards.length, 20);
    assert.equal(board.hidden, 5);
    assert.equal(statusOnlyCards(statuses, [], [], null).length, 20);
  });
});
