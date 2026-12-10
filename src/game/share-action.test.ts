import assert from "node:assert/strict";
import { afterEach, before, describe, it } from "node:test";
import { nativeShareData, shareScore, sessionShareText, withShareLink, SHARE_URL } from "./share-action.ts";
import { buildFreshChallengeShareText } from "./challenge.ts";
import { exactRouteTargetShareText } from "./challenge-verdict.ts";
import { preloadSession } from "./session-facade.ts";
import { BRAND } from "./brand.ts";
import { shareOrigin } from "../lib/og/share-meta.ts";
import type { Session, SessionSummary } from "./session.ts";
import {
  bankPlace,
  DIFFICULTY_LABELS,
  formatSuccessRate,
  startSession,
  summarizeSession,
} from "./session.ts";

const ORIGINAL_DESCRIPTOR = Object.getOwnPropertyDescriptor(globalThis, "navigator");

/** `navigator` is a getter-only property on modern Node; stub it via defineProperty. */
function setNavigator(value: unknown): void {
  Object.defineProperty(globalThis, "navigator", {
    value,
    configurable: true,
    writable: true,
  });
}

afterEach(() => {
  if (ORIGINAL_DESCRIPTOR) Object.defineProperty(globalThis, "navigator", ORIGINAL_DESCRIPTOR);
  else delete (globalThis as Record<string, unknown>).navigator;
});

const now = new Date(Date.UTC(2026, 9, 3));

const summary: SessionSummary = {
  totalScore: 12480,
  placesPlayed: 60,
  hits: 45,
  averagePerPlace: 208,
  bestStreak: 14,
  averageDistanceKm: 120,
  bestDistanceKm: 5,
  byEdition: [],
  byDifficulty: [],
  regions: [],
};

describe("nativeShareData", () => {
  const textWithLink =
    "meridian October 3\nhttps://meridian.knowledgetest.workers.dev/\n1,000 over 5 places · 200 avg/place · Globe";

  it("omits url when text already contains that URL", () => {
    const data = nativeShareData({ title: "Meridian score", text: textWithLink, url: SHARE_URL });
    assert.deepEqual(data, { title: "Meridian score", text: textWithLink });
    assert.equal("url" in data, false);
    assert.equal(data.text.split(SHARE_URL).length - 1, 1);
  });

  it("passes url when text does not already contain it", () => {
    const text = "Challenge a friend! Same places, same circle for everyone.";
    assert.deepEqual(nativeShareData({ title: "Meridian challenge", text, url: SHARE_URL }), {
      title: "Meridian challenge",
      text,
      url: SHARE_URL,
    });
  });

  it("does not treat an empty url as already present", () => {
    assert.deepEqual(nativeShareData({ title: "t", text: "the text", url: "" }), {
      title: "t",
      text: "the text",
      url: "",
    });
  });
});

