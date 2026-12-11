/**
 * Firing proof for the wiring-only lint (eslint/wiring-only-rule.mjs,
 * TD-LINT-1): each hard ban and each over-budget construct must fail
 * with a message naming the fix, under-budget code must be told to
 * lower the constant, code exactly at budget must pass, and the
 * rule must stay scoped to the one page file. Runs the real exported
 * config through ESLint's Linter on virtual files (the
 * layer-rule.test.mjs pattern), with fixtures built from
 * WIRING_BUDGET itself so the proof cannot drift from the rule.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Linter } from "eslint";
import tseslint from "typescript-eslint";
import { WIRING_BUDGET, wiringOnlyConfig } from "../eslint/wiring-only-rule.mjs";

const PAGE = "src/routes/-game-app.tsx";
const linter = new Linter();

const lint = (code, filename = PAGE) =>
  linter.verify(
    code,
    [
      {
        files: ["**/*.{ts,tsx}"],
        languageOptions: {
          parser: tseslint.parser,
          parserOptions: { ecmaFeatures: { jsx: true } },
        },
      },
      ...wiringOnlyConfig,
    ],
    { filename },
  );

const hits = (messages) => messages.filter((m) => m.ruleId === "wiring/only");
const overBudget = (messages) => hits(messages).filter((m) => /over the wiring budget/.test(m.message));
const underBudget = (messages) => hits(messages).filter((m) => /Lower WIRING_BUDGET/.test(m.message));

const page = (body) => `export function GameApp() {\n${body}\n  return <div />;\n}\n`;
const repeat = (line, count) => Array.from({ length: count }, () => line).join("\n");

const atBudgetBody = [
  repeat("  useEffect(() => {}, []);", WIRING_BUDGET.effects),
  repeat("  const onTap = useCallback(() => {}, []);", WIRING_BUDGET.callbacks),
  repeat("  if (onTap) {}", WIRING_BUDGET.ifs),
  repeat("  try {} catch {}", WIRING_BUDGET.trys),
].join("\n");

describe("wiring/only hard bans", () => {
  const cases = [
    ["a for loop", "  for (let i = 0; i < 1; i++) { console.log(i); }", /for loop/],
    ["a for..in loop", "  for (const k in {}) { console.log(k); }", /for\.\.in loop/],
    ["a while loop", "  while (false) { break; }", /while loop/],
    ["a do..while loop", "  do { break; } while (false);", /do\.\.while loop/],
    ["a switch", "  switch (1) { default: break; }", /switch/],
    ["a .map( call", "  const ys = [1].map((x) => x); console.log(ys);", /\.map\(\) call/],
    ["a regex literal", "  const re = /x/; console.log(re);", /regex literal/],
    ["a Math.* access", "  console.log(Math.max(1, 2));", /Math\.\* access/],
    ["a JSON.* access", "  console.log(JSON.stringify({}));", /JSON\.\* access/],
    ["a new Date", "  console.log(new Date());", /new Date/],
    ["an await", "  const run = async () => { await Promise.resolve(); }; console.log(run);", /this await is logic/],
    ["an async function", "  const run = async () => {}; console.log(run);", /async function/],
    ["a class declaration", "  class Helper {} console.log(Helper);", /this class is logic/],
    ["a function declaration", "  function helper() {} helper();", /function declaration/],
  ];
  for (const [name, line, pattern] of cases) {
    it(`fires on ${name} inside GameApp, naming the fix`, () => {
      const found = hits(lint(page(line))).filter((m) => pattern.test(m.message));
      assert.equal(found.length, 1, JSON.stringify(found));
      assert.match(found[0].message, /GameApp is wiring only/);
      assert.match(found[0].message, /Move it into a hook under src\/routes\/-game-app\/use-\*\.ts/);
      assert.match(found[0].message, /Do not raise WIRING_BUDGET/);
    });
  }

  it("does not fire on the same code in a different filename (scope is the one file)", () => {
    const messages = lint(page("  for (const x of []) { console.log(x); }"), "src/routes/other-page.tsx");
    assert.deepEqual(hits(messages), [], JSON.stringify(messages));
  });
});

describe("wiring/only budgets", () => {
  it("fires on one useEffect past the budget", () => {
    const code = page(repeat("  useEffect(() => {}, []);", WIRING_BUDGET.effects + 1));
    const found = overBudget(lint(code));
    assert.equal(found.length, 1, JSON.stringify(found));
    assert.match(found[0].message, /useEffect\/useLayoutEffect call/);
    assert.match(found[0].message, /Do not raise WIRING_BUDGET/);
  });

  it("fires on one useCallback past the budget", () => {
    const code = page(repeat("  useCallback(() => {}, []);", WIRING_BUDGET.callbacks + 1));
    const found = overBudget(lint(code));
    assert.equal(found.length, 1, JSON.stringify(found));
    assert.match(found[0].message, /useCallback\/useMemo call/);
    assert.match(found[0].message, /Do not raise WIRING_BUDGET/);
  });

  it("fires on one if statement past the budget", () => {
    const code = page(repeat("  if (true) {}", WIRING_BUDGET.ifs + 1));
    const found = overBudget(lint(code));
    assert.equal(found.length, 1, JSON.stringify(found));
    assert.match(found[0].message, /if statement/);
    assert.match(found[0].message, /Do not raise WIRING_BUDGET/);
  });

  it("fires on one try statement past the budget", () => {
    const code = page(repeat("  try {} catch {}", WIRING_BUDGET.trys + 1));
    const found = overBudget(lint(code));
    assert.equal(found.length, 1, JSON.stringify(found));
    assert.match(found[0].message, /try statement/);
    assert.match(found[0].message, /Do not raise WIRING_BUDGET/);
  });

  it("fires the lower-the-budget message when the page is under budget", () => {
    const found = underBudget(lint(page("  useEffect(() => {}, []);")));
    assert.equal(found.length, 4, JSON.stringify(found));
    for (const message of found) {
      assert.match(message.message, /under the wiring budget/);
      assert.match(message.message, /shrink-only/);
    }
  });

  it("passes a page exactly at budget with only hook calls and JSX", () => {
    const messages = lint(page(atBudgetBody));
    assert.deepEqual(messages, [], JSON.stringify(messages));
  });

  it("passes the real page file with zero messages", () => {
    const code = readFileSync(new URL(`../${PAGE}`, import.meta.url), "utf8");
    const messages = lint(code);
    assert.deepEqual(messages, [], JSON.stringify(messages));
  });
});
