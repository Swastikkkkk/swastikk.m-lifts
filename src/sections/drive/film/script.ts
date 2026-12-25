/* The film, shot by shot. Every word on screen comes from here and nowhere else:
   one thread (they laughed at his arms), one number (230 kg, part 5). */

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

export type HoldKind = "crooked" | "fail" | "strip" | "record" | "slow";
export interface Shot {
  part: number;
  /** the reader page this belongs to, 0..12 */
  ch: number;
  kind?: "title" | "montage" | "hold" | "end";
  hold?: HoldKind;
  cuts?: Cut[];
  say?: Say[];
  /** extra seconds after the last line */
  tail?: number;
  /** darkness over the picture, 0..1: from, to, seconds */
  dark?: [number, number, number?];
  /** its own light instead of the part's */
  grade?: string;
  /** seconds of dissolve from the shot before. 0 is a hard cut */
  fade?: number;
  /** a bar on the floor and no photo: how much light there is, from and to, and whether plates come back */
  bar?: { light: [number, number]; plates?: boolean };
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
  { part: 0, ch: 0, kind: "title", cuts: [{ pic: "bImg", from: c(0.5, 0.24, 1), to: c(0.5, 0.24, 1.03) }], dark: [1, 0.8, 1.2] },
  { part: 0, ch: 0, cuts: [{ pic: "bImg", from: c(0.5, 0.24, 1.03), to: c(0.5, 0.24, 1.1) }], dark: [0.8, 0, 0.9], say: [L("Eleventh standard. Badminton every evening till 6:30.")] },
  {
    part: 0, ch: 0, fade: 0,
    cuts: [
      { pic: "bImg", from: c(0.5, 0.25, 1.1), to: c(0.5, 0.25, 1.14) },
      { pic: "bImg", at: 2.5, from: c(0.47, 0.215, 1.95), to: c(0.47, 0.215, 2.02) },
      { pic: "bImg", at: 4.5, from: c(0.3, 0.6, 1.95), to: c(0.33, 0.63, 2.02) },
    ],
    say: [L("Then a relative, in front of everyone:", 2.5), L("look at your face.", 2), L("Look at your arms.", 2.3)],
  },
  { part: 0, ch: 0, cuts: [{ pic: "gp2", from: c(0.47, 0.4, 1.12), to: c(0.47, 0.4, 1.2) }], say: [Q("“Nobody asked how I was. They just told me how I looked.”")] },
  { part: 0, ch: 0, fade: 0, cuts: [{ pic: "gp2", from: c(0.47, 0.4, 1.2), to: c(0.47, 0.4, 1.23) }], dark: [0, 0.97, 1.5], say: [L("That line stayed.", 2.4)] },
  { part: 0, ch: 1, cuts: [{ pic: "gp11w", from: c(0.235, 0.5, 1), to: c(0.25, 0.5, 1.06) }], say: [L("He walked into a gym and was absolutely rubbish at first.", 3.5)] },
  { part: 0, ch: 1, kind: "hold", hold: "crooked", cuts: [{ pic: "gp16", from: c(0.41, 0.34, 1.75), to: c(0.41, 0.34, 1.85) }], say: [Q("“Bad form. Borrowed courage. One rep that started everything.”", 3.6)] },
  { part: 0, ch: 1, cuts: [{ pic: "gp17", from: c(0.6, 0.15, 1), to: c(0.6, 0.15, 1.07) }], say: [L("Another beginner showed him the big lifts. One rep turned into a habit.")] },
  { part: 0, ch: 2, fade: 0, cuts: [{ pic: "gp16", from: c(0.42, 0.4, 1.02), to: c(0.42, 0.4, 1.08) }, { pic: "gp18", at: 1.5, from: c(0.52, 0.3, 1.02), to: c(0.52, 0.3, 1.08) }], say: [L("The taunts got quieter.", 3.1)] },
  { part: 0, ch: 2, fade: 0, cuts: [{ pic: "gp7", from: c(0.44, 0.3, 1.02), to: c(0.44, 0.3, 1.1) }], say: [Q("“Less taunts. More ‘you look in shape, man.’”")] },

