# feat/map-games-umbrella-pr2

Updated onto main after #718 merged (squash d191a84e): merge commit
keeps #718's cure/guards and this branch's hero accuracy work.
Draft only — no merge, no ready without the owner.

- [x] Home hero globe accuracy: shared Natural Earth land-110m skin
      builder, landmarks at true coordinates (0.55x), Sphinx omitted
      (accuracy-forced, same as shelf), parchment texture retired,
      reduced motion = calm still on both globes.
- [x] Nav cleanup: bug-12a Back expectation updated to the umbrella
      spec (Back pops to #map-games shelf); dead Choose
      reviewMediaForBand prop, dead shelf startDist, dead
      .hv5-actions tap-target selector repointed to the header JOIN
      button; drawnLat/drawnLon nudges deleted from the contract.
- [x] Seat nits: End game Done returns to the shelf for a
      shelf-opened game (Expeditions + GeoDetective; header Home
      still goes straight Home); header MAP GAMES nav opens the
      shelf instead of scrolling to the card. First-visit banner
      overlay left as the owner-ruled seat (z-order correct;
      reseating is a layout change needing a mockup).
- [x] BEGIN EXPLORING left direct-to-Globe (owner ruling pending).
- [x] Gates + captures recorded in the PR body / build comment.
- [x] Review cure: Sphinx omission back under unit test via
      PICTURED_LANDMARKS/OMITTED_LANDMARK_IDS in globe-contract.ts;
      GeoDetective summary Done → shelf pinned by e2e; shelf-heading
      focus pinned in both Done e2es; SHELF_TITLE_ID shared constant
      replaces the raw "shelf-title" string; LANDMARK_DRAW_SCALE
      names the 0.55 draw scale once.
