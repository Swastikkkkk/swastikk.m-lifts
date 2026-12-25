/* The film, shot by shot. Every word on screen comes from here and nowhere else:
   one thread (they laughed at his arms), a dozen short lines, one number (230 kg, part 5).
   Pictures, light and music carry the rest. A shot with no words lasts as long as its tail.
   The driving game finds shots by their place in this list (SCENES in drive.js). */

export type PartId = "joke" | "ego" | "arms" | "nobody" | "platform" | "floor" | "now";
export interface Part {
  id: PartId;
  name: string;
  /** what the light does to every photo of the part */
  grade: string;
  grain: number;
}
export const PARTS: Part[] = [
  { id: "joke", name: "The joke", grade: "contrast(.95) saturate(.78) brightness(.97)", grain: 0.13 },
  { id: "ego", name: "The ego", grade: "contrast(1.08) saturate(.8) brightness(.94)", grain: 0.15 },
  { id: "arms", name: "The arms they laughed at", grade: "contrast(1.06) saturate(1.02) brightness(1.04)", grain: 0.07 },
  { id: "nobody", name: "The reps nobody saw", grade: "contrast(1.1) saturate(.34) brightness(.84)", grain: 0.2 },
  { id: "platform", name: "The platform", grade: "contrast(1.08) saturate(.96)", grain: 0.12 },
  { id: "floor", name: "Same gym floor", grade: "contrast(1.04) saturate(.42) brightness(.94)", grain: 0.15 },
  { id: "now", name: "Now", grade: "contrast(1.05) saturate(1.06) brightness(1.1)", grain: 0.05 },
];

/** Real pixel size, and the file to show. */
export const PIC = {
  bImg: [900, 1637, "bImg-900.webp"], aImg: [900, 1950, "aImg-900.webp"], fImg: [900, 1601, "fImg-900.webp"],
  gCrowd: [898, 1597, "gCrowd-898.webp"], gCurl: [888, 1600, "gCurl-888.webp"], gDbb: [898, 1599, "gDbb-898.webp"],
  gLock: [898, 1597, "gLock-898.webp"], gTri: [898, 1599, "gTri-898.webp"], heroImg: [1600, 900, "heroImg-1600.webp"],
  gp2: [512, 1109, "gp2.jpg"], gp4: [512, 911, "gp4.jpg"], gp5: [512, 289, "gp5.jpg"], gp7: [512, 910, "gp7.jpg"],
  gp8: [512, 923, "gp8.jpg"], gp9: [512, 911, "gp9.jpg"], gp10: [512, 911, "gp10.jpg"], gp11w: [911, 512, "gp11w.jpg"],
  gp12: [512, 910, "gp12.jpg"], gp13: [512, 908, "gp13.jpg"], gp14: [512, 905, "gp14.jpg"], gp15: [512, 770, "gp15.jpg"],
  gp16: [512, 932, "gp16.jpg"], gp17: [512, 905, "gp17.jpg"], gp18: [351, 620, "gp18.jpg"], gp19: [351, 620, "gp19.jpg"],
  gp20: [348, 620, "gp20.jpg"], gp21: [464, 620, "gp21.jpg"],
} as const satisfies Record<string, readonly [number, number, string]>;
export type Pic = keyof typeof PIC;
export const srcOf = (p: Pic) => `/assets/img/${PIC[p][2]}`;

/** A camera position: photo point x,y (0..1) held at the frame's sweet spot, z = zoom over "as wide as the frame". */
export interface Cam { x: number; y: number; z: number; /** hold the point somewhere else in the frame */ ax?: number; ay?: number }
export interface Cut { pic: Pic; from: Cam; to?: Cam; /** seconds into the shot */ at?: number }
/** L: narration. Q: his own words, quotation marks included. T: the line the film was made for. */
export interface Say { k: "L" | "Q" | "T"; t: string; /** seconds on screen, when reading speed is not the measure */ s?: number }

export interface Shot {
  part: number;
  /** the reader page this belongs to, 0..12 */
  ch: number;
  kind?: "record" | "montage" | "end";
  cuts?: Cut[];
  say?: Say[];
  /** seconds after the last line, or the whole shot when it has none */
  tail?: number;
  /** darkness over the picture, 0..1: from, to, seconds */
  dark?: [number, number, number?];
  /** its own light instead of the part's */
  grade?: string;
  /** seconds of dissolve from the shot before. 0 is a hard cut */
  fade?: number;
  hit?: "hit" | "cut";
  /** the rise before a cut: its top is SWELL seconds after it starts, so it starts this far into the shot */
  swell?: number;
  /** a change of music here instead of at the start of the part; null leaves the last piece playing */
  music?: { id: PartId; cue?: string; fade?: number } | null;
  /** how loud the music may be, 0..1 */
  level?: number;
}

