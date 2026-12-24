import type { Kg } from "@/lib/plates";
import type { OfferId } from "./data";
import { PlanViz } from "./PlanViz";
import { FormViz } from "./FormViz";
import { FoodViz } from "./FoodViz";
import { CheckinViz } from "./CheckinViz";
import { DirectViz } from "./DirectViz";

export interface VizProps {
  /** the plate this offer currently sits on; its colour marks the visual */
  kg: Kg;
  /** true while its module is open: the visual acts itself out once */
  play: boolean;
}
const MAP = { plan: PlanViz, form: FormViz, food: FoodViz, checkins: CheckinViz, direct: DirectViz };
export function Viz({ id, ...rest }: VizProps & { id: OfferId }) {
  const V = MAP[id];
  return <V {...rest} />;
}
