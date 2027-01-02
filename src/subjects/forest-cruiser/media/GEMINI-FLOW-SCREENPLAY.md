# Forest FW-11.3 — Gemini Flow Screenplay Pack (ReAct-SOC / CoT)

🎯 Owner generates each scene in Gemini Flow (8s/clip), returns files; builder merges into branch. 7 films x 10 scenes x 8s = 80s/film.

## Character lock sheets (paste FIRST in Flow as character reference, reuse every scene)

**EXPERT — Ranger Fern — adult female ranger, green ranger uniform, wide-brim hat** Adult female, warm brown skin, dark hair in low ponytail, kind eyes, same face every frame. Voice: female Kokoro `af_heart` (natural US female). Role: teacher — explains, demos, asks prediction. Wardrobe locked all films.

**CHILD — Maya — young girl explorer, yellow jacket, notebook** Young explorer age 9, curious, same face every frame. Voice: child Kokoro `af_bella` planned distinct. Role: asks wonder question, tries demo, says recap. Wardrobe locked all films.

**STYLE LOCK:** Pixar-style 3D storybook, warm sunlight, soft shadows, rich colour, clean uncluttered background, 16:9, 720p+. Characters speaking WITH natural lip movement synced to dialogue; silent character mouth closed.

NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

## ReAct-SOC / CoT method (every scene)

- **Reason:** what the learner must notice this scene (one idea only).
- **Act:** camera + character action that shows it (never tell-only).
- **Observe:** visible proof/check before cut; if face/tool/text wrong, regenerate — do not accept.
- **CoT chain:** scene N last frame = scene N+1 first frame (use Flow extend / first-last-frame). Keep wardrobe, props, light direction continuous.

## Merge instructions

1. Generate scenes in order, name files `public/media/forest/<topic>-scene01.mp4` … `scene10.mp4`.
2. Return all 70 clips (or per film 10). Builder concatenates ffmpeg, muxes Kokoro narration, burns exact captions from dialogue below, card loop 4s, QA face-lock frame-by-frame.
3. Reject/regenerate any clip: face morph, zombie/unsynced mouth, wrong gender voice, burned text, warped tool.


---
## Film: Meet the Forest (`meet-the-forest`) — 10 scenes x 8s
Setting: sunlit forest clearing, canopy understory floor layers

### Scene 1/10 — WIDE ESTABLISHING (0–8s)
- **Reason (CoT):** learner notices beat 1 of Meet the Forest; one idea, no new terms beyond dialogue.
- **Act:** sunlit forest clearing, canopy understory floor layers. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** WIDE ESTABLISHING; **zoom:** 24mm wide pane, slow dolly-in; **navigation:** pan left-to-right following characters entering frame; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, CHILD speaking, lip-sync):** "Maya the explorer and Ranger Fern step under tall trees."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. sunlit forest clearing, canopy understory floor layers. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: WIDE ESTABLISHING, 24mm wide pane, slow dolly-in, pan left-to-right following characters entering frame. Action showing: Maya the explorer and Ranger Fern step under tall trees. CHILD speaks with natural lip movement synced to dialogue: "Maya the explorer and Ranger Fern step under tall trees." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 2/10 — MEDIUM TWO-SHOT (8–16s)
- **Reason (CoT):** learner notices beat 2 of Meet the Forest; one idea, no new terms beyond dialogue.
- **Act:** sunlit forest clearing, canopy understory floor layers. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** MEDIUM TWO-SHOT; **zoom:** 35mm pane, gentle push-in (zoom in); **navigation:** arc navigation 30 degrees around pair, keep faces 3/4; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Sunlight sparkles through leaves like gold coins."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. sunlit forest clearing, canopy understory floor layers. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: MEDIUM TWO-SHOT, 35mm pane, gentle push-in (zoom in), arc navigation 30 degrees around pair, keep faces 3/4. Action showing: Sunlight sparkles through leaves like gold coins. EXPERT speaks with natural lip movement synced to dialogue: "Sunlight sparkles through leaves like gold coins." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 3/10 — CLOSE-UP EXPERT (16–24s)
- **Reason (CoT):** learner notices beat 3 of Meet the Forest; one idea, no new terms beyond dialogue.
- **Act:** sunlit forest clearing, canopy understory floor layers. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** CLOSE-UP EXPERT; **zoom:** 50mm pane, slow zoom-in to face; **navigation:** locked-off, expert left third, eyeline to child; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "The canopy is the leafy roof."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. sunlit forest clearing, canopy understory floor layers. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: CLOSE-UP EXPERT, 50mm pane, slow zoom-in to face, locked-off, expert left third, eyeline to child. Action showing: The canopy is the leafy roof. EXPERT speaks with natural lip movement synced to dialogue: "The canopy is the leafy roof." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 4/10 — INSERT / DETAIL (24–32s)
- **Reason (CoT):** learner notices beat 4 of Meet the Forest; one idea, no new terms beyond dialogue.
- **Act:** sunlit forest clearing, canopy understory floor layers. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** INSERT / DETAIL; **zoom:** 85mm macro pane, rack focus; **navigation:** tilt down from hands to tool/sample, no faces; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, CHILD speaking, lip-sync):** "Below it, smaller trees and shrubs grow in the understory."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. sunlit forest clearing, canopy understory floor layers. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: INSERT / DETAIL, 85mm macro pane, rack focus, tilt down from hands to tool/sample, no faces. Action showing: Below it, smaller trees and shrubs grow in the understory. CHILD speaks with natural lip movement synced to dialogue: "Below it, smaller trees and shrubs grow in the understory." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 5/10 — OVER-SHOULDER CHILD (32–40s)
- **Reason (CoT):** learner notices beat 5 of Meet the Forest; one idea, no new terms beyond dialogue.
- **Act:** sunlit forest clearing, canopy understory floor layers. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** OVER-SHOULDER CHILD; **zoom:** 35mm pane over child shoulder; **navigation:** dolly forward past child toward expert/demo; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Fallen leaves cover the forest floor, where tiny creatures hide."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. sunlit forest clearing, canopy understory floor layers. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: OVER-SHOULDER CHILD, 35mm pane over child shoulder, dolly forward past child toward expert/demo. Action showing: Fallen leaves cover the forest floor, where tiny creatures hide. EXPERT speaks with natural lip movement synced to dialogue: "Fallen leaves cover the forest floor, where tiny creatures hide." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 6/10 — SIDE TRACKING (40–48s)
- **Reason (CoT):** learner notices beat 6 of Meet the Forest; one idea, no new terms beyond dialogue.
- **Act:** sunlit forest clearing, canopy understory floor layers. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** SIDE TRACKING; **zoom:** 35mm pane, lateral dolly tracking; **navigation:** characters walk left-to-right, background parallax; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Roots drink water underground."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. sunlit forest clearing, canopy understory floor layers. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: SIDE TRACKING, 35mm pane, lateral dolly tracking, characters walk left-to-right, background parallax. Action showing: Roots drink water underground. EXPERT speaks with natural lip movement synced to dialogue: "Roots drink water underground." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 7/10 — HIGH ANGLE DEMO (48–56s)
- **Reason (CoT):** learner notices beat 7 of Meet the Forest; one idea, no new terms beyond dialogue.
- **Act:** sunlit forest clearing, canopy understory floor layers. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** HIGH ANGLE DEMO; **zoom:** 24mm top-down-ish pane; **navigation:** slow zoom-out revealing full demo layout; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, CHILD speaking, lip-sync):** "The trunk holds the tree up, branches spread leaves to catch sunlight."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. sunlit forest clearing, canopy understory floor layers. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: HIGH ANGLE DEMO, 24mm top-down-ish pane, slow zoom-out revealing full demo layout. Action showing: The trunk holds the tree up, branches spread leaves to catch sunlight. CHILD speaks with natural lip movement synced to dialogue: "The trunk holds the tree up, branches spread leaves to catch sunlight." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 8/10 — CLOSE-UP CHILD (56–64s)
- **Reason (CoT):** learner notices beat 8 of Meet the Forest; one idea, no new terms beyond dialogue.
- **Act:** sunlit forest clearing, canopy understory floor layers. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** CLOSE-UP CHILD; **zoom:** 50mm pane, gentle zoom-in; **navigation:** locked-off, child right third, reaction + question; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Leaves make food for the tree."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. sunlit forest clearing, canopy understory floor layers. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: CLOSE-UP CHILD, 50mm pane, gentle zoom-in, locked-off, child right third, reaction + question. Action showing: Leaves make food for the tree. EXPERT speaks with natural lip movement synced to dialogue: "Leaves make food for the tree." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 9/10 — LOW ANGLE HERO (64–72s)
- **Reason (CoT):** learner notices beat 9 of Meet the Forest; one idea, no new terms beyond dialogue.
- **Act:** sunlit forest clearing, canopy understory floor layers. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** LOW ANGLE HERO; **zoom:** 24mm low pane, crane/dolly up; **navigation:** tilt up subject, wonder beat, faces stay human; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Look for three layers: canopy, understory, forest floor."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. sunlit forest clearing, canopy understory floor layers. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: LOW ANGLE HERO, 24mm low pane, crane/dolly up, tilt up subject, wonder beat, faces stay human. Action showing: Look for three layers: canopy, understory, forest floor. EXPERT speaks with natural lip movement synced to dialogue: "Look for three layers: canopy, understory, forest floor." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 10/10 — WIDE RESOLVE (72–80s)
- **Reason (CoT):** learner notices beat 10 of Meet the Forest; one idea, no new terms beyond dialogue.
- **Act:** sunlit forest clearing, canopy understory floor layers. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** WIDE RESOLVE; **zoom:** 24mm wide pane, slow zoom-out + dolly-back; **navigation:** pair centre, environment reveals, hold final frame 1s; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Notice where sunlight lands and shade keeps ground cool and damp."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. sunlit forest clearing, canopy understory floor layers. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: WIDE RESOLVE, 24mm wide pane, slow zoom-out + dolly-back, pair centre, environment reveals, hold final frame 1s. Action showing: Notice where sunlight lands and shade keeps ground cool and damp. EXPERT speaks with natural lip movement synced to dialogue: "Notice where sunlight lands and shade keeps ground cool and damp." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.


