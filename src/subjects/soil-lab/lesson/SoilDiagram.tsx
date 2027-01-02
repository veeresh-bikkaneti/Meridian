/** Soil diagrams render on the shared kit Remotion workflow
 * component (src/subjects/kit/workflow-diagram.tsx); Soil keeps
 * only its step data in diagrams.ts. */
import { WorkflowDiagram } from "../../kit/workflow-diagram.tsx";
import type { SoilDiagramData } from "./diagrams.ts";

export function SoilDiagram({ data, reduced, activeStep, plateSrc }: {
  data: SoilDiagramData; reduced: boolean; activeStep?: number; plateSrc?: string;
}) {
  return <WorkflowDiagram data={data} reduced={reduced} activeStep={activeStep} plateSrc={plateSrc} />;
}
