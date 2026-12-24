import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import branchesFixture from "./__fixtures__/github/branches.json" with { type: "json" };
import pullsFixture from "./__fixtures__/github/pulls-by-number.json" with { type: "json" };
import snapshotJson from "./kanban.json" with { type: "json" };
import {
  applyOverlay,
  boardCensus,
  COLUMNS,
  columnForPull,
  deriveBoardItems,
  deriveBugCards,
  extractItemKey,
  extractStoryNums,
  extractSubtaskNums,
  freeToClaim,
  gaugeFraction,
  isBlockedLabel,
  laneCounts,
  laneForItem,
  loadSnapshot,
  standingForPulls,
  storyNumOf,
  storyRollup,
  storySeatTags,
  type Column,
  type DerivedCard,
  type PullInfo,
  type Snapshot,
  type Subtask,
  unledgeredCards,
} from "./kanban-data.ts";
import { PR_NUMBER_MAP, mappedIdsFor } from "./pr-number-map.ts";
import { parseGithubBranches, parseGithubPull } from "./kanban-live.ts";
import { gameAppLinesGauge } from "../../scripts/board/game-app-lines.mjs";

/* The recorded GitHub state (fixtures/github, recorded 2026-11-23)
 * parsed into the slices the overlay reads. */
function fixturePulls(): Map<number, PullInfo> {
  const out = new Map<number, PullInfo>();
  for (const raw of Object.values(pullsFixture.pulls)) {
    const parsed = parseGithubPull(raw);
    assert.ok(parsed, "every recorded pull parses");
    out.set(parsed.number, parsed.info);
  }
  return out;
}

function fixtureBranches(): Set<string> {
  return parseGithubBranches(branchesFixture.branches);
}

function snapshot(): Snapshot {
  return loadSnapshot(snapshotJson);
}

/** Repo root, for checking owns paths against disk (TD-04.4d). */
const REPO_ROOT = fileURLToPath(new URL("../../", import.meta.url));

/**
 * The owns paths that are missing on disk while their card has no
 * ownsNote to explain them. A note excuses only that card's missing
 * paths; an existing path always passes.
 */
function unexplainedOwns(
  cards: readonly { num: string; owns?: readonly string[]; ownsNote?: string | null }[],
  exists: (path: string) => boolean,
): string[] {
  const problems: string[] = [];
  for (const card of cards) {
    const explained = typeof card.ownsNote === "string" && card.ownsNote.trim().length > 0;
    /* Stories are rollups with no owns of their own; only subtasks carry paths. */
    for (const path of card.owns ?? []) {
      if (!exists(path) && !explained) {
        problems.push(`${card.num}: owns "${path}" is not on disk and the card has no ownsNote`);
      }
    }
  }
  return problems;
}

