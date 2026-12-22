import { FieldPlate } from "../../kit/FieldPlate";
import p0 from "./plates/rain-carries.webp";
import p1 from "./plates/buffer-strip.webp";
import p2 from "./plates/leaves-off-drive.webp";
import p3 from "./plates/point-vs-nonpoint.webp";
import p4 from "./plates/fertilizer-timing.webp";
import p5 from "./plates/cover-crop.webp";
import p6 from "./plates/wetland-filter.webp";
import p7 from "./plates/monitor-first.webp";
import p8 from "./plates/cost-share.webp";
import p9 from "./plates/upstream-downstream.webp";
const PLATES: Record<string, string> = { "current-issue:runoff:rain-carries": p0, "current-issue:runoff:buffer-strip": p1, "current-issue:home:leaves-off-drive": p2, "current-issue:source:point-vs-nonpoint": p3, "current-issue:source:fertilizer-timing": p4, "current-issue:soil:cover-crop": p5, "current-issue:water:wetland-filter": p6, "current-issue:plan:monitor-first": p7, "current-issue:tradeoff:cost-share": p8, "current-issue:tradeoff:upstream-downstream": p9 };
export function CurrentIssueFilm({ itemId, description, phase, reduced }: {
  itemId: string; description: { labelSetup: string; labelSolved: string };
  phase: "setup" | "solved"; reduced: boolean;
}) {
  return <FieldPlate src={PLATES[itemId]} labelSetup={description.labelSetup} labelSolved={description.labelSolved} phase={phase} reduced={reduced} classPrefix="current-issue" />;
}
