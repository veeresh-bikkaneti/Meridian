import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  PITY_OFFER_LINE,
  PITY_OPEN_LINE,
  acceptPityOffer,
  consumePityForDeal,
  declinePityOffer,
  initialPityClues,
  pityStartingClues,
  recordPityOutcome,
  type PityClueState,
} from "./pity-clues.ts";

const lose = (s: PityClueState) => recordPityOutcome(s, "lost");
const win = (s: PityClueState) => recordPityOutcome(s, "won");
const offered = () => lose(lose(initialPityClues));

describe("pity clues — what must never happen", () => {
  it("never offers after one loss, a win, or a win streak", () => {
    assert.equal(lose(initialPityClues).offer, false);
    assert.equal(win(initialPityClues).offer, false);
    assert.equal(win(win(win(initialPityClues))).offer, false);
  });

  it("a win between losses resets the count — never session-total", () => {
    const s = lose(win(lose(initialPityClues)));
    assert.equal(s.offer, false);
    assert.equal(s.losses, 1);
  });

  it("never stacks a second offer while one waits or an extra is undealt", () => {
    assert.deepEqual(lose(offered()), offered());
    const accepted = acceptPityOffer(offered());
    assert.deepEqual(lose(accepted), accepted);
  });

  it("accepting or declining without an offer manufactures nothing", () => {
    assert.deepEqual(acceptPityOffer(initialPityClues), initialPityClues);
    assert.deepEqual(declinePityOffer(initialPityClues), initialPityClues);
    assert.deepEqual(acceptPityOffer(lose(initialPityClues)), lose(initialPityClues));
  });

  it("declining never re-nags: only two fresh consecutive losses re-arm", () => {
    const declined = declinePityOffer(offered());
    assert.equal(declined.offer, false);
    assert.equal(lose(declined).offer, false);
    assert.equal(lose(lose(declined)).offer, true);
    // A win in between still resets the fresh count.
    assert.equal(lose(win(lose(declined))).offer, false);
  });

  it("an unanswered offer never follows the player into the next case", () => {
    const dealt = consumePityForDeal(offered());
    assert.equal(dealt.extra, false);
    assert.deepEqual(dealt.state, initialPityClues);
  });

  it("the extra card is consumed by exactly one deal, never carried", () => {
    const accepted = acceptPityOffer(offered());
    const first = consumePityForDeal(accepted);
    assert.equal(first.extra, true);
    const second = consumePityForDeal(first.state);
    assert.equal(second.extra, false);
  });

  it("starting clues grow by one ladder card and never past the ladder", () => {
    assert.equal(pityStartingClues(3, true, 5), 4);
    assert.equal(pityStartingClues(1, true, 5), 2);
    assert.equal(pityStartingClues(5, true, 5), 5);
    assert.equal(pityStartingClues(3, false, 5), 3);
  });
});

describe("pity clues — the offer", () => {
  it("offers after two consecutive lost cases", () => {
    const s = offered();
    assert.equal(s.offer, true);
    assert.equal(s.losses, 2);
  });

  it("accepting arms exactly the next deal and resets the count", () => {
    const s = acceptPityOffer(offered());
    assert.deepEqual(s, { losses: 0, offer: false, extraNext: true });
  });

  it("a plain deal with no offer pending leaves the count alone", () => {
    const s = lose(initialPityClues);
    assert.deepEqual(consumePityForDeal(s), { state: s, extra: false });
  });

  it("the spoken lines are the approved wording, with no shame words", () => {
    assert.equal(
      PITY_OFFER_LINE,
      "That one slipped past us, detective. Every great detective has hard cases. Shall Holmes and I bring an extra clue card to the next case?",
    );
    assert.equal(
      PITY_OPEN_LINE,
      "One more card on the table, as promised. The rest is your detective work.",
    );
    for (const line of [PITY_OFFER_LINE, PITY_OPEN_LINE]) {
      assert.doesNotMatch(line, /fail|easy mode|wrong|bad/i);
    }
  });
});
