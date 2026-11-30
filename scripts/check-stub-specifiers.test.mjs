/**
 * Unit tests for scripts/check-stub-specifiers.mjs (TD-04.4d).
 *
 * The fixture repos are throwaway directories under os.tmpdir(), built
 * per test. The last test runs the checker on this repository: it is the
 * lasting guard, so a renamed parent or a stale specifier in a resolve
 * hook fails `npm test` with the test file and the stale path named.
 */
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { checkStubSpecifiers, findResolveStubs } from "./check-stub-specifiers.mjs";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

function fixture(files) {
  const root = mkdtempSync(join(tmpdir(), "stub-check-"));
  for (const [rel, text] of Object.entries(files)) {
    const full = join(root, rel);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, text);
  }
  return root;
}

/** A resolve-hook test in the #641 shape, stubbing one specifier for one parent. */
const hookTest = (stubLine) =>
  [
    "export async function resolve(specifier, context, nextResolve) {",
    `  ${stubLine}`,
    "  return nextResolve(specifier, context);",
    "}",
  ].join("\n");

test("findResolveStubs reads the specifier and the parentURL condition", () => {
  const stubs = findResolveStubs(
    [
      "const a = 1;",
      "  if (specifier === './bounded-text' && context.parentURL.endsWith('scroll-cue.tsx')) {",
      "  if (specifier === '@formkit/auto-animate') return { url, shortCircuit: true };",
    ].join("\n"),
  );
  assert.deepEqual(stubs, [
    { line: 2, specifier: "./bounded-text", parent: "scroll-cue.tsx" },
    { line: 3, specifier: "@formkit/auto-animate", parent: null },
  ]);
});

test("a relative stub that resolves from its named parent passes", () => {
  const root = fixture({
    "node_modules/pkg/index.js": "",
    "src/components/ui/parent.tsx": "",
    "src/components/ui/bounded-text.tsx": "",
    "src/components/ui/child.test.ts": hookTest(
      "if (specifier === './bounded-text' && context.parentURL.endsWith('parent.tsx')) return {};",
    ),
    "src/components/ui/other.test.ts": hookTest("if (specifier === 'pkg') return {};"),
  });
  try {
    assert.deepEqual(checkStubSpecifiers({ root }).problems, []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("a stale specifier fails and the message names the test file and the path", () => {
  const root = fixture({
    "src/components/ui/parent.tsx": "",
    "src/components/ui/moved.test.ts": hookTest(
      "if (specifier === './bounded-gone' && context.parentURL.endsWith('parent.tsx')) return {};",
    ),
  });
  try {
    const { problems } = checkStubSpecifiers({ root });
    assert.equal(problems.length, 1);
    assert.equal(problems[0].kind, "stale-specifier");
    assert.equal(problems[0].file, "src/components/ui/moved.test.ts");
    assert.match(problems[0].message, /src\/components\/ui\/moved\.test\.ts:2/);
    assert.match(problems[0].message, /"\.\/bounded-gone" does not resolve/);
    assert.match(problems[0].message, /repoint the stub/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("a renamed parent fails and the message names the missing parent path", () => {
  const root = fixture({
    "src/components/ui/renamed-parent.tsx": "",
    "src/components/ui/bounded-text.tsx": "",
    "src/components/ui/child.test.ts": hookTest(
      "if (specifier === './bounded-text' && context.parentURL.endsWith('scroll-cue.tsx')) return {};",
    ),
  });
  try {
    const { problems } = checkStubSpecifiers({ root });
    assert.equal(problems.length, 1);
    assert.equal(problems[0].kind, "missing-parent");
    assert.match(problems[0].message, /src\/components\/ui\/child\.test\.ts:2/);
    assert.match(problems[0].message, /endsWith\("scroll-cue\.tsx"\)/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("an alias stub resolves under src/ and a missing alias target fails", () => {
  const root = fixture({
    "src/game/tutorial.ts": "",
    "src/components/a.test.ts": hookTest("if (specifier === '@/game/tutorial') return {};"),
    "src/components/b.test.ts": hookTest("if (specifier === '@/game/gone') return {};"),
  });
  try {
    const { problems } = checkStubSpecifiers({ root });
    assert.deepEqual(
      problems.map((p) => [p.file, p.specifier]),
      [["src/components/b.test.ts", "@/game/gone"]],
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("the real repository has no stale resolve-hook stubs", () => {
  const { problems, stubCount } = checkStubSpecifiers({ root: repoRoot });
  assert.ok(stubCount >= 1, "the scan should find the repo's resolve-hook stubs");
  assert.deepEqual(
    problems.map((p) => p.message),
    [],
  );
});
