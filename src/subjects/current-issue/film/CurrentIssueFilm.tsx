/**
 * CurrentIssueFilm — one answer-blind plate per question, chosen by the
 * scene name its description carries so the picture matches its
 * alt text (plates are reused across the topic ladder until
 * unique plates land; see PR Open list).
 */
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
import p10 from "./plates/healthy-soil-crumbly-handful.webp";
import p11 from "./plates/healthy-soil-sponge-and-roots.webp";
import p12 from "./plates/healthy-soil-two-beds-evidence.webp";
import p13 from "./plates/healthy-soil-defend-soil-plan.webp";
import p14 from "./plates/living-soil-worm-tunnels.webp";
import p15 from "./plates/living-soil-leaf-to-plant-food.webp";
import p16 from "./plates/living-soil-compare-soil-life.webp";
import p17 from "./plates/living-soil-protect-food-web.webp";
import p18 from "./plates/soil-principles-bare-winter-bed.webp";
import p19 from "./plates/soil-principles-roots-and-cover.webp";
import p20 from "./plates/soil-principles-judge-two-fields.webp";
import p21 from "./plates/soil-principles-adapt-principles-dryland.webp";
import p22 from "./plates/water-nutrients-runoff-rain-carries.webp";
import p23 from "./plates/water-nutrients-runoff-leaves-off-drive.webp";
import p24 from "./plates/water-nutrients-runoff-point-vs-nonpoint.webp";
import p25 from "./plates/water-nutrients-runoff-revise-the-plan.webp";
import p26 from "./plates/cover-crops-tillage-buffer-strip.webp";
import p27 from "./plates/cover-crops-tillage-cover-crop.webp";
import p28 from "./plates/cover-crops-tillage-rye-vs-plow-tradeoff.webp";
import p29 from "./plates/cover-crops-tillage-fertilizer-timing.webp";
import p30 from "./plates/stewardship-plan-wetland-filter.webp";
import p31 from "./plates/stewardship-plan-cost-share.webp";
import p32 from "./plates/stewardship-plan-upstream-downstream.webp";
import p33 from "./plates/stewardship-plan-defend-farm-plan.webp";
import p34 from "./plates/test-measure-improve-monitor-first.webp";
import p35 from "./plates/test-measure-improve-test-before-feeding.webp";
import p36 from "./plates/test-measure-improve-fair-trend.webp";
import p37 from "./plates/test-measure-improve-monitoring-design.webp";
const PLATES: Record<string, string> = { "buffer-strip": p0, "cost-share": p1, "cover-crop": p2, "fertilizer-timing": p3, "leaves-off-drive": p4, "monitor-first": p5, "point-vs-nonpoint": p6, "rain-carries": p7, "upstream-downstream": p8, "wetland-filter": p9, "healthy-soil-crumbly-handful": p10, "healthy-soil-sponge-and-roots": p11, "healthy-soil-two-beds-evidence": p12, "healthy-soil-defend-soil-plan": p13, "living-soil-worm-tunnels": p14, "living-soil-leaf-to-plant-food": p15, "living-soil-compare-soil-life": p16, "living-soil-protect-food-web": p17, "soil-principles-bare-winter-bed": p18, "soil-principles-roots-and-cover": p19, "soil-principles-judge-two-fields": p20, "soil-principles-adapt-principles-dryland": p21, "water-nutrients-runoff-rain-carries": p22, "water-nutrients-runoff-leaves-off-drive": p23, "water-nutrients-runoff-point-vs-nonpoint": p24, "water-nutrients-runoff-revise-the-plan": p25, "cover-crops-tillage-buffer-strip": p26, "cover-crops-tillage-cover-crop": p27, "cover-crops-tillage-rye-vs-plow-tradeoff": p28, "cover-crops-tillage-fertilizer-timing": p29, "stewardship-plan-wetland-filter": p30, "stewardship-plan-cost-share": p31, "stewardship-plan-upstream-downstream": p32, "stewardship-plan-defend-farm-plan": p33, "test-measure-improve-monitor-first": p34, "test-measure-improve-test-before-feeding": p35, "test-measure-improve-fair-trend": p36, "test-measure-improve-monitoring-design": p37 };
export function CurrentIssueFilm({ description, phase, reduced }: {
  itemId: string; description: { scene: string; labelSetup: string; labelSolved: string };
  phase: "setup" | "solved"; reduced: boolean;
}) {
  return <FieldPlate src={PLATES[description.scene]} labelSetup={description.labelSetup} labelSolved={description.labelSolved} phase={phase} reduced={reduced} classPrefix="current-issue" />;
}
