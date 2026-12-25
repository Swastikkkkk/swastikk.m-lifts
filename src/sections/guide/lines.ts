import type { Kg } from "@/lib/plates";

/* What the plate in the nav says. `hello` comes up by itself, once, when the section arrives;
   `tips` come one at a time when it is tapped. Keys are the section ids. */
export type Key = "top" | "load" | "drive" | "trans" | "work" | "offer" | "price" | "results" | "nope" | "apply";
interface Lines {
  hello: string;
  tips: string[];
}

const base: Record<Exclude<Key, "drive">, Lines> = {
  top: {
    hello: "Hey, I'm Swastik. Tap the plate any time.",
    tips: ["This is swastikk.m: powerbuilding coaching. Strength and size, one plan.", "Scroll down, or tap a stop below and I'll take you there."],
  },
  load: {
    hello: "That bar's loading to 230 kg. My deadlift.",
    tips: ["Keep scrolling, the bar loads plate by plate up to 230 kg.", "230 kg. My heaviest conventional deadlift."],
  },
  trans: {
    hello: "Then and now. Look at the arms.",
    tips: ["Scroll and the photo wipes from before to after.", "Same person. Only thing that changed: the plan, and actually sticking to it."],
  },
  work: {
    hello: "Real training photos, no filter.",
    tips: ["Deadlift, double biceps, triceps, curls. Swipe the strip on phone."],
  },
  offer: {
    hello: "This is what you get. All of it.",
    tips: ["A program built for you, form checks on video, food that fits, weekly check-ins, and WhatsApp access to me."],
  },
  price: {
    hello: "From ₹699 a month. Less than your whey.",
    tips: ["Three plans: ₹699, ₹1,499 or ₹2,499 a month.", "Apex adds 24/7 guidance and in-person coaching when available."],
  },
  results: {
    hello: "My numbers, not a pitch.",
    tips: ["Squat, bench and deadlift, all on a real bar.", "More on Instagram @swastikk.m."],
  },
  nope: {
    hello: "Honest filter. Read it twice.",
    tips: ["If you want abs in 21 days, this isn't it. If you'll show up three days a week, it is."],
  },
  apply: {
    hello: "Two minutes, mostly taps.",
    tips: ["9 quick questions. Mostly taps.", "Your answers save if you close the tab. I reply on WhatsApp."],
  },
};
/* phones watch the story, everything else drives it */
const drive: Record<"touch" | "road", Lines> = {
  touch: {
    hello: "Want the full story? Watch it.",
    tips: ["They laughed at my arms. It starts there.", "A three minute film, or a photo book if you would rather read."],
  },
  road: {
    hello: "Want the full story? Drive through it.",
    tips: [
      "Hit Start engine. They laughed at my arms. It starts there.",
      "Thirteen chapters, in order, on boards you read from the driver's seat.",
      "There's a hill that loads the deadlift as you climb, and a pond you can drive into.",
    ],
  },
};
export const linesFor = (key: Key, touch: boolean): Lines => (key === "drive" ? drive[touch ? "touch" : "road"] : base[key]);

export const WARM_UP = ["Let me warm up first.", "Now the deadlift."] as const;
export const WARM_UP_SETS: Kg[] = [5, 10, 15, 20];

/** The jump links under every tip. */
export const JUMPS = (touch: boolean): { id: Key; label: string; kg: Kg }[] => [
  { id: "drive", label: touch ? "Story" : "Drive", kg: 25 },
  { id: "trans", label: "Proof", kg: 25 },
  { id: "price", label: "Price", kg: 10 },
  { id: "apply", label: "Apply", kg: 2.5 },
];