describe("shareScore — Web Share path", () => {
  it("omits url from navigator.share when the text already contains it", async () => {
    const calls: unknown[] = [];
    setNavigator({
      share: async (payload: unknown) => {
        calls.push(payload);
      },
      clipboard: { writeText: async () => assert.fail("clipboard must not be used") },
    });
    const text =
      "meridian October 3\nhttps://meridian.knowledgetest.workers.dev/\n1,000 over 5 places · 200 avg/place · Globe";
    const outcome = await shareScore({
      title: "Meridian score",
      text,
      url: SHARE_URL,
    });
    assert.equal(outcome, "shared");
    assert.deepEqual(calls, [{ title: "Meridian score", text }]);
    assert.equal("url" in (calls[0] as object), false);
  });

  it("composes the link into the text when the text does not contain it — payload carries no url field", async () => {
    const calls: unknown[] = [];
    setNavigator({
      share: async (payload: unknown) => {
        calls.push(payload);
      },
      clipboard: { writeText: async () => assert.fail("clipboard must not be used") },
    });
    const text = "Challenge a friend! Same places, same circle for everyone.";
    const outcome = await shareScore({ title: "Meridian challenge", text, url: SHARE_URL });
    assert.equal(outcome, "shared");
    // shareScore composes once through withShareLink (issue #590): the
    // link rides at the end of the text, so nativeShareData omits the
    // separate url field — the payload is exactly {title, text}.
    assert.deepEqual(calls, [{ title: "Meridian challenge", text: `${text}\n${SHARE_URL}` }]);
    assert.equal("url" in (calls[0] as object), false);
  });

  it("user-dismissed share sheet (AbortError) reports cancelled and stays quiet", async () => {
    let clipboardCalled = false;
    setNavigator({
      share: async () => {
        throw new DOMException("user dismissed", "AbortError");
      },
      clipboard: {
        writeText: async () => {
          clipboardCalled = true;
        },
      },
    });
    const outcome = await shareScore({ title: "t", text: "x", url: SHARE_URL });
    assert.equal(outcome, "cancelled");
    assert.equal(clipboardCalled, false, "no auto-copy after a user-initiated cancel");
  });

  it("a plain-Error AbortError (non-DOMException, e.g. polyfill/embedded webview) reports cancelled and stays quiet", async () => {
    let clipboardCalled = false;
    const err = new Error("user dismissed");
    err.name = "AbortError";
    assert.ok(!(err instanceof DOMException), "test setup: must be a plain Error");
    setNavigator({
      share: async () => {
        throw err;
      },
      clipboard: {
        writeText: async () => {
          clipboardCalled = true;
        },
      },
    });
    const outcome = await shareScore({ title: "t", text: "x", url: SHARE_URL });
    assert.equal(outcome, "cancelled");
    assert.equal(clipboardCalled, false, "no auto-copy after a user-initiated cancel");
  });

  it("an entirely undefined navigator (SSR guard path) reports failed", async () => {
    Object.defineProperty(globalThis, "navigator", {
      value: undefined,
      configurable: true,
      writable: true,
    });
    const outcome = await shareScore({ title: "t", text: "the text", url: SHARE_URL });
    assert.equal(outcome, "failed");
  });

  it("a non-abort share failure falls through to the clipboard", async () => {
    const written: string[] = [];
    setNavigator({
      share: async () => {
        throw new Error("not supported for this payload");
      },
      clipboard: {
        writeText: async (text: string) => {
          written.push(text);
        },
      },
    });
    const outcome = await shareScore({ title: "t", text: "the text", url: SHARE_URL });
    assert.equal(outcome, "copied");
    // The clipboard writes the composed text — the same bytes the
    // share sheet would have carried (issue #590).
    assert.deepEqual(written, [`the text\n${SHARE_URL}`]);
  });
});

describe("shareScore — clipboard fallback", () => {
  it("writes the text once when navigator.share is unavailable, even if the text contains the url", async () => {
    const written: string[] = [];
    setNavigator({
      clipboard: {
        writeText: async (text: string) => {
          written.push(text);
        },
      },
    });
    const text = `Challenge a friend!\n${SHARE_URL}`;
    const outcome = await shareScore({ title: "t", text, url: SHARE_URL });
    assert.equal(outcome, "copied");
    assert.deepEqual(written, [text]);
  });

  it("writes the composed text (link attached last) when navigator.share is unavailable", async () => {
    const written: string[] = [];
    setNavigator({
      clipboard: {
        writeText: async (text: string) => {
          written.push(text);
        },
      },
    });
    const outcome = await shareScore({ title: "t", text: "the text", url: SHARE_URL });
    assert.equal(outcome, "copied");
    assert.deepEqual(written, [`the text\n${SHARE_URL}`]);
  });

  it("a rejecting clipboard reports failed", async () => {
    setNavigator({
      clipboard: {
        writeText: async () => {
          throw new DOMException("denied", "NotAllowedError");
        },
      },
    });
    const outcome = await shareScore({ title: "t", text: "the text", url: SHARE_URL });
    assert.equal(outcome, "failed");
  });

  it("a missing clipboard reports failed", async () => {
    setNavigator({});
    const outcome = await shareScore({ title: "t", text: "the text", url: SHARE_URL });
    assert.equal(outcome, "failed");
  });
});

