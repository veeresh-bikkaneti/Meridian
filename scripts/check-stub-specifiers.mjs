#!/usr/bin/env node
/**
 * Stale resolve-hook stub checker (TD-04.4d, after #641).
 *
 * A node --test resolve hook fakes a module by matching the import
 * specifier, sometimes only for one importing file:
 *
 *   if (specifier === './bounded-text' && context.parentURL.endsWith('scroll-cue.tsx')) ...
 *
 * The condition is the whole `if (`, even when it is split across lines
 * or across consecutive quoted array elements. A `parentURL.endsWith`
 * in a later, separate statement is not part of that condition.
 *
 * When the faked module or the faked parent is renamed, the stub keeps
 * matching nothing and the test stays green (#641 did exactly that).
 * This checker fails on both shapes:
 *   - stale-specifier: the stubbed specifier does not resolve. A
 *     relative one resolves from the named parent's folder; `@/` is
 *     src/; a bare name must be an installed package.
 *   - missing-parent: `parentURL.endsWith('<File>')` matches no file
 *     under the repo, so the stub can never fire.
 *
 *   node scripts/check-stub-specifiers.mjs      (exit 1 on any stale stub)
 *
 * It runs from scripts/check-stub-specifiers.test.mjs, so `npm test`
 * covers it. Only files that mention `nextResolve` are scanned. Stdlib
 * only; no package dependency.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { builtinModules } from "node:module";
import { dirname, join, posix, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SCAN_DIRS = ["src", "scripts", "tests"];
const SKIP_DIRS = new Set(["node_modules", "dist", "coverage", "test-results", "playwright-report"]);
const SOURCE_RE = /\.(?:[cm]?[jt]sx?)$/;
const EXTENSIONS = [
  "", ".ts", ".tsx", ".mts", ".js", ".jsx", ".mjs", ".cjs", ".json",
  "/index.ts", "/index.tsx", "/index.js", "/index.mjs",
];
const SPECIFIER_RE = /specifier\s*===\s*(['"])([^'"\n]+)\1/g;
const PARENT_RE = /parentURL\.endsWith\(\s*(['"])([^'"\n]+)\1\s*\)/;
const IF_RE = /if\s*\(/g;
/** One array element whose whole line is a quoted string (hooks are joined with newlines). */
const ARRAY_STRING_LINE = /^(\s*)(["'])(.*)\2,?\s*$/;
const BUILTINS = new Set(builtinModules);
/** This checker and its test hold stub text in comments and fixture strings; neither is a live hook. */
const SELF_FILES = new Set(["scripts/check-stub-specifiers.mjs", "scripts/check-stub-specifiers.test.mjs"]);

const isFile = (path) => {
  try {
    return statSync(path).isFile();
  } catch {
    return false;
  }
};
const isDir = (path) => {
  try {
    return statSync(path).isDirectory();
  } catch {
    return false;
  }
};

/** Every file under the repo, as posix paths relative to root (dot-dirs and SKIP_DIRS pruned). */
function listRepoFiles(root) {
  const out = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith(".") || SKIP_DIRS.has(entry.name)) continue;
      const full = join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile()) out.push(relative(root, full).split(sep).join(posix.sep));
    }
  };
  walk(root);
  return out;
}

