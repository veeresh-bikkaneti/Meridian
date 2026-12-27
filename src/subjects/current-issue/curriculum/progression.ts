/**
 * current-issue progression wiring: topic order only. The shared
 * ladder lives in src/game/envirothon/progression.ts and the
 * shared load/save helpers in src/game/envirothon/progress-port.ts;
 * stations import those directly (no per-station copies).
 */
import { CURRENT_ISSUE_TOPICS } from "./topics.ts";

/** Linear topic order: no skip-ahead path in this station. */
export const TOPIC_ORDER: string[] = CURRENT_ISSUE_TOPICS.map((t) => t.topicId);
