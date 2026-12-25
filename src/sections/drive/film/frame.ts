import { PIC, type Cam, type Pic } from "./script";

/* Where the picture and the words go. A phone is all picture; a wide screen gets the photo tall
   on black to the right, words beside it, and the one big landscape photo edge to edge. */
export interface Lay {
  W: number; H: number;
  wide: boolean;
  /** the portrait frame */
  box: { x: number; w: number };
}
export function layout(W: number, H: number): Lay {
  const wide = W > H && W > 640;
  const w = Math.min(W * 0.46, H);
  return { W, H, wide, box: wide ? { x: W * 0.69 - w / 2, w } : { x: 0, w: W } };
}

/* Landscape photos on a phone: how tall they stand and where their middle sits.
   top: air above a photo whose subject touches its upper edge, so nothing sits on his head. */
const BAND: Partial<Record<Pic, { h: number; mid: number }>> = { gp5: { h: 0.56, mid: 0.37 }, gp11w: { h: 0.72, mid: 0.4 } };
const TOP: Partial<Record<Pic, number>> = { gp17: 0.065, gCurl: 0.05, gTri: 0.035, gp9: 0.05, heroImg: 0.06 };

export interface Rect { x: number; y: number; w: number; h: number }
const clamp = (v: number, a: number, b: number) => (a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v)));

/** The photo's rectangle on screen for one camera position. */
export function place(pic: Pic, cam: Cam, L: Lay): Rect {
  const [pw, ph] = PIC[pic], ar = pw / ph;
  if (ar > 1) {
    if (pic === "heroImg" && L.wide) {
      const w = Math.max(L.W, L.H * ar) * (1.1 + (cam.z - 1) * 0.6), h = w / ar;
      const down = clamp((cam.y - 0.42) / 0.44, 0, 1);
      return { x: clamp(L.W * 0.71 - cam.x * w, L.W - w, 0), y: -(h - L.H) * down, w, h };
    }
    if (L.wide) {
      const w = Math.min(L.W * 0.62, pw * 1.6) * cam.z, h = w / ar, room = Math.min(L.W * 0.62, pw * 1.6);
      const cx = L.W - room / 2 - L.W * 0.03;
      return { x: cx - w / 2 + (0.5 - cam.x) * (w - room), y: h > L.H ? clamp(L.H * 0.45 - cam.y * h, L.H - h, 0) : (L.H - h) / 2, w, h };
    }
    const b = BAND[pic], h = (b ? b.h : 0.94) * L.H * cam.z, w = h * ar;
    return {
      x: clamp(L.W * (cam.ax ?? 0.5) - cam.x * w, L.W - w, 0),
      y: b ? L.H * b.mid - h / 2 : Math.min((TOP[pic] ?? 0) * L.H, L.H * (cam.ay ?? 0.4) - cam.y * h),
      w, h,
    };
  }
  /* portrait: z 1 is as wide as the frame. Small files stop at 1.6 times their real size. */
  const base = Math.min(L.box.w, (pw * 1.6) / Math.max(1, Math.min(cam.z, 1.2)));
  const w = base * cam.z, h = w / ar;
  const x = L.box.x + clamp(L.box.w * (cam.ax ?? 0.5) - cam.x * w, L.box.w - w, 0);
  const top = (TOP[pic] ?? 0) * L.H * (L.wide ? 0.4 : 1);
  return { x, y: Math.min(top, L.H * (cam.ay ?? (L.wide ? 0.42 : 0.35)) - cam.y * h), w, h };
}

/** Edges melt into black. Landscape bands on every side, portraits at the foot (and the sides when wide). */
export function melt(pic: Pic, L: Lay): string | undefined {
  const [pw, ph] = PIC[pic], band = pw > ph;
  if (pic === "heroImg") return L.wide ? undefined : "linear-gradient(transparent,#000 9%,#000 84%,transparent)";
  const v = band ? "linear-gradient(transparent,#000 16%,#000 74%,transparent)" : `linear-gradient(${TOP[pic] ? "transparent,#000 5%," : ""}#000 74%,transparent 98%)`;
  return L.wide && band ? `${v},linear-gradient(90deg,transparent,#000 18%,#000 88%,transparent)` : v;
}