---
## Film: Trunk Diameter (`trunk-diameter`) — 10 scenes x 8s
Setting: big tree trunk, diameter tape, Biltmore stick

### Scene 1/10 — WIDE ESTABLISHING (0–8s)
- **Reason (CoT):** learner notices beat 1 of Trunk Diameter; one idea, no new terms beyond dialogue.
- **Act:** big tree trunk, diameter tape, Biltmore stick. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** WIDE ESTABLISHING; **zoom:** 24mm wide pane, slow dolly-in; **navigation:** pan left-to-right following characters entering frame; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, CHILD speaking, lip-sync):** "Maya hugs a trunk but cannot reach around it."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. big tree trunk, diameter tape, Biltmore stick. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: WIDE ESTABLISHING, 24mm wide pane, slow dolly-in, pan left-to-right following characters entering frame. Action showing: Maya hugs a trunk but cannot reach around it. CHILD speaks with natural lip movement synced to dialogue: "Maya hugs a trunk but cannot reach around it." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 2/10 — MEDIUM TWO-SHOT (8–16s)
- **Reason (CoT):** learner notices beat 2 of Trunk Diameter; one idea, no new terms beyond dialogue.
- **Act:** big tree trunk, diameter tape, Biltmore stick. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** MEDIUM TWO-SHOT; **zoom:** 35mm pane, gentle push-in (zoom in); **navigation:** arc navigation 30 degrees around pair, keep faces 3/4; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Foresters have clever tools for that."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. big tree trunk, diameter tape, Biltmore stick. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: MEDIUM TWO-SHOT, 35mm pane, gentle push-in (zoom in), arc navigation 30 degrees around pair, keep faces 3/4. Action showing: Foresters have clever tools for that. EXPERT speaks with natural lip movement synced to dialogue: "Foresters have clever tools for that." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 3/10 — CLOSE-UP EXPERT (16–24s)
- **Reason (CoT):** learner notices beat 3 of Trunk Diameter; one idea, no new terms beyond dialogue.
- **Act:** big tree trunk, diameter tape, Biltmore stick. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** CLOSE-UP EXPERT; **zoom:** 50mm pane, slow zoom-in to face; **navigation:** locked-off, expert left third, eyeline to child; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Distance around a trunk is circumference."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. big tree trunk, diameter tape, Biltmore stick. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: CLOSE-UP EXPERT, 50mm pane, slow zoom-in to face, locked-off, expert left third, eyeline to child. Action showing: Distance around a trunk is circumference. EXPERT speaks with natural lip movement synced to dialogue: "Distance around a trunk is circumference." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 4/10 — INSERT / DETAIL (24–32s)
- **Reason (CoT):** learner notices beat 4 of Trunk Diameter; one idea, no new terms beyond dialogue.
- **Act:** big tree trunk, diameter tape, Biltmore stick. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** INSERT / DETAIL; **zoom:** 85mm macro pane, rack focus; **navigation:** tilt down from hands to tool/sample, no faces; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, CHILD speaking, lip-sync):** "Straight distance across is diameter."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. big tree trunk, diameter tape, Biltmore stick. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: INSERT / DETAIL, 85mm macro pane, rack focus, tilt down from hands to tool/sample, no faces. Action showing: Straight distance across is diameter. CHILD speaks with natural lip movement synced to dialogue: "Straight distance across is diameter." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 5/10 — OVER-SHOULDER CHILD (32–40s)
- **Reason (CoT):** learner notices beat 5 of Trunk Diameter; one idea, no new terms beyond dialogue.
- **Act:** big tree trunk, diameter tape, Biltmore stick. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** OVER-SHOULDER CHILD; **zoom:** 35mm pane over child shoulder; **navigation:** dolly forward past child toward expert/demo; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Diameter equals circumference divided by pi, about 3.14."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. big tree trunk, diameter tape, Biltmore stick. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: OVER-SHOULDER CHILD, 35mm pane over child shoulder, dolly forward past child toward expert/demo. Action showing: Diameter equals circumference divided by pi, about 3.14. EXPERT speaks with natural lip movement synced to dialogue: "Diameter equals circumference divided by pi, about 3.14." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 6/10 — SIDE TRACKING (40–48s)
- **Reason (CoT):** learner notices beat 6 of Trunk Diameter; one idea, no new terms beyond dialogue.
- **Act:** big tree trunk, diameter tape, Biltmore stick. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** SIDE TRACKING; **zoom:** 35mm pane, lateral dolly tracking; **navigation:** characters walk left-to-right, background parallax; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Measure diameter at breast height, 4.5 feet above ground."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. big tree trunk, diameter tape, Biltmore stick. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: SIDE TRACKING, 35mm pane, lateral dolly tracking, characters walk left-to-right, background parallax. Action showing: Measure diameter at breast height, 4.5 feet above ground. EXPERT speaks with natural lip movement synced to dialogue: "Measure diameter at breast height, 4.5 feet above ground." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 7/10 — HIGH ANGLE DEMO (48–56s)
- **Reason (CoT):** learner notices beat 7 of Trunk Diameter; one idea, no new terms beyond dialogue.
- **Act:** big tree trunk, diameter tape, Biltmore stick. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** HIGH ANGLE DEMO; **zoom:** 24mm top-down-ish pane; **navigation:** slow zoom-out revealing full demo layout; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, CHILD speaking, lip-sync):** "Everyone measures at the same place."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. big tree trunk, diameter tape, Biltmore stick. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: HIGH ANGLE DEMO, 24mm top-down-ish pane, slow zoom-out revealing full demo layout. Action showing: Everyone measures at the same place. CHILD speaks with natural lip movement synced to dialogue: "Everyone measures at the same place." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 8/10 — CLOSE-UP CHILD (56–64s)
- **Reason (CoT):** learner notices beat 8 of Trunk Diameter; one idea, no new terms beyond dialogue.
- **Act:** big tree trunk, diameter tape, Biltmore stick. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** CLOSE-UP CHILD; **zoom:** 50mm pane, gentle zoom-in; **navigation:** locked-off, child right third, reaction + question; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "A diameter tape wraps around and reads diameter directly."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. big tree trunk, diameter tape, Biltmore stick. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: CLOSE-UP CHILD, 50mm pane, gentle zoom-in, locked-off, child right third, reaction + question. Action showing: A diameter tape wraps around and reads diameter directly. EXPERT speaks with natural lip movement synced to dialogue: "A diameter tape wraps around and reads diameter directly." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 9/10 — LOW ANGLE HERO (64–72s)
- **Reason (CoT):** learner notices beat 9 of Trunk Diameter; one idea, no new terms beyond dialogue.
- **Act:** big tree trunk, diameter tape, Biltmore stick. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** LOW ANGLE HERO; **zoom:** 24mm low pane, crane/dolly up; **navigation:** tilt up subject, wonder beat, faces stay human; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "A Biltmore stick is held at set distance from the eye."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. big tree trunk, diameter tape, Biltmore stick. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: LOW ANGLE HERO, 24mm low pane, crane/dolly up, tilt up subject, wonder beat, faces stay human. Action showing: A Biltmore stick is held at set distance from the eye. EXPERT speaks with natural lip movement synced to dialogue: "A Biltmore stick is held at set distance from the eye." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 10/10 — WIDE RESOLVE (72–80s)
- **Reason (CoT):** learner notices beat 10 of Trunk Diameter; one idea, no new terms beyond dialogue.
- **Act:** big tree trunk, diameter tape, Biltmore stick. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** WIDE RESOLVE; **zoom:** 24mm wide pane, slow zoom-out + dolly-back; **navigation:** pair centre, environment reveals, hold final frame 1s; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Align one edge, read where other side crosses marks."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. big tree trunk, diameter tape, Biltmore stick. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: WIDE RESOLVE, 24mm wide pane, slow zoom-out + dolly-back, pair centre, environment reveals, hold final frame 1s. Action showing: Align one edge, read where other side crosses marks. EXPERT speaks with natural lip movement synced to dialogue: "Align one edge, read where other side crosses marks." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.


