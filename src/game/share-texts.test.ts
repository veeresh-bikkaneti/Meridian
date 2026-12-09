import assert from "node:assert/strict";
import { afterEach, before, describe, it } from "node:test";
import { buildFreshChallengeShareText } from "./challenge.ts";
import { exactRouteTargetShareText } from "./challenge-verdict.ts";
import { shareText, shareLoopText } from "./share.ts";
import {
  nativeShareData,
  sessionShareText,
  shareScore,
  withShareLink,
  SHARE_URL,
} from "./share-action.ts";
import { preloadSession } from "./session-facade.ts";
import { BRAND } from "./brand.ts";
import type { SessionSummary } from "./session.ts";
import type { LoopGuess } from "./loop/types.ts";

/**
 * Issue #590 enumeration guard.
 *
 * Exactly-once used to be pinned per builder, in tests sitting next to
 * each builder — and a builder nobody pinned could still embed the link
 * where the share sheet appends it a second time. This suite imports
 * EVERY exported share-text builder and holds each one to the same
 * contract:
 *
 *   - the builder's raw output is link-free (the composer owns the link);
 *   - composed through `withShareLink`, the URL occurs exactly once,
 *     alone on the last line;
 *   - `nativeShareData` on the composed text returns no `url` field and
 *     the payload deep-equals `{ title, text }`.
 *
 * Adding a share-text builder? Add it to BUILDERS below and raise the
 * pinned count in the same change — an unlisted builder is exactly the
 * hole this file exists to close.
 */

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

// The challenge URL from the #590 report (India, 5 places, 385 km).
const CHALLENGE_URL =
  "https://meridian.knowledgetest.workers.dev/#c=mc3.QAOBAwkFE1xUEyIaE3rBE2eFvqjre-32UA";

const summary: SessionSummary = {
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
  ],
  regions: [{ edition: "state", regionId: "ne", regionName: "Nebraska", score: 300, places: 5, hits: 4 }],
};

const loopGuesses: LoopGuess[] = [
  { name: "Kota, India", placeId: "geonames:1266049", distKm: 2073, octant: "south", warmer: null },
  { name: "Colombo, Sri Lanka", placeId: "geonames:1248991", distKm: 0, octant: "north", warmer: true },
];

type ShareTextBuilder = {
  name: string;
  url: string;
  build: () => string;
};

const BUILDERS: ShareTextBuilder[] = [
  {
    name: "buildFreshChallengeShareText",
    url: CHALLENGE_URL,
    build: () =>
      buildFreshChallengeShareText({ placeCount: 5, regionName: "India", radiusKm: 385 }),
  },
  {
    name: "exactRouteTargetShareText",
    url: CHALLENGE_URL,
    build: () =>
      exactRouteTargetShareText({
        senderScore: 955,
        placeCount: 5,
        regionName: "India",
        radiusKm: 385,
      }),
  },
  {
    name: "shareText",
    url: SHARE_URL,
    build: () =>
      shareText({
        regionName: "Nebraska",
        dateKey: "2026-10-03",
        totalScore: 940,
        placesPlayed: 6,
        averagePerPlace: 157,
        bestStreak: 2,
        scores: [350, 250, 150, 80, 30, 0],
        now,
      }),
  },
  {
    name: "shareLoopText",
    url: BRAND.siteUrl,
    build: () =>
      shareLoopText({ guesses: loopGuesses, status: "won", dateKey: "2026-10-06", now, streak: 7 }),
  },
  {
    name: "sessionShareText",
    url: SHARE_URL,
    build: () => sessionShareText({ summary, regionName: "Nebraska", dateKey: "2026-10-03", now }),
  },
];

/** The contract every builder is held to. Throws on any violation. */
function assertLinkContract(builder: ShareTextBuilder): void {
  const raw = builder.build();
  assert.equal(
    raw.includes(builder.url),
    false,
    `${builder.name}: raw builder output must be link-free — the composer owns the link`,
  );
  const composed = withShareLink(raw, builder.url);
  assert.equal(
    composed.split(builder.url).length - 1,
    1,
    `${builder.name}: the URL must occur exactly once in the composed text`,
  );
  assert.ok(
    composed.endsWith(builder.url),
    `${builder.name}: the link must ride alone on the last line`,
  );
  const data = nativeShareData({ title: "t", text: composed, url: builder.url });
  assert.equal("url" in data, false, `${builder.name}: payload must carry no url field`);
  assert.deepEqual(data, { title: "t", text: composed });
}

describe("share-text builders — the #590 enumeration guard", () => {
  // sessionShareText reaches formatSuccessRate through the session
  // facade; land the real module first, as boot does.
  before(async () => {
    await preloadSession();
  });

  it("enumerates every exported share-text builder (raise this count when one is added)", () => {
    assert.equal(BUILDERS.length, 5);
    assert.deepEqual(
      BUILDERS.map((b) => b.name).sort(),
      [
        "buildFreshChallengeShareText",
        "exactRouteTargetShareText",
        "sessionShareText",
        "shareLoopText",
        "shareText",
      ],
    );
  });

  for (const builder of BUILDERS) {
    it(`${builder.name}: link-free raw, exactly one link last when composed, payload is {title, text}`, () => {
      assertLinkContract(builder);
    });
  }

  it("shareScore composes a raw builder text: the sheet payload deep-equals {title, text}", async () => {
    const calls: unknown[] = [];
    setNavigator({
      share: async (payload: unknown) => {
        calls.push(payload);
      },
      clipboard: { writeText: async () => assert.fail("clipboard must not be used") },
    });
    const raw = buildFreshChallengeShareText({
      placeCount: 5,
      regionName: "India",
      radiusKm: 385,
    });
    const outcome = await shareScore({
      title: "Meridian friend challenge",
      text: raw,
      url: CHALLENGE_URL,
    });
    assert.equal(outcome, "shared");
    assert.deepEqual(calls, [
      { title: "Meridian friend challenge", text: withShareLink(raw, CHALLENGE_URL) },
    ]);
    assert.equal("url" in (calls[0] as object), false);
  });

  it("plant: the #590 duplicated-link shape is rejected by the contract", () => {
    // The reported failure, modelled as a builder-shaped stub: a
    // builder that embeds its link twice — up front (the old line-2
    // embedding) and again at the end — so the shared text shows the
    // link twice, the #590 report's shape. The contract assertions
    // must throw on it.
    const plantBuilder = (input: {
      placeCount: number;
      regionName: string;
      radiusKm: number;
      url: string;
    }): string => `${input.url}\n${buildFreshChallengeShareText(input)}\n${input.url}`;
    const plant: ShareTextBuilder = {
      name: "plant (duplicated link)",
      url: CHALLENGE_URL,
      build: () =>
        plantBuilder({ placeCount: 5, regionName: "India", radiusKm: 385, url: CHALLENGE_URL }),
    };
    const composed = withShareLink(plant.build(), plant.url);
    assert.equal(
      composed.split(CHALLENGE_URL).length - 1,
      2,
      "plant setup: the link really is in the text twice",
    );
    assert.throws(() => assertLinkContract(plant), "the guard must reject the duplicated link");
  });
});
