/**
 * Character plug-in contract (TD-06.19a).
 *
 * A character is a folder src/game/characters/<id>/ whose index.ts
 * default-exports a CharacterModule. The registry in this folder
 * discovers those modules by glob, so adding a character (Holmes,
 * Watson, or a later companion) never edits a shared file.
 *
 * What a character module must carry, from the detective pair as it
 * exists today (src/game/loop/detective/):
 * - poses are plain JSON-shaped tables keyed by name; a host looks a
 *   pose up by name and never reads the joint data inside, so the
 *   table value stays opaque here (the 3D and drawn rigs differ).
 * - every character names a rest pose (the pair falls back to one in
 *   pose3dFor); the host holds it when motion is reduced, so it is
 *   also the reduced-motion answer — no motion engine lives here.
 * - speech resolves clips by speaker and voice string, and the host
 *   needs the voice before the rig loads, so voice is module data.
 */

/** One pose: rig data only the character's renderer reads. Typed as
 * plain `object` (not a Record) so real pose tables whose pose type
 * is an interface without an index signature — Pose3D in
 * src/game/loop/detective/pair3d-poses.ts — still fit the table. */
export type CharacterPoseData = object;

/** A loaded character rig: the heavy part, fetched via load(). */
export interface CharacterRig {
  /** Pose table, keyed by pose name (e.g. "read", "celebrate-jump"). */
  readonly poses: Readonly<Record<string, CharacterPoseData>>;
  /** Key of poses: the still pose held at rest and on reduced motion. */
  readonly restPose: string;
}

/** One plug-in character, as its index.ts default-exports it. */
export interface CharacterModule {
  /** Unique character id; matches the folder name. */
  readonly id: string;
  /** Name shown to players (e.g. "Holmes"). */
  readonly displayName: string;
  /** Voice id the speech pipeline resolves this character's clips by. */
  readonly voice: string;
  /** Lazily load the rig. Never called at discovery time. */
  load(): Promise<CharacterRig>;
}
