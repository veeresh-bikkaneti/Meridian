/** Product/Tech choice: explicit ?view wins, then remembered. */
export function resolveBoardMode(
  searchView: string | undefined,
  remembered: string,
  techOn: boolean,
): "product" | "tech" {
  if (!techOn) return "product";
  if (searchView === "product") return "product";
  if (searchView === "tech") return "tech";
  return remembered === "tech" ? "tech" : "product";
}