---
## Film: Tree Height (`tree-height`) — 10 scenes x 8s
Setting: tall pine, tape on level ground, clinometer

### Scene 1/10 — WIDE ESTABLISHING (0–8s)
- **Reason (CoT):** learner notices beat 1 of Tree Height; one idea, no new terms beyond dialogue.
- **Act:** tall pine, tape on level ground, clinometer. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** WIDE ESTABLISHING; **zoom:** 24mm wide pane, slow dolly-in; **navigation:** pan left-to-right following characters entering frame; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, CHILD speaking, lip-sync):** "That treetop is far above my head, Ranger Fern!"
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. tall pine, tape on level ground, clinometer. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: WIDE ESTABLISHING, 24mm wide pane, slow dolly-in, pan left-to-right following characters entering frame. Action showing: That treetop is far above my head, Ranger Fern! CHILD speaks with natural lip movement synced to dialogue: "That treetop is far above my head, Ranger Fern!" Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 2/10 — MEDIUM TWO-SHOT (8–16s)
- **Reason (CoT):** learner notices beat 2 of Tree Height; one idea, no new terms beyond dialogue.
- **Act:** tall pine, tape on level ground, clinometer. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** MEDIUM TWO-SHOT; **zoom:** 35mm pane, gentle push-in (zoom in); **navigation:** arc navigation 30 degrees around pair, keep faces 3/4; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Then triangles will do the climbing for us. Watch."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. tall pine, tape on level ground, clinometer. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: MEDIUM TWO-SHOT, 35mm pane, gentle push-in (zoom in), arc navigation 30 degrees around pair, keep faces 3/4. Action showing: Then triangles will do the climbing for us. Watch. EXPERT speaks with natural lip movement synced to dialogue: "Then triangles will do the climbing for us. Watch." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 3/10 — CLOSE-UP EXPERT (16–24s)
- **Reason (CoT):** learner notices beat 3 of Tree Height; one idea, no new terms beyond dialogue.
- **Act:** tall pine, tape on level ground, clinometer. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** CLOSE-UP EXPERT; **zoom:** 50mm pane, slow zoom-in to face; **navigation:** locked-off, expert left third, eyeline to child; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Stand on level ground, measure horizontal distance to trunk."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. tall pine, tape on level ground, clinometer. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: CLOSE-UP EXPERT, 50mm pane, slow zoom-in to face, locked-off, expert left third, eyeline to child. Action showing: Stand on level ground, measure horizontal distance to trunk. EXPERT speaks with natural lip movement synced to dialogue: "Stand on level ground, measure horizontal distance to trunk." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 4/10 — INSERT / DETAIL (24–32s)
- **Reason (CoT):** learner notices beat 4 of Tree Height; one idea, no new terms beyond dialogue.
- **Act:** tall pine, tape on level ground, clinometer. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** INSERT / DETAIL; **zoom:** 85mm macro pane, rack focus; **navigation:** tilt down from hands to tool/sample, no faces; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, CHILD speaking, lip-sync):** "Sight the top: sight line, ground, trunk form right triangle."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. tall pine, tape on level ground, clinometer. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: INSERT / DETAIL, 85mm macro pane, rack focus, tilt down from hands to tool/sample, no faces. Action showing: Sight the top: sight line, ground, trunk form right triangle. CHILD speaks with natural lip movement synced to dialogue: "Sight the top: sight line, ground, trunk form right triangle." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 5/10 — OVER-SHOULDER CHILD (32–40s)
- **Reason (CoT):** learner notices beat 5 of Tree Height; one idea, no new terms beyond dialogue.
- **Act:** tall pine, tape on level ground, clinometer. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** OVER-SHOULDER CHILD; **zoom:** 35mm pane over child shoulder; **navigation:** dolly forward past child toward expert/demo; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "At 45 degrees, height above eyes equals distance."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. tall pine, tape on level ground, clinometer. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: OVER-SHOULDER CHILD, 35mm pane over child shoulder, dolly forward past child toward expert/demo. Action showing: At 45 degrees, height above eyes equals distance. EXPERT speaks with natural lip movement synced to dialogue: "At 45 degrees, height above eyes equals distance." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 6/10 — SIDE TRACKING (40–48s)
- **Reason (CoT):** learner notices beat 6 of Tree Height; one idea, no new terms beyond dialogue.
- **Act:** tall pine, tape on level ground, clinometer. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** SIDE TRACKING; **zoom:** 35mm pane, lateral dolly tracking; **navigation:** characters walk left-to-right, background parallax; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "A clinometer reads that angle."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. tall pine, tape on level ground, clinometer. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: SIDE TRACKING, 35mm pane, lateral dolly tracking, characters walk left-to-right, background parallax. Action showing: A clinometer reads that angle. EXPERT speaks with natural lip movement synced to dialogue: "A clinometer reads that angle." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 7/10 — HIGH ANGLE DEMO (48–56s)
- **Reason (CoT):** learner notices beat 7 of Tree Height; one idea, no new terms beyond dialogue.
- **Act:** tall pine, tape on level ground, clinometer. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** HIGH ANGLE DEMO; **zoom:** 24mm top-down-ish pane; **navigation:** slow zoom-out revealing full demo layout; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, CHILD speaking, lip-sync):** "Percent scale: height equals distance times percent divided by 100."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. tall pine, tape on level ground, clinometer. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: HIGH ANGLE DEMO, 24mm top-down-ish pane, slow zoom-out revealing full demo layout. Action showing: Percent scale: height equals distance times percent divided by 100. CHILD speaks with natural lip movement synced to dialogue: "Percent scale: height equals distance times percent divided by 100." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 8/10 — CLOSE-UP CHILD (56–64s)
- **Reason (CoT):** learner notices beat 8 of Tree Height; one idea, no new terms beyond dialogue.
- **Act:** tall pine, tape on level ground, clinometer. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** CLOSE-UP CHILD; **zoom:** 50mm pane, gentle zoom-in; **navigation:** locked-off, child right third, reaction + question; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "On level ground only, add eye height at end."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. tall pine, tape on level ground, clinometer. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: CLOSE-UP CHILD, 50mm pane, gentle zoom-in, locked-off, child right third, reaction + question. Action showing: On level ground only, add eye height at end. EXPERT speaks with natural lip movement synced to dialogue: "On level ground only, add eye height at end." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 9/10 — LOW ANGLE HERO (64–72s)
- **Reason (CoT):** learner notices beat 9 of Tree Height; one idea, no new terms beyond dialogue.
- **Act:** tall pine, tape on level ground, clinometer. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** LOW ANGLE HERO; **zoom:** 24mm low pane, crane/dolly up; **navigation:** tilt up subject, wonder beat, faces stay human; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Walk back until treetop sights at 45 degrees."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. tall pine, tape on level ground, clinometer. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: LOW ANGLE HERO, 24mm low pane, crane/dolly up, tilt up subject, wonder beat, faces stay human. Action showing: Walk back until treetop sights at 45 degrees. EXPERT speaks with natural lip movement synced to dialogue: "Walk back until treetop sights at 45 degrees." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 10/10 — WIDE RESOLVE (72–80s)
- **Reason (CoT):** learner notices beat 10 of Tree Height; one idea, no new terms beyond dialogue.
- **Act:** tall pine, tape on level ground, clinometer. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** WIDE RESOLVE; **zoom:** 24mm wide pane, slow zoom-out + dolly-back; **navigation:** pair centre, environment reveals, hold final frame 1s; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Distance plus eye height estimates tree height."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. tall pine, tape on level ground, clinometer. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: WIDE RESOLVE, 24mm wide pane, slow zoom-out + dolly-back, pair centre, environment reveals, hold final frame 1s. Action showing: Distance plus eye height estimates tree height. EXPERT speaks with natural lip movement synced to dialogue: "Distance plus eye height estimates tree height." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.


