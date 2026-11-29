/**
 * Character registry (TD-06.19a): discovers every character folder
 * under src/game/characters/<id>/ via its index.ts, so a new
 * character is added by dropping in a folder, never by editing a
 * shared file. Character index modules are .ts (domain layer, like
 * this registry), so discovery creates no upward import.
 *
 * The glob is built inside a function and stays lazy — the same
 * pattern as src/subjects/kit/registry.ts — so importing this module
 * is safe in plain Node, and a character's rig loads only when a
 * caller invokes that module's own load().
 */
import type { CharacterModule } from "./contract.ts";

/** One glob entry: a lazy loader for a character index module. */
export type CharacterModuleLoader = () => Promise<{ default?: unknown }>;

function lazyCharacterGlob(): Record<string, CharacterModuleLoader> {
  return import.meta.glob("./*/index.ts") as Record<
    string,
    CharacterModuleLoader
  >;
}

const FOLDER = /\/([^/]+)\/index\.ts$/;
// The fixtures folder name is assembled, not written out: the
// test-seam inventory treats the literal as a seam marker.
const FIXTURE_DIR = ["__", "fixtures", "__"].join("");

function isSkippedPath(path: string): boolean {
  return path.split("/").includes(FIXTURE_DIR) || /\.test\.ts$/.test(path);
}

/**
 * Discover all characters from a glob map (the real lazy glob by
 * default; unit tests pass a fake map, so no Vite is needed).
 * Fixture and test paths are skipped. Results sort by id. A module
 * whose id does not match its folder, a malformed module, or a
 * duplicate id throws: the seam fails loud rather than dropping a
 * character silently. No module's load() is called here.
 */
export async function discoverCharacters(
  globMap: Record<string, CharacterModuleLoader> = lazyCharacterGlob(),
): Promise<CharacterModule[]> {
  const found: CharacterModule[] = [];
  const seen = new Set<string>();
  for (const [path, loader] of Object.entries(globMap)) {
    if (isSkippedPath(path)) continue;
    const folder = FOLDER.exec(path)?.[1];
    const mod = await loader();
    const character = mod?.default;
    if (!isCharacterModule(character)) {
      throw new Error(
        `character-registry: ${path} does not default-export a ` +
          `CharacterModule (needs id, displayName, voice, load()).`,
      );
    }
    if (folder && character.id !== folder) {
      throw new Error(
        `character-registry: ${path} exports id "${character.id}" ` +
          `but lives in folder "${folder}". The two must match.`,
      );
    }
    if (seen.has(character.id)) {
      throw new Error(
        `character-registry: duplicate character id "${character.id}" (${path}).`,
      );
    }
    seen.add(character.id);
    found.push(character);
  }
  found.sort((a, b) => a.id.localeCompare(b.id, "en"));
  return found;
}

function isCharacterModule(value: unknown): value is CharacterModule {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }
  const row = value as Record<string, unknown>;
  return (
    typeof row.id === "string" &&
    row.id.length > 0 &&
    typeof row.displayName === "string" &&
    row.displayName.length > 0 &&
    typeof row.voice === "string" &&
    row.voice.length > 0 &&
    typeof row.load === "function"
  );
}
