/**
 * Watson's rig: today's 3D pose table, behind the seam's lazy load.
 * The table itself stays in pair3d-poses.ts until the migration story
 * moves the hosts over and deletes it.
 */
import type { CharacterRig } from "../contract.ts";
import { WATSON_POSES_3D } from "../../loop/detective/pair3d-poses.ts";

export const rig: CharacterRig = {
  poses: WATSON_POSES_3D,
  restPose: "station-idle",
};