---
## Film: Forest Succession (`succession`) — 10 scenes x 8s
Setting: clearing to mature forest time-lapse landscape

### Scene 1/10 — WIDE ESTABLISHING (0–8s)
- **Reason (CoT):** learner notices beat 1 of Forest Succession; one idea, no new terms beyond dialogue.
- **Act:** clearing to mature forest time-lapse landscape. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** WIDE ESTABLISHING; **zoom:** 24mm wide pane, slow dolly-in; **navigation:** pan left-to-right following characters entering frame; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, CHILD speaking, lip-sync):** "Maya finds sunny clearing where tall trees once stood."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. clearing to mature forest time-lapse landscape. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: WIDE ESTABLISHING, 24mm wide pane, slow dolly-in, pan left-to-right following characters entering frame. Action showing: Maya finds sunny clearing where tall trees once stood. CHILD speaks with natural lip movement synced to dialogue: "Maya finds sunny clearing where tall trees once stood." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 2/10 — MEDIUM TWO-SHOT (8–16s)
- **Reason (CoT):** learner notices beat 2 of Forest Succession; one idea, no new terms beyond dialogue.
- **Act:** clearing to mature forest time-lapse landscape. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** MEDIUM TWO-SHOT; **zoom:** 35mm pane, gentle push-in (zoom in); **navigation:** arc navigation 30 degrees around pair, keep faces 3/4; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Is forest gone, or beginning again?"
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. clearing to mature forest time-lapse landscape. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: MEDIUM TWO-SHOT, 35mm pane, gentle push-in (zoom in), arc navigation 30 degrees around pair, keep faces 3/4. Action showing: Is forest gone, or beginning again? EXPERT speaks with natural lip movement synced to dialogue: "Is forest gone, or beginning again?" Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 3/10 — CLOSE-UP EXPERT (16–24s)
- **Reason (CoT):** learner notices beat 3 of Forest Succession; one idea, no new terms beyond dialogue.
- **Act:** clearing to mature forest time-lapse landscape. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** CLOSE-UP EXPERT; **zoom:** 50mm pane, slow zoom-in to face; **navigation:** locked-off, expert left third, eyeline to child; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "After disturbance, sun-loving grasses and flowers arrive first."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. clearing to mature forest time-lapse landscape. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: CLOSE-UP EXPERT, 50mm pane, slow zoom-in to face, locked-off, expert left third, eyeline to child. Action showing: After disturbance, sun-loving grasses and flowers arrive first. EXPERT speaks with natural lip movement synced to dialogue: "After disturbance, sun-loving grasses and flowers arrive first." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 4/10 — INSERT / DETAIL (24–32s)
- **Reason (CoT):** learner notices beat 4 of Forest Succession; one idea, no new terms beyond dialogue.
- **Act:** clearing to mature forest time-lapse landscape. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** INSERT / DETAIL; **zoom:** 85mm macro pane, rack focus; **navigation:** tilt down from hands to tool/sample, no faces; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, CHILD speaking, lip-sync):** "Shrubs and young trees follow."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. clearing to mature forest time-lapse landscape. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: INSERT / DETAIL, 85mm macro pane, rack focus, tilt down from hands to tool/sample, no faces. Action showing: Shrubs and young trees follow. CHILD speaks with natural lip movement synced to dialogue: "Shrubs and young trees follow." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 5/10 — OVER-SHOULDER CHILD (32–40s)
- **Reason (CoT):** learner notices beat 5 of Forest Succession; one idea, no new terms beyond dialogue.
- **Act:** clearing to mature forest time-lapse landscape. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** OVER-SHOULDER CHILD; **zoom:** 35mm pane over child shoulder; **navigation:** dolly forward past child toward expert/demo; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Taller trees shade ground, mature forest can develop."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. clearing to mature forest time-lapse landscape. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: OVER-SHOULDER CHILD, 35mm pane over child shoulder, dolly forward past child toward expert/demo. Action showing: Taller trees shade ground, mature forest can develop. EXPERT speaks with natural lip movement synced to dialogue: "Taller trees shade ground, mature forest can develop." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 6/10 — SIDE TRACKING (40–48s)
- **Reason (CoT):** learner notices beat 6 of Forest Succession; one idea, no new terms beyond dialogue.
- **Act:** clearing to mature forest time-lapse landscape. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** SIDE TRACKING; **zoom:** 35mm pane, lateral dolly tracking; **navigation:** characters walk left-to-right, background parallax; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "This gradual change is succession."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. clearing to mature forest time-lapse landscape. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: SIDE TRACKING, 35mm pane, lateral dolly tracking, characters walk left-to-right, background parallax. Action showing: This gradual change is succession. EXPERT speaks with natural lip movement synced to dialogue: "This gradual change is succession." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 7/10 — HIGH ANGLE DEMO (48–56s)
- **Reason (CoT):** learner notices beat 7 of Forest Succession; one idea, no new terms beyond dialogue.
- **Act:** clearing to mature forest time-lapse landscape. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** HIGH ANGLE DEMO; **zoom:** 24mm top-down-ish pane; **navigation:** slow zoom-out revealing full demo layout; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, CHILD speaking, lip-sync):** "Primary succession starts where there is no soil, bare rock."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. clearing to mature forest time-lapse landscape. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: HIGH ANGLE DEMO, 24mm top-down-ish pane, slow zoom-out revealing full demo layout. Action showing: Primary succession starts where there is no soil, bare rock. CHILD speaks with natural lip movement synced to dialogue: "Primary succession starts where there is no soil, bare rock." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 8/10 — CLOSE-UP CHILD (56–64s)
- **Reason (CoT):** learner notices beat 8 of Forest Succession; one idea, no new terms beyond dialogue.
- **Act:** clearing to mature forest time-lapse landscape. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** CLOSE-UP CHILD; **zoom:** 50mm pane, gentle zoom-in; **navigation:** locked-off, child right third, reaction + question; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Secondary succession starts where soil remains."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. clearing to mature forest time-lapse landscape. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: CLOSE-UP CHILD, 50mm pane, gentle zoom-in, locked-off, child right third, reaction + question. Action showing: Secondary succession starts where soil remains. EXPERT speaks with natural lip movement synced to dialogue: "Secondary succession starts where soil remains." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 9/10 — LOW ANGLE HERO (64–72s)
- **Reason (CoT):** learner notices beat 9 of Forest Succession; one idea, no new terms beyond dialogue.
- **Act:** clearing to mature forest time-lapse landscape. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** LOW ANGLE HERO; **zoom:** 24mm low pane, crane/dolly up; **navigation:** tilt up subject, wonder beat, faces stay human; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Path is not fixed: seeds, soil, water, climate change growth."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. clearing to mature forest time-lapse landscape. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: LOW ANGLE HERO, 24mm low pane, crane/dolly up, tilt up subject, wonder beat, faces stay human. Action showing: Path is not fixed: seeds, soil, water, climate change growth. EXPERT speaks with natural lip movement synced to dialogue: "Path is not fixed: seeds, soil, water, climate change growth." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 10/10 — WIDE RESOLVE (72–80s)
- **Reason (CoT):** learner notices beat 10 of Forest Succession; one idea, no new terms beyond dialogue.
- **Act:** clearing to mature forest time-lapse landscape. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** WIDE RESOLVE; **zoom:** 24mm wide pane, slow zoom-out + dolly-back; **navigation:** pair centre, environment reveals, hold final frame 1s; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Line up cards: clearing, grasses, shrubs, young trees, mature forest."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. clearing to mature forest time-lapse landscape. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: WIDE RESOLVE, 24mm wide pane, slow zoom-out + dolly-back, pair centre, environment reveals, hold final frame 1s. Action showing: Line up cards: clearing, grasses, shrubs, young trees, mature forest. EXPERT speaks with natural lip movement synced to dialogue: "Line up cards: clearing, grasses, shrubs, young trees, mature forest." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.


