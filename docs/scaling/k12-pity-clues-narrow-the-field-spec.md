# Spec — In-round "Narrow the field" pity clues + assisted-win economy (FW-09.22)

Status: **Draft spec for Veeresh's review** (backlog, highest priority). Nothing here is built. All 5 owner decisions in §10 are **Locked (Veeresh, 2026-12-19)**.
Owner ask (2026-12-19): "in detective maps we could light up the country where the location could be and map taps we should do something similar, we dont pin point the answer but we show where it could be" … "Do something similar to all k12 topics."
Builds beside, and never replaces, **FW-09.11** Pity Clues (between-case extra clue card after 2 consecutive lost GeoDetective cases, merged in #743).

---

## 1. Overview and goals

**Idea.** When a child gets stuck inside a round, offer — never force — a hint that **narrows the search area** using real subject structure (a country, a subregion, a number range, a habitat, a time period). The hint shows *where the answer could be*; it never shows *the answer*.

**Why in-round narrowing beats the alternatives**

| Approach | Problem |
|---|---|
| Help only after a lost round (FW-09.11) | Good for reading clues, but the child has already lost the round. Frustration happens inside the round. |
| Bullseye / spotlight circle centred on the answer | Kids learn to tap the middle of a circle, so the circle *is* the answer. Not a narrowing hint. |
| Reveal or remove all but the answer | Pinpoints. Removes the "aha!" and the learning. |
| **Narrow the field (this spec)** | Uses meaningful structure (country, region, range, layer, period). The child still has to search, compare and decide, so the win is earned and geography/subject knowledge grows. |

**Goals**
1. Rescue before defeat: offer help after 2 wrong tries on the current target, while the round is still open.
2. Never pinpoint: every hint leaves at least 2 candidates (or a zone/range that holds more than one plausible answer).
3. Keep momentum: a solve with help is still a win, marked assisted.
4. Keep streaks honest: assisted wins do not extend a clean streak.
5. Same rules in every K–12 topic, tuned per subject.
6. Session-only, offline, no tracking, kind wording.

**Non-goals**
- No change to FW-09.11's trigger, copy, cards or speech.
- No new scoring rules beyond the assisted-win mark.
- No saved hint history, analytics or accounts.

---

## 2. Facts from \`main\` (gathered once, 2026-12-19, \`origin/main\` 51774ea)

| Fact | Where |
|---|---|
| FW-09.11: pure session logic, no storage; offer after 2 consecutive lost cases; buttons ≥52px; Cold Trail excluded | \`src/game/loop/pity-clues.ts\`, \`src/game/loop/PityClues.tsx\` |
| GeoDetective: 5 guesses per case; guesses are map taps; distance/direction feedback | \`docs/geodetective.md\`, README |
| "Map Taps" = the **Expeditions Map** game (Globe / Country / State) on the Map Games shelf, inspired by MapTap; **one locked pin per place** | README "How a round goes", \`src/components/map-games-shelf.tsx\` |
| Capitals & Flags pack: 110 cases, all direction A ("find the capital of X"), 60 country + 50 US-state subjects | \`public/packs/capitals/loop-meta.json\` |
| Country/state polygons already vendored and painted by an existing highlight painter (gold fill, dark casing, bold outline; static under reduced motion) | \`src/map/region-highlight.ts\`, \`src/map/atlas-data.ts\`, \`src/lib/atlas-geometry.ts\` |
| Point → containing country/state lookup exists | \`src/map/highlight.ts\` (\`locateHighlight\`) |
| UN M49 subregions already grouped by ISO code in comments (Western Africa, South-eastern Asia, …) | \`src/game/data/iso-continents.ts\` |
| Subject cases: mostly 3-choice questions; a few typed-number answers; some gesture stages | \`src/subjects/*/items.ts\`, \`src/subjects/kit/answer.ts\` |
| Subject lose path: on the **second distinct wrong answer** the solved summary is revealed | \`src/subjects/shared/lose-reveal.ts\` (\`LOSE_REVEAL_AFTER_WRONG = 2\`) |
| Age bands: 7-10, 10-18, 18+ | \`src/game/age-profile/bands.ts\` |
| Entry JS gzip limit 323,865 B | \`scripts/check-entry-size.mjs\` |

### K–12 topic inventory (every topic found on \`main\`)

| # | Topic | Where | Status on main |
|---|---|---|---|
| 1 | GeoDetective (Detective Maps) | \`src/game/loop/\` | Live |
| 2 | Expeditions Map — Globe / Country / State (Map Taps) | Map Games shelf | Live |
| 3 | Cold Trail | \`src/game/coldtrail/\` | Live |
| 4 | Capitals & Flags | \`public/packs/capitals/\` | Live |
| 5 | Pick the flag | \`src/game/flags/pick-flag.ts\` | Live (FW-10.14 done) |
| 6 | Review deck (missed places) | Map Games shelf | Live |
| 7 | Math | \`src/subjects/math/\` | Live (\`released: true\`) |
| 8 | Physics | \`src/subjects/physics/\` | Live |
| 9 | Chemistry | \`src/subjects/chemistry/\` | Live |
| 10 | General knowledge | \`src/subjects/general-knowledge/\` | Live |
| 11 | Social studies | \`src/subjects/social-studies/\` | Live |
| 12 | Journals (7 story collections) | \`src/subjects/journals/\` | Live |
| 13 | Mental Math | \`src/subjects/mental-math/\` | Built, dark (\`released: false\`), FW-10.4 in progress |
| 14 | Soil Lab | \`src/subjects/soil-lab/\` | Built, dark, FW-10.7 backlog |
| 15 | Forest Cruiser | \`src/subjects/forest-cruiser/\` | Built, dark, FW-10.8 in progress |
| 16 | Field Maps (Field Instruments and Maps) | \`src/subjects/field-maps/\` | Built, dark, FW-10.9 in progress |
| 17 | Water & Watershed | \`src/subjects/water-watershed/\` | Built, dark, FW-10.10 in progress |
| 18 | Wildlife | kanban FW-10.11, board "Nature Competition" | Planned, no module folder yet |
| 19 | Science expansion / Predict-and-see scenes | board "Physics & Chemistry" | Planned |
| 20 | Truce pennant (capitals end screen) | FW-10.1 backlog, board "Capitals" | Parked; not a question mode → out of scope |

---

## 3. Trigger and state machine

### 3.1 Trigger
- Count **wrong tries on the current target/question**. After the **2nd wrong try**, raise the offer **if the round is still open**.
- The offer is a card in flow (never covering the map, heading or controls), with two buttons ≥52px: **"Yes, narrow it down"** and **"No thanks, I'll keep looking"**.
- Never auto-applied. Declining is final for this target: no re-offer on later wrong tries of the same target.
- One offer per target. A new target resets the counter.

### 3.2 States

\`\`\`
IDLE ──wrong #1──▶ ONE_MISS ──wrong #2 (round still open, charge available)──▶ OFFERED
OFFERED ──accept──▶ ACTIVE (hint drawn, charge spent if charges apply, target marked assisted)
OFFERED ──decline / next target──▶ DECLINED (no hint; normal rules continue)
ACTIVE ──solve──▶ ASSISTED_WIN      ACTIVE ──round ends unsolved──▶ normal end
any state ──new target──▶ IDLE
\`\`\`

### 3.3 Per-mode meaning of "2 wrong tries" and "round still open"

| Mode | Wrong try | Still open after 2nd wrong? | Rule |
|---|---|---|---|
| GeoDetective (5 guesses) | A wrong guess | Yes (3 guesses left) | Offer after the 2nd wrong guess, in the same case. |
| Capitals & Flags (GeoDetective engine) | A wrong guess | Yes | Same as GeoDetective. |
| Expeditions Map (Map Taps, **one pin per place**) | A miss on a place | **No** — the place ends on its one miss | **Locked (Veeresh, 2026-12-19), D-1 Option A:** keep 1 pin per place; after **2 consecutive missed places**, offer the zone **before the pin is dropped on the next place**. |
| Subject cases (3-choice / typed / stage) | A distinct wrong answer | Today **no**: the 2nd distinct wrong reveals the answer (lose path) | **Locked (Veeresh, 2026-12-19), D-2 Option A:** on the 2nd distinct wrong, offer the narrowing hint first ("Narrow it down?" vs "Show answer"). Accept → hint + a 3rd try for an assisted win; decline, or miss try 3 → today's lose reveal. |
| Pick the flag (4 cards, one pick) | A wrong pick | Depends on its retry rule | Same rule as subject cases once its retry rule is confirmed in build. |

### 3.4 Coexistence with FW-09.11
- FW-09.11 counts **lost cases** and offers an extra **text** clue card for the **next** case. This feature counts **wrong guesses inside a case** and offers a **map zone** in the **same** case.
- Separate state objects. The new module never reads or writes \`PityClueState\`.
- If a case was dealt with FW-09.11's extra card, the in-round zone can still be offered after 2 wrong guesses (they help differently: read vs search). Both used → still one assisted win.
- Copy must not reuse FW-09.11's lines, so kids can tell the two helps apart.

---

## 4. Game economy and age bands

### 4.1 Assisted win
- A solve after accepting a narrowing hint = **win**. Progress and momentum are kept.
- It is marked **assisted**: a small silver "Helped" mark (icon + text, never colour alone).
- It **does not extend the clean streak**; the clean streak **pauses** (does not reset) — **Locked (Veeresh, 2026-12-19), D-3**.
- Score: unchanged in v1 except the assisted mark (no hidden penalty).

### 4.2 Charges by age band

| Band | Charges | Recharge |
|---|---|---|
| 7–10 | Unlimited optional offers after 2 misses | n/a |
| 10–18 | 3 per session (configurable 2–3 per mode) | +1 every 3 **clean** solves, cap 3 |
| 18+ | Same as 10–18 | Same |

- A charge is spent only when the child **accepts**. Declining costs nothing.
- With 0 charges, no offer appears; play continues normally.
- Charge count shown as small icons with a text label ("2 hints left"), never a countdown or pressure.

### 4.3 Session-only
- Charges, counters and assisted marks live in memory for the session only.
- Never written to localStorage, IndexedDB, cookies or a server. No analytics event.
- Reload or Start over → fresh session values.

### 4.4 Wording
- Encouraging, never shaming: "Want to narrow it down?", "Look in Southeast Asia." Never "You failed" or "You needed help".

---

## 5. Detective Maps and Map Taps — detailed rules

### 5.1 Shared map rules
- Highlight **real polygons** from the vendored atlas (country / state shapes), drawn with the existing region-highlight painter style plus a **dashed outline** so the hint is not colour-only.
- **Never** draw a circle, ring or pin centred on the answer.
- Fit the camera to the hinted zone only if the zone is off-screen; never zoom to the answer.
- Zone must always contain the answer (checked by point-in-polygon in tests).

### 5.2 GeoDetective (Detective Maps)

| Target type | Hint zone | Never |
|---|---|---|
| City / landmark / place | The **host country** polygon (host state in a US-state edition) | The exact pin or coordinates |
| Country (if a country-target case exists) | A **4–5 country neighbourhood**: the answer's UN M49 subregion, trimmed or padded to 4–5 countries including the answer | Only the answer country |
| Ocean / "Open Water" target | Not offered in v1 (no polygon) | — |

Capitals & Flags (direction A names the country/state): lighting the named host country/state shows **where that land is**, which helps a child who knows the name but not the location; the capital city inside it is still to be found. For large countries the capital can be anywhere inside, so it stays a search.

### 5.3 Expeditions Map (Map Taps)

| Edition / target | Hint zone |
|---|---|
| Globe, country target | Its **subregion** or a cluster of **4–6 neighbouring countries**, including the answer |
| Globe, capital / city / landmark | The **host country** |
| Country edition, state/city target | Host state, or a cluster of neighbouring states |
| State edition, town/landmark | The host state is already the whole map → hint a **half or quadrant of the state** by real county/region grouping, never a centre circle — **Locked (Veeresh, 2026-12-19), D-4** |

### 5.4 Edge cases
- **Tiny countries/islands** (Malta, Singapore, Vatican, Monaco, small island states): draw the polygon plus a **dashed halo ring around the whole island** with a minimum on-screen size (~24px), so it is visible; the halo outlines the island and is not centred as a bullseye target for tapping. If the host is tiny and the target is a city, widen to the island plus nearby sea label area is **not** allowed to become a circle; instead widen to the subregion (e.g., Southern Europe) — proposed default.
- **Large countries** (Russia, Canada, Brazil, USA): good host zones for city/landmark hunts; no extra split in v1.
- **Cross-border / antimeridian** shapes (Russia, Fiji, Alaska): reuse the atlas painter's antimeridian handling.
- **Disputed or missing ISO codes**: if the host polygon cannot be resolved, do not offer the hint (fail closed), and do not spend a charge.
- **Territories**: use the atlas feature that contains the point; if it is a dependency, hint the dependency shape.
- **Target already inside the hinted zone is required**; property test over all deck places.

---

## 6. K–12 topic matrix

Rule for every row: the hint **narrows** and leaves **at least 2 candidates** (or a range/zone with more than one plausible answer). Screen-reader text is announced politely.

| Topic | Status | Answer form | Non-pinpointing hint | Screen-reader text (example) | Edge cases |
|---|---|---|---|---|---|
| GeoDetective | Live | Map tap, 5 guesses | §5.2 host country / 4–5 country neighbourhood | "Hint on: look inside Brazil." | Tiny islands, ocean targets |
| Expeditions Map (Map Taps) | Live | One pin per place | §5.3 subregion / 4–6 neighbours / host country | "Hint on: look in South-eastern Asia." | One-pin rule: zone offered on the next place after 2 misses in a row (D-1, locked) |
| Cold Trail | Live | Triangulation rings | **Excluded** (as FW-09.11 excludes it): its rings already narrow the field | — | Revisit only on owner ask |
| Capitals & Flags | Live | Map tap, 5 guesses | Light the named country or US state | "Hint on: look inside the highlighted country." | US states use state polygons |
| Pick the flag | Live | 4 flag cards | Fade **1 of the 3 wrong cards** (dashed outline + "not this one"), leaving 3 cards | "Hint on: one flag is ruled out." | Never fade to only the answer |
| Review deck | Live | Same as Expeditions | Same as Expeditions Map; assisted mark shown | Same | Practice only |
| Math | Live | 3 choices | Fade 1 wrong choice; for number ideas, show a **strategy step** (e.g., "start with the tens") | "Hint on: one answer is ruled out. Try starting with the tens." | Word problems: name the operation type, not the result |
| Mental Math | Dark, in progress | 3 choices, drag stage | Name the **trick or first step** ("use the percent cross-out"), or a bracket for the result | "Hint on: the ticket trick helps here." | Drag stage: highlight the box group to fill, not the chips' order |
| Physics | Live | 3 choices | Point to the **rule or quantity** that matters ("compare the forces"), fade 1 wrong choice | "Hint on: think about which force is bigger." | Predict-and-see: hint before the prediction only |
| Chemistry | Live | 3 choices | Point to the **property family** (solid/liquid/gas, metal/non-metal), fade 1 wrong choice | "Hint on: think about whether it is a metal." | Never name the substance |
| General knowledge | Live | 3 choices, globe overlay | Fade 1 wrong choice; globe items: light the continent/subregion | "Hint on: one answer is ruled out." | — |
| Social studies | Live | 3 choices | Narrow to **time period or region** ("this happened in the 1900s"), fade 1 wrong choice | "Hint on: this happened in the last century." | People: hint the field (leader, explorer), not the name |
| Journals (7 collections) | Live | 3 choices + follow-up | Hint the **story detail to re-check** ("listen again for the place"), fade 1 wrong choice | "Hint on: listen again for where it happened." | Follow-up question gets its own counter |
| Soil Lab | Dark, backlog | 3 choices, 1 typed number, texture triangle stage | Fade 1 wrong choice; typed: give a **range** (e.g., "between 20 and 40"); triangle: highlight a **band** of the triangle | "Hint on: the answer is between 20 and 40." | Range must hold at least 3 plausible values |
| Forest Cruiser | Dark, in progress | 3 choices, 2 typed numbers, clinometer stage | Fade 1 wrong choice; typed: range; clinometer: show **which measurement to use**, not the value | "Hint on: use the tree's height and distance." | Range width ≥ 3 units |
| Field Maps | Dark, in progress | 3 choices, compass dial stage | Fade 1 wrong choice; compass: highlight a **quarter of the dial** holding the bearing | "Hint on: look in the north-east quarter of the dial." | Quarter, never a single tick |
| Water & Watershed | Dark, in progress | 3 choices, flow-trace stage | Fade 1 wrong choice; flow trace: highlight the **starting area** of the flow, not the path | "Hint on: the water starts in the high ground." | Reduced motion: static highlight |
| Wildlife | Planned | Not built | Design contract: highlight the **habitat or 2–3 candidate zones**, never the animal/spot | "Hint on: look where this animal lives." | Apply when the module lands |
| Science expansion / Predict-and-see | Planned | Not built | Same as Physics/Chemistry | Same | Apply when built |
| Truce pennant | Parked | End screen | Out of scope | — | — |

Fade rule for choice questions: a faded choice stays visible but marked with a dashed strike and "ruled out" text, and is **still tappable** (never disabled silently), so a child can change their mind. With 3 choices, fading 1 wrong choice leaves 2.

---

## 7. Accessibility and child safety

1. **Never colour-only:** highlight fill + dashed/patterned border; faded choices get a dashed strike + "ruled out" label.
2. **Reduced motion:** static outline, no pulse (matches the existing region-highlight behaviour).
3. **Screen readers:** one \`aria-live="polite"\` message when the hint turns on, naming the zone/range, never the answer.
4. **Keyboard:** offer buttons and hint state reachable and visible-focus; map hints also described in text.
5. **Targets:** offer buttons ≥52px (FW-09.11 size); any other control ≥44px.
6. **In flow:** the offer card pushes content down; never covers the heading, map or controls.
7. **Privacy:** session-only, no storage, no tracking, no personal data, works offline.
8. **Safety:** kind wording; help is offered, never forced; declining never punished.
9. **Competitive / shared modes:** friend challenges and Cold Trail are **excluded** so shared results stay comparable — **Locked (Veeresh, 2026-12-19), D-5**.

---

## 8. Shared architecture contract

- New pure module \`src/game/pity/narrow-field.ts\` (no React, no storage): state machine (§3.2), wrong-try counter, charges by band, assisted-win mark. Modelled on \`pity-clues.ts\` style; does not import it.
- New pure resolver \`src/game/pity/hint-zone.ts\`: target → zone descriptor (\`host-country\`, \`host-state\`, \`subregion\`, \`neighbours\`), using \`locateHighlight\`, atlas ids and an explicit UN M49 subregion table promoted from the comments in \`iso-continents.ts\`.
- Subject hints: each subject provides an optional \`narrowHint(item)\` in its own lazy chunk (fade choice / range / stage band). Subjects without one fall back to "fade 1 wrong choice".
- Offer card UI shared, in the FW-09.11 parchment style, lazy-loaded with the game/subject chunk.
- Map painting reuses \`src/map/region-highlight.ts\` layers with a dashed-outline variant.
- **Bundle:** nothing new in the entry chunk; gzip entry must stay ≤ 323,865 B; offline-first (all data vendored).
- Layers: content (layer 1) never imports screens; lint:arch must pass.

---

## 9. Acceptance criteria

1. **AC-1** After the 2nd wrong try on a target, and only if the round is still open, the optional offer appears; it never appears after 0 or 1 wrong tries.
2. **AC-2** The hint is never applied without the child tapping accept; declining is final for that target.
3. **AC-3** GeoDetective city/landmark/capital target: hint lights the host country (or host state), never a pin, circle or coordinates.
4. **AC-4** Country target: hint lights 4–5 countries (subregion/neighbours) including the answer, never only the answer.
5. **AC-5** Map Taps country target: subregion or 4–6 neighbours including the answer; capital/city/landmark: host country.
6. **AC-6** Every hinted zone contains the answer, for every deck place (property test); tiny islands stay visible with a dashed halo or widened subregion.
7. **AC-7** No bullseye/centre circle is ever drawn by the hint.
8. **AC-8** Each K–12 topic in §6 follows its row; every hint leaves ≥2 candidates; choice questions fade exactly 1 wrong choice; ranges hold ≥3 plausible values.
9. **AC-9** Solve after accepting = win with assisted mark; clean streak not extended.
10. **AC-10** Ages 7–10: unlimited offers. Ages 10–18 and 18+: 3 charges per session, +1 per 3 clean solves, cap 3; accept spends 1; decline spends 0; 0 charges → no offer.
11. **AC-11** No hint/charge/assisted state is written to any storage or sent over the network.
12. **AC-12** Not colour-only; reduced motion static; polite live announcement names the zone, not the answer; buttons ≥52px; keyboard operable.
13. **AC-13** FW-09.11 behaviour and tests unchanged; the two features can both occur without conflict.
14. **AC-14** Cold Trail and friend challenges show no offer.
15. **AC-15** Entry JS gzip ≤ 323,865 B; typecheck, lint:arch, lint:nav, check:provenance pass.
16. **AC-16** /kanban and /board cards updated in the same push as any build.

### AC → test matrix

| AC | Unit | Integration / e2e | Black-box |
|---|---|---|---|
| 1, 2 | state machine: counters, decline final | detective: offer after 2nd wrong guess | play a case, miss twice, see offer |
| 3, 4, 5, 6, 7 | resolver: host/subregion, contains-answer property, no circle | map layer draws dashed zone | tiny island + large country screenshots |
| 8 | per-subject hint: ≥2 candidates | subject case offer flow | one item per topic |
| 9, 10 | economy: assisted mark, charges, recharge, cap, bands | end screen shows assisted mark | band 7–10 vs 10–18 |
| 11 | storage spy: zero writes | reload resets | — |
| 12 | a11y attributes | axe / keyboard pass | screen reader spot check |
| 13 | existing pity-clues tests | FW-09.11 e2e unchanged | — |
| 14 | mode gate | Cold Trail / challenge e2e | — |
| 15 | — | CI checks | — |
| 16 | kanban-data test, board fresh | — | — |

---

## 10. Owner decisions — all Locked (Veeresh, 2026-12-19)

| ID | Question | Ruling — **Locked (Veeresh, 2026-12-19)** |
|---|---|---|
| D-1 | Map Taps has one pin per place, so "2 wrong tries on the current target" can't happen. | **Option A:** keep 1 pin per place; offer the glowing search zone on the next place after 2 missed places in a row. |
| D-2 | Subject cases reveal the answer on the 2nd distinct wrong. | **Option A:** on the 2nd distinct wrong try, offer the narrowing hint first ("Narrow it down?" vs "Show answer"); accepting grants a 3rd try for an assisted win; declining or missing try 3 falls back to today's reveal. |
| D-3 | Assisted win: pause or reset the clean streak? | **Pause** the clean streak (do not reset it). |
| D-4 | State edition: the host state is the whole map. | Light up a **half or quarter of the state**. |
| D-5 | Friend challenges excluded? | **Excluded**, same as Cold Trail. |

---

## 11. Six-seat council verdict

Facts: §2 (gathered once).

| Seat | Judgment |
|---|---|
| 🎓 Learning / Pedagogy | APPROVE. Narrowing by real structure (country, region, range, habitat) builds knowledge; keep ≥2 candidates so the child still reasons. |
| 🎮 Kids' Game Design & Economy | APPROVE. D-1 and D-2 are locked as Option A. Rescue before defeat keeps flow; assisted mark + charges stop "miss twice on purpose" farming for older bands; unlimited for 7–10. |
| ♿ Accessibility | APPROVE; §7 is a build requirement: dashed border, static reduced motion, polite announcement, ≥52px buttons, keyboard. |
| 🛡️ Child Safety & Privacy | APPROVE. Session-only, no tracking, optional, kind wording; exclude competitive shared modes. |
| 🧪 Subject-matter (Geography + K–12) | APPROVE. Host country / M49 subregion are sound geography; tiny islands need halo or wider subregion; ranges and faded choices fit maths and science. |
| 🏛️ Software Architect | APPROVE. One pure shared module + resolver, reuse atlas painter, subject hints in lazy chunks, entry gzip unchanged within 323,865 B. |

Council result: **Unanimous 6–0 APPROVE**. All 5 owner decisions (D-1…D-5) are locked, so no seat's approval is conditional.
