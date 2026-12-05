/**
 * Holmes, as a character plug-in module.
 *
 * Module data only: the rig loads lazily through load(), so importing
 * this module never pulls the pose tables into a chunk. No host calls
 * this module yet; the pair migrates onto the seam after TD-06.20d.
 */
import type { CharacterModule } from "../contract.ts";

const holmes: CharacterModule = {
  id: "holmes",
  displayName: "Holmes",
  voice: "avocado_v2:atlas",
  load: () => import("./rig.ts").then((m) => m.rig),
};

export default holmes;