---
## Film: Spacing and Plots (`spacing-and-plots`) — 10 scenes x 8s
Setting: marked forest plot, rows of young trees, tape

### Scene 1/10 — WIDE ESTABLISHING (0–8s)
- **Reason (CoT):** learner notices beat 1 of Spacing and Plots; one idea, no new terms beyond dialogue.
- **Act:** marked forest plot, rows of young trees, tape. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** WIDE ESTABLISHING; **zoom:** 24mm wide pane, slow dolly-in; **navigation:** pan left-to-right following characters entering frame; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, CHILD speaking, lip-sync):** "Counting every tree would take forever."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. marked forest plot, rows of young trees, tape. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: WIDE ESTABLISHING, 24mm wide pane, slow dolly-in, pan left-to-right following characters entering frame. Action showing: Counting every tree would take forever. CHILD speaks with natural lip movement synced to dialogue: "Counting every tree would take forever." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 2/10 — MEDIUM TWO-SHOT (8–16s)
- **Reason (CoT):** learner notices beat 2 of Spacing and Plots; one idea, no new terms beyond dialogue.
- **Act:** marked forest plot, rows of young trees, tape. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** MEDIUM TWO-SHOT; **zoom:** 35mm pane, gentle push-in (zoom in); **navigation:** arc navigation 30 degrees around pair, keep faces 3/4; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Ranger Fern marks one small plot instead."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. marked forest plot, rows of young trees, tape. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: MEDIUM TWO-SHOT, 35mm pane, gentle push-in (zoom in), arc navigation 30 degrees around pair, keep faces 3/4. Action showing: Ranger Fern marks one small plot instead. EXPERT speaks with natural lip movement synced to dialogue: "Ranger Fern marks one small plot instead." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 3/10 — CLOSE-UP EXPERT (16–24s)
- **Reason (CoT):** learner notices beat 3 of Spacing and Plots; one idea, no new terms beyond dialogue.
- **Act:** marked forest plot, rows of young trees, tape. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** CLOSE-UP EXPERT; **zoom:** 50mm pane, slow zoom-in to face; **navigation:** locked-off, expert left third, eyeline to child; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Trees in rows have spacing between them."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. marked forest plot, rows of young trees, tape. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: CLOSE-UP EXPERT, 50mm pane, slow zoom-in to face, locked-off, expert left third, eyeline to child. Action showing: Trees in rows have spacing between them. EXPERT speaks with natural lip movement synced to dialogue: "Trees in rows have spacing between them." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 4/10 — INSERT / DETAIL (24–32s)
- **Reason (CoT):** learner notices beat 4 of Spacing and Plots; one idea, no new terms beyond dialogue.
- **Act:** marked forest plot, rows of young trees, tape. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** INSERT / DETAIL; **zoom:** 85mm macro pane, rack focus; **navigation:** tilt down from hands to tool/sample, no faces; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, CHILD speaking, lip-sync):** "10 feet apart square pattern: each tree has 100 square feet."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. marked forest plot, rows of young trees, tape. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: INSERT / DETAIL, 85mm macro pane, rack focus, tilt down from hands to tool/sample, no faces. Action showing: 10 feet apart square pattern: each tree has 100 square feet. CHILD speaks with natural lip movement synced to dialogue: "10 feet apart square pattern: each tree has 100 square feet." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 5/10 — OVER-SHOULDER CHILD (32–40s)
- **Reason (CoT):** learner notices beat 5 of Spacing and Plots; one idea, no new terms beyond dialogue.
- **Act:** marked forest plot, rows of young trees, tape. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** OVER-SHOULDER CHILD; **zoom:** 35mm pane over child shoulder; **navigation:** dolly forward past child toward expert/demo; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "One acre holds 43,560 square feet."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. marked forest plot, rows of young trees, tape. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: OVER-SHOULDER CHILD, 35mm pane over child shoulder, dolly forward past child toward expert/demo. Action showing: One acre holds 43,560 square feet. EXPERT speaks with natural lip movement synced to dialogue: "One acre holds 43,560 square feet." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 6/10 — SIDE TRACKING (40–48s)
- **Reason (CoT):** learner notices beat 6 of Spacing and Plots; one idea, no new terms beyond dialogue.
- **Act:** marked forest plot, rows of young trees, tape. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** SIDE TRACKING; **zoom:** 35mm pane, lateral dolly tracking; **navigation:** characters walk left-to-right, background parallax; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Trees per acre equals 43,560 divided by spacing squared."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. marked forest plot, rows of young trees, tape. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: SIDE TRACKING, 35mm pane, lateral dolly tracking, characters walk left-to-right, background parallax. Action showing: Trees per acre equals 43,560 divided by spacing squared. EXPERT speaks with natural lip movement synced to dialogue: "Trees per acre equals 43,560 divided by spacing squared." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 7/10 — HIGH ANGLE DEMO (48–56s)
- **Reason (CoT):** learner notices beat 7 of Spacing and Plots; one idea, no new terms beyond dialogue.
- **Act:** marked forest plot, rows of young trees, tape. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** HIGH ANGLE DEMO; **zoom:** 24mm top-down-ish pane; **navigation:** slow zoom-out revealing full demo layout; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, CHILD speaking, lip-sync):** "Count trees in sample plot and expand."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. marked forest plot, rows of young trees, tape. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: HIGH ANGLE DEMO, 24mm top-down-ish pane, slow zoom-out revealing full demo layout. Action showing: Count trees in sample plot and expand. CHILD speaks with natural lip movement synced to dialogue: "Count trees in sample plot and expand." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 8/10 — CLOSE-UP CHILD (56–64s)
- **Reason (CoT):** learner notices beat 8 of Spacing and Plots; one idea, no new terms beyond dialogue.
- **Act:** marked forest plot, rows of young trees, tape. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** CLOSE-UP CHILD; **zoom:** 50mm pane, gentle zoom-in; **navigation:** locked-off, child right third, reaction + question; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Tenth-acre plot count times 10 estimates trees per acre."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. marked forest plot, rows of young trees, tape. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: CLOSE-UP CHILD, 50mm pane, gentle zoom-in, locked-off, child right third, reaction + question. Action showing: Tenth-acre plot count times 10 estimates trees per acre. EXPERT speaks with natural lip movement synced to dialogue: "Tenth-acre plot count times 10 estimates trees per acre." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 9/10 — LOW ANGLE HERO (64–72s)
- **Reason (CoT):** learner notices beat 9 of Spacing and Plots; one idea, no new terms beyond dialogue.
- **Act:** marked forest plot, rows of young trees, tape. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** LOW ANGLE HERO; **zoom:** 24mm low pane, crane/dolly up; **navigation:** tilt up subject, wonder beat, faces stay human; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Expansion factor is 1 divided by plot size in acres."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. marked forest plot, rows of young trees, tape. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: LOW ANGLE HERO, 24mm low pane, crane/dolly up, tilt up subject, wonder beat, faces stay human. Action showing: Expansion factor is 1 divided by plot size in acres. EXPERT speaks with natural lip movement synced to dialogue: "Expansion factor is 1 divided by plot size in acres." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 10/10 — WIDE RESOLVE (72–80s)
- **Reason (CoT):** learner notices beat 10 of Spacing and Plots; one idea, no new terms beyond dialogue.
- **Act:** marked forest plot, rows of young trees, tape. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** WIDE RESOLVE; **zoom:** 24mm wide pane, slow zoom-out + dolly-back; **navigation:** pair centre, environment reveals, hold final frame 1s; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Count chairs in marked square, expand, check by counting all."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. marked forest plot, rows of young trees, tape. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: WIDE RESOLVE, 24mm wide pane, slow zoom-out + dolly-back, pair centre, environment reveals, hold final frame 1s. Action showing: Count chairs in marked square, expand, check by counting all. EXPERT speaks with natural lip movement synced to dialogue: "Count chairs in marked square, expand, check by counting all." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.