/** Join quoted array-element lines into the hook text they become at runtime. */
function logicalSource(source) {
  return source
    .split("\n")
    .map((line) => {
      const match = line.match(ARRAY_STRING_LINE);
      if (!match) return line;
      return match[1] + match[3].replace(/\\(["'\\])/g, "$1");
    })
    .join("\n");
}

/** Index of the `)` that closes the `(` at `openIndex`, skipping strings. -1 if none. */
function matchingParen(text, openIndex) {
  let depth = 0;
  let quote = null;
  for (let i = openIndex; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (c === "\\") {
        i += 1;
        continue;
      }
      if (c === quote) quote = null;
      continue;
    }
    if (c === "'" || c === '"' || c === "`") {
      quote = c;
      continue;
    }
    if (c === "(") depth += 1;
    else if (c === ")") {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/**
 * The `parentURL.endsWith` inside the `if (` condition that holds this
 * specifier, or null. A later, separate `if` is not attached.
 */
function parentForSpecifier(text, specIndex) {
  IF_RE.lastIndex = 0;
  let span = null;
  for (const match of text.matchAll(IF_RE)) {
    if (match.index > specIndex) break;
    const open = match.index + match[0].lastIndexOf("(");
    const close = matchingParen(text, open);
    if (close !== -1 && specIndex > open && specIndex < close) span = [open, close];
  }
  if (!span) return null;
  const parent = PARENT_RE.exec(text.slice(span[0], span[1] + 1));
  return parent ? parent[2] : null;
}

/** Every resolve-hook stub: { line, specifier, parent } (parent null when the condition names none). */
export function findResolveStubs(source) {
  const logical = logicalSource(source);
  const stubs = [];
  for (const match of logical.matchAll(SPECIFIER_RE)) {
    const line = logical.slice(0, match.index).split("\n").length;
    stubs.push({
      line,
      specifier: match[2],
      parent: parentForSpecifier(logical, match.index),
    });
  }
  return stubs;
}

/** True when `base` is a file, or a file once an extension or /index is added. */
function isModuleAt(base) {
  if (isFile(base)) return true;
  return EXTENSIONS.some((ext) => isFile(base + ext));
}

/** Whether a non-relative specifier can resolve in this repo: built-in, `@/` alias, or installed package. */
function bareResolves(root, specifier) {
  if (specifier.startsWith("node:") || BUILTINS.has(specifier)) return true;
  if (specifier.startsWith("@/")) return isModuleAt(join(root, "src", specifier.slice(2)));
  const parts = specifier.split("/");
  const name = specifier.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0];
  return isDir(join(root, "node_modules", name));
}

/**
 * Check every resolve-hook stub under `root`.
 * Returns problems: { file, line, specifier, kind, message }.
 */
export function checkStubSpecifiers({ root = DEFAULT_ROOT } = {}) {
  const repoFiles = listRepoFiles(root);
  const files = repoFiles.filter(
    (rel) =>
      SOURCE_RE.test(rel) &&
      !SELF_FILES.has(rel) &&
      SCAN_DIRS.some((dir) => rel.startsWith(`${dir}/`)),
  );
  const problems = [];
  let stubCount = 0;

  for (const rel of files) {
    const source = readFileSync(join(root, rel), "utf8");
    if (!source.includes("nextResolve")) continue;
    for (const stub of findResolveStubs(source)) {
      stubCount += 1;
      const where = `${rel}:${stub.line}`;

      // The parent named by parentURL.endsWith: every repo file it matches.
      let parentDirs = null;
      if (stub.parent !== null) {
        const matches = repoFiles.filter((f) => f.endsWith(stub.parent));
        if (matches.length === 0) {
          problems.push({
            file: rel,
            line: stub.line,
            specifier: stub.specifier,
            kind: "missing-parent",
            message:
              `${where}: stale stub: parentURL.endsWith("${stub.parent}") matches no file in the repo, ` +
              `so the stub for "${stub.specifier}" can never fire. ` +
              `Fix: repoint the stub at the parent's new name, or drop the stub.`,
          });
          continue;
        }
        parentDirs = matches.map((f) => dirname(join(root, f)));
      }

      const specifier = stub.specifier;
      let resolves;
      if (specifier.startsWith("./") || specifier.startsWith("../")) {
        const dirs = parentDirs ?? [dirname(join(root, rel))];
        resolves = dirs.some((dir) => isModuleAt(resolve(dir, specifier)));
      } else {
        resolves = bareResolves(root, specifier);
      }
      if (!resolves) {
        const from = stub.parent === null ? "" : ` from parents ending "${stub.parent}"`;
        problems.push({
          file: rel,
          line: stub.line,
          specifier,
          kind: "stale-specifier",
          message:
            `${where}: stale stub: specifier "${specifier}" does not resolve${from}. ` +
            `Fix: repoint the stub at the module's current path, or drop the stub.`,
        });
      }
    }
  }
  return { problems, stubCount };
}

function main() {
  const { problems, stubCount } = checkStubSpecifiers();
  if (problems.length > 0) {
    for (const p of problems) console.error(`check-stub-specifiers: ${p.message}`);
    console.error(`check-stub-specifiers: ${problems.length} stale stub(s) of ${stubCount}`);
    process.exit(1);
  }
  console.log(`check-stub-specifiers: ${stubCount} resolve-hook stubs, all resolve`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
