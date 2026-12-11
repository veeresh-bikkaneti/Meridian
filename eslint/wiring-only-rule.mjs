/**
 * "The page is wiring only" (TD-LINT-1; `npm run lint:arch`).
 *
 * Mistake class: src/routes/-game-app.tsx (the GameApp composer)
 * used to hold the game's logic inline, and the TD-06.20a-d split
 * chain (#666, #673, #678, #684) moved it out into hooks under
 * src/routes/-game-app/use-*.ts and pure functions in src/game/.
 * Only the 781-line size ceiling
 * (scripts/check-game-app-size.mjs) guarded the result, so new
 * logic could sneak back in just under the ceiling. This rule is
 * the enforcer AGENTS.md listed as docs-only: GameApp wires hooks
 * and layout, it does not compute.
 *
 * Two parts, applied to that one file:
 *
 * 1. Hard bans, zero on main, no allowlist: loops, switch, await /
 *    async functions, any function declaration other than GameApp,
 *    classes, array-iteration calls (.map, .filter, ...), regex
 *    literals, Math.*, JSON.*, Date. Each is logic by shape; none
 *    is wiring.
 * 2. Shrink-only exact budgets for the residue still in the page:
 *    the remaining useEffect/useLayoutEffect calls, the one
 *    useCallback/useMemo, the if statements and the try statements
 *    (counted by AST over the whole file). The constants below are
 *    the measured counts of the code as it stands, not an
 *    allowance for new code. Over budget, each node past the budget
 *    is reported. Under budget, the rule reports once and tells the
 *    next PR to lower the constant to the real count — the same
 *    no-silent-raising pattern as check-game-app-size.mjs. When a
 *    later story extracts the remaining effects, the constants
 *    shrink in that PR; they never grow.
 *
 * Known limit: the rule counts constructs, so growth inside an
 * existing effect body is still held back only by the size ceiling.
 * It also does not catch arrow/function expressions assigned to a
 * const (inline JSX handlers and hook callbacks are wiring), the
 * non-iteration calls .slice()/.join()/Object.keys(), indirect
 * access such as globalThis.Math or new RegExp(), or logic hidden
 * in a ternary or && chain. Those stay review's job.
 */

const FIX =
  "Move it into a hook under src/routes/-game-app/use-*.ts (or a pure function in src/game/*.ts) and call that from GameApp. Do not raise WIRING_BUDGET.";

/** Measured counts of the page as it stands (main e15ef50b);
 *  shrink-only — lower a number in the PR that removes the code. */
export const WIRING_BUDGET = {
  effects: 3, // useEffect / useLayoutEffect calls
  callbacks: 1, // useCallback / useMemo calls
  ifs: 7, // if statements
  trys: 2, // try statements
};

const ITERATION_CALLS = new Set([
  "map",
  "filter",
  "reduce",
  "reduceRight",
  "forEach",
  "sort",
  "find",
  "findIndex",
  "some",
  "every",
  "flatMap",
  "flat",
]);

const BUDGET_LABELS = {
  effects: "useEffect/useLayoutEffect calls",
  callbacks: "useCallback/useMemo calls",
  ifs: "if statements",
  trys: "try statements",
};

function propertyName(member) {
  if (!member.computed && member.property.type === "Identifier") return member.property.name;
  if (member.computed && member.property.type === "Literal") return String(member.property.value);
  return null;
}

function calleeName(callee) {
  if (callee.type === "Identifier") return callee.name;
  if (callee.type === "MemberExpression") return propertyName(callee);
  return null;
}

const wiringOnly = {
  meta: {
    type: "problem",
    docs: { description: "GameApp is wiring only: no logic in the page file." },
    schema: [],
  },
  create(context) {
    const budgeted = { effects: [], callbacks: [], ifs: [], trys: [] };
    const ban = (node, thing) =>
      context.report({ node, message: `GameApp is wiring only: this ${thing} is logic. ${FIX}` });
    const banFunction = (node) => {
      if (node.async) ban(node, "async function");
    };

    return {
      ForStatement: (node) => ban(node, "for loop"),
      ForInStatement: (node) => ban(node, "for..in loop"),
      ForOfStatement: (node) => ban(node, "for..of loop"),
      WhileStatement: (node) => ban(node, "while loop"),
      DoWhileStatement: (node) => ban(node, "do..while loop"),
      SwitchStatement: (node) => ban(node, "switch"),
      AwaitExpression: (node) => ban(node, "await"),
      FunctionDeclaration(node) {
        banFunction(node);
        if (node.id?.name !== "GameApp") ban(node, "function declaration");
      },
      FunctionExpression: banFunction,
      ArrowFunctionExpression: banFunction,
      ClassDeclaration: (node) => ban(node, "class"),
      ClassExpression: (node) => ban(node, "class"),
      Literal(node) {
        if (node.regex) ban(node, "regex literal");
      },
      MemberExpression(node) {
        if (node.object.type !== "Identifier") return;
        if (node.object.name === "Math" || node.object.name === "JSON" || node.object.name === "Date") {
          ban(node, `${node.object.name}.* access`);
        }
      },
      NewExpression(node) {
        if (node.callee.type === "Identifier" && node.callee.name === "Date") ban(node, "new Date");
      },
      CallExpression(node) {
        if (node.callee.type === "Identifier" && node.callee.name === "Date") ban(node, "Date() call");
        const name = calleeName(node.callee);
        if (node.callee.type === "MemberExpression" && ITERATION_CALLS.has(name)) {
          ban(node, `.${name}() call`);
        }
        if (name === "useEffect" || name === "useLayoutEffect") budgeted.effects.push(node);
        if (name === "useCallback" || name === "useMemo") budgeted.callbacks.push(node);
      },
      IfStatement: (node) => budgeted.ifs.push(node),
      TryStatement: (node) => budgeted.trys.push(node),
      "Program:exit"() {
        for (const [key, nodes] of Object.entries(budgeted)) {
          const budget = WIRING_BUDGET[key];
          const label = BUDGET_LABELS[key];
          for (const node of nodes.slice(budget)) {
            ban(node, `${label.replace(/s$/, "")} (over the wiring budget of ${budget})`);
          }
          if (nodes.length < budget) {
            context.report({
              loc: { line: 1, column: 0 },
              message:
                `GameApp is wiring only: ${label} are at ${nodes.length}, under the wiring budget of ${budget}. ` +
                `Lower WIRING_BUDGET.${key} to ${nodes.length} in eslint/wiring-only-rule.mjs in this PR — ` +
                `the budget is shrink-only and must match the real count. Do not raise WIRING_BUDGET.`,
            });
          }
        }
      },
    };
  },
};

const wiringPlugin = { rules: { only: wiringOnly } };

export const wiringOnlyConfig = [
  {
    files: ["src/routes/-game-app.tsx"],
    plugins: { wiring: wiringPlugin },
    rules: { "wiring/only": "error" },
  },
];
