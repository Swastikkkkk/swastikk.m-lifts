import type { PlanName } from "@/lib/store";

export interface Plan {
  name: PlanName;
  price: number;
  /** exactly what goes into the WhatsApp message */
  label: string;
  /** what this tier itself adds; the tiers below come with it */
  adds: string[];
}
/** Order matters: every plan contains the ones before it. */
export const PLANS: Plan[] = [
  {
    name: "Foundation",
    price: 699,
    label: "₹699",
    adds: [
      "Diet plan built for you",
      "Workout plan built for you",
      "15-minute call every 2 weeks",
    ],
  },
  {
    name: "Momentum",
    price: 1499,
    label: "₹1,499",
    adds: [
      "30-minute call every week",
      "Plan adjusted more often",
      "Supplement guidance",
    ],
  },
  {
    name: "Apex",
    price: 2499,
    label: "₹2,499",
    adds: [
      "Adjusted to your day, any day",
      "24/7 guidance",
      "Live form checks on video",
      "In-person coaching when available",
    ],
  },
];
export const POPULAR = 1;
