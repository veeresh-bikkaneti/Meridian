/**
 * Per-subject progress — the store behind the Why Learn picker's
 * per-subject Reset (owner, 2026-11-17: "reset should be allowed
 * per subject").
 *
 * Store-behaviour tests run against an in-memory Storage stand-in
 * (the reset-history.test.ts pattern); the wiring into
 * SubjectCase (record on a main-phase solve) and SubjectPicker
 * (one Reset control per card, a sibling of the card's open
 * button) is pinned in source, this repo's style for these
 * screens — the Playwright specs prove the behaviour against the
 * built artifact.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  SUBJECT_PROGRESS_KEY,
  clearAllSubjectProgress,
} from "../../game/subject-progress-store-key.ts";
import {
  bandProgress,
  clearBandSubjectProgress,
  clearSubjectProgress,
  firstUnsolvedIndex,
  hasSubjectProgress,
  nextUnsolvedIndex,
  onSubjectProgressChanged,
  readSubjectProgress,
  recordUnitComplete,
} from "./subject-progress.ts";

const here = dirname(fileURLToPath(import.meta.url));
const read = (rel: string) => readFileSync(join(here, rel), "utf8");

class FakeStorage {
  data = new Map<string, string>();
  getItem = (k: string): string | null => (this.data.has(k) ? this.data.get(k)! : null);
  setItem = (k: string, v: string): void => {
    this.data.set(k, String(v));
  };
  removeItem = (k: string): void => {
    this.data.delete(k);
  };
}

describe("subject-progress store", () => {
  it("round-trips: a recorded unit reads back under its subject", () => {
    const s = new FakeStorage();
    recordUnitComplete("math", "fair-share", s);
    assert.deepEqual(readSubjectProgress(s), { math: ["fair-share"] });
    assert.equal(hasSubjectProgress("math", s), true);
    assert.equal(hasSubjectProgress("physics", s), false);
    assert.ok(s.getItem(SUBJECT_PROGRESS_KEY) !== null, "stored under the module's own key");
  });

  it("record is idempotent: the same unit twice is one entry, one change event", () => {
    const s = new FakeStorage();
    let events = 0;
    const off = onSubjectProgressChanged(() => {
      events += 1;
    });
    recordUnitComplete("math", "fair-share", s);
    recordUnitComplete("math", "fair-share", s);
    off();
    assert.deepEqual(readSubjectProgress(s), { math: ["fair-share"] });
    assert.equal(events, 1, "the repeat record emits nothing");
  });

  it("clearing one subject leaves every other subject intact (the negative pin)", () => {
    const s = new FakeStorage();
    recordUnitComplete("math", "fair-share", s);
    recordUnitComplete("physics", "pendulum", s);
    assert.equal(clearSubjectProgress("math", s), true);
    assert.deepEqual(readSubjectProgress(s), { physics: ["pendulum"] });
    assert.equal(hasSubjectProgress("math", s), false);
    assert.equal(hasSubjectProgress("physics", s), true);
  });

  it("clear-all empties the whole store and verifies by re-read", () => {
    const s = new FakeStorage();
    recordUnitComplete("math", "fair-share", s);
    recordUnitComplete("physics", "pendulum", s);
    assert.equal(clearAllSubjectProgress(s), true);
    assert.deepEqual(readSubjectProgress(s), {});
    assert.equal(s.getItem(SUBJECT_PROGRESS_KEY), null, "the empty store leaves no blob behind");
  });

  it("corrupt storage reads as empty and never throws", () => {
    const s = new FakeStorage();
    s.setItem(SUBJECT_PROGRESS_KEY, "{not json");
    assert.deepEqual(readSubjectProgress(s), {});
    s.setItem(SUBJECT_PROGRESS_KEY, JSON.stringify({ math: "not-an-array", physics: [1, 2] }));
    assert.deepEqual(readSubjectProgress(s), {}, "a wrong-shaped document fails closed to empty, never trusted in part");
    s.setItem(SUBJECT_PROGRESS_KEY, JSON.stringify(["math"]));
    assert.deepEqual(readSubjectProgress(s), {}, "a top-level array is not a progress document");
  });

  it("blocked storage never throws on any operation", () => {
    const blocked = {
      getItem: (): string | null => {
        throw new Error("blocked");
      },
      setItem: (): void => {
        throw new Error("blocked");
      },
      removeItem: (): void => {
        throw new Error("blocked");
      },
    };
    assert.deepEqual(readSubjectProgress(blocked), {});
    recordUnitComplete("math", "fair-share", blocked);
    assert.equal(hasSubjectProgress("math", blocked), false);
  });
});

describe("progress-aware dealing helpers", () => {
  const ids = ["a", "b", "c", "d", "e"];

  it("empty progress deals from the top", () => {
    assert.equal(firstUnsolvedIndex(ids, []), 0);
    assert.equal(nextUnsolvedIndex(ids, [], 0), 1);
  });

  it("an empty item list deals index 0 from both helpers", () => {
    assert.equal(firstUnsolvedIndex([], ["a"]), 0);
    assert.equal(nextUnsolvedIndex([], ["a"], 0), 0);
  });

  it("some solved: the first unsolved item is dealt", () => {
    assert.equal(firstUnsolvedIndex(ids, ["a", "c"]), 1);
    assert.equal(firstUnsolvedIndex(ids, ["a", "b", "c", "d"]), 4);
  });

  it("all solved: the first helper wraps to a full replay from the top", () => {
    assert.equal(firstUnsolvedIndex(ids, [...ids]), 0);
  });

  it("next skips a solved run from a middle index", () => {
    assert.equal(nextUnsolvedIndex(ids, ["c", "d"], 1), 4);
    assert.equal(nextUnsolvedIndex(ids, ["b"], 0), 2);
  });

  it("next wraps past the end to an unsolved item at the top", () => {
    assert.equal(nextUnsolvedIndex(["a", "b", "c"], ["c"], 1), 0);
  });

  it("all solved: next is the plain cycle, wrapping at the end", () => {
    assert.equal(nextUnsolvedIndex(ids, [...ids], 1), 2);
    assert.equal(nextUnsolvedIndex(ids, [...ids], 4), 0);
  });

  it("ids from another band are simply different ids and solve nothing here", () => {
    const bandA = ["band-a:one", "band-a:two", "band-a:three"];
    const bandBSolved = ["band-b:one", "band-b:two", "band-b:three"];
    assert.equal(firstUnsolvedIndex(bandA, bandBSolved), 0);
    assert.equal(nextUnsolvedIndex(bandA, bandBSolved, 0), 1);
    assert.equal(firstUnsolvedIndex(bandA, [...bandBSolved, "band-a:one"]), 1);
  });
});

describe("band-scoped progress (Slice 3)", () => {
  const MATH_BAND_A = ["math-a:one", "math-a:two", "math-a:three"];
  const MATH_BAND_B = ["math-b:one", "math-b:two"];
  const PHYSICS_BAND_A = ["physics-a:one", "physics-a:two"];

  function seedTwoBandsTwoSubjects(s: FakeStorage) {
    for (const id of MATH_BAND_A) recordUnitComplete("math", id, s);
    for (const id of MATH_BAND_B) recordUnitComplete("math", id, s);
    for (const id of PHYSICS_BAND_A) recordUnitComplete("physics", id, s);
  }

  it("clearing Math@band A leaves Math@band B and Physics@band A byte-identical (the negative pin)", () => {
    const s = new FakeStorage();
    seedTwoBandsTwoSubjects(s);
    const before = readSubjectProgress(s);
    assert.equal(clearBandSubjectProgress("math", MATH_BAND_A, s), true);
    const after = readSubjectProgress(s);
    assert.deepEqual(after, { math: [...MATH_BAND_B], physics: [...PHYSICS_BAND_A] });
    assert.equal(
      JSON.stringify(after.physics),
      JSON.stringify(before.physics),
      "the other subject's record is byte-identical",
    );
    assert.equal(
      JSON.stringify(after.math),
      JSON.stringify(MATH_BAND_B),
      "the same subject's other band is byte-identical — only band A's ids went",
    );
  });

  it("clearing a band that is the subject's whole record removes the subject key", () => {
    const s = new FakeStorage();
    recordUnitComplete("math", MATH_BAND_A[0], s);
    recordUnitComplete("physics", PHYSICS_BAND_A[0], s);
    assert.equal(clearBandSubjectProgress("math", MATH_BAND_A, s), true);
    assert.deepEqual(readSubjectProgress(s), { physics: [PHYSICS_BAND_A[0]] });
  });

  it("clearing a band with nothing recorded changes nothing and emits nothing", () => {
    const s = new FakeStorage();
    recordUnitComplete("math", MATH_BAND_B[0], s);
    let events = 0;
    const off = onSubjectProgressChanged(() => {
      events += 1;
    });
    assert.equal(clearBandSubjectProgress("math", MATH_BAND_A, s), true);
    assert.equal(clearBandSubjectProgress("chemistry", MATH_BAND_A, s), true);
    off();
    assert.equal(events, 0, "no removal, no announcement");
    assert.deepEqual(readSubjectProgress(s), { math: [MATH_BAND_B[0]] });
  });

  it("a band clear that removes ids emits exactly once", () => {
    const s = new FakeStorage();
    seedTwoBandsTwoSubjects(s);
    let events = 0;
    const off = onSubjectProgressChanged(() => {
      events += 1;
    });
    assert.equal(clearBandSubjectProgress("math", MATH_BAND_A, s), true);
    off();
    assert.equal(events, 1);
  });

  it("bandProgress counts only the band's own ids", () => {
    const solved = [...MATH_BAND_A, PHYSICS_BAND_A[0]];
    assert.deepEqual(bandProgress(MATH_BAND_A, solved), { solvedCount: 3, total: 3, resumeCase: 1 });
    assert.deepEqual(bandProgress(PHYSICS_BAND_A, solved), { solvedCount: 1, total: 2, resumeCase: 2 });
    assert.deepEqual(bandProgress(MATH_BAND_B, solved), { solvedCount: 0, total: 2, resumeCase: 1 });
  });

  it("the Resume case comes from the first unsolved index, never the solved count", () => {
    // First and third solved: the solved count is 2, so a
    // count-derived label would say Puzzle 3 — the first unsolved
    // case is Puzzle 2, and that is what Resume must name.
    const progress = bandProgress(MATH_BAND_A, [MATH_BAND_A[0], MATH_BAND_A[2]]);
    assert.equal(progress.solvedCount, 2);
    assert.equal(progress.resumeCase, 2);
  });

  it("all solved: the Resume case wraps to 1 (the deck replays from the top)", () => {
    assert.equal(bandProgress(MATH_BAND_A, [...MATH_BAND_A]).resumeCase, 1);
    assert.equal(bandProgress([], []).resumeCase, 1);
  });
});

describe("subject-progress change events", () => {
  // The statechart, pinned: for each of record, clear-one and
  // clear-all, a stored-document change fires exactly one change
  // event and no change fires none — so a subscriber (the
  // picker) stays correct on the subscription alone, including
  // changes made in another tab.
  it("record emits exactly once", () => {
    const s = new FakeStorage();
    let events = 0;
    const off = onSubjectProgressChanged(() => {
      events += 1;
    });
    recordUnitComplete("math", "fair-share", s);
    off();
    assert.equal(events, 1);
  });

  it("a repeat record of the same unit emits nothing", () => {
    const s = new FakeStorage();
    recordUnitComplete("math", "fair-share", s);
    let events = 0;
    const off = onSubjectProgressChanged(() => {
      events += 1;
    });
    recordUnitComplete("math", "fair-share", s);
    off();
    assert.equal(events, 0, "the repeat changed nothing, so it announces nothing");
  });

  it("clear-one emits once, and only when the subject existed", () => {
    const s = new FakeStorage();
    recordUnitComplete("math", "fair-share", s);
    recordUnitComplete("physics", "pendulum", s);
    let events = 0;
    const off = onSubjectProgressChanged(() => {
      events += 1;
    });
    assert.equal(clearSubjectProgress("math", s), true);
    assert.equal(events, 1, "removing a recorded subject announces itself exactly once");
    assert.equal(clearSubjectProgress("math", s), true);
    assert.equal(clearSubjectProgress("chemistry", s), true);
    off();
    assert.equal(events, 1, "clearing what is not there changes nothing and announces nothing");
    assert.deepEqual(readSubjectProgress(s), { physics: ["pendulum"] });
  });

  it("clear-all emits once, and only when data existed", () => {
    const s = new FakeStorage();
    let events = 0;
    const off = onSubjectProgressChanged(() => {
      events += 1;
    });
    assert.equal(clearAllSubjectProgress(s), true);
    assert.equal(events, 0, "an already-empty store announces nothing");
    recordUnitComplete("math", "fair-share", s);
    assert.equal(events, 1, "the record itself announced");
    assert.equal(clearAllSubjectProgress(s), true);
    assert.equal(events, 2, "the clear-all that removed data announces exactly once");
    assert.equal(clearAllSubjectProgress(s), true);
    off();
    assert.equal(events, 2, "a second clear-all has nothing to remove and stays silent");
  });

  it("a cross-tab storage event for the progress key triggers listeners", () => {
    // A minimal window stand-in holding just the listener
    // registry the store's bridge uses (the grandpa-ask.test.ts
    // pattern for stubbing window in these node tests).
    type StorageHandler = (event: { key: string | null }) => void;
    const handlers = new Set<StorageHandler>();
    const fakeWindow = {
      addEventListener: (type: string, fn: StorageHandler): void => {
        if (type === "storage") handlers.add(fn);
      },
      removeEventListener: (type: string, fn: StorageHandler): void => {
        if (type === "storage") handlers.delete(fn);
      },
    };
    (globalThis as Record<string, unknown>).window = fakeWindow;
    let off: () => void = () => {};
    try {
      let events = 0;
      off = onSubjectProgressChanged(() => {
        events += 1;
      });
      assert.equal(handlers.size, 1, "the bridge attaches with the first subscriber");
      for (const fn of handlers) fn({ key: "meridian.unrelated" });
      assert.equal(events, 0, "another key's change is not this store's");
      for (const fn of handlers) fn({ key: SUBJECT_PROGRESS_KEY });
      assert.equal(events, 1, "the progress key changing in another tab reaches this tab's listeners");
    } finally {
      off();
      delete (globalThis as Record<string, unknown>).window;
    }
    assert.equal(handlers.size, 0, "the bridge detaches with the last subscriber");
  });
});

describe("subject-progress change events on the shared path (no storage argument)", () => {
  // The app's own path: no caller-passed storage, so reads and
  // writes resolve the browser backend — stubbed here with a
  // FakeStorage on the global. The store's writes run on a
  // subscriber-less per-call port, so the ONLY announcement a
  // listener can hear is the store's own notify at its emit
  // points: exactly once per proven change, never twice, and
  // never for a clear the re-read has not proven.
  function stubLocalStorage(): FakeStorage {
    const s = new FakeStorage();
    (globalThis as Record<string, unknown>).localStorage = s;
    return s;
  }
  function unstubLocalStorage(): void {
    delete (globalThis as Record<string, unknown>).localStorage;
  }

  it("recordUnitComplete announces exactly once", () => {
    stubLocalStorage();
    try {
      let events = 0;
      const off = onSubjectProgressChanged(() => {
        events += 1;
      });
      recordUnitComplete("math", "fair-share");
      off();
      assert.equal(events, 1, "the write itself stays silent; the store's notify is the one announcement");
      assert.deepEqual(readSubjectProgress(), { math: ["fair-share"] });
    } finally {
      unstubLocalStorage();
    }
  });

  it("clearSubjectProgress announces exactly once for a recorded subject, and not at all for an absent one", () => {
    stubLocalStorage();
    try {
      recordUnitComplete("math", "fair-share");
      let events = 0;
      const off = onSubjectProgressChanged(() => {
        events += 1;
      });
      assert.equal(clearSubjectProgress("math"), true);
      assert.equal(events, 1, "the proven clear announces exactly once, after the re-read");
      assert.equal(clearSubjectProgress("math"), true);
      assert.equal(clearSubjectProgress("chemistry"), true);
      off();
      assert.equal(events, 1, "clearing an absent subject announces nothing");
      assert.deepEqual(readSubjectProgress(), {});
    } finally {
      unstubLocalStorage();
    }
  });
});

describe("subject-progress wiring (source pins)", () => {
  const subjectCase = read("./SubjectCase.tsx");
const kitTypes = read("../kit/types.ts");
  const picker = read("./SubjectPicker.tsx");

  it("SubjectCase records the unit on a correct pick in the main phase only", () => {
    assert.ok(
      subjectCase.includes('from "./subject-progress";') &&
        subjectCase.includes("recordUnitComplete,"),
      "the case records through the store's own API",
    );
    assert.ok(
      subjectCase.includes('if (phase === "main") recordUnitComplete(subjectId, item.id);'),
      "the record sits on the main-phase correct-pick beat, keyed by the subject prefix and the item id",
    );
  });

  it("a correct main-phase pick records under subjectId, the registry id each subject passes", () => {
    // The save key is the required subjectId config field, never a
    // test id: renaming a data-testid must not be able to orphan a
    // player's saved progress (Unit B, PR 533).
    assert.ok(kitTypes.includes("subjectId: string;"), "subjectId is a required SubjectCase config field");
    assert.ok(
      subjectCase.includes('if (phase === "main") recordUnitComplete(subjectId, item.id);'),
      "the main-phase record is keyed by subjectId",
    );
    assert.ok(!subjectCase.includes("testIdPrefix"), "no test-id prop survives in SubjectCase");
    assert.ok(
      subjectCase.includes("data-testid={`${subjectId}-case`}"),
      "the rendered test ids derive from subjectId, so they stay byte-identical",
    );
    // Every subject case config binds subjectId to its registry id —
    // the same strings the store already holds for players.
    const callers: Array<[string, string]> = [
      ["../chemistry/case-config.tsx", "chemistry"],
      ["../general-knowledge/case-config.tsx", "general-knowledge"],
      ["../journals/case-config.tsx", "journals"],
      ["../math/case-config.tsx", "math"],
      ["../physics/case-config.tsx", "physics"],
      ["../social-studies/case-config.tsx", "social-studies"],
    ];
    for (const [rel, id] of callers) {
      const src = read(rel);
      assert.ok(src.includes(`subjectId: "${id}"`), `${rel} passes subjectId: "${id}"`);
      assert.ok(!src.includes("testIdPrefix"), `${rel} no longer passes a test-id prefix`);
    }
  });

  it("SubjectCase deals progress-aware: first unsolved on mount, next unsolved on Next puzzle", () => {
    assert.ok(
      subjectCase.includes("firstUnsolvedIndex("),
      "the mount deal skips solved items",
    );
    assert.ok(
      subjectCase.includes("readSubjectProgress()[subjectId] ?? []"),
      "the deal reads this subject's solved ids from the store",
    );
    assert.ok(
      subjectCase.includes("nextCaseOutcome("),
      "Next puzzle goes through the shared next-case decision",
    );
    assert.ok(
      read("./next-case.ts").includes("nextUnsolvedIndex("),
      "the decision advances to the next unsolved item, not the blind cycle",
    );
    assert.ok(
      !subjectCase.includes("useState(0)"),
      "the case no longer deals from the top on every mount",
    );
    assert.ok(
      !subjectCase.includes("(i + 1) % items.length"),
      "the blind cycle is gone from the case",
    );
  });

  it("the picker card carries band progress, a truthful Resume row and an in-flow Start over (Slice 3)", () => {
    assert.ok(picker.includes("data-testid={`subject-progress-${row.id}`}"), "one progress line per card row");
    assert.ok(picker.includes("bandProgress(bandItemIds, subjectProgress[row.id] ?? [])"), "the card derives its band slice through the shared helper");
    assert.ok(picker.includes("`${progress.solvedCount} of ${progress.total} solved`"), "the N of M solved line");
    assert.ok(
      picker.includes("`Resume · Puzzle ${progress.resumeCase}`"),
      "the Resume row names the first unsolved case, from the helper — not the solved count",
    );
    assert.ok(picker.includes('className="wl-resume-of"'), "the of-M tail that drops under 560px");
    assert.ok(picker.includes("data-testid={`subject-start-over-${row.id}`}") || picker.includes("openerTestId={`subject-start-over-${row.id}`}"), "one Start over opener per card row");
    assert.ok(
      picker.includes("clearBandSubjectProgress(row.id, bandItemIds)"),
      "a confirmed Start over clears only this band's ids for this subject",
    );
    assert.ok(picker.includes("hasBandProgress ? ("), "the Start over row renders only while the band has progress — no dead controls");
    assert.ok(!picker.includes("subject-reset-"), "the old overlay Reset pill is gone");
    assert.ok(!picker.includes("absolute right-3 bottom-3"), "no bottom-right overlay placement survives");
    assert.ok(!picker.includes("clearSubjectProgress("), "the whole-subject clear is no longer the card's action");
    assert.ok(
      picker.includes("setResetNotice(`${row.title} started over for Ages ${band}`)"),
      "the outcome is announced, scoped to the band",
    );
    assert.equal(
      picker.split("<AgeBandControl runInProgress={bandChangeRunInProgress} />").length - 1,
      2,
      "two band control renders (hero + PT-2 age prompt), one mounted at a time",
    );
    assert.ok(
      picker.includes("{pendingSubject ? null : ("),
      "the hero control stands down while the age prompt hosts it",
    );
  });

  it("the global Start over sits beside the band control as a pill, and nowhere else on the picker (Slice 3, D6)", () => {
    assert.equal(
      picker.split("<ResetHistoryControl pill onReset={onResetHistory} />").length - 1,
      1,
      "exactly one global Start over render, in its pill dress",
    );
    assert.ok(!picker.includes('className="mt-10 border-t border-line pt-4"'), "the old separated block above the footer is removed");
    const bandAt = picker.indexOf("<AgeBandControl runInProgress={bandChangeRunInProgress} />");
    const resetAt = picker.indexOf("<ResetHistoryControl pill onReset={onResetHistory} />");
    assert.ok(bandAt >= 0 && resetAt > bandAt, "the pill sits beside the band control in the hero row");
  });

  it("no GeoDetective resume and no End game render on the subjects screens (Slice 3, Q3)", () => {
    assert.ok(!picker.includes("resume-case-button"), "the picker header carries no detective resume");
    assert.ok(!picker.includes("onResumeCase"), "the picker no longer takes the detective tap-in");
    assert.ok(!picker.includes("onEndGame"), "the picker no longer takes End game");
    assert.ok(!subjectCase.includes("resume-case-button"), "the case header carries no detective resume");
    assert.ok(!subjectCase.includes("end-game-button"), "the case header carries no End game");
    assert.ok(subjectCase.includes('data-testid="save-and-exit-button"'), "the case header's exit is Save and exit");
    assert.ok(subjectCase.includes('testId="case-back-to-subjects"'), "the case header carries the labelled way back to the cards (PT-2 shared link)");
    assert.ok(subjectCase.includes('openerTestId="case-start-over"'), "the case header carries its band-scoped Start over");
    assert.ok(
      subjectCase.includes("clearBandSubjectProgress("),
      "the in-case Start over clears through the same band helper as the card",
    );
    assert.ok(picker.includes("onSaveAndExit={() => setOpened(null)}"), "Save and exit lands on the picker");
  });
});