describe("sessionShareText — session payload contract", () => {
  it("shares session totals in Veeresh's approved format, link on the last line", () => {
    // The payload is the composed text: builder lines, then the link
    // alone on the last line (owner ruling 2026-12-09, issue #590 —
    // the link used to ride on line 2).
    const text = withShareLink(
      sessionShareText({ summary, regionName: "Nebraska", dateKey: "2026-10-03", now }),
      SHARE_URL,
    );
    assert.equal(
      text,
      "meridian October 3\n12,480 over 60 places · 208 avg/place · 🔥 14 best streak · Nebraska\nhttps://meridian.knowledgetest.workers.dev/",
    );
  });

  it("contains the game URL and carries no per-place data", () => {
    const text = withShareLink(
      sessionShareText({ summary, regionName: "Globe", dateKey: "2026-10-03", now }),
      SHARE_URL,
    );
    assert.ok(text.includes(BRAND.siteUrl), "payload must carry the game URL");
    // No emoji strip: the session banks totals only, never per-place scores.
    // (`u` flag: without it, the class matches lone surrogates — 🔥's high
    // surrogate collides with 🙂/💨's, giving a false positive.)
    assert.ok(!/[🎯🏆🌟👏🙂💨]/u.test(text), "payload must not include the per-place emoji strip");
    assert.equal(text.split("\n").length, 3, "exactly the approved 3 lines, no strip line");
    // No distances and no place names can leak — this builder never receives them.
    assert.ok(!text.includes("km"), "payload must not include distances");
    assert.ok(!text.includes("Manhattan"), "payload must not include place names");
  });

  it("SHARE_URL is the single canonical workers.dev URL (owner ruling 2026-11-09)", () => {
    // The share payload always points at workers.dev, in every build —
    // the old build-aware behaviour (Pages build → Pages URL) is
    // superseded for shares. The Pages-build value is covered by the
    // baseUrl share-text tests below and the Pages E2E artifact.
    assert.equal(SHARE_URL, shareOrigin("/"));
    assert.equal(SHARE_URL, BRAND.siteUrl);
  });
});

describe("sessionShareText — build origin", () => {
  it("Pages build share carries the Workers link, last (owner rulings 2026-11-09, 2026-12-09)", () => {
    const text = withShareLink(
      sessionShareText({
        summary,
        regionName: "Nebraska",
        dateKey: "2026-10-03",
        now,
        baseUrl: "/Meridian/",
      }),
      SHARE_URL,
    );
    assert.equal(
      text,
      "meridian October 3\n12,480 over 60 places · 208 avg/place · 🔥 14 best streak · Nebraska\nhttps://meridian.knowledgetest.workers.dev/",
    );
    assert.equal(text.includes("github.io"), false);
  });

  it("Workers build share carries the Workers link, never Pages", () => {
    const text = withShareLink(
      sessionShareText({
        summary,
        regionName: "Nebraska",
        dateKey: "2026-10-03",
        now,
        baseUrl: "/",
      }),
      SHARE_URL,
    );
    assert.equal(
      text,
      "meridian October 3\n12,480 over 60 places · 208 avg/place · 🔥 14 best streak · Nebraska\nhttps://meridian.knowledgetest.workers.dev/",
    );
    assert.equal(text.includes("github.io"), false);
  });
});

