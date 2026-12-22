import ts from "typescript";
import type { FocusCtx } from "./pair-guards-focus-ctx.test.ts";

export function makeBind(ctx: FocusCtx) {
  const { moments, hostClasses } = ctx;
  // Adjacency-sound (edge 7860461820 P1.1): enumerate every class
  // string the expression can produce instead of flattening
  // fragments, so a wrapped template glued outside its substitution
  // stays one glued token. displayMoment is finite; any unknown
  // value or >64 combinations fails closed (null).
  const classValues = (node: ts.Expression): string[] | null => {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return [node.text];
    if (ts.isIdentifier(node)) return node.text === "displayMoment" ? moments : null;
    if (ts.isTemplateExpression(node)) {
      let values = [node.head.text];
      for (const span of node.templateSpans) {
        const sub = classValues(span.expression);
        if (sub === null || values.length * sub.length > 64) return null;
        values = values.flatMap((v) => sub.map((s) => v + s + span.literal.text));
      }
      return values;
    }
    if (ts.isConditionalExpression(node)) {
      const a = classValues(node.whenTrue);
      const b = classValues(node.whenFalse);
      return a === null || b === null || a.length + b.length > 64 ? null : [...a, ...b];
    }
    if (ts.isBinaryExpression(node)
      && [ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.BarBarToken].includes(node.operatorToken.kind)) {
      // `a || b` can return either side. `a && b` returns a when
      // falsy, and inside a template that falsy left stringifies
      // (edge 7860717351 P1.1): the closed falsy-string set is
      // ""/false/null/undefined/0/NaN (0n/-0 stringify "0" too).
      // Only a provably-truthy literal left skips the set; every
      // other left (bool var, !flag, unknown, call) enumerates it.
      const right = classValues(node.right);
      if (right === null) return null;
      if (node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken) {
        const l = node.left;
        const truthyLiteral = l.kind === ts.SyntaxKind.TrueKeyword
          || ((ts.isStringLiteral(l) || ts.isNoSubstitutionTemplateLiteral(l)) && l.text !== "");
        // "[object HTMLAllCollection]" is document.all, the one
        // falsy object; every other falsy value is a primitive above.
        const falsy = truthyLiteral ? []
          : ["", "false", "null", "undefined", "0", "NaN", "[object HTMLAllCollection]"];
        return falsy.length + right.length > 64 ? null : [...falsy, ...right];
      }
      const left = classValues(node.left);
      return left === null || left.length + right.length > 64 ? null : [...left, ...right];
    }
    if (ts.isParenthesizedExpression(node)) return classValues(node.expression);
    return null;
  };
  const isBound = (node: ts.JsxOpeningElement | ts.JsxSelfClosingElement): boolean => {
    if (node.tagName.getText() !== "div") return false;
    const allowed = new Set(["ref", "role", "tabIndex", "aria-label", "className",
      "data-testid", "data-moment", "data-surface", "data-speaking", "data-motion-live"]);
    const attrs = new Map<string, ts.JsxAttribute>();
    for (const a of node.attributes.properties) {
      if (ts.isJsxSpreadAttribute(a) || !allowed.has(a.name.getText())) return false;
      attrs.set(a.name.getText(), a);
    }
    const literal = (name: string): string | null => {
      const init = attrs.get(name)?.initializer;
      return init && ts.isStringLiteral(init) ? init.text : null;
    };
    const expr = (name: string): ts.Expression | null => {
      const init = attrs.get(name)?.initializer;
      return init && ts.isJsxExpression(init) ? init.expression ?? null : null;
    };
    const ref = expr("ref");
    const tab = expr("tabIndex");
    const clsExpr = expr("className");
    const values = literal("className") !== null
      ? [literal("className") as string]
      : clsExpr !== null ? classValues(clsExpr) : null;
    // HTML class tokens split only on ASCII whitespace; JS \s also
    // splits NBSP/VT/U+2028, which the browser keeps glued.
    const clsOk = values !== null && values.every((v) => {
      const tokens = v.split(/[\t\n\f\r ]+/).filter(Boolean);
      return tokens.includes("pair-host") && tokens.every((t) => hostClasses.has(t));
    });
    return ref !== null && ts.isIdentifier(ref) && (ref.text === "hostRef" || ref.text === "hostCallbackRef")
      && literal("role") === "group"
      && literal("aria-label") === "Holmes and Watson"
      && tab !== null && ts.isPrefixUnaryExpression(tab)
      && tab.operator === ts.SyntaxKind.MinusToken
      && ts.isNumericLiteral(tab.operand) && tab.operand.text === "1"
      && clsOk;
  };
  let bound = 0;
  const scanReturned = (node: ts.Node): void => {
    if (ts.isArrowFunction(node) || ts.isFunctionExpression(node)) return;
    if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && isBound(node)) bound++;
    ts.forEachChild(node, scanReturned);
  };
  const scanPairHost = (node: ts.Node): void => {
    if (ts.isFunctionDeclaration(node) && node.name?.text === "PairHost" && node.body) {
      const scanBody = (n: ts.Node): void => {
        if (n !== node.body && (ts.isArrowFunction(n) || ts.isFunctionExpression(n)
          || ts.isFunctionDeclaration(n))) return;
        if (ts.isReturnStatement(n) && n.expression) scanReturned(n.expression);
        ts.forEachChild(n, scanBody);
      };
      scanBody(node.body);
      return;
    }
    ts.forEachChild(node, scanPairHost);
  };
  return (file: ts.SourceFile): number => { bound = 0; scanPairHost(file); return bound; };
}
