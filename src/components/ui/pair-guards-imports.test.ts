import ts from "typescript";


/** Dark-payload import scan (edge P1.2): TypeScript AST (already a
 * direct dependency), not regex. Static, side-effect, re-export,
 * dynamic-import and require() specifiers are read from the AST,
 * so comments between tokens, template literals, string concat,
 * const-variable specifiers and ?query/#hash suffixes cannot hide
 * a pair import; `import type` / type-only specifiers / typeof
 * import() are type-only and correctly ignored (no runtime chunk).
 * Unresolvable dynamic/require specifiers fail closed (edge
 * addendum 7853517285): the whole-src scan has no text prefilter,
 * so a concat-split specifier in a file with no literal "pair"
 * is still parsed. The one provably-non-pair shape allowed is a
 * fixed directory prefix plus a fixed `.json` suffix only
 * (the legit `../data/${code}.json` glob imports: the
 * bundler glob cannot resolve them to a pair module).
 * TD-04.6: non-import loaders (Worker/SharedWorker, importScripts,
 * createRequire, module.require, aliased require, import-equals,
 * eval/Function, blob URLs) fail closed, pair-adjacent modules
 * (pair-scripts/pair-host-line/DetectivePair/detective.css) are
 * allowlisted to their wiring surfaces, and production imports
 * of *.test.* modules are banned. */
