/**
 * parent-gate-boundary.test.ts — who may import age-profile writes.
 *
 * Game screens may read the profile through the facade. They may not
 * import the parent-gated writes. Platform registration of the storage
 * slot is likewise limited to the shell's register module.
 */
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const SRC = fileURLToPath(new URL("../..", import.meta.url));

const PARENT_GATED = ["setBand", "saveBand", "resetProfile", "clearAgeProfileForReset"] as const;

const PARENT_GATE_ALLOW = new Set([
  "components/ui/AgeBandControl.tsx",
  "game/reset-history.ts",
]);

const PARENT_GATE_PREFIXES = ["components/age-profile/"];

const PLATFORM_WIRE = ["setAgeProfileStorageBackend"] as const;

const PLATFORM_WIRE_ALLOW = new Set(["platform/storage/register.ts"]);

const STATEMENT =
  /\b(?:import|export)\s+(type\s+)?(\{[\s\S]*?\}|\*\s+as\s+[A-Za-z_$][\w$]*|[A-Za-z_$][\w$]*)\s+from\s+["']([^"']+)["']/g;

function walk(dir: string, out: string[]): void {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      walk(path, out);
      continue;
    }
    if (/\.(ts|tsx)$/.test(name) && !/\.test\.(ts|tsx)$/.test(name)) out.push(path);
  }
}

function isAgeProfileSpecifier(spec: string): boolean {
  return /(?:^|\/)age-profile(?:\/|$)/.test(spec);
}

function boundNames(clause: string): string[] {
  if (clause.startsWith("*")) return [];
  if (!clause.startsWith("{")) return [clause.trim()];
  return clause
    .slice(1, -1)
    .split(",")
    .map((part) => part.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "").trim())
    .filter(Boolean)
    .map((part) => part.replace(/^type\s+/, "").split(/\s+as\s+/)[0].trim());
}

function hits(rel: string, text: string, names: readonly string[]): string[] {
  const found: string[] = [];
  for (const match of text.matchAll(STATEMENT)) {
    if (match[1]) continue;
    if (!isAgeProfileSpecifier(match[3])) continue;
    const clause = match[2];
    if (clause.startsWith("*")) {
      const ns = clause.match(/\*\s+as\s+([A-Za-z_$][\w$]*)/)?.[1];
      if (!ns) continue;
      for (const name of names) {
        if (new RegExp(`\\b${ns}\\.${name}\\b`).test(text)) found.push(name);
      }
      continue;
    }
    for (const name of boundNames(clause)) {
      if (names.includes(name)) found.push(name);
    }
  }
  return found.length === 0 ? [] : [`${rel} imports ${[...new Set(found)].join(", ")}`];
}

function violations(names: readonly string[], allow: Set<string>, prefixes: readonly string[] = []): string[] {
  const files: string[] = [];
  walk(SRC, files);
  const problems: string[] = [];
  for (const file of files) {
    const rel = relative(SRC, file).replaceAll("\\", "/");
    if (rel.startsWith("game/age-profile/")) continue;
    if (prefixes.some((prefix) => rel.startsWith(prefix))) continue;
    if (allow.has(rel)) continue;
    problems.push(...hits(rel, readFileSync(file, "utf8"), names));
  }
  return problems;
}

describe("age-profile parent gate", () => {
  it("lets only the grown-up UI and reset-history import setBand, saveBand, resetProfile, and clearAgeProfileForReset", () => {
    assert.deepEqual(violations(PARENT_GATED, PARENT_GATE_ALLOW, PARENT_GATE_PREFIXES), []);
  });

  it("lets only the storage register import setAgeProfileStorageBackend", () => {
    assert.deepEqual(violations(PLATFORM_WIRE, PLATFORM_WIRE_ALLOW), []);
  });
});
