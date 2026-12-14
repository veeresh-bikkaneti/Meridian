# Story packs

A story pack is a set of extra cases that plug into the games Meridian
already has. The first pack is **Capitals & Flags**: 110 cases (60
country capitals and 50 US state capitals) that play inside
GeoDetective and Cold Trail. No pack is a game of its own.

This file is the vendored copy of the pack design (issue #319). The
code cites its section numbers, so the numbers below match the
design draft they came from. Where the shipped v1 differs from the
draft, this file says so plainly — the corrections are part of the
design now, not footnotes: see §1.4 (directions), §2.2 (Cold Trail
coverage), §2.3 (reverse play), and the ratio note in §1.1.

How a pack flows from a written record to a case on screen:

```mermaid
flowchart LR
    A["Case records<br/>scripts/packs/&lt;pack&gt;/cases/*.json<br/>(validated by validate-pack.mjs)"] --> B["Composer<br/>compose-packs.mjs"]
    B --> C["Loop clue files<br/>public/loop/clues/387–496.json"]
    B --> D["Manifest<br/>public/packs/capitals/manifest.json"]
    B --> E["Sidecar<br/>public/packs/capitals/loop-meta.json"]
    F["Cold Trail generator<br/>build-coldtrail-capitals.mjs"] --> G["Cold Trail deck<br/>cases.capitals.generated.json"]
    A -. "targets feed the generator" .-> F
    C --> H["GeoDetective (LoopScreen)"]
    D --> H
    E --> H
    G --> I["Cold Trail (TrailScreen)"]
    D --> I
```

## 0. Governing owner rulings

Recorded from the owner's voice call of 2026-11-02 (no transcript):

- New geography content lands as case packs inside the existing
  engines, never as standalone modes or editions.
- Coverage is a curated greatest-hits set per category — capitals,
  rivers, oceans, mountain ranges and famous peaks, national parks,
  deserts, flags. Completeness is a non-goal.
- A pack is additive, never load-bearing: if a pack fetch fails, the
  game plays exactly the core game. Pack code may never block, delay,
  or alter core play.
- Each edition keeps its own pack state and its own store. Resetting
  or wiping one edition never touches the other edition's pack
  progress.

A fallback deal is always labeled as what it is. The case screen
says, in one plain sentence, where the open case came from — "This
case is from your Capitals & Flags deck." or "This case is from All
cases." When a pack could not load and the deal fell back, that
same sentence spot carries the explanation instead ("Capitals &
Flags couldn't load just now — this case is from All cases instead…"),
and the shelf's next-case line stays quiet while it is up, so only
one message speaks at a time. A core case is never presented as a
pack case.

## 1. Pack data format

A pack ships as data next to the game, never inside the core clue
files: a manifest, a metadata sidecar, and one core-format clue file
per case at indexes the pack owns. The core deck owns loop indexes
0–386; the Capitals & Flags pack owns 387–496 — its first 72 cases
at 387–458, and every case added since appended after them (§8).

### 1.1 Authoring record — `meridian.pack.case.v1`

One JSON file per case under `scripts/packs/<packId>/cases/`. A
record carries:

- `target` — the place the player must find: GeoNames id, name,
  curated aliases, coordinates, feature code. Coordinates always
  come from the shipped GeoNames dataset (the Hyderabad rule, §5 of
  the design draft: a place's coordinates must match its claimed
  location, gated at build time).
- `subject` and `subjectAnswer` — the land the target belongs to (a
  country or a US state), and the answer form for it.
- `prompt` — what the game hands the player up front (§2.1).
- `packTier` — the curated difficulty slot, 1–5.
- `clues` — the five-rung ladder, in order:
  1. **Geography** — where in the world, in words a kid can picture.
  2. **Climate** — what the sky and seasons feel like.
  3. **History** — the capital-making moment: the event that made
     this place the capital.
  4. **Hook** — one retellable fact that belongs to the target (a
     person, an event, a record, a name story). If a kid can't
     retell it, the rung failed.
  5. **Giveaway** — a capital-only role fact (the parliament, the
     capitol, the governor's seat). This rung may name the subject.
- `reveal.blurb` — 2–4 plain sentences, kid-friendly, ending with
  the plain pairing: "X is the capital of Y."
- `source` — the Wikipedia article the case was written from. Every
  clue carries a verbatim quote from that article; no claim in a
  clue may outrun its quote (the no-fabrication rule).

Authoring inputs live beside the records in
`scripts/packs/<packId>/inputs/` — the Wikipedia extracts and chunk
data each record was built from. `scripts/packs/validate-pack.mjs`
gates every record; see `scripts/packs/README.md` for the rebuild
sequence.

**Directions field.** A record carries `direction` and
`directions`. **v1 truth: Direction A is the only direction that
ships** — `directions` is `["A"]` on every v1 record and `direction`
is `"A"`. No other direction is dealt, offered, or implied anywhere
in v1 (see §2.3).

**The curated ratio governs.** The design draft spoke of a 3:1
country-to-state mix. The curated Capitals list is **44 countries :
28 states**, and that ratio is the rule: curation follows the
greatest-hits list in the pack's curation doc, not the draft's 3:1
line.

**Cure swap (2026-11-03, PR #323 round-1 cure).** Nairobi (Kenya)
and Ankara (Turkey) were removed from the pack and replaced by
Accra (Ghana) and Abu Dhabi (United Arab Emirates), at the same
pack tier. Reason: both already sit in the core deck (core clues 74
and 218), so the pack dealt each target twice and the 459-unique-
targets gate failed at 457. The replacements are famous GeoNames
PPLC capitals absent from the core deck, each meeting the curation
sizing rule (at least 3 of: curriculum fame, scale salience,
cultural salience, teaching-trap value — and fame or salience is
required). The pack stays 72 cases; Africa and Asia counts are
unchanged.

### 1.2 Pack manifest + pack metadata sidecar

- **Manifest** — `public/packs/<packId>/manifest.json`: the pack's
  identity (`packId`, `category`), its size, the loop clue indexes
  it owns, and the pack tier of each owned index, in the same order.
- **Sidecar** — `public/packs/<packId>/loop-meta.json`: per-index
  briefing metadata. The core clue files stay in the frozen
  five-string format; everything richer lives here. Each entry
  carries:
  - `subject` — `{ name, kind }`: the land the briefing names.
  - `blurb` — the reveal blurb (may name the target; it only ever
    shows after a solve).
  - `anchorCoords` — the subject's witness anchor (§2.2), or `null`
    when the subject has no core-deck city.

The sidecar is briefing material only. A missing sidecar entry means
the case still plays — it just deals without a briefing and without
a pack blurb. Sidecar trouble never blocks play.

### 1.3 GeoDetective adapter

The GeoDetective clue-file format is unchanged: the composer writes
pack cases into `public/loop/clues/` in the same five-string shape
as core cases. The one runtime addition is the pack layer in
`src/game/loop/packs.ts`, which loads the manifest and sidecar,
validates them, and deals pack cases through the same loop the core
deck uses (§6).

### 1.4 Cold Trail adapter

Cold Trail gets its own generated pack file
(`src/game/coldtrail/cases.capitals.generated.json`), built by
`scripts/build-coldtrail-capitals.mjs` from the pack records. The
core deck file is never touched. Cold Trail pack progress lives in
its own store key, `meridian.coldtrail.pack.capitals.v1`, separate
from the GeoDetective pack state and from the Cold Trail core store.

## 2. How a pack plugs into each engine

### 2.1 GeoDetective — the mystery form

GeoDetective asks for a place and deals the five-rung ladder.
Direction A: the game names the subject, the player finds its
capital — `prompt.givenName` is the subject, the answer is the
target.

**The subject-leak rule (B2).** One rule, stated once, in the same
words in the pack schema (`scripts/packs/schema.mjs`) and the
validator (`scripts/packs/validate-pack.mjs`):

> Direction A (find the capital of a named subject): clues may use
> the subject freely; only the target's name is banned.
>
> Direction B2 (neither name given): the subject is a second
> secret. Its name and aliases are banned from every clue except
> rung 4 (clue index 3, the hook rung), where the country is
> confirmed by design (design §2.1). The target stays banned from
> all five clues, and the giveaway (index 4) bans the subject
> again.

Read plainly for v1, which ships Direction A only: no clue may
contain the target's name or aliases; the subject is named in the
briefing by design, and the giveaway may name it again (it is a
capital-only role fact) but never the target.

### 2.2 Cold Trail — the triangulation form

Cold Trail deals three witness rings and one tap. **The
witness-anchor rule:** a pack case must never be a player's first
sight of its subject land. Each subject is *witnessed* by a
core-deck city (its anchor) the player has already met, so when the
pack case arrives, the land is familiar ground.

**Capitals & Flags (issue #344):** pack stamps ARE built — every
capital witness carries its land's flagKey (§8), and a capital that
is not itself a witness anchor still reaches Cold Trail players as
a GeoDetective case. The generated Cold Trail Capitals deck holds
85 cases — the shipped 60 plus 25 appended by wave 2 under
append-only generation (§8) — and teaches **61 anchor capitals**
across them. Every capital plays in GeoDetective.

### 2.3 What "both directions" honestly means

A reverse case (B1/B2) plays the mirror image: the game names the
capital, the player names its subject land. **Reverse-direction
play is a follow-up, not part of v1.** The record format leaves
room for it (a future `directions` value), but nothing in v1 deals,
renders, or scores a reverse case.

## 6. Dealing

- **Whole-pack deck.** A pack deals as one shuffled deck of all its
  cases (Fisher–Yates, crypto RNG) — never a daily case, never a
  sampled subset. A fresh cycle reshuffles.
- **Deck state.** GeoDetective keeps one deck state per pack in its
  own store fields (`packDecks`, `activeDeckId`); the core deck's
  state shape is untouched. Cold Trail keeps its own pack store
  (§1.4). Switching decks never writes the other deck's state; a
  deck switch is refused while a guess is in flight.
- **Resume wins.** Opening an edition resumes the deck whose store
  holds an unrevealed current case, ahead of any stored shelf
  selection. A pick made mid-case survives leaving and coming back.
- **Deck completion.** Finishing a pack cycle celebrates the pack,
  in the pack's own numbers: the Capitals & Flags cycle closes "All
  110 Capitals & Flags case files closed. Countries and states —
  you found every single capital." The core cycle's celebration
  copy is unchanged. Rusty, the trail companion, greets a completed
  pack cycle by name.

## 7. Selection UX — the shelf

Both editions show the same deck shelf: the core deck and each pack
as chips the player can switch between.

- **One shared list.** `buildDeckList` builds the chip list for both
  editions from the manifest data, so the two shelves cannot drift
  apart.
- **One manifest load per session.** The shelf mounts in both
  editions share a single manifest load: a manifest that loads fine is kept
  for the rest of the session, a failed load is thrown away so the
  next screen tries again, and dealing a case always fetches fresh —
  so a pack that cannot load at deal time still falls back to the
  core deck honestly (§0).
- **Per-edition totals.** A chip's progress line uses the total for
  the edition showing it: 110 for the Capitals & Flags pack in
  GeoDetective, 85 (the Cold Trail deck's real case count) in Cold
  Trail. The core chip always shows the core total.
- **The status line speaks.** The line under the chips says out loud
  what switching does ("Your current case stays saved — switching
  decks never loses it") and carries `role="status"`, so screen
  readers announce the consequence of a switch.
- **Room to wrap.** At narrow widths (≤340px) the chip row reserves
  a second row, so a pack chip that loads late wraps into space
  that is already there instead of pushing the case below it down.
  At 390px and on desktop the row is unchanged.

## 8. Capitals & Flags — the pack grows a flag layer (issue #344)

The Capitals pack is also the flags pack. The owner-ratified design
(arena C2 "pack-grown") grows the shipped pack in place — no new
edition — and adds a flag layer under one rule:

- **The one flag rule.** A flag renders only where its land's name is
  already on screen in text: beside the given name in a GeoDetective
  briefing, at the Giveaway rung, beside a Cold Trail witness's region
  line, and on both reveals (the GeoDetective reveal pairs the flag
  with the pairing blurb and one sourced flag-story line; the Cold
  Trail reveal prints the hideout's country in text beside its flag).
  A flag is never a hunt target and never stands alone.
- **Identity is derived, never authored.** The composer derives each
  case's `flagKey` from its subject (country → lowercase ISO alpha-2;
  US state → `us-` + postal code, inverted from the state name at
  build time; an unmapped subdivision fails the build). The sidecar
  carries `flagKey` only when the land's flag is licence-verified in
  the curation registry (`scripts/packs/capitals/flags/registry.json`);
  flagless is a data state, recorded with its reason.
- **Assets.** SVGs live in `src/assets/flags/`, one hashed lazy chunk
  per flag via `import.meta.glob` — 0 bytes in the install precache,
  loaded only when a case names them. `src/lib/flag-registry.ts` is
  the one resolver; `FlagImg` is the one component.
- **The Flagstaff gate.** `npm run check:flags` (in `prebuild`) pins
  every file's SHA-256, bytes (≤20,480/file hard cap), licence class,
  SVG sanity and aspect against the curation record, checks registry
  ⇔ subjects both ways, the sidecar, and the Cold Trail stamps.
  `docs/flags-curation.md` is the human-readable record.
- **Growth is append-only.** New cases take loop indexes after the
  published pack (387–458 stay frozen); the composer refuses to
  renumber or drop a published case. Existing players' decks top up:
  `ensurePackDeck` appends the new cases — tier-banded among
  themselves — to the undealt remainder, leaving dealt history, the
  open mystery and the cycle count untouched. Cold Trail generation
  stays composition-stable the same way: new cases append after the
  shipped ones, and flag stamps are additive metadata only.
- **Phase-2 card surface (issue #680).** The owner's Q2 carve-out
  ships as `/flags` ("Pick the flag"): a no-map card game fed only
  by the verified flag keys — the prompt names a land, four flag
  cards answer it, distractors share the land's kind (country or
  state). It is the one surface where a flag is the question; the
  map engines keep the one flag rule untouched. Flagless lands
  never deal. The surface keeps its own tiny store
  (`meridian.pick-flag.v1`), stays out of session score and
  challenges (Q8), and is entered from the pack shelf inside each
  mode — still no Home surface.
- **The doorway — removed from Home.** The pack has no home-page
  surface at all: its only entry point is the deck shelf inside
  each mode, where the player picks the Capitals deck on the
  shelf chip. (Superseded record: issue #344 shipped a "Capitals &
  Flags" strip on Home with a door into each mode, each door
  selecting the pack before opening; the owner then replaced the
  doors with a pure signpost beside the About card — Veeresh,
  2026-11-05: "Option C — signpost only, no buttons" — after
  flagging the two Play buttons as redundant to the mode cards
  below; and later the same day he removed the strip outright —
  Veeresh, 2026-11-05: "card is not clickable. if its not
  clickable then there is no point of putting it on home page.")
