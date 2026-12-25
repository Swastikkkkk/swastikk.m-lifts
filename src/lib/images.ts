/* The site photos and the webp widths that exist for each (public/assets/img). */
export const IMG = {
  heroImg: { w: 1600, h: 900, widths: [828, 1280, 1600], alt: "Swastik locking out a heavy deadlift while a crowd watches" },
  bImg: { w: 900, h: 1637, widths: [480, 900], alt: "Then: Swastik as a thin teenager on a plastic chair" },
  aImg: { w: 1000, h: 2167, widths: [480, 900], alt: "Now: Swastik in a front double biceps pose in the gym" },
  fImg: { w: 1000, h: 1779, widths: [480, 900], alt: "Swastik in a dark gym mirror" },
  gLock: { w: 899, h: 1599, widths: [480, 898], alt: "Deadlift lockout with a fully loaded bar" },
  gDbb: { w: 898, h: 1599, widths: [480, 898], alt: "Front double biceps pose in a grey tank" },
  gTri: { w: 898, h: 1599, widths: [480, 898], alt: "Side triceps pose, shirtless" },
  gCurl: { w: 888, h: 1600, widths: [480, 888], alt: "Curling a heavy dumbbell" },
  gCrowd: { w: 899, h: 1599, widths: [480, 898], alt: "Double biceps on the gym floor" },
} as const;
export type ImgName = keyof typeof IMG;
export const jpg = (name: string) => `/assets/img/${name}.jpg`;
export const srcSet = (name: ImgName) => IMG[name].widths.map((w) => `/assets/img/${name}-${w}.webp ${w}w`).join(", ");
/** Shared by the hero and the opening shot, which must resolve to the same file. */
export const HERO_SIZES = "(min-width: 960px) 100vw, (min-width: 700px) 150vw, 180vw";
