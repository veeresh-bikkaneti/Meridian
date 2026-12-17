/**
 * SubjectCase end screen (PT-2, FW-09.7): solving the band's
 * last puzzle and moving on lands on the shared end screen —
 * result line, Play again, Back to subjects — never a silent
 * wrap back to puzzle 1.
 *
 * The case is played for real through react-test-renderer
 * (bundled with esbuild so one React copy serves both sides,
 * the shared-shell.test.ts pattern; no DOM infra in this
 * repo): pick each puzzle's correct choice, tap Next puzzle,
 * and read what a player would see. Removing the end branch
 * in SubjectCase (the setShowEnd(true) outcome) fails here.
 * Browser-only neighbours (the router, auto-animate, the
 * flag-gated detective host, the footer scene) are stubbed
 * at bundle time; the
 * case flow itself is the real
 * screen, dealing from a seeded empty progress store.
 */
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { build, type Plugin } from "esbuild";
import { existsSync, mkdtempSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, "..", "..", "..");

type TestNode = {
  type: string;
  props: Record<string, unknown>;
  children: Array<TestNode | string>;
  findAllByType: (type: string) => TestNode[];
  findAllByProps: (props: Record<string, unknown>) => TestNode[];
};

type Harness = {
  createElement: (type: unknown, props: Record<string, unknown>) => unknown;
  create: (
    element: unknown,
    options: { createNodeMock: () => Record<string, unknown> },
  ) => { root: TestNode; unmount: () => void };
  act: (fn: () => void) => void;
  SubjectCase: unknown;
};

const STUBS: Record<string, string> = {
  "@tanstack/react-router": `
    import { createElement } from "react";
    export function Link(props) { return createElement("a", { href: props.to }, props.children); }
    export function createFileRoute() { return (options) => options; }
    export function useRouter() { return null; }
    export function useNavigate() { return () => {}; }
    export function useRouterState() { return undefined; }
    export function useLocation() { return { pathname: "/", search: "", hash: "" }; }
  `,
  "@formkit/auto-animate": `
    export default function autoAnimate() { return { destroy() {} }; }
  `,
  detectiveHost: `
    export default function SubjectDetectiveHost() { return null; }
  `,
  grandpaScene: `
    export function GrandpaCoffeeRun() { return null; }
  `,
};

function stubPlugin(): Plugin {
  return {
    name: "subject-case-test-stubs",
    setup(bundle) {
      bundle.onResolve({ filter: /^@tanstack\/react-router$|^@formkit\/auto-animate$/ }, (args) => ({
        path: args.path,
        namespace: "stub",
      }));
      bundle.onResolve({ filter: /\/SubjectDetectiveHost$/ }, () => ({
        path: "detectiveHost",
        namespace: "stub",
      }));
      bundle.onResolve({ filter: /\/grandpa-coffee-run(\.tsx)?$/ }, () => ({
        path: "grandpaScene",
        namespace: "stub",
      }));
      bundle.onLoad({ filter: /.*/, namespace: "stub" }, (args) => ({
        contents: STUBS[args.path] ?? "",
        loader: "tsx",
        resolveDir: repoRoot,
      }));
      bundle.onResolve({ filter: /^@\// }, (args) => {
        const base = join(repoRoot, "src", args.path.slice(2));
        for (const candidate of [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts"), join(base, "index.tsx")]) {
          if (existsSync(candidate) && statSync(candidate).isFile()) return { path: candidate };
        }
        return { path: base };
      });
    },
  };
}

let harnessPromise: Promise<Harness> | undefined;

function loadHarness(): Promise<Harness> {
  harnessPromise ??= (async () => {
    const out = join(mkdtempSync(join(tmpdir(), "pt2-case-")), "case.cjs");
    const result = await build({
      stdin: {
        contents: `
          export { createElement } from "react";
          export { create, act } from "react-test-renderer";
          export { SubjectCase } from ${JSON.stringify(join(here, "SubjectCase.tsx"))};
        `,
        resolveDir: repoRoot,
        loader: "tsx",
      },
      bundle: true,
      platform: "node",
      format: "cjs",
      jsx: "automatic",
      define: {
        "import.meta.env": JSON.stringify({ BASE_URL: "/Meridian/" }),
      },
      loader: {
        ".css": "empty",
        ".png": "empty",
        ".jpg": "empty",
        ".jpeg": "empty",
        ".webp": "empty",
        ".gif": "empty",
        ".svg": "empty",
        ".mp3": "empty",
        ".mp4": "empty",
        ".webm": "empty",
        ".woff2": "empty",
      },
      plugins: [stubPlugin()],
      write: false,
      outfile: out,
      logLevel: "silent",
    });
    assert.equal(result.errors.length, 0);
    writeFileSync(out, result.outputFiles[0]!.contents);
    return createRequire(import.meta.url)(out) as Harness;
  })();
  return harnessPromise;
}

// The browser globals the case consults while playing: storage
// (seeded empty, so the band deals from puzzle 1), the
// reduced-motion query, and the section-link click surface.
const stored = new Map<string, string>();

before(() => {
  const g = globalThis as Record<string, unknown>;
  g.IS_REACT_ACT_ENVIRONMENT = true;
  g.localStorage = {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => stored.set(key, String(value)),
    removeItem: (key: string) => stored.delete(key),
  };
  g.window = {
    matchMedia: () => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
    }),
    addEventListener: () => {},
    removeEventListener: () => {},
    location: { pathname: "/Meridian/", hash: "", search: "", href: "http://localhost/Meridian/" },
    history: { pushState: () => {} },
    dispatchEvent: () => {},
    scrollTo: () => {},
    setTimeout,
    clearTimeout,
  };
  // ClueCard's Rise reads the bare globals, not window.*.
  g.requestAnimationFrame = (fn: (t: number) => void) => setTimeout(() => fn(Date.now()), 16);
  g.cancelAnimationFrame = (id: unknown) => clearTimeout(id as never);
  g.PopStateEvent = class {
    type: string;
    constructor(type: string) {
      this.type = type;
    }
  };
});

