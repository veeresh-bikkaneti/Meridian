/**
 * FieldPlate — the one shared field-plate picture (rock review,
 * PR #916: soil/forest/wildlife films were near-duplicate <img>
 * wrappers). Each subject keeps its own plate map (its lazy
 * chunk owns the assets) and its own CSS class prefix; the
 * rendering contract — 640x380, lazy, phase alt text, solved /
 * reduced-motion classes — lives here once.
 */
export function FieldPlate({ src, labelSetup, labelSolved, phase, reduced, classPrefix }: {
  src: string | undefined;
  labelSetup: string;
  labelSolved: string;
  phase: "setup" | "solved";
  reduced: boolean;
  classPrefix: string;
}): React.ReactElement | null {
  if (!src) return null;
  return (
    <img
      src={src}
      alt={phase === "solved" ? labelSolved : labelSetup}
      width={640}
      height={380}
      loading="lazy"
      className={`${classPrefix}-film${phase === "solved" ? ` ${classPrefix}-solved` : ""}${reduced ? ` ${classPrefix}-reduced` : ""}`}
    />
  );
}
