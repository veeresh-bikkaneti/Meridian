/**
 * Story rewrite helpers (TD-06.18b): the on-device model cluster and
 * the authored-story cache, moved verbatim out of the game composer
 * (src/routes/-game-app.tsx). They sit beside the composer in the
 * shell layer because they drive the platform storage port
 * (@/platform/storage/*, layer 3) — one layer below the shell and
 * above the domain (layer 2) — so the domain cannot hold them, and
 * the composer is their only consumer.
 *
 * Fail-closed contract: a cached story that is missing, empty, or
 * unreadable reads as null; nothing here throws into the caller.
 * These cache helpers are NOT the src/game/story-ai.ts cache (a
 * JSON + TTL store with its own readCachedStory/writeCachedStory
 * exports) — the two caches are different and stay separate.
 */
import { rewriteStory } from "@/game/rewrite";
import { storyKeyDef } from "@/platform/storage/keys.ts";
import {
  getStorageItem,
  setStorageItem,
} from "@/platform/storage/browser-storage.ts";

export type ModelAvailability = "available" | "downloadable" | "downloading" | "unavailable";

export type NanoSession = {
  prompt: (input: string) => Promise<string>;
  destroy?: () => void;
};

export type LanguageModelGlobal = {
  availability: () => Promise<string>;
  create: () => Promise<NanoSession>;
};

export function isLanguageModel(value: unknown): value is LanguageModelGlobal {
  if (!value || typeof value !== "object") return false;
  const model = value as { availability?: unknown; create?: unknown };
  return typeof model.availability === "function" && typeof model.create === "function";
}

export function readLanguageModel(): LanguageModelGlobal | null {
  const host = globalThis as { LanguageModel?: unknown };
  return isLanguageModel(host.LanguageModel) ? host.LanguageModel : null;
}

export function asAvailability(status: string): ModelAvailability {
  if (
    status === "available" ||
    status === "downloadable" ||
    status === "downloading" ||
    status === "unavailable"
  ) {
    return status;
  }
  return "unavailable";
}

export async function modelAvailability(): Promise<ModelAvailability> {
  const model = readLanguageModel();
  if (!model) return "unavailable";
  try {
    return asAvailability(await model.availability());
  } catch {
    return "unavailable";
  }
}

export function readCachedStory(placeId: string): string | null {
  // The port's story def reads missing, unreadable or blocked as
  // null — a miss, so the story is built, as before.
  const cached = getStorageItem(storyKeyDef(placeId));
  if (cached === null || cached.trim() === "") return null;
  return cached;
}

export function writeCachedStory(placeId: string, text: string) {
  // A private window can refuse the cache; the port swallows that.
  // The story still shows once.
  setStorageItem(storyKeyDef(placeId), text);
}

export async function askRewrite(authored: string): Promise<string> {
  const model = readLanguageModel();
  if (!model) throw new Error("LanguageModel is missing");
  const status = asAvailability(await model.availability());
  if (status !== "available") throw new Error("LanguageModel is not available");
  const session = await model.create();
  try {
    const reply = await session.prompt(
      `Rewrite the story in two sentences. Do not add facts.\n\n${authored}`,
    );
    if (typeof reply !== "string") throw new Error("unexpected rewrite");
    return reply;
  } finally {
    session.destroy?.();
  }
}

export async function revealStory(placeId: string, authored: string): Promise<string> {
  const result = await rewriteStory({
    placeId,
    authored,
    cached: readCachedStory(placeId),
    availability: await modelAvailability(),
    ask: askRewrite,
  });
  if (result.store !== null) writeCachedStory(placeId, result.store);
  return result.text;
}