after(() => {
  const g = globalThis as Record<string, unknown>;
  delete g.localStorage;
  delete g.window;
  delete g.PopStateEvent;
  delete g.requestAnimationFrame;
  delete g.cancelAnimationFrame;
});

const ITEMS = [
  {
    id: "math-test-1",
    group: "7-10",
    objective: "Count groups",
    standard: "UNVERIFIED",
    why: "Coins are counted in fives at the market stall.",
    buildsOn: [],
    useElsewhere: ["Counting coins"],
  },
  {
    id: "math-test-2",
    group: "7-10",
    objective: "Count rows",
    standard: "UNVERIFIED",
    why: "Tiles are laid in rows across the courtyard floor.",
    buildsOn: [],
    useElsewhere: ["Laying tiles"],
  },
];

const ANSWERS: Record<string, { prompt: string; choices: string[]; correct: string; derivation: string }> = {
  "math-test-1": {
    prompt: "Forty coins are counted in 5s. How many groups of 5 is that?",
    choices: ["6 groups", "8 groups", "10 groups"],
    correct: "8 groups",
    derivation: "40 coins in 5s = 8 groups.",
  },
  "math-test-2": {
    prompt: "Three rows of four tiles cover the step. How many tiles is that?",
    choices: ["7 tiles", "12 tiles", "16 tiles"],
    correct: "12 tiles",
    derivation: "3 rows of 4 tiles = 12 tiles.",
  },
};

function flatText(node: TestNode | string): string {
  if (typeof node === "string") return node;
  return node.children.map(flatText).join("");
}

describe("SubjectCase end screen", () => {
  it("solving the last puzzle and moving on shows the shared end screen, not puzzle 1", async () => {
    stored.clear();
    const harness = await loadHarness();
    const noop = () => {};
    let renderer: { root: TestNode; unmount: () => void } | undefined;
    harness.act(() => {
      renderer = harness.create(
        harness.createElement(harness.SubjectCase, {
          title: "Math",
          subjectId: "math",
          group: "7-10",
          tier: "lite",
          onExit: noop,
          onSaveAndExit: noop,
          itemsForGroup: () => ITEMS,
          answerFor: (id: string) => ANSWERS[id] ?? null,
        }),
        { createNodeMock: () => ({
          // Stand-in for a DOM node: the header's nav-current
          // effect and the arrival-focus effect read this surface.
          querySelectorAll: () => [],
          querySelector: () => null,
          contains: () => false,
          focus: () => {},
          dataset: {},
          style: {},
          addEventListener: () => {},
          removeEventListener: () => {},
          scrollHeight: 0,
          scrollTop: 0,
          clientHeight: 0,
        }) },
      );
    });
    assert.ok(renderer, "the case mounts");
    const root = renderer.root;

    const tap = (label: string) => {
      const button = root
        .findAllByType("button")
        .find((node) => flatText(node).includes(label));
      assert.ok(button, `a "${label}" button is on screen`);
      const onClick = button.props.onClick;
      assert.equal(typeof onClick, "function", `"${label}" is tappable`);
      harness.act(() => {
        (onClick as () => void)();
      });
    };

    try {
      assert.ok(flatText(root).includes("Puzzle 1 of 2"), "the band deals from puzzle 1");
      tap("8 groups");
      assert.ok(flatText(root).includes("You got it!"), "the first solve lands");
      tap("Next puzzle");
      assert.ok(flatText(root).includes("Puzzle 2 of 2"), "the last puzzle deals");
      tap("12 tiles");
      assert.ok(flatText(root).includes("You got it!"), "the last solve lands");
      tap("Next puzzle");

      const end = root.findAllByProps({ "data-testid": "math-end" });
      assert.equal(end.length, 1, "the shared end screen replaces the case");
      const text = flatText(root);
      assert.ok(text.includes("You finished the set!"), "the finish headline");
      assert.ok(text.includes("You solved all 2 Math puzzles!"), "the result line");
      assert.ok(text.includes("Play again"), "the play-again choice");
      assert.ok(text.includes("Back to subjects"), "the back choice names the section");
      assert.ok(!text.includes(ANSWERS["math-test-1"]!.prompt), "puzzle 1 is not dealt again");
      assert.ok(!text.includes("Puzzle 1 of 2"), "no silent wrap to puzzle 1");

      tap("Play again");
      assert.ok(flatText(root).includes("Puzzle 1 of 2"), "Play again replays the band");
    } finally {
      harness.act(() => {
        renderer?.unmount();
      });
    }
  });
});
