# Screen and character plug-in seam (TD-06.19a)

New screens and new characters plug in by dropping in a folder.
Nothing registers them by hand, and the game file
(`src/routes/-game-app.tsx`) is never edited to add one.

## Add a character (Holmes, in 3 steps)

1. Create `src/game/characters/holmes/index.ts`. Its default export
   is a `CharacterModule` (see `src/game/characters/contract.ts`):
   `id: "holmes"` (must match the folder name), `displayName`,
   `voice` (the id the speech pipeline resolves clips by), and
   `load()`.
2. Point `load()` at the rig, loaded lazily (a dynamic import of the
   pose/figure module). The rig is a `CharacterRig`: a `poses` table
   keyed by pose name plus `restPose`, the still pose held at rest
   and when motion is reduced. Discovery never calls `load()`.
3. Done. `discoverCharacters()` in `src/game/characters/registry.ts`
   finds the folder by glob. A duplicate id or an id that does not
   match its folder fails discovery loudly.

## Add a screen

1. Create the screen folder with a `screen-module.tsx` whose default
   export is a `ScreenModule` (see `src/game/screens/contract.ts`):
   `id`, `priority` (lower wins when two screens want one state),
   `wants(state)`, and `load()` returning the component.
2. `load()` must lazy-load the component, so an unclaimed screen
   costs no download.
3. Done. `discoverScreens()` in
   `src/routes/-game-app/screen-registry.ts` finds every
   `screen-module.tsx` by glob, skips fixtures and test files, sorts
   by priority then id, and throws on a duplicate id.

## Why the files live where they live

| File | Layer | Why |
| :--- | :--- | :--- |
| `src/game/screens/contract.ts` | domain (2) | Pure types; any screen module may import it. |
| `src/game/characters/contract.ts`, `registry.ts` | domain (2) | Character modules are `.ts`, so discovery stays in-layer. |
| `src/routes/-game-app/screen-registry.ts` | shell (6) | Screen modules are `.tsx` (feature, 5); only the shell may point at every layer. |

Both globs are built inside a function and never eager — the pattern
from `src/subjects/kit/registry.ts`. The composer imports and calls
`discoverScreens()` (TD-06.19c, #653). The character registry is
intentionally uncalled until the pair migrates: the `holmes/` and
`watson/` folders register with it, no host loads them yet, and the
character seam costs the entry bundle zero bytes.

## Follow-ups (not in this story)

- Finish migrating the detective pair: the hosts discover and load the
  registered rigs behind `detectivePair`, `pair3d.ts` takes rigs as
  parameters, and `src/game/loop/detective/pair3d-poses.ts` is deleted
  once nothing reads it. Holmes and Watson stay two modules; the
  Storyteller, Grandpa, and Comet stay out of this seam.