  /* 2. The ego */
  { part: 1, ch: 3, kind: "title", cuts: [{ pic: "gp5", from: c(0.3, 0.5, 1), to: c(0.33, 0.5, 1.02) }], dark: [1, 0.84, 1.2] },
  { part: 1, ch: 3, cuts: [{ pic: "gp5", from: c(0.33, 0.5, 1.02), to: c(0.42, 0.5, 1.06) }], dark: [0.84, 0, 0.9], say: [L("A senior asked him to fill a slot at Abhivrata, the college powerlifting meet.", 4.2)] },
  { part: 1, ch: 3, fade: 0, cuts: [{ pic: "gp5", from: c(0.42, 0.5, 1.06), to: c(0.47, 0.42, 1.2) }], say: [L("He said yes without thinking, sure he was the best in the room.", 3.8), Q("“High ego. Higher expectations. About to meet both.”")] },
  { part: 1, ch: 4, fade: 0, hit: "hit", cuts: [{ pic: "gp14", from: c(0.42, 0.47, 1.35), to: c(0.42, 0.47, 1.48) }], say: [L("The meet humbled him.", 2.2), Q("“My third attempt was their warm-up.”", 2.9)] },
  { part: 1, ch: 4, cuts: [{ pic: "gp12", from: c(0.47, 0.42, 1.12), to: c(0.45, 0.45, 1.2) }], say: [L("He failed on the bench, and watched a heavier one fly.", 3.6)] },
  { part: 1, ch: 5, kind: "hold", hold: "fail", cuts: [{ pic: "gp13", from: c(0.5, 0.3, 1.12), to: c(0.5, 0.3, 1.18) }], say: [L("He failed the deadlift too.", 2.4)] },
  { part: 1, ch: 5, music: { id: "ego", cue: "build", fade: 1 }, cuts: [{ pic: "gp19", from: c(0.45, 0.5, 1.02), to: c(0.45, 0.52, 1.14) }], say: [L("Then he watched someone pull a record off the same floor.", 3.6), Q("“My ego didn’t survive the pull.”", 2.8)] },
  { part: 1, ch: 5, fade: 0, cuts: [{ pic: "gp19", from: c(0.45, 0.52, 1.14), to: c(0.45, 0.52, 1.17) }], dark: [0, 0.97, 1.4], say: [L("It broke something in him and rebuilt it better.", 3.2)] },

  /* 3. The arms they laughed at */
  { part: 2, ch: 6, kind: "title", music: null, level: 0.4, swell: 1.45, cuts: [{ pic: "gp2", from: c(0.475, 0.33, 1.8, 0.42, 0.23), to: c(0.475, 0.33, 1.83, 0.42, 0.23) }], dark: [1, 0.84, 1.2] },
  { part: 2, ch: 6, level: 0.3, cuts: [{ pic: "gp2", from: c(0.475, 0.33, 1.83, 0.42, 0.23), to: c(0.475, 0.33, 1.86, 0.42, 0.23) }], dark: [0.84, 0, 0.7], say: [L("Same doorway.", 1.9)] },
  { part: 2, ch: 6, fade: 0, hit: "hit", music: { id: "arms", cue: "open", fade: 0.05 }, cuts: [{ pic: "gp4", from: c(0.42, 0.28, 1.01, 0.42, 0.23), to: c(0.46, 0.34, 1.1, 0.46, 0.27) }], say: [L("The same arms people once laughed at.", 3.6)] },
  { part: 2, ch: 6, fade: 0, cuts: [{ pic: "gp20", from: c(0.54, 0.2, 1), to: c(0.54, 0.2, 1.05) }], say: [Q("“Same arms. Different sentence.”", 3)] },
  { part: 2, ch: 6, fade: 0, cuts: [{ pic: "gp20", from: c(0.6, 0.27, 1.34, 0.5, 0.33), to: c(0.52, 0.27, 1.4, 0.5, 0.33) }], say: [L("The answer, without a word said back.", 3)] },
  { part: 2, ch: 7, cuts: [{ pic: "gp10", from: c(0.5, 0.2, 1), to: c(0.5, 0.22, 1.08) }], say: [L("The size came fast, with plenty of mistakes.", 3)] },
  { part: 2, ch: 7, cuts: [{ pic: "gp9", from: c(0.42, 0.24, 1.12), to: c(0.42, 0.24, 1.2) }], say: [Q("“The scale went up. So did my mistakes.", 2.8), Q("Then I actually learned something.”", 2.6)] },

  /* 4. The reps nobody saw */
  { part: 3, ch: 8, kind: "title", cuts: [{ pic: "gp8", from: c(0.55, 0.28, 1.08), to: c(0.55, 0.28, 1.11) }], dark: [1, 0.86, 1.2] },
  { part: 3, ch: 8, cuts: [{ pic: "gp8", from: c(0.55, 0.28, 1.11), to: c(0.55, 0.28, 1.2) }], dark: [0.86, 0, 1.2], say: [L("For ten months he trained through an infection nobody saw.", 4)] },
  { part: 3, ch: 8, cuts: [{ pic: "gp15", from: c(0.5, 0.3, 1.3), to: c(0.52, 0.28, 1.42) }], say: [L("He was close to the record.", 2.3), Q("“I trained for a record while my own body was working against me.”", 4)] },
  { part: 3, ch: 8, kind: "hold", hold: "strip", cuts: [{ pic: "gp15", from: c(0.52, 0.28, 1.42), to: c(0.52, 0.28, 1.5) }], say: [L("Then came surgery.", 3.2), L("All of it gone in one decision, made for his health, not his goals.", 4.2)] },
  { part: 3, ch: 8, fade: 0, level: 0.8, music: { id: "nobody", cue: "light", fade: 1.6 }, bar: { light: [0, 0.55] }, say: [L("He started again from close to nothing.", 3.3)] },
  { part: 3, ch: 8, fade: 0, bar: { light: [0.55, 1], plates: true }, say: [L("Slowly, he came back.", 3.2)] },