export const pairSpecifier = (spec: string): string | null => {
  const clean = spec.split(/[?#]/)[0];
  const base = clean.split("/").pop() ?? "";
  const m = base.match(/^(pair-host|SubjectDetectiveHost)(\.(ts|tsx|js|jsx|mjs|cjs|mts|cts))?$/);
  return m ? m[1] : null;
};
export function pairImportScan(rel: string, src: string): { violations: string[]; lazy: number } {
  const violations: string[] = [];
  let lazy = 0;
  const kind = /\.tsx$/.test(rel) ? ts.ScriptKind.TSX
    : /\.jsx$/.test(rel) ? ts.ScriptKind.JSX
    : /\.js$|\.mjs$|\.cjs$/.test(rel) ? ts.ScriptKind.JS : ts.ScriptKind.TS;
  const file = ts.createSourceFile(rel, src, ts.ScriptTarget.Latest, true, kind);
  // Scope-sound env (edge P1.3 + P1.2): a name is trusted only
  // when bound exactly once in the whole file, as a const, and the
  // use sits inside that const's scope after its declaration.
  // Single-binding alone proved uniqueness, not scope: a
  // function/block/dead-block const was trusted at a free-variable
  // use outside its scope (top-level-only would over-bite legit
  // in-scope function consts, e.g. rate-limiter.server.ts). Any
  // second binding — let/var/param/destructure/for/catch/import/
  // function/class/enum/namespace shadow, or a second const —
  // evicts it, and a `with` anywhere distrusts the whole env (its
  // object can shadow any identifier), so a shadowed specifier is
  // unresolvable and fails closed instead of reading a stale value.
  const bindingCount = new Map<string, number>();
  let hasWith = false;
  const countBinding = (name: ts.BindingName): void => {
    if (ts.isIdentifier(name)) {
      bindingCount.set(name.text, (bindingCount.get(name.text) ?? 0) + 1);
    } else {
      for (const el of name.elements) {
        if (ts.isBindingElement(el)) countBinding(el.name);
      }
    }
  };
  const countBindings = (node: ts.Node): void => {
    if (ts.isVariableDeclaration(node) || ts.isParameter(node)) countBinding(node.name);
    else if (ts.isImportDeclaration(node) && node.importClause) {
      const clause = node.importClause;
      if (clause.name) countBinding(clause.name);
      if (clause.namedBindings) {
        if (ts.isNamespaceImport(clause.namedBindings)) countBinding(clause.namedBindings.name);
        else for (const el of clause.namedBindings.elements) countBinding(el.name);
      }
    } else if (ts.isCatchClause(node) && node.variableDeclaration) {
      countBinding(node.variableDeclaration.name);
    } else if ((ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node)
      || ts.isFunctionExpression(node) || ts.isClassExpression(node)
      || ts.isImportEqualsDeclaration(node) || ts.isEnumDeclaration(node)) && node.name) {
      countBinding(node.name);
    } else if (ts.isModuleDeclaration(node) && ts.isIdentifier(node.name)) {
      countBinding(node.name);
    }
    if (ts.isWithStatement(node)) hasWith = true;
    ts.forEachChild(node, countBindings);
  };
  countBindings(file);
  const env = new Map<string, { value: string; scope: ts.Node; declPos: number }>();
  // ctx is the use site: an identifier resolves only when the use
  // is inside the const's scope and after its declaration.
  const evaluate = (node: ts.Node, ctx: ts.Node = node): string | null => {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
    if (ts.isIdentifier(node)) {
      const entry = env.get(node.text);
      return entry && entry.declPos < ctx.pos
        && entry.scope.pos <= ctx.pos && ctx.end <= entry.scope.end
        ? entry.value : null;
    }
    if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node)
      || ts.isSatisfiesExpression(node)) return evaluate(node.expression, ctx);
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken) {
      const l = evaluate(node.left, ctx); const r = evaluate(node.right, ctx);
      return l !== null && r !== null ? l + r : null;
    }
    if (ts.isTemplateExpression(node)) {
      let out = node.head.text;
      for (const span of node.templateSpans) {
        const v = evaluate(span.expression, ctx);
        if (v === null) return null;
        out += v + span.literal.text;
      }
      return out;
    }
    // String-building forms a film/specifier string can hide in
    // (TD-04.6 item d): String.raw`...`, ["pair","film"].join("-"),
    // String.fromCharCode(...). All fold to a literal or fail null.
    if (ts.isTaggedTemplateExpression(node)
      && ts.isPropertyAccessExpression(node.tag)
      && node.tag.name.text === "raw"
      && ts.isIdentifier(node.tag.expression) && node.tag.expression.text === "String") {
      const t = node.template;
      if (ts.isNoSubstitutionTemplateLiteral(t)) return t.text;
      let out = t.head.text;
      for (const span of t.templateSpans) {
        const v = evaluate(span.expression, ctx);
        if (v === null) return null;
        out += v + span.literal.text;
      }
      return out;
    }
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
      const method = node.expression.name.text;
      const obj = node.expression.expression;
      if (method === "join" && ts.isArrayLiteralExpression(obj)) {
        const sep = node.arguments.length ? evaluate(node.arguments[0], ctx) : ",";
        if (sep === null) return null;
        const parts: string[] = [];
        for (const el of obj.elements) {
          const v = evaluate(el, ctx);
          if (v === null) return null;
          parts.push(v);
        }
        return parts.join(sep);
      }
      if (method === "fromCharCode" && ts.isIdentifier(obj) && obj.text === "String") {
        const codes: number[] = [];
        for (const a of node.arguments) {
          if (!ts.isNumericLiteral(a)) return null;
          codes.push(Number(a.text));
        }
        return String.fromCharCode(...codes);
      }
    }
    return null;
  };
  const allowed = new Map([
    ["components/play-loaded.tsx", "pair-host"],
    ["components/flags/pick-flag-screen.tsx", "pair-host"],
    ["subjects/shared/SubjectCase.tsx", "SubjectDetectiveHost"],
  ]);
  // Known prefix/suffix around the unknown parts of a specifier.
  const affixes = (node: ts.Node): { pre: string; post: string } => {
    const v = evaluate(node);
    if (v !== null) return { pre: v, post: v };
    if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node)
      || ts.isSatisfiesExpression(node)) return affixes(node.expression);
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken) {
      const l = affixes(node.left); const r = affixes(node.right);
      const lv = evaluate(node.left); const rv = evaluate(node.right);
      return { pre: lv !== null ? lv + r.pre : l.pre, post: rv !== null ? l.post + rv : r.post };
    }
    if (ts.isTemplateExpression(node)) {
      let pre = node.head.text; let post = "";
      let known = true;
      for (const span of node.templateSpans) {
        const v = evaluate(span.expression);
        if (known && v !== null) pre += v + span.literal.text;
        else { known = false; post = span.literal.text; }
      }
      return { pre, post: known ? pre : post };
    }
    return { pre: "", post: "" };
  };
  const provablyNonPair = (node: ts.Node): boolean => {
    const { pre, post } = affixes(node);
    // Relative ./ or ../ prefix only, no scheme colon: a
    // data:/https: .json glob is not a bundler data glob (edge P1.2).
    return /^\.\.?\//.test(pre) && !pre.includes(":") && !/[?#]/.test(pre) && post === ".json";
  };
  // Pair-adjacent modules (TD-04.6 item f): static imports are
  // legitimate only from the known wiring surfaces; anywhere else
  // they pull pair code into a chunk the dark gate cannot see.
  const pairAdjacent: Record<string, string[]> = {
    "pair-scripts": ["components/play-loaded.tsx", "components/flags/pick-flag-screen.tsx", "hooks/pair-host-deps.ts", "game/loop/index.ts"],
    "pair-host-line": ["components/ui/pair-host.tsx", "components/ui/DetectivePair.tsx", "hooks/pair-host-deps.ts",
      "components/ui/pair-clip.tsx", "components/ui/pair-clip-line.ts",
      "subjects/shared/SubjectDetectiveHost.tsx"],
    "pair-clip": ["components/ui/pair-host.tsx",
      "components/summary-detective-celebration.tsx",
      "game/loop/LoopSummaryCelebration.tsx",
      "subjects/shared/SubjectDetectiveHost.tsx"],
    "pair-clip-line": ["components/ui/pair-clip.tsx",
      "components/ui/pair-host.tsx",
      "components/summary-detective-celebration.tsx",
      "game/loop/LoopSummaryCelebration.tsx",
      "subjects/shared/SubjectDetectiveHost.tsx"],
    DetectivePair: ["game/loop/detective/DetectiveHost.tsx",
      "subjects/shared/SubjectDetectiveHost.tsx"],
    "detective.css": ["components/ui/pair-host.tsx", "components/ui/pair-clip.tsx", "game/loop/detective/DetectiveHost.tsx",
      "subjects/shared/SubjectDetectiveHost.tsx",
      "components/summary-detective-celebration.tsx",
      "game/loop/LoopSummaryCelebration.tsx"],
  };
  const check = (spec: string | null, dynamic: boolean, what: string, node?: ts.Node) => {
    if (spec === null) {
      if (node && !provablyNonPair(node)) {
        violations.push(`${rel}: unresolvable ${what} specifier (fail closed, dark guard)`);
      }
      return;
    }
    if (spec.includes("pair-film") && rel !== "components/ui/pair-host.tsx") {
      violations.push(`${rel}: pair-film ${what} "${spec}" outside pair-host (dark network)`);
    }
    if (/\.test\.(ts|tsx|js|jsx|mjs|cjs)$/.test(spec.split(/[?#]/)[0])) {
      violations.push(`${rel}: production import of test module "${spec}"`);
      return;
    }
    const adjacent = Object.keys(pairAdjacent).find((name) =>
      new RegExp(`(^|/)${name.replace(".", "\\.")}(\\.(ts|tsx|js|jsx|mjs|cjs|mts|cts))?$`)
        .test(spec.split(/[?#]/)[0]));
    if (adjacent && !pairAdjacent[adjacent].includes(rel)) {
      violations.push(`${rel}: pair-adjacent ${what} "${spec}" outside allowlisted wiring`);
      return;
    }
    const pair = pairSpecifier(spec);
    if (!pair) return;
    if (!dynamic) violations.push(`${rel}: static pair import "${spec}" (dark chunk)`);
    else if (allowed.get(rel) !== pair) violations.push(`${rel}: non-allowlisted pair import "${spec}"`);
    else lazy += 1;
  };
  // Aliased require (TD-04.6 item d): const r = require,
  // const r = module.require, const { require: r } = module.
  const requireAliases = new Set<string>();
  const collectAliases = (node: ts.Node): void => {
    if (ts.isVariableDeclaration(node) && node.initializer) {
      const init = node.initializer;
      const isRequireValue = (ts.isIdentifier(init) && init.text === "require")
        || (ts.isPropertyAccessExpression(init) && init.name.text === "require"
          && ts.isIdentifier(init.expression) && init.expression.text === "module");
      if (isRequireValue && ts.isIdentifier(node.name)) requireAliases.add(node.name.text);
      if (ts.isObjectBindingPattern(node.name)
        && ts.isIdentifier(init) && init.text === "module") {
        for (const el of node.name.elements) {
          if (el.propertyName?.getText() === "require" && ts.isIdentifier(el.name)) {
            requireAliases.add(el.name.text);
          }
        }
      }
    }
    ts.forEachChild(node, collectAliases);
  };
  collectAliases(file);
  const visit = (node: ts.Node): void => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer
      && ts.isVariableDeclarationList(node.parent)
      && (node.parent.flags & ts.NodeFlags.Const) !== 0 && !hasWith) {
      const v = evaluate(node.initializer, node);
      // Scope of the declaration: the block/module/file holding
      // its statement, or the for-statement heading its list.
      const stmt = node.parent.parent;
      const scope = ts.isVariableStatement(stmt) ? stmt.parent : stmt;
      if (v !== null && bindingCount.get(node.name.text) === 1) {
        env.set(node.name.text, { value: v, scope, declPos: node.pos });
      }
    } else if (ts.isBinaryExpression(node) && ts.isIdentifier(node.left)
      && node.operatorToken.kind >= ts.SyntaxKind.FirstAssignment
      && node.operatorToken.kind <= ts.SyntaxKind.LastAssignment) {
      env.delete(node.left.text);
    } else if ((ts.isPrefixUnaryExpression(node) || ts.isPostfixUnaryExpression(node))
      && ts.isIdentifier(node.operand)
      && (node.operator === ts.SyntaxKind.PlusPlusToken
        || node.operator === ts.SyntaxKind.MinusMinusToken)) {
      env.delete(node.operand.text);
    } else if (ts.isImportDeclaration(node)) {
      const clause = node.importClause;
      const typeOnly = clause?.isTypeOnly
        || (clause?.namedBindings && ts.isNamedImports(clause.namedBindings)
          && clause.namedBindings.elements.length > 0
          && clause.namedBindings.elements.every((e) => e.isTypeOnly));
      if (!typeOnly && ts.isStringLiteral(node.moduleSpecifier)) {
        check(node.moduleSpecifier.text, false, "import");
      }
    } else if (ts.isExportDeclaration(node) && node.moduleSpecifier
      && ts.isStringLiteral(node.moduleSpecifier)) {
      const typeOnly = node.isTypeOnly
        || (node.exportClause && ts.isNamedExports(node.exportClause)
          && node.exportClause.elements.length > 0
          && node.exportClause.elements.every((e) => e.isTypeOnly));
      if (!typeOnly) check(node.moduleSpecifier.text, false, "re-export");
    } else if (ts.isImportEqualsDeclaration(node)
      && ts.isExternalModuleReference(node.moduleReference)) {
      // import x = require("...") (TD-04.6 item d).
      const spec = evaluate(node.moduleReference.expression);
      check(spec, false, "import-equals", node.moduleReference.expression);
    } else if (ts.isCallExpression(node)) {
      const isImport = node.expression.kind === ts.SyntaxKind.ImportKeyword;
      const callee = node.expression;
      const calleeName = ts.isIdentifier(callee) ? callee.text
        : ts.isPropertyAccessExpression(callee) ? callee.name.text : "";
      const isRequire = ts.isIdentifier(callee)
        && (callee.text === "require" || requireAliases.has(callee.text));
      const isModuleRequire = ts.isPropertyAccessExpression(callee)
        && callee.name.text === "require"
        && ts.isIdentifier(callee.expression) && callee.expression.text === "module";
      if ((isImport || isRequire || isModuleRequire) && node.arguments.length > 0) {
        check(evaluate(node.arguments[0]), isImport, isImport ? "dynamic import" : "require", node.arguments[0]);
      }
      // Non-import loaders (TD-04.6 items b/d): no legitimate use
      // in src today, so each fails closed wherever it appears —
      // a Worker/importScripts/eval/Function/blob URL can load
      // pair code the import scan cannot see.
      const folded = evaluate(node);
      if (folded !== null && folded.includes("pair-film")
        && rel !== "components/ui/pair-host.tsx") {
        violations.push(`${rel}: pair-film expression outside pair-host (dark network)`);
      }
      if (calleeName === "importScripts" || calleeName === "createRequire"
        || calleeName === "eval" || calleeName === "Function"
        || (calleeName === "createObjectURL"
          && ts.isPropertyAccessExpression(callee)
          && ts.isIdentifier(callee.expression) && callee.expression.text === "URL")) {
        violations.push(`${rel}: indirect loader ${calleeName}() (fail closed, dark guard)`);
      }
    } else if (ts.isNewExpression(node)) {
      const calleeName = ts.isIdentifier(node.expression) ? node.expression.text : "";
      if (calleeName === "Worker" || calleeName === "SharedWorker"
        || calleeName === "Function") {
        violations.push(`${rel}: indirect loader new ${calleeName}() (fail closed, dark guard)`);
      }
    } else if (ts.isTaggedTemplateExpression(node)) {
      const v = evaluate(node);
      if (v !== null && v.includes("pair-film") && rel !== "components/ui/pair-host.tsx") {
        violations.push(`${rel}: pair-film expression outside pair-host (dark network)`);
      }
    } else if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      if (node.text.includes("pair-film") && rel !== "components/ui/pair-host.tsx") {
        violations.push(`${rel}: pair-film string outside pair-host (dark network)`);
      }
    } else if (ts.isTemplateExpression(node) || ts.isBinaryExpression(node)) {
      const v = evaluate(node);
      if (v !== null && v.includes("pair-film") && rel !== "components/ui/pair-host.tsx") {
        violations.push(`${rel}: pair-film expression outside pair-host (dark network)`);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return { violations, lazy };
}
