import { FieldPlate } from "../../kit/FieldPlate";
import p0 from "./plates/buffer-strip.webp";
import p1 from "./plates/cost-share.webp";
import p2 from "./plates/cover-crop.webp";
import p3 from "./plates/fertilizer-timing.webp";
import p4 from "./plates/leaves-off-drive.webp";
import p5 from "./plates/monitor-first.webp";
import p6 from "./plates/point-vs-nonpoint.webp";
import p7 from "./plates/rain-carries.webp";
import p8 from "./plates/upstream-downstream.webp";
import p9 from "./plates/wetland-filter.webp";
const PLATES: Record<string, string> = { "current-issue:healthy-soil:crumbly-handful": p0, "current-issue:healthy-soil:sponge-and-roots": p1, "current-issue:healthy-soil:two-beds-evidence": p2, "current-issue:healthy-soil:defend-soil-plan": p3, "current-issue:living-soil:worm-tunnels": p4, "current-issue:living-soil:leaf-to-plant-food": p5, "current-issue:living-soil:compare-soil-life": p6, "current-issue:living-soil:protect-food-web": p7, "current-issue:runoff:rain-carries": p8, "current-issue:home:leaves-off-drive": p9, "current-issue:source:point-vs-nonpoint": p0, "current-issue:water-nutrients-runoff:revise-the-plan": p1, "current-issue:soil-principles:bare-winter-bed": p2, "current-issue:soil-principles:roots-and-cover": p3, "current-issue:soil-principles:judge-two-fields": p4, "current-issue:soil-principles:adapt-principles-dryland": p5, "current-issue:runoff:buffer-strip": p6, "current-issue:soil:cover-crop": p7, "current-issue:cover-crops-tillage:rye-vs-plow-tradeoff": p8, "current-issue:source:fertilizer-timing": p9, "current-issue:water:wetland-filter": p0, "current-issue:tradeoff:cost-share": p1, "current-issue:tradeoff:upstream-downstream": p2, "current-issue:stewardship-plan:defend-farm-plan": p3, "current-issue:plan:monitor-first": p4, "current-issue:test-measure-improve:test-before-feeding": p5, "current-issue:test-measure-improve:fair-trend": p6, "current-issue:test-measure-improve:monitoring-design": p7 };
export function CurrentIssueFilm({ itemId, description, phase, reduced }: {
  itemId: string; description: { labelSetup: string; labelSolved: string };
  phase: "setup" | "solved"; reduced: boolean;
}) {
  return <FieldPlate src={PLATES[itemId]} labelSetup={description.labelSetup} labelSolved={description.labelSolved} phase={phase} reduced={reduced} classPrefix="current-issue" />;
}
