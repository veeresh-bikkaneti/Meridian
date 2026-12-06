#!/usr/bin/env node
/**
 * check-syntax.mjs — fail when the built CLIENT bundle contains syntax
 * a Safari 15 / iOS 15 browser cannot parse.
 *
 * Why: Vite 8's default build target is Safari 16.4. Class static
 * blocks (`static { … }`) are a syntax error before Safari 16.4, and
 * regex lookbehind before Safari 16.4 — a chunk carrying either never
 * parses, so no fallback inside it can ever run (the older-iPhone map
 * failure). vite.config.ts now targets safari15/ios15 and lowers the
 * copied MapLibre worker files the same way; this script is the gate
 * that proves the dist output is actually clean.
 *
 * Run after `npm run build:pages`:
 *
 *   npm run check:syntax                # scans dist/client
 *   node scripts/check-syntax.mjs --dir <path>
 *
 * Only the client tree is scanned. dist/server is built for Node and
 * is never served to a browser, so it is out of scope by construction
 * (the default dir is dist/client).
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** Post-Safari-15 syntax patterns, by name, in report order. */
export const SYNTAX_PATTERNS = [
  { name: "class static block (Safari 16.4+)", pattern: /static\s*\{/g },
  { name: "regex lookbehind (Safari 16.4+)", pattern: /\(\?<[=!]/g },
];

/** Recursively list *.js / *.mjs files under `dir`. */
export function listClientJs(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) out.push(...listClientJs(path));
    else if (/\.(?:js|mjs)$/.test(entry)) out.push(path);
  }
  return out;
}

/**
 * Pure scan, exported for the unit test. Returns one violation per
 * (file, pattern) with a match count: [{ file, pattern, count }].
 * `file` is reported relative to `dir`.
 */
export function scanSyntax(dir) {
  const violations = [];
  for (const path of listClientJs(dir)) {
    const source = readFileSync(path, "utf8");
    for (const { name, pattern } of SYNTAX_PATTERNS) {
      const matches = source.match(pattern);
      if (matches) {
        violations.push({ file: relative(dir, path), pattern: name, count: matches.length });
      }
    }
  }
  return violations;
}

function main() {
  const args = process.argv.slice(2);
  const dirFlag = args.indexOf("--dir");
  const dir = resolve(dirFlag >= 0 ? args[dirFlag + 1] : "dist/client");
  let violations;
  try {
    violations = scanSyntax(dir);
  } catch (error) {
    console.error(`check-syntax: cannot scan ${dir} (${error.message}) — run \`npm run build:pages\` first.`);
    process.exit(1);
  }
  if (violations.length > 0) {
    console.error("check-syntax: post-Safari-15 syntax in the client bundle:");
    for (const v of violations) {
      console.error(`  ${v.file}: ${v.count} × ${v.pattern}`);
    }
    console.error("Fix: keep build.target at the Safari 15 floor in vite.config.ts and lower the copied MapLibre worker files the same way.");
    process.exit(1);
  }
  console.log(`check-syntax: no post-Safari-15 syntax in ${dir}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