describe("sessionShareText — cumulative breakdown", () => {
  // TD-06.17c: share-action reaches formatSuccessRate through the
  // session facade; land the real module first, as boot does.
  before(async () => {
    await preloadSession();
  });
  const mixed: SessionSummary = {
    totalScore: 473,
    placesPlayed: 12,
    hits: 10,
    averagePerPlace: 39,
    bestStreak: 3,
    averageDistanceKm: 210.5,
    bestDistanceKm: 12,
    byEdition: [],
    byDifficulty: [
      { difficulty: "easy", score: 240, places: 10, hits: 8, rate: 80 },
      { difficulty: "medium", score: 233, places: 2, hits: 2, rate: 100 },
      { difficulty: "hard", score: 0, places: 0, hits: 0, rate: null },
    ],
    regions: [
      { edition: "state", regionId: "ne", regionName: "Nebraska", score: 300, places: 5, hits: 4 },
      { edition: "state", regionId: "tx", regionName: "Texas", score: 173, places: 7, hits: 6 },
    ],
  };

  it("appends one line per played difficulty and one region line, after the contract lines, link last", () => {
    const text = withShareLink(
      sessionShareText({ summary: mixed, regionName: "Nebraska", dateKey: "2026-10-03", now }),
      SHARE_URL,
    );
    assert.equal(
      text,
      "meridian October 3\n" +
        "473 over 12 places · 39 avg/place · 🔥 3 best streak · Nebraska\n" +
        "Easy 8/10 (80%) · 240 pts\n" +
        "Medium 2/2 (100%) · 233 pts\n" +
        "Nebraska 300 · Texas 173\n" +
        "https://meridian.knowledgetest.workers.dev/",
    );
  });

  it("omits unplayed difficulty modes — never shows them as 0%", () => {
    const text = withShareLink(
      sessionShareText({ summary: mixed, regionName: "Nebraska", dateKey: "2026-10-03", now }),
      SHARE_URL,
    );
    const breakdownLines = text.split("\n").filter((l) => /^(Easy|Medium|Hard) /.test(l));
    assert.ok(
      !breakdownLines.some((line) => line.startsWith("Hard ")),
      "unplayed Hard must not appear in the share text",
    );
    assert.ok(!text.includes("(0%)"), "an unplayed mode must never read as 0%");
  });

  it("omits the region line when no region was played", () => {
    const text = withShareLink(
      sessionShareText({
        summary: { ...mixed, regions: [] },
        regionName: "Nebraska",
        dateKey: "2026-10-03",
        now,
      }),
      SHARE_URL,
    );
    assert.equal(text.split("\n").length, 5, "2 contract lines + 2 difficulty lines + the link line, no region line");
    assert.ok(!text.includes("Nebraska 300"), "no region line without played regions");
  });

  it("breakdown lines add no emoji beyond the contract line's streak flame", () => {
    const text = withShareLink(
      sessionShareText({ summary: mixed, regionName: "Nebraska", dateKey: "2026-10-03", now }),
      SHARE_URL,
    );
    const breakdown = text.split("\n").slice(2, -1).join("\n");
    // Emoji / pictograph ranges — the "·", "—" and "%" separators are plain text.
    assert.ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(breakdown), "breakdown lines must be emoji-free");
  });

  it("consistency invariant: every number in the share text comes from the same SessionSummary", () => {
    // Build a real Session through the public API: mixed difficulties and
    // editions, an unplayed mode (hard), and a replayed region (Canada is
    // banked twice and must accumulate into one first-seen row).
    let session: Session = startSession("2026-10-03", Date.now());
    const bank = (
      edition: "state" | "country" | "globe",
      difficultyChoice: "easy" | "medium" | "hard",
      regionId: string,
      regionName: string,
      score: number,
      hit: boolean,
      streakAfter: number,
    ): void => {
      session = bankPlace(session, {
        edition,
        score,
        hit,
        distanceKm: 50,
        streakAfter,
        difficultyChoice,
        regionId,
        regionName,
      });
    };
    for (let i = 0; i < 8; i++) bank("state", "easy", "ne", "Nebraska", 30, true, i + 1);
    for (let i = 0; i < 2; i++) bank("state", "easy", "ne", "Nebraska", 0, false, 0);
    bank("state", "medium", "tx", "Texas", 150, true, 1);
    bank("state", "medium", "tx", "Texas", 23, false, 0);
    bank("country", "medium", "ca", "Canada", 100, true, 1);
    bank("country", "medium", "ca", "Canada", 73, true, 2);

    const summary = summarizeSession(session);
    const text = withShareLink(
      sessionShareText({ summary, regionName: "Nebraska", dateKey: "2026-10-03", now }),
      SHARE_URL,
    );
    const lines = text.split("\n");

    // The contract lines stay byte-identical for identical inputs; the
    // link rides alone on the last line (owner ruling 2026-12-09).
    assert.equal(
      lines.slice(0, 2).join("\n"),
      `meridian October 3\n` +
        `${summary.totalScore.toLocaleString("en-US")} over ${summary.placesPlayed} places · ` +
        `${summary.averagePerPlace} avg/place · 🔥 ${summary.bestStreak} best streak · Nebraska`,
    );
    assert.equal(lines[lines.length - 1], BRAND.siteUrl, "the link rides alone on the last line");

    // Every played difficulty mode renders its summary numbers verbatim,
    // in easy → medium → hard order; unplayed modes render nothing.
    const played = summary.byDifficulty.filter((m) => m.places > 0);
    const expectedDifficultyLines = played.map(
      (m) =>
        `${DIFFICULTY_LABELS[m.difficulty]} ${m.hits}/${m.places} ` +
        `(${formatSuccessRate(m.hits, m.places)}) · ${m.score.toLocaleString("en-US")} pts`,
    );
    assert.deepEqual(
      lines.filter((l) => /^(Easy|Medium|Hard) \d+\/\d+/.test(l)),
      expectedDifficultyLines,
      "difficulty lines must match the summary's per-mode numbers in order",
    );
    for (const m of summary.byDifficulty) {
      if (m.places === 0) {
        assert.ok(
          !lines.some((l) => l.startsWith(`${DIFFICULTY_LABELS[m.difficulty]} `)),
          `unplayed ${m.difficulty} must not appear in the share text`,
        );
        assert.equal(m.rate, null, "unplayed mode rate stays null in the summary");
      } else {
        assert.equal(
          m.rate,
          Math.round((100 * m.hits) / m.places),
          "played mode rate is the whole-percent hit rate",
        );
      }
    }

    // The region line carries each region's summary score in first-seen
    // order; the replayed region accumulated into a single row.
    assert.deepEqual(
      summary.regions.map((r) => r.regionName),
      ["Nebraska", "Texas", "Canada"],
      "regions stay in first-seen order",
    );
    const canada = summary.regions.find((r) => r.regionId === "ca");
    assert.equal(canada?.places, 2, "replayed region accumulates into one row");
    const expectedRegionLine = summary.regions
      .map((r) => `${r.regionName} ${r.score.toLocaleString("en-US")}`)
      .join(" · ");
    assert.ok(lines.includes(expectedRegionLine), "region line must match the summary's per-region scores");

    // Totals on the totals line are the summary's own totals — nothing recomputed.
    assert.ok(lines[1].includes(summary.totalScore.toLocaleString("en-US")));
    assert.ok(lines[1].includes(`${summary.placesPlayed} places`));
    assert.ok(lines[1].includes(`${summary.averagePerPlace} avg/place`));
  });
});

