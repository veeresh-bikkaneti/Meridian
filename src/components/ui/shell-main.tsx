import type { ComponentProps, ReactNode } from "react";

/**
 * The shell's one <main> (TD-06.20d). Presentational only: the
 * composer computes mainProps via shellMainPropsForScreen
 * (src/components/use-play-main-props.ts); this component renders
 * the element — or, when mainProps is null (the "fragment" screens:
 * GeoDetective, Cold Trail), the children bare, exactly as the
 * composer rendered them before the move. This file is the named
 * owner of the shell <main> in eslint/shell-ban-rule.mjs; no other
 * file renders one.
 */
export function ShellMain(props: {
  mainProps: ComponentProps<"main"> | null;
  children: ReactNode;
}) {
  if (props.mainProps === null) return <>{props.children}</>;
  return <main {...props.mainProps}>{props.children}</main>;
}