---
## Film: Basal Area and Volume (`basal-area-and-volume`) — 10 scenes x 8s
Setting: forest plot, trunk cross-section discs, log cylinders

### Scene 1/10 — WIDE ESTABLISHING (0–8s)
- **Reason (CoT):** learner notices beat 1 of Basal Area and Volume; one idea, no new terms beyond dialogue.
- **Act:** forest plot, trunk cross-section discs, log cylinders. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** WIDE ESTABLISHING; **zoom:** 24mm wide pane, slow dolly-in; **navigation:** pan left-to-right following characters entering frame; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, CHILD speaking, lip-sync):** "Two forests same number trees, one feels fuller."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. forest plot, trunk cross-section discs, log cylinders. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: WIDE ESTABLISHING, 24mm wide pane, slow dolly-in, pan left-to-right following characters entering frame. Action showing: Two forests same number trees, one feels fuller. CHILD speaks with natural lip movement synced to dialogue: "Two forests same number trees, one feels fuller." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 2/10 — MEDIUM TWO-SHOT (8–16s)
- **Reason (CoT):** learner notices beat 2 of Basal Area and Volume; one idea, no new terms beyond dialogue.
- **Act:** forest plot, trunk cross-section discs, log cylinders. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** MEDIUM TWO-SHOT; **zoom:** 35mm pane, gentle push-in (zoom in); **navigation:** arc navigation 30 degrees around pair, keep faces 3/4; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Ranger Fern measures trunk thickness to explain why."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. forest plot, trunk cross-section discs, log cylinders. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: MEDIUM TWO-SHOT, 35mm pane, gentle push-in (zoom in), arc navigation 30 degrees around pair, keep faces 3/4. Action showing: Ranger Fern measures trunk thickness to explain why. EXPERT speaks with natural lip movement synced to dialogue: "Ranger Fern measures trunk thickness to explain why." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 3/10 — CLOSE-UP EXPERT (16–24s)
- **Reason (CoT):** learner notices beat 3 of Basal Area and Volume; one idea, no new terms beyond dialogue.
- **Act:** forest plot, trunk cross-section discs, log cylinders. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** CLOSE-UP EXPERT; **zoom:** 50mm pane, slow zoom-in to face; **navigation:** locked-off, expert left third, eyeline to child; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Basal area is cross-section area at breast height."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. forest plot, trunk cross-section discs, log cylinders. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: CLOSE-UP EXPERT, 50mm pane, slow zoom-in to face, locked-off, expert left third, eyeline to child. Action showing: Basal area is cross-section area at breast height. EXPERT speaks with natural lip movement synced to dialogue: "Basal area is cross-section area at breast height." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 4/10 — INSERT / DETAIL (24–32s)
- **Reason (CoT):** learner notices beat 4 of Basal Area and Volume; one idea, no new terms beyond dialogue.
- **Act:** forest plot, trunk cross-section discs, log cylinders. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** INSERT / DETAIL; **zoom:** 85mm macro pane, rack focus; **navigation:** tilt down from hands to tool/sample, no faces; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, CHILD speaking, lip-sync):** "In square feet about 0.005454 times diameter inches squared."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. forest plot, trunk cross-section discs, log cylinders. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: INSERT / DETAIL, 85mm macro pane, rack focus, tilt down from hands to tool/sample, no faces. Action showing: In square feet about 0.005454 times diameter inches squared. CHILD speaks with natural lip movement synced to dialogue: "In square feet about 0.005454 times diameter inches squared." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 5/10 — OVER-SHOULDER CHILD (32–40s)
- **Reason (CoT):** learner notices beat 5 of Basal Area and Volume; one idea, no new terms beyond dialogue.
- **Act:** forest plot, trunk cross-section discs, log cylinders. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** OVER-SHOULDER CHILD; **zoom:** 35mm pane over child shoulder; **navigation:** dolly forward past child toward expert/demo; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Add basal areas in plot, expand to per acre."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. forest plot, trunk cross-section discs, log cylinders. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: OVER-SHOULDER CHILD, 35mm pane over child shoulder, dolly forward past child toward expert/demo. Action showing: Add basal areas in plot, expand to per acre. EXPERT speaks with natural lip movement synced to dialogue: "Add basal areas in plot, expand to per acre." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 6/10 — SIDE TRACKING (40–48s)
- **Reason (CoT):** learner notices beat 6 of Basal Area and Volume; one idea, no new terms beyond dialogue.
- **Act:** forest plot, trunk cross-section discs, log cylinders. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** SIDE TRACKING; **zoom:** 35mm pane, lateral dolly tracking; **navigation:** characters walk left-to-right, background parallax; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Compare how fully stocked stands are."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. forest plot, trunk cross-section discs, log cylinders. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: SIDE TRACKING, 35mm pane, lateral dolly tracking, characters walk left-to-right, background parallax. Action showing: Compare how fully stocked stands are. EXPERT speaks with natural lip movement synced to dialogue: "Compare how fully stocked stands are." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 7/10 — HIGH ANGLE DEMO (48–56s)
- **Reason (CoT):** learner notices beat 7 of Basal Area and Volume; one idea, no new terms beyond dialogue.
- **Act:** forest plot, trunk cross-section discs, log cylinders. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** HIGH ANGLE DEMO; **zoom:** 24mm top-down-ish pane; **navigation:** slow zoom-out revealing full demo layout; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, CHILD speaking, lip-sync):** "Log roughly cylinder: volume grows diameter squared and length."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. forest plot, trunk cross-section discs, log cylinders. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: HIGH ANGLE DEMO, 24mm top-down-ish pane, slow zoom-out revealing full demo layout. Action showing: Log roughly cylinder: volume grows diameter squared and length. CHILD speaks with natural lip movement synced to dialogue: "Log roughly cylinder: volume grows diameter squared and length." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 8/10 — CLOSE-UP CHILD (56–64s)
- **Reason (CoT):** learner notices beat 8 of Basal Area and Volume; one idea, no new terms beyond dialogue.
- **Act:** forest plot, trunk cross-section discs, log cylinders. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** CLOSE-UP CHILD; **zoom:** 50mm pane, gentle zoom-in; **navigation:** locked-off, child right third, reaction + question; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "International quarter-inch rule estimates board feet per 4-foot section."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. forest plot, trunk cross-section discs, log cylinders. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: CLOSE-UP CHILD, 50mm pane, gentle zoom-in, locked-off, child right third, reaction + question. Action showing: International quarter-inch rule estimates board feet per 4-foot section. EXPERT speaks with natural lip movement synced to dialogue: "International quarter-inch rule estimates board feet per 4-foot section." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 9/10 — LOW ANGLE HERO (64–72s)
- **Reason (CoT):** learner notices beat 9 of Basal Area and Volume; one idea, no new terms beyond dialogue.
- **Act:** forest plot, trunk cross-section discs, log cylinders. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** LOW ANGLE HERO; **zoom:** 24mm low pane, crane/dolly up; **navigation:** tilt up subject, wonder beat, faces stay human; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Doubling diameter makes area about four times bigger."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. forest plot, trunk cross-section discs, log cylinders. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: LOW ANGLE HERO, 24mm low pane, crane/dolly up, tilt up subject, wonder beat, faces stay human. Action showing: Doubling diameter makes area about four times bigger. EXPERT speaks with natural lip movement synced to dialogue: "Doubling diameter makes area about four times bigger." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 10/10 — WIDE RESOLVE (72–80s)
- **Reason (CoT):** learner notices beat 10 of Basal Area and Volume; one idea, no new terms beyond dialogue.
- **Act:** forest plot, trunk cross-section discs, log cylinders. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** WIDE RESOLVE; **zoom:** 24mm wide pane, slow zoom-out + dolly-back; **navigation:** pair centre, environment reveals, hold final frame 1s; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Stack short cylinders to see volume grow with length."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. forest plot, trunk cross-section discs, log cylinders. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: WIDE RESOLVE, 24mm wide pane, slow zoom-out + dolly-back, pair centre, environment reveals, hold final frame 1s. Action showing: Stack short cylinders to see volume grow with length. EXPERT speaks with natural lip movement synced to dialogue: "Stack short cylinders to see volume grow with length." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.


