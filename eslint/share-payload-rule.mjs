/**
 * One link per share sheet (`AGENTS.md` rule table, issue #590).
 *
 * Mistake class: session and challenge texts already contain the link,
 * and `navigator.share({ text, url })` hands the same link to the sheet
 * again. WhatsApp, Messages, and the Android sheet append `url` after
 * `text`, so the friend sees it twice. PR #594 omitted `url` when `text`
 * already contained it. PR #606 (#9314c6d) put the raw object back and
 * rewrote the adjacent test to expect the duplicate. A test sitting
 * next to the call did not survive.
 *
 * The one owner of that choice is `nativeShareData()` in
 * src/game/share-action.ts. This rule rejects every other argument to
 * `navigator.share`, and the error names that function.
 */
const FIX =
  "call nativeShareData(input) from src/game/share-action.ts. It omits url when text already contains that URL. Do not pass { text, url } yourself";

const shareThroughNativeShareData = {
  meta: {
    type: "problem",
    docs: {
      description: "navigator.share must receive nativeShareData() so a link already in the text is not sent twice.",
    },
    schema: [],
    messages: {
      rawShare: `navigator.share appends url after text, so the link shows twice. Fix: ${FIX}.`,
    },
  },
  create(context) {
    return {
      CallExpression(node) {
        const callee = node.callee;
        if (callee.type !== "MemberExpression" || callee.computed) return;
        if (callee.property.type !== "Identifier" || callee.property.name !== "share") return;
        const object = callee.object;
        if (object.type !== "Identifier" || object.name !== "navigator") return;
        const arg = node.arguments[0];
        const throughOwner =
          node.arguments.length === 1 &&
          arg?.type === "CallExpression" &&
          arg.callee.type === "Identifier" &&
          arg.callee.name === "nativeShareData";
        if (!throughOwner) context.report({ node, messageId: "rawShare" });
      },
    };
  },
};

export const sharePayloadPlugin = {
  rules: { "native-share-data": shareThroughNativeShareData },
};

/** Flat-config block. Unit tests may stub navigator.share freely. */
export const sharePayloadConfig = {
  files: ["src/**/*.{ts,tsx}"],
  ignores: ["src/**/*.test.ts", "src/**/*.test.tsx"],
  plugins: { share: sharePayloadPlugin },
  rules: { "share/native-share-data": "error" },
};