  /* 5. The platform */
  { part: 4, ch: 9, kind: "title" },
  { part: 4, ch: 9, fade: 0, cuts: [{ pic: "heroImg", from: c(0.3, 0.36, 1), to: c(0.487, 0.36, 1) }], dark: [1, 0.87, 2.4], say: [L("Then he walked back onto the platform.", 3.1)] },
  { part: 4, ch: 9, kind: "hold", hold: "record", cuts: [{ pic: "heroImg", from: c(0.487, 0.36, 1), to: c(0.487, 0.36, 1.03) }] },
  { part: 4, ch: 9, cuts: [{ pic: "heroImg", from: c(0.17, 0.36, 1), to: c(0.487, 0.36, 1) }], say: [L("The heaviest conventional deadlift the place had seen.", 3.5)] },
  { part: 4, ch: 9, fade: 0, hit: "hit", cuts: [{ pic: "heroImg", from: c(0.482, 0.16, 1.5), to: c(0.482, 0.16, 1.6) }], say: [Q("“New record. My name on it.”", 3)] },

  /* 6. Same gym floor */
  { part: 5, ch: 10, kind: "title", cuts: [{ pic: "heroImg", from: floor(0.82, 0.54), to: floor(0.83, 0.54) }], dark: [1, 0.84, 1.2] },
  { part: 5, ch: 10, cuts: [{ pic: "heroImg", from: floor(0.83, 0.54), to: floor(0.85, 0.54) }], dark: [0.84, 0.3, 0.6], say: [L("Four weeks later, his lower back went.", 2.9)] },
  { part: 5, ch: 10, fade: 0, hit: "cut", cuts: [{ pic: "heroImg", from: floor(0.85, 0.54), to: floor(0.98, 0.54) }], dark: [0.9, 0.86, 3], say: [L("He crawled out of the gym.", 2.7)] },
  { part: 5, ch: 10, kind: "hold", hold: "slow", music: { id: "floor", cue: "whole", fade: 1.2 }, grade: "contrast(1.02) saturate(.7) brightness(.98)", cuts: [{ pic: "gp21", from: c(0.5, 0.52, 1.42), to: c(0.52, 0.56, 1.5) }], say: [L("Physio. Rehab. All of it, done properly.", 3.2)] },
  {
    part: 5, ch: 10, grade: "contrast(1.04) saturate(.9)",
    cuts: [{ pic: "heroImg", from: floor(0.96, 0.6), to: floor(0.9, 0.6) }, { pic: "heroImg", at: 4.3, from: c(0.482, 0.17, 1.4), to: c(0.482, 0.17, 1.44) }],
    say: [Q("“I’ve cried on this floor twice.", 2.4), Q("Once from pain.", 1.9), Q("Once from joy.”", 2.2)],
  },
  { part: 5, ch: 10, grade: "contrast(1.05) saturate(1.02) brightness(1.04)", cuts: [{ pic: "heroImg", from: c(0.487, 0.36, 1.12), to: c(0.487, 0.36, 1) }], say: [L("Same gym. Same floor. Different person.", 3.6)] },

  /* 7. Now */
  { part: 6, ch: 11, kind: "title", cuts: [{ pic: "gTri", from: c(0.6, 0.28, 1.02), to: c(0.6, 0.28, 1.05) }], dark: [1, 0.76, 1.2] },
  { part: 6, ch: 11, cuts: [{ pic: "gTri", from: c(0.6, 0.28, 1.05), to: c(0.6, 0.28, 1.16) }], dark: [0.76, 0, 0.8], say: [L("More caution. More recovery. More respect.", 3.2), Q("“This time, for good.”", 2.2)] },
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
export const TITLE = 2.2;
/** one beat of the last piece of music */
export const BEAT = 60 / 108;
export const SWELL = 2.5;
/** how long a pull is expected to take, for the progress line */
export const PULL: Record<HoldKind, number> = { crooked: 3.6, fail: 3.6, strip: 3.4, record: 6, slow: 4.6 };
const after: Partial<Record<HoldKind, number>> = { record: 5.8 };
/** Length of a shot once it runs (a hold: from the moment the bar has given its answer). */
export function shotLen(s: Shot) {
  if (s.kind === "title") return TITLE;
  if (s.kind === "end") return 0;
  if (s.kind === "montage") return s.cuts!.length * BEAT;
  return (s.hold ? after[s.hold] ?? 0 : 0) + (s.say ?? []).reduce((n, q) => n + sayLen(q), 0.25) + (s.tail ?? 0);
}