---
## Film: Fire and Stewardship (`fire-and-stewardship`) — 10 scenes x 8s
Setting: pine stand, trained crew distant, low controlled fire line, seedlings

### Scene 1/10 — WIDE ESTABLISHING (0–8s)
- **Reason (CoT):** learner notices beat 1 of Fire and Stewardship; one idea, no new terms beyond dialogue.
- **Act:** pine stand, trained crew distant, low controlled fire line, seedlings. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** WIDE ESTABLISHING; **zoom:** 24mm wide pane, slow dolly-in; **navigation:** pan left-to-right following characters entering frame; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, CHILD speaking, lip-sync):** "Smoke curls through pines, Ranger Fern is calm."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. pine stand, trained crew distant, low controlled fire line, seedlings. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: WIDE ESTABLISHING, 24mm wide pane, slow dolly-in, pan left-to-right following characters entering frame. Action showing: Smoke curls through pines, Ranger Fern is calm. CHILD speaks with natural lip movement synced to dialogue: "Smoke curls through pines, Ranger Fern is calm." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 2/10 — MEDIUM TWO-SHOT (8–16s)
- **Reason (CoT):** learner notices beat 2 of Fire and Stewardship; one idea, no new terms beyond dialogue.
- **Act:** pine stand, trained crew distant, low controlled fire line, seedlings. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** MEDIUM TWO-SHOT; **zoom:** 35mm pane, gentle push-in (zoom in); **navigation:** arc navigation 30 degrees around pair, keep faces 3/4; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Trained crew using fire on purpose, careful plan."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. pine stand, trained crew distant, low controlled fire line, seedlings. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: MEDIUM TWO-SHOT, 35mm pane, gentle push-in (zoom in), arc navigation 30 degrees around pair, keep faces 3/4. Action showing: Trained crew using fire on purpose, careful plan. EXPERT speaks with natural lip movement synced to dialogue: "Trained crew using fire on purpose, careful plan." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 3/10 — CLOSE-UP EXPERT (16–24s)
- **Reason (CoT):** learner notices beat 3 of Fire and Stewardship; one idea, no new terms beyond dialogue.
- **Act:** pine stand, trained crew distant, low controlled fire line, seedlings. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** CLOSE-UP EXPERT; **zoom:** 50mm pane, slow zoom-in to face; **navigation:** locked-off, expert left third, eyeline to child; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Prescribed fire planned controlled by trained crews, chosen weather."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. pine stand, trained crew distant, low controlled fire line, seedlings. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: CLOSE-UP EXPERT, 50mm pane, slow zoom-in to face, locked-off, expert left third, eyeline to child. Action showing: Prescribed fire planned controlled by trained crews, chosen weather. EXPERT speaks with natural lip movement synced to dialogue: "Prescribed fire planned controlled by trained crews, chosen weather." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 4/10 — INSERT / DETAIL (24–32s)
- **Reason (CoT):** learner notices beat 4 of Fire and Stewardship; one idea, no new terms beyond dialogue.
- **Act:** pine stand, trained crew distant, low controlled fire line, seedlings. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** INSERT / DETAIL; **zoom:** 85mm macro pane, rack focus; **navigation:** tilt down from hands to tool/sample, no faces; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, CHILD speaking, lip-sync):** "Low fire consumes surface fuels, fallen needles small brush."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. pine stand, trained crew distant, low controlled fire line, seedlings. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: INSERT / DETAIL, 85mm macro pane, rack focus, tilt down from hands to tool/sample, no faces. Action showing: Low fire consumes surface fuels, fallen needles small brush. CHILD speaks with natural lip movement synced to dialogue: "Low fire consumes surface fuels, fallen needles small brush." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 5/10 — OVER-SHOULDER CHILD (32–40s)
- **Reason (CoT):** learner notices beat 5 of Fire and Stewardship; one idea, no new terms beyond dialogue.
- **Act:** pine stand, trained crew distant, low controlled fire line, seedlings. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** OVER-SHOULDER CHILD; **zoom:** 35mm pane over child shoulder; **navigation:** dolly forward past child toward expert/demo; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Lowers chance of severe wildfire."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. pine stand, trained crew distant, low controlled fire line, seedlings. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: OVER-SHOULDER CHILD, 35mm pane over child shoulder, dolly forward past child toward expert/demo. Action showing: Lowers chance of severe wildfire. EXPERT speaks with natural lip movement synced to dialogue: "Lowers chance of severe wildfire." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 6/10 — SIDE TRACKING (40–48s)
- **Reason (CoT):** learner notices beat 6 of Fire and Stewardship; one idea, no new terms beyond dialogue.
- **Act:** pine stand, trained crew distant, low controlled fire line, seedlings. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** SIDE TRACKING; **zoom:** 35mm pane, lateral dolly tracking; **navigation:** characters walk left-to-right, background parallax; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Openings let sunlight reach floor, light-loving seedlings grow."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. pine stand, trained crew distant, low controlled fire line, seedlings. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: SIDE TRACKING, 35mm pane, lateral dolly tracking, characters walk left-to-right, background parallax. Action showing: Openings let sunlight reach floor, light-loving seedlings grow. EXPERT speaks with natural lip movement synced to dialogue: "Openings let sunlight reach floor, light-loving seedlings grow." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 7/10 — HIGH ANGLE DEMO (48–56s)
- **Reason (CoT):** learner notices beat 7 of Fire and Stewardship; one idea, no new terms beyond dialogue.
- **Act:** pine stand, trained crew distant, low controlled fire line, seedlings. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** HIGH ANGLE DEMO; **zoom:** 24mm top-down-ish pane; **navigation:** slow zoom-out revealing full demo layout; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, CHILD speaking, lip-sync):** "Stewards combine diameter height spacing basal area."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. pine stand, trained crew distant, low controlled fire line, seedlings. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: HIGH ANGLE DEMO, 24mm top-down-ish pane, slow zoom-out revealing full demo layout. Action showing: Stewards combine diameter height spacing basal area. CHILD speaks with natural lip movement synced to dialogue: "Stewards combine diameter height spacing basal area." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 8/10 — CLOSE-UP CHILD (56–64s)
- **Reason (CoT):** learner notices beat 8 of Fire and Stewardship; one idea, no new terms beyond dialogue.
- **Act:** pine stand, trained crew distant, low controlled fire line, seedlings. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** CLOSE-UP CHILD; **zoom:** 50mm pane, gentle zoom-in; **navigation:** locked-off, child right third, reaction + question; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Succession and fire plan care for each site."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. pine stand, trained crew distant, low controlled fire line, seedlings. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: CLOSE-UP CHILD, 50mm pane, gentle zoom-in, locked-off, child right third, reaction + question. Action showing: Succession and fire plan care for each site. EXPERT speaks with natural lip movement synced to dialogue: "Succession and fire plan care for each site." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 9/10 — LOW ANGLE HERO (64–72s)
- **Reason (CoT):** learner notices beat 9 of Fire and Stewardship; one idea, no new terms beyond dialogue.
- **Act:** pine stand, trained crew distant, low controlled fire line, seedlings. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** LOW ANGLE HERO; **zoom:** 24mm low pane, crane/dolly up; **navigation:** tilt up subject, wonder beat, faces stay human; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Sort helps and harms: thick brush, planned low fire, seedlings, severe wildfire."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. pine stand, trained crew distant, low controlled fire line, seedlings. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: LOW ANGLE HERO, 24mm low pane, crane/dolly up, tilt up subject, wonder beat, faces stay human. Action showing: Sort helps and harms: thick brush, planned low fire, seedlings, severe wildfire. EXPERT speaks with natural lip movement synced to dialogue: "Sort helps and harms: thick brush, planned low fire, seedlings, severe wildfire." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.

