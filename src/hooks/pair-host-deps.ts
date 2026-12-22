/** Shared PairHost wiring (TD-04.5): the one place game-domain
 * services are composed into PairHostDeps. Lives in src/hooks
 * (shared-ui) so both mounting screens — components/root and
 * components/flags, which cannot import each other — share it
 * without a cross-feature import. PairHost itself stays pure
 * presentation with zero game-domain imports. */
import { claimVoice } from "@/game/audio/voice-channel";
import { isSoundEnabled, onSoundChanged } from "@/game/audio/sfx";
import { getReadAloudPref, shouldAutoPlayReadAloud } from "@/game/age-profile";
import type { PairHostDeps } from "@/components/ui/pair-host-line";

export const PAIR_HOST_DEPS: PairHostDeps = {
  claimVoice,
  isSoundEnabled,
  onSoundChanged,
  prefAllowsAuto: () => shouldAutoPlayReadAloud(getReadAloudPref(), true, isSoundEnabled()),
};