const c = (x: number, y: number, z: number, ax?: number, ay?: number): Cam => ({ x, y, z, ax, ay });
const L = (t: string, s?: number): Say => ({ k: "L", t, s });
const Q = (t: string, s?: number): Say => ({ k: "Q", t, s });

/* his grip on the bar, then down to the floor */
const floor = (y: number, ay: number, z = 1.5) => c(0.445, y, z, 0.5, ay);

export const SHOTS: Shot[] = [
  /* 1. The joke */
  { part: 0, ch: 0, cuts: [{ pic: "bImg", from: c(0.5, 0.24, 1), to: c(0.5, 0.24, 1.03) }], dark: [1, 0.35, 1.7], tail: 1.6 },
  { part: 0, ch: 0, cuts: [{ pic: "bImg", from: c(0.5, 0.24, 1.03), to: c(0.5, 0.24, 1.1) }], dark: [0.35, 0, 0.7], fade: 0, tail: 2.2 },
  {
    part: 0, ch: 0, fade: 0,
    cuts: [
      { pic: "bImg", from: c(0.47, 0.215, 1.95), to: c(0.47, 0.215, 2.04) },
      { pic: "bImg", at: 2.55, from: c(0.3, 0.6, 1.95), to: c(0.33, 0.63, 2.04) },
    ],
    say: [L("A relative, in front of everyone:", 2.7), L("look at your arms.", 3)],
  },
  { part: 0, ch: 0, cuts: [{ pic: "gp2", from: c(0.47, 0.4, 1.12), to: c(0.47, 0.4, 1.2) }], say: [Q("“Nobody asked how I was.”", 3.2)] },
  { part: 0, ch: 0, fade: 0, cuts: [{ pic: "gp2", from: c(0.47, 0.4, 1.2), to: c(0.47, 0.4, 1.23) }], dark: [0, 0.97, 1.3], tail: 1.4 },
  { part: 0, ch: 1, cuts: [{ pic: "gp11w", from: c(0.235, 0.5, 1), to: c(0.25, 0.5, 1.06) }], tail: 2.4 },
  { part: 0, ch: 1, fade: 0, cuts: [{ pic: "gp16", from: c(0.41, 0.34, 1.75), to: c(0.41, 0.34, 1.85) }], tail: 1.9 },
  { part: 0, ch: 1, cuts: [{ pic: "gp17", from: c(0.6, 0.15, 1), to: c(0.6, 0.15, 1.07) }], tail: 2.3 },
  { part: 0, ch: 2, fade: 0, cuts: [{ pic: "gp16", from: c(0.42, 0.4, 1.02), to: c(0.42, 0.4, 1.08) }, { pic: "gp18", at: 1.5, from: c(0.52, 0.3, 1.02), to: c(0.52, 0.3, 1.08) }], tail: 2.8 },
  { part: 0, ch: 2, fade: 0, cuts: [{ pic: "gp7", from: c(0.44, 0.3, 1.02), to: c(0.44, 0.3, 1.1) }], tail: 2.5 },

  /* 2. The ego */
  { part: 1, ch: 3, cuts: [{ pic: "gp5", from: c(0.3, 0.5, 1), to: c(0.33, 0.5, 1.02) }], dark: [1, 0.3, 1.5], tail: 1.4 },
  { part: 1, ch: 3, fade: 0, cuts: [{ pic: "gp5", from: c(0.33, 0.5, 1.02), to: c(0.42, 0.5, 1.06) }], dark: [0.3, 0, 0.6], say: [L("He was sure he was the best in the room.", 3.6)] },
  { part: 1, ch: 3, fade: 0, cuts: [{ pic: "gp5", from: c(0.42, 0.5, 1.06), to: c(0.47, 0.42, 1.2) }], tail: 1.9 },
  { part: 1, ch: 4, fade: 0, hit: "hit", cuts: [{ pic: "gp14", from: c(0.42, 0.47, 1.35), to: c(0.42, 0.47, 1.48) }], say: [L("The meet humbled him.", 3)] },
  { part: 1, ch: 4, cuts: [{ pic: "gp12", from: c(0.47, 0.42, 1.12), to: c(0.45, 0.45, 1.2) }], tail: 2.4 },
  { part: 1, ch: 5, cuts: [{ pic: "gp13", from: c(0.5, 0.3, 1.12), to: c(0.5, 0.3, 1.18) }], tail: 2.2 },
  { part: 1, ch: 5, music: { id: "ego", cue: "build", fade: 1 }, cuts: [{ pic: "gp19", from: c(0.45, 0.5, 1.02), to: c(0.45, 0.52, 1.14) }], tail: 2.8 },
  { part: 1, ch: 5, fade: 0, cuts: [{ pic: "gp19", from: c(0.45, 0.52, 1.14), to: c(0.45, 0.52, 1.17) }], dark: [0, 0.97, 1.3], tail: 1.4 },

  /* 3. The arms they laughed at */
  { part: 2, ch: 6, music: null, level: 0.4, swell: 1.45, cuts: [{ pic: "gp2", from: c(0.475, 0.33, 1.8, 0.42, 0.23), to: c(0.475, 0.33, 1.83, 0.42, 0.23) }], dark: [1, 0.5, 1.8], tail: 1.95 },
  { part: 2, ch: 6, fade: 0, level: 0.3, cuts: [{ pic: "gp2", from: c(0.475, 0.33, 1.83, 0.42, 0.23), to: c(0.475, 0.33, 1.86, 0.42, 0.23) }], dark: [0.5, 0, 1.2], tail: 1.6 },
  { part: 2, ch: 6, fade: 0, hit: "hit", music: { id: "arms", cue: "open", fade: 0.05 }, cuts: [{ pic: "gp4", from: c(0.42, 0.28, 1.01, 0.42, 0.23), to: c(0.46, 0.34, 1.1, 0.46, 0.27) }], tail: 3.4 },
  { part: 2, ch: 6, fade: 0, cuts: [{ pic: "gp20", from: c(0.54, 0.2, 1), to: c(0.54, 0.2, 1.05) }], say: [Q("“Same arms. Different sentence.”", 3.2)] },
  { part: 2, ch: 6, fade: 0, cuts: [{ pic: "gp20", from: c(0.6, 0.27, 1.34, 0.5, 0.33), to: c(0.52, 0.27, 1.4, 0.5, 0.33) }], tail: 2.6 },
  { part: 2, ch: 7, cuts: [{ pic: "gp10", from: c(0.5, 0.2, 1), to: c(0.5, 0.22, 1.08) }], tail: 2.6 },
  { part: 2, ch: 7, cuts: [{ pic: "gp9", from: c(0.42, 0.24, 1.12), to: c(0.42, 0.24, 1.2) }], tail: 2.8 },

  /* 4. The reps nobody saw */
  { part: 3, ch: 8, cuts: [{ pic: "gp8", from: c(0.55, 0.28, 1.08), to: c(0.55, 0.28, 1.11) }], dark: [1, 0.4, 1.8], tail: 1.7 },
  { part: 3, ch: 8, fade: 0, cuts: [{ pic: "gp8", from: c(0.55, 0.28, 1.11), to: c(0.55, 0.28, 1.2) }], dark: [0.4, 0.1, 1.2], say: [L("For ten months he trained through an infection.", 4)] },
  { part: 3, ch: 8, cuts: [{ pic: "gp15", from: c(0.5, 0.3, 1.3), to: c(0.52, 0.28, 1.46) }], tail: 3.2 },
  { part: 3, ch: 8, fade: 0, hit: "cut", level: 0.08, cuts: [{ pic: "gp15", from: c(0.52, 0.28, 1.46), to: c(0.52, 0.28, 1.5) }], dark: [0.8, 1, 0.5], say: [L("Then came surgery.", 4)] },
  { part: 3, ch: 8, fade: 0, level: 0.8, music: { id: "nobody", cue: "light", fade: 1.6 }, cuts: [{ pic: "gp8", from: c(0.55, 0.3, 1.5), to: c(0.55, 0.3, 1.42) }], dark: [1, 0.84, 3], say: [L("He started again from close to nothing.", 4)] },
  { part: 3, ch: 8, fade: 0, cuts: [{ pic: "gp8", from: c(0.55, 0.3, 1.42), to: c(0.55, 0.28, 1.12) }], dark: [0.84, 0, 4], tail: 4.6 },

  /* 5. The platform */
  { part: 4, ch: 9, dark: [1, 1], tail: 1.6 },
  { part: 4, ch: 9, fade: 0, cuts: [{ pic: "heroImg", from: c(0.3, 0.36, 1), to: c(0.487, 0.36, 1) }], dark: [1, 0.72, 2.8], tail: 3 },
  { part: 4, ch: 9, kind: "record", fade: 0, cuts: [{ pic: "heroImg", from: c(0.487, 0.36, 1), to: c(0.487, 0.36, 1.05) }] },
  { part: 4, ch: 9, fade: 0, hit: "hit", cuts: [{ pic: "heroImg", from: c(0.482, 0.16, 1.5), to: c(0.482, 0.16, 1.6) }], tail: 2.4 },
  { part: 4, ch: 9, cuts: [{ pic: "heroImg", from: c(0.66, 0.36, 1), to: c(0.487, 0.36, 1) }], tail: 3 },

  /* 6. Same gym floor */
  { part: 5, ch: 10, cuts: [{ pic: "heroImg", from: floor(0.82, 0.54), to: floor(0.83, 0.54) }], dark: [1, 0.45, 1.6], tail: 1.4 },
  { part: 5, ch: 10, fade: 0, cuts: [{ pic: "heroImg", from: floor(0.83, 0.54), to: floor(0.85, 0.54) }], dark: [0.45, 0.3, 0.6], say: [L("Four weeks later, his lower back went.", 3.6)] },
  { part: 5, ch: 10, fade: 0, hit: "cut", cuts: [{ pic: "heroImg", from: floor(0.85, 0.54), to: floor(0.98, 0.54) }], dark: [0.9, 0.86, 2], tail: 1.8 },
  { part: 5, ch: 10, music: { id: "floor", cue: "whole", fade: 1.2 }, grade: "contrast(1.02) saturate(.7) brightness(.98)", cuts: [{ pic: "gp21", from: c(0.5, 0.52, 1.42), to: c(0.52, 0.56, 1.5) }], dark: [0.86, 0, 2], tail: 3.4 },
  {
    part: 5, ch: 10, grade: "contrast(1.04) saturate(.9)",
    cuts: [{ pic: "heroImg", from: floor(0.96, 0.6), to: floor(0.9, 0.6) }, { pic: "heroImg", at: 4.3, from: c(0.482, 0.17, 1.4), to: c(0.482, 0.17, 1.44) }],
    say: [Q("“I’ve cried on this floor twice.", 2.4), Q("Once from pain.", 1.9), Q("Once from joy.”", 2.4)],
  },
  { part: 5, ch: 10, grade: "contrast(1.05) saturate(1.02) brightness(1.04)", cuts: [{ pic: "heroImg", from: c(0.487, 0.36, 1.12), to: c(0.487, 0.36, 1) }], tail: 2.6 },

  /* 7. Now */
  { part: 6, ch: 11, cuts: [{ pic: "gTri", from: c(0.6, 0.28, 1.02), to: c(0.6, 0.28, 1.05) }], dark: [1, 0.35, 1.5], tail: 1.4 },
  { part: 6, ch: 11, fade: 0, cuts: [{ pic: "gTri", from: c(0.6, 0.28, 1.05), to: c(0.6, 0.28, 1.16) }], dark: [0.35, 0, 0.6], tail: 2.8 },
  { part: 6, ch: 11, fade: 0, hit: "cut", level: 0.5, swell: 0.48, grade: "contrast(1.02) saturate(.8) brightness(.86)", cuts: [{ pic: "bImg", from: c(0.3, 0.6, 1.8), to: c(0.33, 0.63, 1.95) }], say: [L("They told him to look at his arms.", 3)] },
  {
    part: 6, ch: 11, kind: "montage", fade: 0, hit: "hit", music: { id: "now", cue: "full", fade: 0.05 },
    /* one picture per beat; Film.tsx sets the times */
    cuts: [
      { pic: "gCurl", from: c(0.4, 0.42, 1.85) }, { pic: "gCurl", from: c(0.52, 0.27, 1.08) },
      { pic: "gTri", from: c(0.66, 0.3, 1.7) }, { pic: "gTri", from: c(0.6, 0.28, 1.06) },
      { pic: "gDbb", from: c(0.26, 0.25, 1.9) }, { pic: "gDbb", from: c(0.78, 0.25, 1.9) }, { pic: "gDbb", from: c(0.5, 0.26, 1.02) },
      { pic: "gCurl", from: c(0.56, 0.24, 1.5) },
      { pic: "fImg", from: c(0.51, 0.36, 1.35) }, { pic: "fImg", from: c(0.52, 0.38, 2.1) }, { pic: "gCrowd", from: c(0.32, 0.44, 2) },
      { pic: "gLock", from: c(0.5, 0.42, 1.35) },
    ],
  },
  { part: 6, ch: 11, fade: 0, hit: "hit", music: { id: "now", cue: "high", fade: 0.05 }, grade: "contrast(1.06) saturate(1.06) brightness(1.24)", cuts: [{ pic: "aImg", from: c(0.5, 0.4, 1.3), to: c(0.5, 0.4, 1.03) }], say: [{ k: "T", t: "Look at them now.", s: 4.4 }], tail: 0.6 },
  { part: 6, ch: 12, kind: "end" },
];

/** Seconds to read a line out loud, more or less. */
export const reading = (t: string) => Math.max(1.8, 0.85 + t.split(" ").length * 0.245);
export const sayLen = (s: Say) => s.s ? s.s * 0.91 : reading(s.t);
/** one beat of the last piece of music */
export const BEAT = 60 / 108;
/** three lamps, then the number on top of the swell */
export const SWELL = 2.5;
const RECORD = 6;
export function shotLen(s: Shot) {
  if (s.kind === "end") return 0;
  if (s.kind === "record") return RECORD;
  if (s.kind === "montage") return s.cuts!.length * BEAT;
  return (s.say ?? []).reduce((n, q) => n + sayLen(q), 0.25) + (s.tail ?? 0);
}
