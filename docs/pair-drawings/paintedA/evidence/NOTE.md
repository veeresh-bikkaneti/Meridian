# Painted A cure round — contact / walk / lips (mockup only, nothing wired)

Council seats (brief): Domain & Product — options stay fully uncovered, strip is
reserved space only. Screenplay & Pacing — same 12s beats, bench first, celebrate +
cheer-up kept. Motion & Aesthetic — painted A only, bench untouched, rig scaled up
in a taller strip (Holmes 232px, Watson 0.75x), Holmes left. Systems Architect —
one two-bone IK solver for every limb; no new deps, docs-only diff.

## How contact is proven (not eyeballed)
Every arm/leg is split at elbow/knee into upper/lower painted slices with a 45px
feathered overlap. A two-bone IK solver places the palm/foot tip exactly on a
target; handshake and high-five give both characters the SAME target, so palm
distance is 0 by construction and stays 0 through the pump (target moves, both
palms follow). Measured in-page (`window.__state`, markers in contact-measured.png):
- Handshake pump down (t=5.175): palm delta 0.0px; pump up (t=5.524): 0.0px
- High-five (t=9.0): palm delta 0.06px
- Clap contact (t=9.873): Holmes 2.23px, Watson 1.79px, repeats every cycle

## Walk (walk-strip.png)
Stance foot target is fixed in world space while the body translates past it;
swing foot arcs with lift. Holmes body cx 59 -> 65 -> 71 while planted footL
stays x=64, y=792 in all three frames; Watson planted footL x=328 throughout.
Next stance: Holmes footR x=82 planted, Watson footR x=314 planted.
Knees and elbows bend via the split slices; arm swing opposes leg swing.

## Talk (talk-closeup.png)
True close-up: Holmes head 240px tall, Watson 180px (0.75x). Lips are drawn on
the painted mouth (Holmes torso 201,332; Watson 262,340, below the moustache,
which never moves). Open state shows mouth interior, teeth, tongue and a jaw
slice dropped 4px; closed state is a lip line. Holmes speaks, then Watson replies.

## Honest gaps
- Holmes extended forearm still reads thinner than Watson's sleeve (painted slice
  is narrow; widened 1.5x, not repainted).
- Clap palms meet low (belly height) because Holmes arms are long.
- Jaw motion is a feathered painted slice, not a repainted jaw.
- Mockup only: no src wiring, awaiting Liz pick + chrome re-review.
