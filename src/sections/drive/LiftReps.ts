import type { Kg } from "@/lib/plates";

/* How each chapter feels under the thumb. Weights are the ones in the story; the rest
   (speed, sticking point, wobble) is that chapter's sentence turned into a pull. */
export type Disc = Kg | 1.25;
export interface Phase {
  /** one side, collar outwards */
  side: Disc[];
  /** plates he does not have yet, drawn as dashed outlines */
  ghost?: Disc[];
  /** the sign under the floor line */
  load: string;
  note: string;
  /** what the thumb is told at rest */
  cue: string;
  /** and while pulling */
  holding?: string;
  kind: "pull" | "fail" | "watch" | "strip" | "triple" | "bench-fail" | "bench-watch";
  /** seconds from floor to lockout, held without a break */
  secs: number;
  /** sticking points: where (0..1), how wide, how deep (0..1) */
  stick?: [number, number, number][];
  /** height a failed lift dies at */
  cap?: number;
  /** left/right unevenness in plate heights */
  sway?: (p: number, t: number) => number;
}
export interface Rep {
  phases: Phase[];
  dark?: boolean;
  lamps?: boolean;
  /** the number on the stage while p goes 0..1. Default: previous to current bodyweight */
  climb?: (p: number, from: number, to: number) => number;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * Math.max(0, Math.min(1, t));
const C225: Disc[] = [25, 25, 25, 25, 2.5];
/* The same eight pairs this site racks from top to bottom. */
const C230: Disc[] = [25, 25, 20, 15, 10, 5, 2.5, 2.5];

export const REPS: Rep[] = [
  /* 1. Nothing on the bar, and it still feels like a lot. */
  { phases: [{ side: [], load: "Empty bar", note: "Just the 20 kg", cue: "Press and hold anywhere", holding: "Keep holding", kind: "pull", secs: 3, stick: [[0.5, 0.16, 0.8]] }] },
  /* 2. Bad form, borrowed courage: it comes up crooked. */
  { phases: [{ side: [25, 25], load: "120 kg", note: "First deadlift PR", cue: "Hold. Bad form allowed.", holding: "Crooked counts. Hold.", kind: "pull", secs: 2.9, stick: [[0.52, 0.12, 0.8]], sway: (p, t) => 0.2 * Math.sin(p * Math.PI) * (0.65 + 0.35 * Math.sin(t * 7)) }] },
  /* 3. First competition. Clean. */
  { phases: [{ side: [25, 25, 10], load: "140 kg", note: "Second deadlift PR", cue: "Hold. First competition.", holding: "All the way up", kind: "pull", secs: 2.4, stick: [[0.56, 0.1, 0.65]] }] },
  /* 4. The ego: it flies. */
  { phases: [{ side: [25, 25, 10], load: "140 kg", note: "Still his best", cue: "Hold. Easy, right?", holding: "Too easy", kind: "pull", secs: 0.62 }] },
  /* 5. 80 dies on the chest, then 120 goes up without you. */
  { phases: [
    { side: [25, 5], load: "80 kg", note: "On the bench", cue: "Hold to press", holding: "Press", kind: "bench-fail", secs: 1.5, cap: 0.5 },
    { side: [25, 25], load: "120 kg", note: "Someone else’s bench", cue: "Now watch 120 fly", kind: "bench-watch", secs: 0.6 },
  ] },
  /* 6. 155 stops at the knee. 242.5 does not. */
  { phases: [
    { side: [25, 25, 15, 2.5], load: "155 kg", note: "His attempt", cue: "Hold. Give it everything.", holding: "Don’t let go", kind: "fail", secs: 2, cap: 0.44 },
    { side: [25, 25, 25, 25, 10, 1.25], load: "242.5 kg", note: "All-time record, witnessed", cue: "Now watch", kind: "watch", secs: 1.9, stick: [[0.55, 0.12, 0.6]] },
  ] },
  /* 7. Chapter 1's bar again. Same arms, different sentence. */
  { phases: [{ side: [], load: "Empty bar", note: "The one from chapter 1", cue: "Same bar. Pull it again.", holding: "Different sentence", kind: "pull", secs: 0.5 }] },
  /* 8. Unfocused to 100, informed to 102. */
  {
    phases: [{ side: C225, load: "225 kg", note: "Deadlift at 102 kg", cue: "Hold through the mess", holding: "Now straighten it out", kind: "pull", secs: 3.8, stick: [[0.6, 0.1, 0.75]], sway: (p, t) => 0.3 * Math.sin(t * 5.2) * Math.min(1, p * 6) * (1 - lerp(0, 1, (p - 0.42) / 0.16)) }],
    climb: (p, a, b) => (p < 0.55 ? lerp(a, 100, p / 0.55) : lerp(100, b, (p - 0.6) / 0.35)),
  },
  /* 9. Close to the record, then all of it gone. */
  { dark: true, phases: [{ side: C225, load: "225 kg", note: "Close to the record", cue: "Hold. Almost there.", holding: "Keep holding", kind: "strip", secs: 2.6, cap: 0.58, stick: [[0.58, 0.14, 0.7]] }] },
  /* 10. 230. The longest pull here, then three white lights. */
  { dark: true, lamps: true, phases: [{ side: C230, load: "230 kg", note: "4 months after surgery", cue: "Hold. This is the one.", holding: "Do not let go", kind: "pull", secs: 5.6, stick: [[0.3, 0.08, 0.5], [0.62, 0.13, 0.88]] }] },
  /* 11. Three reps, the last one breaks. Then a light bar, slowly. */
  { dark: true, phases: [
    { side: [25, 25, 10, 2.5], load: "145 kg x 3", note: "Four weeks after the record", cue: "Hold for three", kind: "triple", secs: 0.62 },
    { side: [], load: "Empty bar", note: "6 months rehab", cue: "Light now. And slow.", holding: "Slow", kind: "pull", secs: 4.2 },
  ] },
  /* 12. 230 is his. The dashed plates are not, yet. */
  { phases: [{ side: C230, ghost: [5, 1.25], load: "230 kg held", note: "242.5 kg target", cue: "Hold what’s his", holding: "Dashed plates can wait", kind: "pull", secs: 3.6, stick: [[0.6, 0.12, 0.8]] }] },
  /* 13. The empty bar again, handed over. */
  { phases: [{ side: [], load: "Empty bar", note: "Yours", cue: "Your turn. Hold.", holding: "All the way up", kind: "pull", secs: 1.7 }] },
];

export const DISC: Record<Disc, { color: string; on: string; h: number; w: number }> = {
  25: { color: "#d01f2d", on: "#fff", h: 1, w: 1 },
  20: { color: "#1d4fc4", on: "#fff", h: 1, w: 0.86 },
  15: { color: "#f4b400", on: "#0f1013", h: 0.88, w: 0.74 },
  10: { color: "#1c8748", on: "#fff", h: 0.74, w: 0.62 },
  5: { color: "#f7f7f5", on: "#0f1013", h: 0.54, w: 0.5 },
  2.5: { color: "#2a2c31", on: "#fff", h: 0.43, w: 0.42 },
  1.25: { color: "#b7bbc3", on: "#0f1013", h: 0.36, w: 0.34 },
};
export const kgOf = (side: Disc[]) => 20 + 2 * side.reduce<number>((n, d) => n + d, 0);