### Scene 10/10 — WIDE RESOLVE (72–80s)
- **Reason (CoT):** learner notices beat 10 of Fire and Stewardship; one idea, no new terms beyond dialogue.
- **Act:** pine stand, trained crew distant, low controlled fire line, seedlings. Ranger Fern and Maya perform the action implied by dialogue; hands/tool clearly visible.
- **Observe:** end frame holds 1s, faces unchanged human, prop readable, no text.
- **Camera pane:** WIDE RESOLVE; **zoom:** 24mm wide pane, slow zoom-out + dolly-back; **navigation:** pair centre, environment reveals, hold final frame 1s; 16:9, rule-of-thirds, headroom clean.
- **Dialogue (exact caption, EXPERT speaking, lip-sync):** "Discuss why timing and training matter."
- **Continuity:** first frame = previous scene last frame; last frame = next scene first frame; same wardrobe/light/props.
- **Copy-paste Flow prompt:**
> Pixar-style 3D storybook animation, 16:9. pine stand, trained crew distant, low controlled fire line, seedlings. EXPERT adult female teacher and CHILD young explorer, locked character references, identical faces every frame, warm sunlight. Camera: WIDE RESOLVE, 24mm wide pane, slow zoom-out + dolly-back, pair centre, environment reveals, hold final frame 1s. Action showing: Discuss why timing and training matter. EXPERT speaks with natural lip movement synced to dialogue: "Discuss why timing and training matter." Other character mouth closed, listening. Clean background, no text. Hold final frame 1 second for continuity. NEGATIVE PROMPT (paste every scene): no face morph, no ape/animal face, no identity change, no extra fingers/limbs, no zombie mouth, no mouth moving when silent, no gender/age mismatch, no male voice for female character, no text, no letters, no captions burned in, no watermark, no logo, no photoreal humans, no horror, no flicker, no warping tools, no answer-revealing labels.