describe("challenge share texts through shareScore — #590 AC1 payload, AC3 surface pin", () => {
  // The challenge URL from the #590 report (India, 5 places, 385 km).
  const challengeUrl =
    "https://meridian.knowledgetest.workers.dev/#c=mc3.QAOBAwkFE1xUEyIaE3rBE2eFvqjre-32UA";

  it("fresh-route surfaces: the payload is the fresh text, link exactly once, no url field", async () => {
    const calls: unknown[] = [];
    setNavigator({
      share: async (payload: unknown) => {
        calls.push(payload);
      },
      clipboard: { writeText: async () => assert.fail("clipboard must not be used") },
    });
    // Every fresh-creation surface (picker preview, mid-run/reveal
    // preview, summary and completion "new route" secondaries) emits
    // this builder's text, composed with the link last — pinning it
    // here pins what those surfaces hand the share sheet.
    const text = withShareLink(
      buildFreshChallengeShareText({
        placeCount: 5,
        regionName: "India",
        radiusKm: 385,
      }),
      challengeUrl,
    );
    const outcome = await shareScore({
      title: "Meridian friend challenge",
      text,
      url: challengeUrl,
    });
    assert.equal(outcome, "shared");
    assert.deepEqual(calls, [{ title: "Meridian friend challenge", text }]);
    assert.equal("url" in (calls[0] as object), false);
    assert.equal(text.split(challengeUrl).length - 1, 1);
    assert.ok(!/scored/i.test(text), "fresh-route text carries no score hook");
  });

  it("summary played-route surface: the payload is the scored exact-route text, link exactly once, no url field", async () => {
    const calls: unknown[] = [];
    setNavigator({
      share: async (payload: unknown) => {
        calls.push(payload);
      },
      clipboard: { writeText: async () => assert.fail("clipboard must not be used") },
    });
    // The summary share for a route the sender played (winner block
    // minted) emits the scored exact-route text — never the fresh text.
    const text = withShareLink(
      exactRouteTargetShareText({
        senderScore: 955,
        placeCount: 5,
        regionName: "India",
        radiusKm: 385,
      }),
      challengeUrl,
    );
    const outcome = await shareScore({
      title: "Meridian friend challenge",
      text,
      url: challengeUrl,
    });
    assert.equal(outcome, "shared");
    assert.deepEqual(calls, [{ title: "Meridian friend challenge", text }]);
    assert.equal("url" in (calls[0] as object), false);
    assert.equal(text.split(challengeUrl).length - 1, 1);
    assert.ok(text.includes("I scored 955"), "played-route text carries the sender's score");
  });

  it("clipboard fallback writes the fresh challenge text unchanged", async () => {
    const written: string[] = [];
    setNavigator({
      clipboard: {
        writeText: async (text: string) => {
          written.push(text);
        },
      },
    });
    const text = withShareLink(
      buildFreshChallengeShareText({
        placeCount: 5,
        regionName: "India",
        radiusKm: 385,
      }),
      challengeUrl,
    );
    const outcome = await shareScore({
      title: "Meridian friend challenge",
      text,
      url: challengeUrl,
    });
    assert.equal(outcome, "copied");
    assert.deepEqual(written, [text]);
    assert.equal(written[0].split(challengeUrl).length - 1, 1);
  });
});