function subtaskByV1Id(snap: Snapshot, v1Id: string): Subtask {
  const found = snap.subtasks.find((s) => s.v1.id === v1Id);
  assert.ok(found, `a subtask with v1.id ${v1Id} exists`);
  return found;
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
    num: "SYN-0",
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

describe("loadSnapshot (schema v2)", () => {
  it("loads the seeded kanban.json with its own story and subtask counts", () => {
    const snap = snapshot();
    assert.equal(snap.stories.length, snapshotJson.stories.length);
    assert.equal(snap.subtasks.length, snapshotJson.subtasks.length);
    assert.equal(new Set(snap.subtasks.map((s) => s.id)).size, snap.subtasks.length);
    // Every filed Done subtask carries at least one closes PR, and
    // every story's stored rollup is the rollup its subtasks prove.
    for (const sub of snap.subtasks) {
      if (sub.col === "Done") {
        assert.ok(
          sub.prs.some((pr) => pr.role === "closes"),
          `${sub.num} is filed Done with no closes PR`,
        );
      }
    }
    const byId = new Map(snap.subtasks.map((sub) => [sub.id, sub]));
    for (const story of snap.stories) {
      assert.deepEqual(story.rollup, storyRollup(story, byId), `${story.num} rollup`);
    }
    assert.deepEqual(
      {
        noRawIo: snap.gaugeInfo.noRawIo.now,
        noUpwardImport: snap.gaugeInfo.noUpwardImport.now,
        shellBan: snap.gaugeInfo.shellBan.now,
      },
      { noRawIo: 0, noUpwardImport: 0, shellBan: 1 },
    );
    assert.equal(snap.gaugeInfo.noRawIo.start, 178);
    assert.equal(snap.gaugeInfo.noUpwardImport.start, 154);
    assert.equal(snap.gaugeInfo.shellBan.start, 15);
  });

  it("throws when a story or subtask row is dropped", () => {
    const fewerStories = structuredClone(snapshotJson);
    fewerStories.stories = fewerStories.stories.slice(1);
    assert.throws(() => loadSnapshot(fewerStories));
    const fewerTasks = structuredClone(snapshotJson);
    fewerTasks.subtasks = fewerTasks.subtasks.slice(1);
    assert.throws(() => loadSnapshot(fewerTasks));
  });

  it("throws on duplicate subtask ids", () => {
    const dup = structuredClone(snapshotJson);
    dup.subtasks[1].id = dup.subtasks[0].id;
    assert.throws(() => loadSnapshot(dup));
  });

  it("throws when a subtask sits in two stories, or in none", () => {
    const twice = structuredClone(snapshotJson);
    twice.stories[1].subtasks.push(twice.stories[0].subtasks[0]);
    assert.throws(() => loadSnapshot(twice));
    const orphan = structuredClone(snapshotJson);
    orphan.stories[0].subtasks = orphan.stories[0].subtasks.slice(1);
    assert.throws(() => loadSnapshot(orphan));
  });

  it("throws when a story or subtask num is missing or empty", () => {
    const missingStory = structuredClone(snapshotJson);
    (missingStory.stories[0] as { num?: string }).num = undefined;
    assert.throws(() => loadSnapshot(missingStory), /num/);
    const emptySub = structuredClone(snapshotJson);
    emptySub.subtasks[0].num = "";
    assert.throws(() => loadSnapshot(emptySub), /num/);
  });

  it("throws on a duplicate num, including a story sharing a subtask's num", () => {
    const dup = structuredClone(snapshotJson);
    dup.subtasks[1].num = dup.subtasks[0].num;
    assert.throws(() => loadSnapshot(dup), /duplicate num/);
    const shared = structuredClone(snapshotJson);
    shared.stories[0].num = shared.subtasks[0].num;
    assert.throws(() => loadSnapshot(shared), /duplicate num/);
  });

  it("gives every story and subtask the assigned planning number", () => {
    const snap = snapshot();
    assert.deepEqual(
      Object.fromEntries(snap.stories.map((s) => [s.id, s.num])),
      {
        "arch-rules": "TD-01",
        "arch-ports": "TD-02",
        "arch-content": "TD-03",
        "arch-imports": "TD-04",
        "arch-shell": "TD-05",
        "arch-split": "TD-06",
        "arch-gates": "TD-07",
        "arch-pages": "TD-09",
        "td-dead-code": "TD-10",
        "td-forms": "TD-11",
        "td-tooling": "TD-12",
        "td-pipeline": "TD-13",
        "td-tests": "TD-14",
        "td-a11y": "TD-15",
        "td-prod-checks": "TD-16",
        "prod-3d": "FW-08",
        "prod-live": "FW-09",
        "prod-grow": "FW-10",
        "arch-guardrails": "TD-17",
        "chrome-reviews": "TD-19",
        "duckduck-reviews": "TD-20",
        "opera-reviews": "TD-18",
        "edge-reviews": "TD-21",
        "edge-builds": "TD-22",
        "chrome-builds": "TD-23",
        "firefox-builds": "TD-24",
        "range-builds": "TD-25",
        "envirothon-scale": "FW-11",
      },
    );
    assert.deepEqual(
      Object.fromEntries(snap.subtasks.map((s) => [s.id, s.num])),
      {
        "arch-rules.amend": "TD-01.1",
        "arch-rules.guardrails": "TD-01.2",
        "arch-ports.audio": "TD-02.1",
        "arch-ports.storage": "TD-02.2",
        "arch-ports.transport": "TD-02.3",
        "arch-ports.sweep-a": "TD-02.4",
        "arch-ports.game-app": "TD-02.5",
        "arch-ports.storyteller-home": "TD-02.6",
        "arch-ports.last-ten": "TD-02.7",
        "arch-content.records": "TD-03.1",
        "arch-imports.batch-a": "TD-04.1",
        "arch-imports.rulings": "TD-04.2",
        "arch-imports.subject-contracts": "TD-04.3",
        "arch-imports.clue-card-down": "TD-04.4a",
        "arch-imports.settings-pieces-down": "TD-04.4b",
        "arch-imports.subject-case-config": "TD-04.4c",
        "arch-imports.imports-hard-zero": "TD-04.4d",
        "arch-imports.pair-host-layer-cycle": "TD-04.5",
        "arch-imports.pair-guard-residuals": "TD-04.6",
        "arch-shell.nav-tests": "TD-05.1",
        "arch-shell.sweep": "TD-05.2",
        "arch-split.map": "TD-06.1",
        "arch-split.size-budget": "TD-06.2",
        "arch-split.modules": "TD-06.3",
        "arch-split.router": "TD-06.4",
        "arch-split.run-storage-out": "TD-06.18a",
        "arch-split.helpers-out": "TD-06.18b",
        "arch-split.screen-character-seam": "TD-06.19a",
        "arch-split.shell-notices-out": "TD-06.19b",
        "arch-split.session-frame-registry": "TD-06.19c",
        "arch-split.home-frame-out": "TD-06.19d",
        "arch-split.boot-hooks": "TD-06.20a",
        "arch-split.run-flow-hook": "TD-06.20b",
        "arch-split.home-actions-hook": "TD-06.20c",
        "arch-split.shell-main-zero": "TD-06.20d",
        "arch-gates.contracts": "TD-07.1",
        "arch-gates.flip": "TD-07.2",
        "arch-pages.retire": "TD-09.1",
        "arch-pages.links": "TD-09.2",
        "td-dead-code.pack-shelf-move": "TD-10.1",
        "td-dead-code.cva": "TD-10.2",
        "td-dead-code.transport-hook": "TD-10.3",
        "td-dead-code.test-stubs": "TD-10.4",
        "td-forms.contact": "TD-11.1",
        "td-forms.board": "TD-11.2",
        "td-tooling.storybook-types": "TD-12.1",
        "td-tooling.validators-zod": "TD-12.2",
        "td-pipeline.repo-weight": "TD-13.1",
        "td-pipeline.pages-failing": "TD-13.2",
        "td-tests.detective-flake": "TD-14.1",
        "td-tests.known-failures": "TD-14.2",
        "td-a11y.lose-reveal": "TD-15.1",
        "td-prod-checks.private-mode": "TD-16.1",
        "td-prod-checks.crash-redeploy": "TD-16.2",
        "prod-3d.globe": "FW-08.1",
        "prod-3d.clue-films": "FW-08.2",
        "prod-live.walk-fixes": "FW-09.1",
        "prod-live.open-issues": "FW-09.2",
        "prod-live.geodetective-pointing": "FW-09.3",
        "prod-live.section-back-and-end": "FW-09.4",
        "prod-live.geography-under-map-games": "FW-09.5",
        "prod-live.overlay-rule": "FW-09.6",
        "prod-live.pt2-tidy-up": "FW-09.7",
        "prod-live.bench-cups": "FW-09.8",
        "prod-live.nav-mega-menu": "FW-09.9",
        "prod-live.extra-clue-after-hard-cases": "FW-09.11",
        "prod-live.pity-narrow-the-field": "FW-09.22",
        "prod-live.detective-live-e2e-fixes": "FW-09.12",
        "prod-live.blackbox-nav-shell": "FW-09.13",
        "prod-live.nav-every-screen": "FW-09.14",
        "prod-live.ring-label-world-clamp": "FW-09.15",
        "prod-live.pair-drawings-and-endings": "FW-09.10",
        "prod-live.nav-dropdown-cure": "FW-09.16",
        "prod-live.nav-journal-about-scroll": "FW-09.17",
        "prod-live.detective-resumed-case-signal": "FW-09.18",
        "prod-live.skip-tour-rules-truth": "FW-09.19",
        "prod-live.scout-minzoom-crash": "FW-09.20",
        "prod-live.pwa-update-pill-discovery": "FW-09.21",
        "prod-live.pwa-pill-visible-on-home": "FW-09.23",
        "opera-reviews.review-742": "TD-18.1",
        "opera-reviews.review-744": "TD-18.2",
        "opera-reviews.review-745": "TD-18.3",
        "opera-reviews.review-746": "TD-18.4",
        "opera-reviews.review-747": "TD-18.5",
        "opera-reviews.review-748": "TD-18.6",
        "edge-reviews.review-741": "TD-21.1",
        "prod-grow.pennant": "FW-10.1",
        "prod-grow.science-review": "FW-10.2",
        "prod-grow.adult-band": "FW-10.3",
        "arch-guardrails.wiring-only": "TD-17.1",
        "arch-guardrails.subjects-entry": "TD-17.2a",
        "arch-guardrails.map-entry": "TD-17.2b",
        "arch-guardrails.maths-entry": "TD-17.2c",
        "arch-guardrails.age-profile-entry": "TD-17.2d",
        "arch-guardrails.detective-loop-entry": "TD-17.2e",
        "prod-grow.mental-math": "FW-10.4",
        "prod-grow.progress-dashboard": "FW-10.5",
        "prod-grow.journals-clue-scenes": "FW-10.6",
        "prod-grow.soil-lab": "FW-10.7",
        "prod-grow.forest-cruiser": "FW-10.8",
        "prod-grow.field-maps": "FW-10.9",
        "prod-grow.water-watershed": "FW-10.10",
        "prod-grow.wildlife": "FW-10.11",
        "prod-grow.map-games": "FW-10.12",
        "prod-grow.flags": "FW-10.13",
        "prod-grow.pick-flag": "FW-10.14",
        "chrome-reviews.review-749": "TD-19.1",
        "chrome-reviews.review-751": "TD-19.2",
        "chrome-reviews.review-741": "TD-19.3",
        "duckduck-reviews.review-741": "TD-20.1",
        "edge-builds.claim-751": "TD-22.1",
        "edge-builds.build-board": "TD-22.2",
        "edge-builds.seat-registry": "TD-22.3",
        "edge-builds.project-board": "TD-22.4",
        "chrome-builds.board-done-sync-2026-12-19": "TD-23.1",
        "firefox-builds.claim-741": "TD-24.1",
        "firefox-builds.claim-775": "TD-24.2",
        "firefox-builds.claim-913": "TD-24.3",
        "firefox-builds.claim-bench-behind": "TD-24.4",
        "range-builds.claim-05-range": "TD-25.1",
        "envirothon-scale.prompt-01-soil": "FW-11.1",
        "envirothon-scale.prompt-02-water": "FW-11.2",
        "envirothon-scale.prompt-03-forest": "FW-11.3",
        "envirothon-scale.prompt-04-wildlife": "FW-11.4",
        "envirothon-scale.prompt-05-range": "FW-11.5",
        "envirothon-scale.prompt-06-current-oral": "FW-11.6",
        "envirothon-scale.prompt-07-integration": "FW-11.7",
        "firefox-builds.claim-pair-dialogue-clips": "TD-24.5",
      },
    );
    const nums = [...snap.stories, ...snap.subtasks].map((item) => item.num);
    assert.equal(new Set(nums).size, nums.length);
    const navCure = snap.subtasks.find((s) => s.id === "prod-live.nav-dropdown-cure");
    assert.equal(navCure?.owner, "chrome");
    assert.equal(navCure?.col, "Done"); // #759 merged 2026-12-18
    assert.deepEqual(
      navCure?.prs.map((pr) => [pr.number, pr.role]),
      [[759, "closes"]],
    );
    const clips = snap.subtasks.find(
      (s) => s.id === "firefox-builds.claim-pair-dialogue-clips",
    );
    assert.equal(clips?.owner, "firefox");
    assert.deepEqual(
      clips?.prs.map((pr) => [pr.number, pr.role]),
      [[963, "closes"]],
    );
    const claim = snap.subtasks.find((s) => s.id === "edge-builds.claim-751");
    assert.equal(claim?.owner, "edge");
    assert.equal(claim?.col, "Done"); // #751 merged 2026-12-18
    assert.deepEqual(
      claim?.prs.map((pr) => [pr.number, pr.role]),
      [
        [751, "closes"],
        [757, "ref"],
      ],
    );
  });

  it("throws when a dependsOn id does not exist", () => {
    const bad = structuredClone(snapshotJson);
    bad.subtasks[0].dependsOn = ["no.such.task"];
    assert.throws(() => loadSnapshot(bad));
  });
});

describe("applyOverlay on the recorded fixtures", () => {
  it("overlay keeps every subtask accounted for, Done only on merged evidence", () => {
    const snap = snapshot();
    const pulls = fixturePulls();
    const out = applyOverlay(snap.subtasks, pulls, fixtureBranches());
    // Column counts sum to the subtask total, per lane and overall.
    const counts: Record<string, Record<Column, number>> = {};
    for (const sub of out) {
      counts[sub.lane] ??= { Backlog: 0, Blocked: 0, "In progress": 0, "In review": 0, Done: 0 };
      counts[sub.lane][sub.col] += 1;
    }
    for (const lane of Object.keys(counts)) {
      const laneTotal = Object.values(counts[lane]).reduce((a, b) => a + b, 0);
      assert.equal(laneTotal, snap.subtasks.filter((sub) => sub.lane === lane).length, lane);
    }
    assert.equal(out.length, snap.subtasks.length);
    // Nothing reads Done without a merged closes PR in the window:
    // a filed Done the fixtures cannot prove falls back, never stands.
    for (const sub of out) {
      if (sub.col !== "Done") continue;
      const closes = sub.prs.filter((pr) => pr.role === "closes");
      assert.ok(
        closes.length > 0 && closes.every((pr) => pulls.get(pr.number)?.merged),
        `${sub.num} Done without merged closes evidence`,
      );
    }
    // The recorded window still moves the rows it always moved:
    // PR 571 is an open draft there, and the TD-04.4 closes PR
    // #642 is absent, so those filed-Done rows fall back.
    const byId = new Map(out.map((sub) => [sub.id, sub]));
    assert.equal(byId.get("arch-ports.game-app")?.col, "In progress");
    for (const id of [
      "arch-imports.clue-card-down",
      "arch-imports.settings-pieces-down",
      "arch-imports.subject-case-config",
    ]) {
      assert.equal(byId.get(id)?.col, "Backlog", id);
      assert.equal(byId.get(id)?.note, "not verified live", id);
    }
  });

  it("keeps the 7 FINDINGS §1 subtasks in their snapshot columns (their PRs are ref, not closes)", () => {
    const snap = snapshot();
    const out = new Map(
      applyOverlay(snap.subtasks, fixturePulls(), fixtureBranches()).map((s) => [s.id, s]),
    );
    // [v1 id, filed column, live column on the recorded window]:
    // rows filed Done since the fixtures were recorded fall back
    // to Backlog there — the window cannot prove them.
    const cases: [string, Column, Column?][] = [
      ["573-follow-ups-move-pack-shelf-data-to-src-lib-delete-9-re-export-shims", "Blocked"],
      ["remove-unused-use-transport-ts", "Done", "Backlog"],
      ["add-storybook-react-devdependency", "Done", "Backlog"],
      ["storage-slice-prove-private-mode-on-a-real-device", "Backlog"],
      ["crash-worker-redeploy-then-run-smoke", "Blocked"],
      ["repo-weight-screenshots-in-docs-motion-verify", "Backlog"],
      ["landmark-globe-360-spin-zoom-touch-slow-loop", "Backlog"],
    ];
    for (const [v1Id, col, liveCol] of cases) {
      const before = subtaskByV1Id(snap, v1Id);
      assert.equal(before.col, col, `${v1Id} snapshot column`);
      assert.equal(out.get(before.id)?.col, liveCol ?? col, `${v1Id} keeps its column live`);
    }
  });

  it("live evidence wins both ways: PR 571 is an open draft in the fixtures, so its filed-Done subtask is In progress (TD-08.7)", () => {
    const snap = snapshot();
    const task = snap.subtasks.find((s) => s.id === "arch-ports.game-app");
    assert.ok(task);
    assert.equal(task.col, "Done");
    const [out] = applyOverlay([task], fixturePulls(), fixtureBranches());
    assert.equal(out.col, "In progress");
  });

  it("a closed-unmerged closes PR moves its subtask to Backlog and adds the note (TD-08.7)", () => {
    const task = makeSubtask({
      col: "In review",
      prs: [{ number: 571, role: "closes", href: "https://example.test/pull/571" }],
    });
    const [out] = applyOverlay(
      [task],
      pullsOf([571, { state: "closed", merged: false }]),
      new Set(),
    );
    assert.equal(out.col, "Backlog");
    assert.equal(out.note, "closed unmerged");
  });

  it("moves forward when the live column ranks higher", () => {
    const draft = makeSubtask({
      prs: [{ number: 10, role: "closes", href: "https://example.test/pull/10" }],
    });
    const [a] = applyOverlay([draft], pullsOf([10, { state: "open", draft: true }]), new Set());
    assert.equal(a.col, "In progress");
    const [b] = applyOverlay([draft], pullsOf([10, { state: "open", draft: false }]), new Set());
    assert.equal(b.col, "In review");
    const [c] = applyOverlay(
      [draft],
      pullsOf([10, { state: "closed", merged: true }]),
      new Set(),
    );
    assert.equal(c.col, "Done");
  });

  it("needs every closes PR merged for Done", () => {
    const task = makeSubtask({
      prs: [
        { number: 10, role: "closes", href: "https://example.test/pull/10" },
        { number: 11, role: "closes", href: "https://example.test/pull/11" },
      ],
    });
    const [out] = applyOverlay(
      [task],
      pullsOf([10, { state: "closed", merged: true }], [11, { state: "open", draft: true }]),
      new Set(),
    );
    assert.equal(out.col, "In progress");
  });

  it("never reads ref PRs or ref branches", () => {
    const task = makeSubtask({
      prs: [{ number: 10, role: "ref", href: "https://example.test/pull/10" }],
      branches: [
        { name: "mockup/parked", role: "ref", match: "exact", href: "https://example.test/x" },
      ],
    });
    const [out] = applyOverlay(
      [task],
      pullsOf([10, { state: "closed", merged: true }]),
      new Set(["mockup/parked"]),
    );
    assert.equal(out.col, "Backlog");
    assert.equal(out.note, undefined);
  });

  it("work branches: exact and prefix matches give In progress, and live evidence wins both ways (TD-08.7)", () => {
    const exact = makeSubtask({
      branches: [{ name: "feat/work", role: "work", match: "exact", href: null }],
    });
    const [a] = applyOverlay([exact], new Map(), new Set(["feat/work"]));
    assert.equal(a.col, "In progress");
    const prefix = makeSubtask({
      branches: [{ name: "phase2/", role: "work", match: "prefix", href: null }],
    });
    const [b] = applyOverlay([prefix], new Map(), new Set(["phase2/shell-sweep"]));
    assert.equal(b.col, "In progress");
    const reviewing = makeSubtask({
      col: "In review",
      branches: [{ name: "feat/work", role: "work", match: "exact", href: null }],
    });
    const [c] = applyOverlay([reviewing], new Map(), new Set(["feat/work"]));
    assert.equal(c.col, "In progress");
  });

  it("does not mutate the input subtasks", () => {
    const task = makeSubtask({
      prs: [{ number: 10, role: "closes", href: "https://example.test/pull/10" }],
    });
    applyOverlay([task], pullsOf([10, { state: "closed", merged: true }]), new Set());
    assert.equal(task.col, "Backlog");
  });
});

describe("applyOverlay without live evidence (TD-08.7)", () => {
  it("a filed Done with no evidence falls back to Backlog, marked not verified live", () => {
    const [out] = applyOverlay(
      [makeSubtask({ col: "Done" })],
      new Map(),
      new Set(),
    );
    assert.equal(out.col, "Backlog");
    assert.equal(out.note, "not verified live");
  });

  it("a filed In review or In progress with no evidence falls back the same way", () => {
    for (const col of ["In review", "In progress"] as const) {
      const [out] = applyOverlay([makeSubtask({ col })], new Map(), new Set());
      assert.equal(out.col, "Backlog");
      assert.equal(out.note, "not verified live");
    }
  });

  it("a filed Backlog or Blocked with no evidence stands, with no note", () => {
    for (const col of ["Backlog", "Blocked"] as const) {
      const [out] = applyOverlay([makeSubtask({ col })], new Map(), new Set());
      assert.equal(out.col, col);
      assert.equal(out.note, undefined);
    }
  });

  it("evidence beats the fallback: a merged PR still means Done", () => {
    const [out] = applyOverlay(
      [makeSubtask({ col: "Done", prs: [{ number: 10, role: "closes", href: "https://example.test/pull/10" }] })],
      pullsOf([10, { state: "closed", merged: true }]),
      new Set(),
    );
    assert.equal(out.col, "Done");
    assert.equal(out.note, undefined);
  });
});

describe("unledgeredCards (TD-08.7)", () => {
  const card = (id: string, num: string | null): DerivedCard => ({
    id,
    num,
    title: id,
    col: "Backlog",
    lane: "product",
    prs: [],
    seatTags: [],
    unnumbered: num === null,
  });

  it("folds a card whose id matches a ledger subtask num, keeps the rest", () => {
    const subtasks = [makeSubtask({ num: "TD-08.4" }), makeSubtask({ num: "TD-01.1" })];
    const cards = unledgeredCards(
      [card("TD-08.4", "TD-08.4"), card("FW-99.9", "FW-99.9"), card("unnumbered:pr:1", null)],
      subtasks,
    );
    assert.deepEqual(
      cards.map((c) => c.id),
      ["FW-99.9", "unnumbered:pr:1"],
    );
  });

  it("a card keyed by a ledger story num stays as an extra", () => {
    const subtasks = [makeSubtask({ num: "TD-08.4" })];
    const cards = unledgeredCards([card("TD-08", "TD-08")], subtasks);
    assert.equal(cards.length, 1);
  });
});

describe("extractSubtaskNums", () => {
  it("keeps TD-01.1 distinct from TD-01.10 and ignores a story-only id", () => {
    assert.deepEqual(extractSubtaskNums("TD-01.1"), ["TD-01.1"]);
    assert.deepEqual(extractSubtaskNums("TD-01.10"), ["TD-01.10"]);
    assert.deepEqual(extractSubtaskNums("see TD-01.1 next to TD-01.10"), ["TD-01.1", "TD-01.10"]);
    assert.deepEqual(extractSubtaskNums("TD-08"), []);
    assert.deepEqual(extractSubtaskNums("story TD-08 then TD-08.1"), ["TD-08.1"]);
    assert.deepEqual(extractSubtaskNums("xTD-01.1"), []);
    assert.deepEqual(extractSubtaskNums("td-09.1 and TD-09.1 again"), ["TD-09.1"]);
    assert.deepEqual(extractSubtaskNums("fw-08.1"), ["FW-08.1"]);
  });

  it("reads a letter-suffixed sub-id (TD-08.8) without loosening the boundary", () => {
    assert.deepEqual(extractSubtaskNums("refactor (TD-06.18a)"), ["TD-06.18A"]);
    assert.deepEqual(extractSubtaskNums("TD-04.4a and td-04.4d"), ["TD-04.4A", "TD-04.4D"]);
    // The suffix is one letter: a second letter ends the id, so no hit.
    assert.deepEqual(extractSubtaskNums("TD-04.4ab"), []);
    // TD-01.1 is still not a hit inside TD-01.10.
    assert.deepEqual(extractSubtaskNums("TD-01.10"), ["TD-01.10"]);
  });
});

describe("applyOverlay numbered pulls and branches", () => {
  it("matches a branch or pull title case-insensitively, and not a ref", () => {
    const task = makeSubtask({ num: "TD-09.1", col: "Backlog" });
    const [byBranch] = applyOverlay([task], new Map(), new Set(["Chore/td-09.1-Retire-pages"]));
    assert.equal(byBranch.col, "In progress");

    const [byTitle] = applyOverlay(
      [task],
      pullsOf([577, { title: "chore(td-09.1): retire pages", headRef: "chore/other" }]),
      new Set(),
    );
    assert.equal(byTitle.col, "In review");

    const refd = makeSubtask({
      num: "TD-09.1",
      prs: [{ number: 577, role: "ref", href: "https://example.test/pull/577" }],
      branches: [
        { name: "chore/td-09.1-retire-pages", role: "ref", match: "exact", href: null },
      ],
    });
    const [kept] = applyOverlay(
      [refd],
      pullsOf([
        577,
        { state: "closed", merged: true, title: "TD-09.1", headRef: "chore/td-09.1-retire-pages" },
      ]),
      new Set(["chore/td-09.1-retire-pages"]),
    );
    assert.equal(kept.col, "Backlog");
    assert.equal(kept.note, undefined);
    assert.equal(kept.prs.length, 1);
    assert.equal(kept.seatTags, undefined);
  });

  it("does not treat TD-01.10 as TD-01.1, or a story id as a subtask", () => {
    const narrow = makeSubtask({ num: "TD-01.1" });
    const [out] = applyOverlay(
      [narrow],
      pullsOf([4, { title: "fix TD-01.10 only", headRef: "chore/td-01.10-more" }]),
      new Set(["chore/td-01.10-more", "feat/td-08-story"]),
    );
    assert.equal(out.col, "Backlog");
    const [hit] = applyOverlay([narrow], new Map(), new Set(["chore/td-01.1-exact"]));
    assert.equal(hit.col, "In progress");
  });

  it("maps an auto pull: draft, ready, merged, and closed unmerged", () => {
    const task = makeSubtask({ num: "TD-10.2" });
    const draft = pullsOf([
      1,
      { state: "open", draft: true, title: "wip", headRef: "chore/td-10.2-remove-cva" },
    ]);
    assert.equal(applyOverlay([task], draft, new Set())[0].col, "In progress");
    const ready = pullsOf([
      1,
      { state: "open", draft: false, title: "TD-10.2 remove cva" },
    ]);
    assert.equal(applyOverlay([task], ready, new Set())[0].col, "In review");
    const merged = pullsOf([
      1,
      { state: "closed", merged: true, headRef: "chore/td-10.2-remove-cva" },
    ]);
    assert.equal(applyOverlay([task], merged, new Set())[0].col, "Done");
    const closed = pullsOf([
      1,
      { state: "closed", merged: false, title: "abandoned TD-10.2" },
    ]);
    const [noted] = applyOverlay([task], closed, new Set());
    assert.equal(noted.col, "Backlog");
    assert.equal(noted.note, "closed unmerged");
  });

  it("live evidence wins both ways when the auto signal ranks lower (TD-08.7)", () => {
    const reviewing = makeSubtask({
      num: "FW-08.1",
      col: "In review",
    });
    const [out] = applyOverlay(
      [reviewing],
      pullsOf([3, { state: "open", draft: true, headRef: "feat/fw-08.1-globe" }]),
      new Set(["feat/fw-08.1-globe"]),
    );
    assert.equal(out.col, "In progress");
    assert.equal(out.note, undefined);
  });

  it("appends the auto pull link without mutating the input", () => {
    const task = makeSubtask({
      num: "TD-09.1",
      prs: [{ number: 10, role: "closes", href: "https://example.test/pull/10" }],
    });
    const [out] = applyOverlay(
      [task],
      pullsOf(
        [10, { state: "open", draft: true, labels: ["C:Firefox"] }],
        [577, { state: "open", draft: false, title: "TD-09.1 retire", labels: ["C:Opera", "docs"] }],
      ),
      new Set(),
    );
    assert.equal(task.col, "Backlog");
    assert.equal(task.prs.length, 1);
    assert.equal(task.seatTags, undefined);
    assert.equal(out.col, "In review");
    assert.equal(out.prs.length, 2);
    assert.deepEqual(out.prs[1], {
      number: 577,
      role: "closes",
      href: "https://github.com/veeresh-bikkaneti/Meridian/pull/577",
    });
    assert.deepEqual(out.seatTags, ["C:Firefox", "C:Opera"]);
  });

  it("dedupes C: seat tags and ignores labels that are not a seat", () => {
    const task = makeSubtask({ num: "TD-10.3" });
    const [out] = applyOverlay(
      [task],
      pullsOf(
        [
          2,
          {
            state: "open",
            draft: true,
            headRef: "chore/td-10.3-drop-use-get-json",
            labels: ["C:Opera", "C:Edge", "area"],
          },
        ],
        [
          3,
          {
            state: "open",
            draft: false,
            title: "also TD-10.3",
            labels: ["C:Opera", "C:Beta"],
          },
        ],
      ),
      new Set(),
    );
    assert.deepEqual(out.seatTags, ["C:Opera", "C:Edge", "C:Beta"]);
    assert.equal(out.col, "In review");
  });

  it("does not match a num that appears only outside the title and head ref", () => {
    const task = makeSubtask({ num: "TD-09.1" });
    const [out] = applyOverlay(
      [task],
      pullsOf([
        8,
        { title: "unrelated cleanup", headRef: "chore/pages", labels: ["TD-09.1", "C:DuckDuck"] },
      ]),
      new Set(),
    );
    assert.equal(out.col, "Backlog");
    assert.equal(out.seatTags, undefined);
    assert.equal(out.prs.length, 0);
  });
});

describe("storySeatTags", () => {
  it("rolls distinct C: tags up in first-seen order", () => {
    assert.deepEqual(
      storySeatTags([
        { seatTags: ["C:Opera", "C:Edge"] },
        { seatTags: ["C:Opera", "C:Beta"] },
        {},
        { seatTags: ["notes", "C:DuckDuck"] },
      ]),
      ["C:Opera", "C:Edge", "C:Beta", "C:DuckDuck"],
    );
  });
});

describe("storyRollup", () => {
  it("matches the snapshot rollup for every story, and the lane counts", () => {
    const snap = snapshot();
    const byId = new Map(snap.subtasks.map((s) => [s.id, s]));
    const counts: Record<string, Record<Column, number>> = {};
    for (const story of snap.stories) {
      const roll = storyRollup(story, byId);
      assert.equal(roll.col, story.rollup.col, story.id);
      assert.equal(roll.done, story.rollup.done, story.id);
      assert.equal(roll.total, story.rollup.total, story.id);
      counts[story.lane] ??= { Backlog: 0, Blocked: 0, "In progress": 0, "In review": 0, Done: 0 };
      counts[story.lane][roll.col] += 1;
    }
    // Lane story counts partition the story total, computed from
    // the snapshot itself rather than pinned literals.
    for (const lane of Object.keys(counts)) {
      const laneTotal = Object.values(counts[lane]).reduce((a, b) => a + b, 0);
      assert.equal(laneTotal, snap.stories.filter((story) => story.lane === lane).length, lane);
    }
  });

  it("applies the rule order on synthetic columns", () => {
    const story = { id: "s", subtasks: ["a", "b"] } as Parameters<typeof storyRollup>[0];
    const mk = (cols: Column[]) =>
      new Map(
        ["a", "b"].map((id, i) => [id, makeSubtask({ id, col: cols[i] })] as const),
      );
    assert.equal(storyRollup(story, mk(["Done", "Done"])).col, "Done");
    assert.equal(storyRollup(story, mk(["Done", "In review"])).col, "In review");
    assert.equal(storyRollup(story, mk(["Done", "Backlog"])).col, "In progress");
    assert.equal(storyRollup(story, mk(["In review", "In progress"])).col, "In progress");
    assert.equal(storyRollup({ id: "s", subtasks: [] } as Parameters<typeof storyRollup>[0], mk([])).col, "Backlog");
    assert.equal(storyRollup(story, mk(["Blocked", "In progress"])).col, "In progress");
    assert.equal(storyRollup(story, mk(["Blocked", "Backlog"])).col, "Backlog");
    assert.equal(storyRollup(story, mk(["Blocked", "Blocked"])).col, "Blocked");
  });
});

describe("freeToClaim", () => {
  it("returns exactly the free subtasks the snapshot rule proves", () => {
    const snap = snapshot();
    const free = freeToClaim(snap.subtasks, snap.hotFiles);
    // Recompute the rule from the data: Backlog, every dependency
    // Done, no owned path overlapping a busy subtask's owns.
    const byId = new Map(snap.subtasks.map((sub) => [sub.id, sub]));
    const hot = new Set(snap.hotFiles);
    const busyOwns = snap.subtasks
      .filter((sub) => sub.col === "In progress" || sub.col === "In review")
      .flatMap((sub) => sub.owns.filter((path) => !hot.has(path)));
    const overlaps = (a: string, b: string) =>
      a === b || b.startsWith(`${a.replace(/\/$/, "")}/`) || a.startsWith(`${b.replace(/\/$/, "")}/`);
    const expected = snap.subtasks.filter(
      (sub) =>
        sub.col === "Backlog" &&
        sub.dependsOn.every((id) => byId.get(id)?.col === "Done") &&
        !sub.owns
          .filter((path) => !hot.has(path))
          .some((path) => busyOwns.some((busy) => overlaps(path, busy))),
    );
    assert.deepEqual(
      free.map((sub) => sub.id).sort(),
      expected.map((sub) => sub.id).sort(),
    );
    assert.ok(free.length > 0);
    // A Backlog subtask waiting on unfinished dependencies is out.
    const waiting = snap.subtasks.find(
      (sub) =>
        sub.col === "Backlog" &&
        sub.dependsOn.some((id) => byId.get(id)?.col !== "Done"),
    );
    if (waiting) assert.ok(!free.some((sub) => sub.id === waiting.id));
  });

  it("no two free subtasks overlap in owns once hotFiles are excluded", () => {
    const snap = snapshot();
    const free = freeToClaim(snap.subtasks, snap.hotFiles);
    const hot = new Set(snap.hotFiles);
    const overlap = (a: string, b: string) => {
      if (a === b) return true;
      const [x, y] = a.length < b.length ? [a, b] : [b, a];
      return y.startsWith(`${x.replace(/\/$/, "")}/`);
    };
    for (let i = 0; i < free.length; i++) {
      for (let j = i + 1; j < free.length; j++) {
        for (const p of free[i].owns.filter((o) => !hot.has(o))) {
          for (const q of free[j].owns.filter((o) => !hot.has(o))) {
            assert.ok(!overlap(p, q), `${free[i].id} and ${free[j].id} overlap on ${p} / ${q}`);
          }
        }
      }
    }
  });

  it("excludes owns that overlap an In review subtask's owns, not just In progress", () => {
    const a = makeSubtask({ id: "s.a", owns: ["src/components/game-app.tsx"] });
    const reviewing = makeSubtask({
      id: "s.b",
      col: "In review",
      owns: ["src/components/"],
    });
    assert.deepEqual(freeToClaim([a, reviewing], []).map((s) => s.id), []);
  });

  it("ignores hotFiles on both sides of the overlap check", () => {
    const a = makeSubtask({ id: "s.a", owns: ["package.json", "src/lib/"] });
    const busy = makeSubtask({ id: "s.b", col: "In progress", owns: ["package.json"] });
    assert.deepEqual(
      freeToClaim([a, busy], ["package.json"]).map((s) => s.id),
      ["s.a"],
    );
  });

  it("does not treat a same-prefix sibling as overlap (slash boundary)", () => {
    const a = makeSubtask({ id: "s.a", owns: ["src/components2/x.ts"] });
    const busy = makeSubtask({ id: "s.b", col: "In progress", owns: ["src/components"] });
    assert.deepEqual(freeToClaim([a, busy], []).map((s) => s.id), ["s.a"]);
  });

  it("excludes a subtask whose dependency is not Done", () => {
    const dep = makeSubtask({ id: "s.dep", col: "Blocked" });
    const a = makeSubtask({ id: "s.a", dependsOn: ["s.dep"] });
    assert.deepEqual(freeToClaim([a, dep], []), []);
  });
});

describe("laneCounts", () => {
  it("totals subtasks per lane on the real seed", () => {
    const snap = snapshot();
    const counts = laneCounts(snap.subtasks);
    for (const lane of ["tech-debt", "architecture", "product"] as const) {
      assert.equal(counts[lane], snap.subtasks.filter((sub) => sub.lane === lane).length, lane);
    }
    assert.equal(
      counts["tech-debt"] + counts.architecture + counts.product,
      snap.subtasks.length,
    );
  });
});

describe("COLUMNS", () => {
  it("is the five board columns in order", () => {
    assert.deepEqual(COLUMNS, ["Backlog", "Blocked", "In progress", "In review", "Done"]);
  });
});

describe("deriveBoardItems", () => {
  const pull = (info: Partial<PullInfo>): PullInfo => ({
    state: "open",
    draft: false,
    merged: false,
    ...info,
  });

  it("reads an item key from the title, else head.ref, else the branch", () => {
    assert.equal(extractItemKey("ship TD-08.4 tonight"), "TD-08.4");
    assert.equal(extractItemKey("story TD-08 only"), "TD-08");
    assert.deepEqual(extractStoryNums("TD-08.4 only"), []);
    assert.equal(extractItemKey("feat/fw-11.1-lighthouse"), "FW-11.1");
    assert.equal(extractItemKey("no number here"), null);
  });

  it("places each pull by the first matching column rule", () => {
    assert.equal(isBlockedLabel("C:blocked"), true);
    assert.equal(isBlockedLabel("blocked"), true);
    assert.equal(isBlockedLabel("C:Opera"), false);
    assert.deepEqual(columnForPull(pull({ labels: ["C:blocked"], merged: true })), {
      col: "Blocked",
    });
    assert.deepEqual(columnForPull(pull({ state: "closed", merged: true })), { col: "Done" });
    assert.deepEqual(columnForPull(pull({ state: "open", draft: false })), { col: "In review" });
    assert.deepEqual(columnForPull(pull({ state: "open", draft: true })), { col: "In progress" });
    assert.deepEqual(columnForPull(pull({ state: "closed", merged: false })), {
      col: "Backlog",
      note: "closed unmerged",
    });
  });

  it("resolves several pulls on one item by the whole-set rule (TD-08.7)", () => {
    const pulls = new Map<number, PullInfo>([
      [40, pull({ title: "draft TD-11.1", draft: true, state: "open" })],
      [41, pull({ title: "review TD-11.1", draft: false, state: "open", labels: ["C:Atlas"] })],
      [42, pull({ title: "closed TD-12.2", state: "closed", merged: false })],
      [43, pull({ title: "blocked TD-12.2", state: "closed", labels: ["C:blocked"] })],
      [44, pull({ title: "merged TD-09.1", state: "closed", merged: true })],
      [45, pull({ title: "still open TD-09.1", state: "open", draft: false })],
    ]);
    const cards = deriveBoardItems(pulls, new Set());
    const byNum = new Map(cards.map((card) => [card.num, card]));
    assert.equal(byNum.get("TD-11.1")?.col, "In review");
    assert.deepEqual(byNum.get("TD-11.1")?.prs.map((pr) => pr.number), [40, 41]);
    assert.equal(byNum.get("TD-11.1")?.title, "draft TD-11.1");
    assert.deepEqual(byNum.get("TD-11.1")?.seatTags, ["C:Atlas"]);
    assert.equal(byNum.get("TD-12.2")?.col, "Blocked");
    // TD-08.7 changed this: a merged pull plus an open pull is
    // In review, not Done — the old most-advanced rule let one
    // merged pull declare the card finished.
    assert.equal(byNum.get("TD-09.1")?.col, "In review");
    assert.deepEqual(byNum.get("TD-09.1")?.prs.map((pr) => pr.number), [44, 45]);
  });

  it("keeps unnumbered pulls and branches in the Unnumbered group", () => {
    const pulls = new Map<number, PullInfo>([
      [7, pull({ title: "scratch cleanup", headRef: "wip/scratch" })],
    ]);
    const cards = deriveBoardItems(pulls, new Set(["wip/scratch", "notes/loose"]));
    const unnumbered = cards.filter((card) => card.unnumbered);
    assert.equal(unnumbered.length, 2);
    assert.ok(unnumbered.some((card) => card.title === "scratch cleanup" && card.prs[0]?.number === 7));
    assert.ok(unnumbered.some((card) => card.title === "notes/loose" && card.col === "In progress"));
    assert.equal(cards.some((card) => card.title === "wip/scratch" && card.prs.length === 0), false);
  });

  it("counts a numbered branch with no pull as In progress", () => {
    const cards = deriveBoardItems(
      new Map(),
      new Set(["chore/td-08.4-kanban-github-derived"]),
      snapshot(),
    );
    assert.equal(cards.length, 1);
    assert.equal(cards[0]?.num, "TD-08.4");
    assert.equal(cards[0]?.col, "In progress");
    // TD-08 is not a ledger story, so TD-08.4 keeps the heuristic.
    assert.equal(cards[0]?.lane, "tech-debt");
    assert.equal(cards[0]?.title, "chore/td-08.4-kanban-github-derived");
  });

  it("uses the ledger lane, else the parent story, else the heuristic", () => {
    const snap = snapshot();
    // TD-04.2 is architecture in the ledger, even when the text says phase.
    assert.equal(laneForItem("TD-04.2", ["phase1/rules"], snap), "architecture");
    // TD-06.6 is not a ledger row; it inherits architecture from TD-06.
    assert.equal(laneForItem("TD-06.6", ["phase2/td-06.6-age-host"], snap), "architecture");
    // No parent story: TD-08.1 stays tech-debt. TD-10.5 inherits TD-10.
    assert.equal(laneForItem("TD-08.1", [], snap), "tech-debt");
    assert.equal(laneForItem("TD-10.5", [], snap), "tech-debt");
    assert.equal(laneForItem("FW-11.1", ["feat/fw-11.1-lighthouse"], snap), "product");
    assert.equal(laneForItem(null, ["arch-pages"], snap), "architecture");
    assert.equal(laneForItem(null, ["phase2/shell-sweep"], snap), "architecture");
    // Without a snapshot the heuristic is unchanged: TD beats phase text.
    assert.equal(laneForItem("TD-04.2", ["phase1/rules"]), "tech-debt");
    const cards = deriveBoardItems(
      new Map([
        [1, pull({ title: "Phase 2 shell", headRef: "phase2/shell-sweep" })],
        [2, pull({ title: "FW-99.9 not in the ledger" })],
        [3, pull({ title: "TD-06.6 age-profile host", headRef: "phase2/td-06.6-age-host" })],
      ]),
      new Set(),
      snap,
    );
    assert.equal(cards.find((card) => card.unnumbered)?.lane, "architecture");
    assert.equal(cards.find((card) => card.num === "FW-99.9")?.lane, "product");
    assert.equal(cards.find((card) => card.num === "TD-06.6")?.lane, "architecture");
    assert.equal(cards.find((card) => card.num === "FW-99.9")?.col, "In review");
  });

  it("marks a closed unmerged pull and does not invent ledger rows", () => {
    const cards = deriveBoardItems(
      new Map([[9, pull({ title: "drop TD-16.1", state: "closed", merged: false })]]),
      new Set(),
    );
    assert.equal(cards.length, 1);
    assert.equal(cards[0]?.col, "Backlog");
    assert.equal(cards[0]?.note, "closed unmerged");
    assert.equal(cards.some((card) => card.num === "TD-01.1"), false);
  });
});

describe("standingForPulls (TD-08.7 whole-set rule)", () => {
  const pull = (info: Partial<PullInfo>): PullInfo => ({
    state: "open",
    draft: false,
    merged: false,
    ...info,
  });
  const closesHref = (number: number) => `https://example.test/pull/${number}`;

  it("needs every pull settled for Done", () => {
    assert.deepEqual(standingForPulls([pull({ state: "closed", merged: true })]), {
      col: "Done",
    });
    assert.deepEqual(
      standingForPulls([
        pull({ state: "closed", merged: true }),
        pull({ state: "closed", merged: false }),
      ]),
      { col: "Done" },
    );
    assert.deepEqual(standingForPulls([pull({ state: "closed", merged: false })]), {
      col: "Backlog",
      note: "closed unmerged",
    });
    assert.deepEqual(
      standingForPulls([
        pull({ state: "closed", merged: true }),
        pull({ state: "open", draft: true }),
      ]),
      { col: "In progress" },
    );
    assert.deepEqual(
      standingForPulls([
        pull({ state: "closed", merged: true }),
        pull({ state: "open", draft: false }),
      ]),
      { col: "In review" },
    );
    assert.deepEqual(
      standingForPulls([pull({ state: "closed", merged: true, labels: ["C:blocked"] })]),
      { col: "Blocked" },
    );
    assert.deepEqual(standingForPulls([]), { col: "Backlog" });
  });

  it("TD-06.9 shape: merged PRs plus open drafts stay In progress, not Done", () => {
    const pulls = new Map<number, PullInfo>([
      [626, pull({ title: "TD-06.9 challenge surface", state: "closed", merged: true })],
      [631, pull({ title: "TD-06.9 challenge surface", state: "closed", merged: true })],
      [630, pull({ title: "TD-06.9 challenge surface", state: "open", draft: true })],
      [632, pull({ title: "TD-06.9 challenge surface", state: "open", draft: true })],
    ]);
    const cards = deriveBoardItems(pulls, new Set());
    assert.equal(cards.length, 1);
    assert.equal(cards[0]?.num, "TD-06.9");
    assert.equal(cards[0]?.col, "In progress");
    assert.deepEqual(
      cards[0]?.prs.map((pr) => pr.number),
      [626, 631, 630, 632],
    );
  });

  it("TD-06.9 shape with an open non-draft is In review", () => {
    const pulls = new Map<number, PullInfo>([
      [626, pull({ title: "TD-06.9 challenge surface", state: "closed", merged: true })],
      [632, pull({ title: "TD-06.9 challenge surface", state: "open", draft: false })],
    ]);
    const [card] = deriveBoardItems(pulls, new Set());
    assert.equal(card?.col, "In review");
  });

  it("TD-05.4 shape: one merged plus one open draft is In progress", () => {
    const pulls = new Map<number, PullInfo>([
      [1, pull({ title: "TD-05.4 first", state: "closed", merged: true })],
      [2, pull({ title: "TD-05.4 second", state: "open", draft: true })],
    ]);
    const [card] = deriveBoardItems(pulls, new Set());
    assert.equal(card?.num, "TD-05.4");
    assert.equal(card?.col, "In progress");
  });

  it("TD-06.9 shape through the overlay: open drafts hold the card at In progress", () => {
    const task = makeSubtask({
      col: "Backlog",
      prs: [626, 631, 630, 632].map((number) => ({
        number,
        role: "closes" as const,
        href: closesHref(number),
      })),
    });
    const [out] = applyOverlay(
      [task],
      pullsOf(
        [626, { state: "closed", merged: true }],
        [631, { state: "closed", merged: true }],
        [630, { state: "open", draft: true }],
        [632, { state: "open", draft: true }],
      ),
      new Set(),
    );
    assert.equal(out.col, "In progress");
  });

  it("all merged through the overlay is Done", () => {
    const task = makeSubtask({
      col: "Backlog",
      prs: [10, 11].map((number) => ({
        number,
        role: "closes" as const,
        href: closesHref(number),
      })),
    });
    const [done] = applyOverlay(
      [task],
      pullsOf(
        [10, { state: "closed", merged: true }],
        [11, { state: "closed", merged: true }],
      ),
      new Set(),
    );
    assert.equal(done.col, "Done");
  });

  it("a blocked label wins on a derived card", () => {
    // The overlay's forward-only clamp (rank Blocked = Backlog)
    // keeps this from the snapshot until commit 4 removes the
    // clamp for evidenced subtasks; the shared rule itself
    // already returns Blocked, asserted above.
    const pulls = new Map<number, PullInfo>([
      [20, pull({ title: "TD-06.9 blocked", state: "closed", merged: true })],
      [21, pull({ title: "TD-06.9 blocked", state: "open", draft: false, labels: ["blocked"] })],
    ]);
    const [card] = deriveBoardItems(pulls, new Set());
    assert.equal(card?.col, "Blocked");
  });
});

describe("deriveBugCards (TD-08.7)", () => {
  const issue = (number: number, title = `bug ${number}`) => ({
    number,
    title,
    htmlUrl: `https://github.com/veeresh-bikkaneti/Meridian/issues/${number}`,
  });
  const issuesOf = (...numbers: number[]) =>
    new Map(numbers.map((n) => [n, issue(n)]));
  const pullsOf = (...rows: [number, Partial<PullInfo>][]) =>
    new Map(rows.map(([n, info]) => [n, { state: "open", draft: false, merged: false, ...info } as PullInfo]));

  it("files bugs Backlog under the product lane, sorted by number", () => {
    const cards = deriveBugCards(issuesOf(590, 478), new Map());
    assert.deepEqual(
      cards.map((c) => c.issue.number),
      [478, 590],
    );
    assert.ok(cards.every((c) => c.col === "Backlog" && c.lane === "product"));
    assert.deepEqual(cards[0]?.linkedPrs, []);
  });

  it("an open pull mentioning #N in its title or head ref moves the bug to In progress", () => {
    const byTitle = deriveBugCards(
      issuesOf(590),
      pullsOf([10, { title: "fix: crash on load, refs #590" }]),
    );
    assert.equal(byTitle[0]?.col, "In progress");
    assert.deepEqual(byTitle[0]?.linkedPrs, [10]);
    const byRef = deriveBugCards(
      issuesOf(590),
      pullsOf([11, { headRef: "fix/crash-590", title: "fix: crash" }]),
    );
    // The head ref carries "590" without "#", so it does not count.
    assert.equal(byRef[0]?.col, "Backlog");
    const byHashRef = deriveBugCards(
      issuesOf(590),
      pullsOf([12, { headRef: "fix/#590-crash" }]),
    );
    assert.equal(byHashRef[0]?.col, "In progress");
  });

  it("a merged pull that only says Refs #N does not move the bug", () => {
    const cards = deriveBugCards(
      issuesOf(590),
      pullsOf([10, { state: "closed", merged: true, title: "Refs #590, landed" }]),
    );
    assert.equal(cards[0]?.col, "Backlog");
    assert.deepEqual(cards[0]?.linkedPrs, []);
  });

  it("does not match a longer number: #5901 and #1590 are not #590", () => {
    const cards = deriveBugCards(
      issuesOf(590),
      pullsOf(
        [10, { title: "fix #5901" }],
        [11, { title: "fix #1590" }],
        [12, { title: "fix (#590)" }],
      ),
    );
    assert.equal(cards[0]?.col, "In progress");
    assert.deepEqual(cards[0]?.linkedPrs, [12]);
  });

  it("a bug the ledger already links still gets its own card", () => {
    // deriveBugCards is ledger-blind by design: #478 keeps its
    // ledger chip, and still appears as a bug card.
    const cards = deriveBugCards(issuesOf(478), new Map());
    assert.equal(cards.length, 1);
    assert.equal(cards[0]?.issue.number, 478);
    assert.equal(cards[0]?.col, "Backlog");
  });
});

describe("pr-number-map (TD-08.5 backfill)", () => {
  it("agrees with every closes link recorded in the ledger", () => {
    for (const sub of snapshot().subtasks) {
      for (const pr of sub.prs) {
        if (pr.role !== "closes") continue;
        assert.ok(
          mappedIdsFor(pr.number)?.includes(sub.num),
          `#${pr.number} closes ${sub.num} in the ledger, so the map must carry it`,
        );
      }
    }
  });

  it("never steals an id the ledger lists the PR only as ref for", () => {
    assert.deepEqual(mappedIdsFor(552), ["TD-01.2"]);
    assert.deepEqual(mappedIdsFor(563), ["TD-02.2"]);
    assert.deepEqual(mappedIdsFor(565), ["TD-02.3"]);
    assert.deepEqual(mappedIdsFor(560), ["TD-07.1"]);
    assert.equal(mappedIdsFor(545), undefined);
    assert.equal(mappedIdsFor(546), undefined);
    assert.equal(mappedIdsFor(553), undefined);
    assert.equal(mappedIdsFor(556), undefined);
    for (const row of PR_NUMBER_MAP) {
      for (const id of row.ids) {
        assert.ok(extractSubtaskNums(id).length > 0 || extractStoryNums(id).length > 0);
      }
    }
  });

  it("pins #614 to TD-10.5 even when head.ref says td-10.1", () => {
    const cards = deriveBoardItems(
      pullsOf([
        614,
        {
          title: "chore: drop the baselined shims",
          headRef: "chore/td-10.1-drop-baselined-shims",
          state: "open",
          draft: true,
        },
      ]),
      new Set(),
      snapshot(),
    );
    assert.equal(cards.length, 1);
    assert.equal(cards[0]?.num, "TD-10.5");
    assert.equal(cards[0]?.lane, "tech-debt");
    assert.equal(cards[0]?.unnumbered, false);
    assert.equal(cards.some((card) => card.num === "TD-10.1"), false);
  });

  it("keeps #612 off the TD-06.3 card #610 owns, and off TD-06.5", () => {
    const cards = deriveBoardItems(
      pullsOf(
        [610, { title: "TD-06.3 game-app size ratchet", state: "closed", merged: true }],
        [612, { title: "TD-06.3 game-app size ratchet", state: "open", draft: true }],
      ),
      new Set(),
    );
    const td063 = cards.find((card) => card.num === "TD-06.3");
    assert.deepEqual(td063?.prs.map((pr) => pr.number), [610]);
    assert.equal(cards.some((card) => card.num === "TD-06.5"), false);
    const clash = cards.find((card) => card.prs.some((pr) => pr.number === 612));
    assert.equal(clash?.unnumbered, true);
    assert.equal(clash?.num, null);
  });

  it("backfills #571 as TD-02.5 in architecture, not Unnumbered", () => {
    const cards = deriveBoardItems(
      pullsOf([
        571,
        {
          title: "Phase 1 Part B: game-app onto the storage port",
          headRef: "phase1/ports-part-b",
          state: "closed",
          merged: true,
        },
      ]),
      new Set(),
      snapshot(),
    );
    assert.equal(cards.length, 1);
    assert.equal(cards[0]?.num, "TD-02.5");
    assert.equal(cards[0]?.lane, "architecture");
    assert.equal(cards[0]?.unnumbered, false);
    assert.equal(cards[0]?.col, "Done");
  });

  it("chips the multi-id #605 onto both TD-11.1 and TD-11.2", () => {
    const cards = deriveBoardItems(
      pullsOf([
        605,
        {
          title: "refactor(forms): post contact and board forms through the transport port",
          headRef: "feat/slice-a-forms-network-port",
          state: "closed",
          merged: true,
        },
      ]),
      new Set(),
    );
    assert.deepEqual(
      cards.map((card) => card.num).sort(),
      ["TD-11.1", "TD-11.2"],
    );
    for (const card of cards) {
      assert.deepEqual(card.prs.map((pr) => pr.number), [605]);
      assert.equal(card.col, "Done");
    }
  });

  it("keeps a genuinely unnumbered pull in the Unnumbered group", () => {
    const cards = deriveBoardItems(
      pullsOf([
        616,
        {
          title: "test(e2e): settle the boot splash before the credits-link click",
          headRef: "vibe/credits-link-dup-700c6b",
          state: "closed",
          merged: true,
        },
      ]),
      new Set(),
    );
    assert.equal(cards.length, 1);
    assert.equal(cards[0]?.unnumbered, true);
    assert.equal(cards[0]?.num, null);
  });

  it("does not let #614 auto-attach to TD-10.1 in the snapshot overlay", () => {
    const snap = snapshot();
    const out = applyOverlay(
      snap.subtasks,
      pullsOf([
        614,
        { headRef: "chore/td-10.1-drop-baselined-shims", state: "open", draft: true },
      ]),
      new Set(),
    );
    const td101 = out.find((sub) => sub.num === "TD-10.1");
    assert.equal(td101?.prs.some((pr) => pr.number === 614), false);
  });

  it("enriches both TD-11.1 and TD-11.2 with #605 in the snapshot overlay", () => {
    const snap = snapshot();
    const out = applyOverlay(
      snap.subtasks,
      pullsOf([605, { state: "closed", merged: true }]),
      new Set(),
    );
    for (const num of ["TD-11.1", "TD-11.2"]) {
      assert.ok(out.find((sub) => sub.num === num)?.prs.some((pr) => pr.number === 605));
    }
  });
});

describe("boardCensus (TD-08.5 live counts)", () => {
  it("splits a subtask id into its story id", () => {
    assert.equal(storyNumOf("TD-01.1"), "TD-01");
    assert.equal(storyNumOf("FW-10.3"), "FW-10");
    assert.equal(storyNumOf("TD-08"), null);
    // Letter-suffixed sub-ids (TD-08.8) split to their story too.
    assert.equal(storyNumOf("TD-04.4a"), "TD-04");
    assert.equal(storyNumOf("TD-06.20d"), "TD-06");
  });

  it("counts the ledger plus the map, with no live window at all", () => {
    const snap = snapshot();
    const census = boardCensus(snap, []);
    // Expected counts are the distinct ids in the snapshot plus the
    // PR number map, computed here from the data — never literals.
    // A letter-suffixed ledger num (TD-06.20d) and its upper-cased
    // derived form are one task, not two.
    const storyNums = new Set<string>();
    const taskNums = new Set<string>();
    const addId = (id: string) => {
      const num = id.toUpperCase();
      const story = storyNumOf(num);
      if (story) {
        taskNums.add(num);
        storyNums.add(story);
      } else {
        storyNums.add(num);
      }
    };
    for (const story of snap.stories) addId(story.num);
    for (const sub of snap.subtasks) addId(sub.num);
    for (const row of PR_NUMBER_MAP) for (const id of row.ids) addId(id);
    assert.deepEqual(census.all, {
      stories: storyNums.size,
      tasks: taskNums.size,
      unnumbered: 0,
    });
    // Per-lane counts partition the totals.
    for (const key of ["stories", "tasks"] as const) {
      const sum =
        census.architecture[key] + census["tech-debt"][key] + census.product[key];
      assert.equal(sum, census.all[key], key);
    }
    assert.notEqual(census.all.stories, census.all.tasks);
  });

  it("never turns the default branch into an Unnumbered card", () => {
    const items = deriveBoardItems(new Map(), new Set(["main", "spike-notes"]));
    assert.deepEqual(
      items.map((item) => item.title),
      ["spike-notes"],
    );
  });

  it("files each live id under the same lane as its card", () => {
    const snap = snapshot();
    const items = deriveBoardItems(
      pullsOf(
        [9003, { title: "TD-06.6 age-profile host", headRef: "phase2/td-06.6-age-host" }],
        [9004, { title: "FW-77.1 arch-pages tidy", headRef: "arch-pages/fw-77.1" }],
      ),
      new Set(),
      snap,
    );
    const byNum = new Map(items.map((item) => [item.num, item.lane]));
    // TD-06.6 inherits TD-06 even though the branch says phase2.
    assert.equal(byNum.get("TD-06.6"), "architecture");
    assert.equal(byNum.get("FW-77.1"), "architecture");
    const census = boardCensus(snap, items);
    const base = boardCensus(snap, []);
    // TD-06 already counts, so only the task is new. FW-77 is a
    // new architecture story (arch- in the ref) with one task.
    assert.deepEqual(census.architecture, {
      stories: base.architecture.stories + 1,
      tasks: base.architecture.tasks + 2,
      unnumbered: 0,
    });
    assert.deepEqual(census["tech-debt"], base["tech-debt"]);
    assert.deepEqual(census.product, base.product);
    assert.deepEqual(census.all, {
      stories: base.all.stories + 1,
      tasks: base.all.tasks + 2,
      unnumbered: 0,
    });
  });

  it("is not the window length: a 3-pull window still yields the full census", () => {
    const snap = snapshot();
    const items = deriveBoardItems(
      pullsOf(
        [571, { state: "closed", merged: true, headRef: "phase1/ports-part-b" }],
        [616, { title: "credits-link fix", headRef: "vibe/credits-link-dup-700c6b" }],
        [9001, { title: "feat: FW-99.9 not in the ledger" }],
      ),
      new Set(),
      snap,
    );
    const census = boardCensus(snap, items);
    assert.ok(census.all.stories > items.length);
    assert.ok(census.all.tasks > items.length);
    // TD-01.1 is counted even though #543 is absent from the window.
    // #571 is TD-02.5 (already in the ledger, architecture).
    // FW-99.9 adds one product story and one product task.
    const base = boardCensus(snap, []);
    assert.equal(census.all.tasks, base.all.tasks + 1);
    assert.equal(census.all.stories, base.all.stories + 1);
    assert.equal(census.all.unnumbered, 1);
    assert.deepEqual(census.architecture, base.architecture);
    assert.deepEqual(census["tech-debt"], base["tech-debt"]);
    assert.deepEqual(census.product, {
      stories: base.product.stories + 1,
      tasks: base.product.tasks + 1,
      unnumbered: 1,
    });
  });

  it("counts a live id the ledger lacks, such as TD-06.5", () => {
    const snap = snapshot();
    const items = deriveBoardItems(
      pullsOf([9002, { title: "TD-06.5 entry chunk guard", state: "open", draft: true }]),
      new Set(),
      snap,
    );
    const census = boardCensus(snap, items);
    const base = boardCensus(snap, []);
    assert.equal(census.all.tasks, base.all.tasks + 1);
    assert.equal(census.all.stories, base.all.stories);
    // TD-06.5 inherits architecture from TD-06; the story already counts.
    assert.deepEqual(census.architecture, {
      stories: base.architecture.stories,
      tasks: base.architecture.tasks + 1,
      unnumbered: 0,
    });
  });
});

describe("owns paths exist on disk (TD-04.4d, #644 F2)", () => {
  const diskExists = (path: string) => existsSync(join(REPO_ROOT, path));

  it("every owns path exists on disk, or its card carries an ownsNote", () => {
    const snap = snapshot();
    assert.deepEqual(unexplainedOwns([...snap.stories, ...snap.subtasks], diskExists), []);
  });

  it("a missing owns path on a card with no ownsNote fails, naming the card and the path", () => {
    assert.deepEqual(
      unexplainedOwns(
        [{ num: "TD-99.1", owns: ["src/components/game-app.tsx"], ownsNote: null }],
        diskExists,
      ),
      ['TD-99.1: owns "src/components/game-app.tsx" is not on disk and the card has no ownsNote'],
    );
  });

  it("a card's ownsNote explains its missing paths, and an empty note explains nothing", () => {
    const planned = [{ num: "TD-99.2", owns: ["src/planned/new-file.ts"], ownsNote: "Created by TD-99.2." }];
    assert.deepEqual(unexplainedOwns(planned, diskExists), []);
    const blank = [{ num: "TD-99.3", owns: ["src/planned/new-file.ts"], ownsNote: "  " }];
    assert.equal(unexplainedOwns(blank, diskExists).length, 1);
  });
});

describe("composer-lines gauge (TD-04.4d)", () => {
  /* The envelope is locked and carries no composer key: the gauge is
   * synthesized in code, so a copy without a measurement shows null. */
  it("is synthesized in code with start 2,277 and target 800, and reads null without a measurement", () => {
    const gauge = snapshot().gaugeInfo.gameAppLines;
    assert.equal(gauge.start, 2277);
    assert.equal(gauge.target, 800);
    assert.equal(gauge.now, null);
  });

  it("takes the published measurement when the publish step wrote one", () => {
    const published = {
      ...snapshotJson,
      gauges: { ...snapshotJson.gauges, gameAppLines: { now: 1500 } },
    };
    assert.equal(loadSnapshot(published).gaugeInfo.gameAppLines.now, 1500);
  });

  it("parity: loadSnapshot gameAppLines matches gameAppLinesGauge except now", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
    const { now: snapshotNow, ...fromSnapshot } = loadSnapshot(snapshotJson).gaugeInfo.gameAppLines;
    const { now: publishNow, ...fromPublish } = gameAppLinesGauge(root);
    assert.equal(snapshotNow, null);
    assert.equal(typeof publishNow, "number");
    assert.deepEqual(fromSnapshot, fromPublish);
  });

  it("the journey fraction is cleared over the span to target; a 0 target keeps cleared / start", () => {
    const composer = { label: "", startRef: "", start: 2277, target: 800, now: 1670 };
    assert.equal(gaugeFraction(composer), 607 / 1477);
    const baseline = { label: "", startRef: "", start: 154, target: 0, now: 129 };
    assert.equal(gaugeFraction(baseline), 25 / 154);
    assert.equal(gaugeFraction({ ...composer, now: 2400 }), 0, "above the start clears nothing");
    assert.equal(gaugeFraction({ ...composer, now: 700 }), 1, "past the target caps at 1");
    assert.equal(gaugeFraction({ ...composer, now: null }), 0, "unmeasured reads as 0");
  });
});
