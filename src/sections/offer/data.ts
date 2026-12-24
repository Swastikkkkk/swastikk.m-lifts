import type { Goal } from "@/lib/store";
import type { Kg } from "@/lib/plates";

export type OfferId = "plan" | "form" | "food" | "checkins" | "direct";
export interface OfferItem {
  id: OfferId;
  title: string;
  line: string;
}
export const OFFERS: Record<OfferId, OfferItem> = {
  plan: { id: "plan", title: "A plan that's actually yours", line: "Your gym, your schedule, your constraints" },
  form: { id: "form", title: "I check your form on video", line: "Send the clip, get specific corrections" },
  food: { id: "food", title: "Food you'll actually eat", line: "Built around mess food, veg, student budgets" },
  checkins: { id: "checkins", title: "Weekly check-ins", line: "Progress reviewed, program adjusted" },
  direct: { id: "direct", title: "Direct access", line: "You message me, not a support queue" },
};
export const DEFAULT_ORDER: OfferId[] = ["plan", "form", "food", "checkins", "direct"];
/** What matters most for a goal goes on first, as the heaviest plate. */
const BY_GOAL: Record<Goal, OfferId[]> = {
  "Build muscle": ["food", "plan", "form", "checkins", "direct"],
  "Get stronger": ["form", "plan", "checkins", "food", "direct"],
  Both: ["plan", "food", "form", "checkins", "direct"],
  "Lose fat, keep strength": ["food", "checkins", "plan", "form", "direct"],
};
export const orderFor = (g: Goal | null) => (g ? BY_GOAL[g] : DEFAULT_ORDER);

/** Loaded on a bar: heaviest against the collar. */
export const SLEEVE_KG: Kg[] = [25, 20, 15, 10, 5];
/** Lying on the floor: heaviest at the bottom. */
export const PILE_KG: Kg[] = [5, 10, 15, 20, 25];

/** A plate sliding along a sleeve: it arrives at speed, hits, and gives back a hair. */
export const slide = (t: number) => {
  if (t < 0.62) return 1 - Math.pow(1 - t / 0.62, 2.1) * (1 - 0.25 * Math.sin((Math.PI * t) / 0.62));
  const u = (t - 0.62) / 0.38;
  return 1 - 0.012 * Math.sin(Math.PI * u) * (1 - u);
};
