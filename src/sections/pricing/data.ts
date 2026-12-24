import type { Kg } from "@/lib/plates";
import type { PlanName } from "@/lib/store";

export interface Plan {
  name: PlanName;
  price: number;
  /** exactly what goes into the WhatsApp message */
  label: string;
  best: string;
  about: string;
  /** what this tier itself adds; the tiers below come with it */
  adds: string[];
  kg: Kg;
}
/** Order matters: every plan contains the ones before it. */
export const PLANS: Plan[] = [
  {
    name: "Foundation",
    price: 699,
    label: "₹699",
    kg: 25,
    best: "Students who want real coaching without the real price tag.",
    about:
      "Not everyone can drop big money on a coach and a diet plan every month, and you shouldn't have to, to train and eat right. The no-fluff essentials: a real plan, built for you, with enough check-ins to keep you moving in the right direction.",
    adds: [
      "Personalized diet plan built around your body weight, height and goals",
      "A structured workout plan built around your needs and schedule",
      "One 15-minute check-in call every 2 weeks to adjust diet and training as you progress",
    ],
  },
  {
    name: "Momentum",
    price: 1499,
    label: "₹1,499",
    kg: 20,
    best: "Lifters who want faster progress and closer attention.",
    about:
      "Everything in Foundation, dialed in weekly instead of biweekly. Your body doesn't wait two weeks to change, so your plan shouldn't either. More frequent adjustments mean faster, sharper progress.",
    adds: [
      "Weekly 30-minute call for closer tracking and faster adjustments",
      "More frequent personalization for faster progress",
      "Basic supplementation stack guidance: what to take, when, and why",
    ],
  },
  {
    name: "Apex",
    price: 2499,
    label: "₹2,499",
    kg: 15,
    best: "Lifters who want a coach in their corner, every single day.",
    about:
      "Full-access coaching built around your actual day-to-day life, not a template that gets tweaked every few weeks. If something changes, your plan changes with it, the same day.",
    adds: [
      "Fully personalized adjustments based on your day-to-day life, not fixed check-in windows",
      "24/7 guidance, with instant changes whenever something comes up",
      "Direct video calls for real-time form checks and corrections",
      "In-person coaching when available, for hands-on help",
    ],
  },
];
export const POPULAR = 1;
