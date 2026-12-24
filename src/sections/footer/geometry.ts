import { PLATE, STOPS } from "@/lib/plates";

/* The bar seen from the platform's front. The floor is y = 0 and up is negative, so every
   height below reads as "above the floor". All of it is plain maths: no DOM in here. */
export interface Geo {
  W: number;
  /** diameter of a 25 */
  H: number;
  thick: number;
  gap: number;
  collar: number;
  stub: number;
  steel: number;
  /** how far the middle can rise before the plates leave the floor */
  bend: number;
  fontSize: number;
  wordW: number;
  /** air between the plates and the word hanging under them */
  hang: number;
  lamp: { r: number; gap: number; up: number };
}
export const WIDE: Geo = { W: 1400, H: 232, thick: 0.235, gap: 1.5, collar: 22, stub: 24, steel: 14, bend: 25, fontSize: 380, wordW: 1352, hang: 24, lamp: { r: 27, gap: 22, up: 66 } };
export const TALL: Geo = { W: 358, H: 134, thick: 0.128, gap: 1, collar: 8, stub: 5, steel: 8, bend: 5.4, fontSize: 96, wordW: 350, hang: 12, lamp: { r: 12, gap: 9, up: 38 } };

export interface Slab {
  x: number;
  w: number;
  h: number;
  color: string;
  kg: number;
}
/** One side, measured outward from the collar. */
export function slabs(g: Geo): Slab[] {
  let x = g.collar + g.gap;
  return STOPS.map(({ kg }) => {
    const p = PLATE[kg];
    const s = { x, w: g.H * g.thick * p.w, h: g.H * p.h, color: p.color, kg };
    x += s.w + g.gap;
    return s;
  });
}
export const sideWidth = (g: Geo) => {
  const all = slabs(g);
  const last = all[all.length - 1];
  return last.x + last.w + g.stub;
};
/** Half the shaft: middle of the bar to the inside of the collar. */
export const halfShaft = (g: Geo) => (g.W - 2 * sideWidth(g)) / 2 - 2;

/** bend 0..1 of g.bend, lift in units off the floor */
export function pose(g: Geo, bend: number, lift: number) {
  const hw = halfShaft(g);
  const b = g.bend * bend;
  const a = Math.atan((2 * b) / hw);
  /* the lowest corner of the tilted stack is what stands on the floor */
  let low = -Infinity;
  for (const s of slabs(g)) low = Math.max(low, (s.x + s.w) * Math.sin(a) + (s.h / 2) * Math.cos(a), s.x * Math.sin(a) + (s.h / 2) * Math.cos(a));
  const y = -low - lift;
  const cx = g.W / 2;
  const deg = (a * 180) / Math.PI;
  const f = (n: number) => n.toFixed(2);
  return {
    shaft: `M${f(cx - hw)} ${f(y)}Q${f(cx)} ${f(y - 2 * b)} ${f(cx + hw)} ${f(y)}`,
    right: `translate(${f(cx + hw)} ${f(y)}) rotate(${f(deg)})`,
    left: `translate(${f(cx - hw)} ${f(y)}) rotate(${f(-deg)}) scale(-1 1)`,
  };
}
