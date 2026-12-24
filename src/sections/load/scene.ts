import { PLATE, type Kg } from "@/lib/plates";
import { digitWeight, glyph, zeroFront, type Digit } from "./glyphs";

/* The whole lift as one pure function of the scroll: layout(W, H) then frame(layout, t).
   React renders the final frame into the HTML; the scroll handler writes the same attributes. */
export type Attrs = Record<string, string | number>;
export type Frame = Record<string, Attrs>;

/** Per side, inside out. 20 kg bar + 2 x 105 = 230. */
export const SIDE: Kg[] = [25, 25, 25, 20, 10];
export const LABELS = ["Empty bar", "Warm-up", "Working weight", "Heavy", "Very heavy", "230 kg, PR"];
const TENS: Digit[] = ["2", "7", "2", "7", "1", "3"];
const HUNDREDS: (Digit | "")[] = ["", "", "1", "1", "2", "2"];

const HIT = [0.75, 1.55, 2.35, 3.1, 3.8];
const TRAVEL = 1.15;
const CLIP = [3.95, 4.5];
const PULL = 4.65;
const BREAK = 5.3;
export const END = 6.1;

const TOTAL_SIDE = SIDE.reduce((a, b) => a + b, 0);
const r2 = (v: number) => Math.round(v * 100) / 100;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const inOut = (t: number) => t * t * (3 - 2 * t);
const outCubic = (t: number) => 1 - (1 - t) ** 3;
/** 0 to 1 with a decaying overshoot: how steel takes a load. */
const settle = (u: number) => (u <= 0 ? 0 : 1 - Math.exp(-6.5 * u) * Math.cos(15 * u));
const ring = (u: number) => (u <= 0 ? 0 : Math.exp(-8 * u) * Math.sin(24 * u));

export type Layout = ReturnType<typeof layout>;
export function layout(W: number, H: number) {
  /* Upright screens get the right half of the bar at full size instead of all of it, tiny. */
  const half = W / H < 1.05;
  const band = clamp(H * 0.17, half ? 140 : 116, 168);
  const floor = H - band;
  const t25 = half ? clamp(W * 0.056, 18, 46) : clamp(W * 0.032, 30, 62);
  const D = Math.min(floor - (half ? 128 : 112), half ? W * 1.55 : W * 0.47);
  const th = clamp(D * 0.056, 20, 42);
  const gap = Math.max(1.5, t25 * 0.04);
  const plates = [] as { kg: Kg; x: number; w: number; r: number }[];
  let x = Math.max(4, t25 * 0.16);
  for (const kg of SIDE) {
    const w = t25 * Math.max(PLATE[kg].w, 0.66);
    plates.push({ kg, x, w, r: (D / 2) * PLATE[kg].h });
    x += w + gap;
  }
  const clipX = x + gap;
  const clipW = t25 * 0.78;
  const Ls = clipX + clipW + t25 * 0.6;
  const flange = t25 * 0.44;
  const xs = W - (half ? 8 : W * 0.022) - Ls;
  const xc = half ? -W * 0.3 : W / 2;
  const L = xs - xc;
  const angle = half ? 0.05 : 0.066;
  const droop = (angle * L) / 2;
  /* lowest corner of the outermost 25, the one that touches down first */
  const outer = plates[2].x + plates[2].w;
  const reach = (d: number) => {
    const a = Math.atan((2 * d) / L);
    return outer * Math.sin(a) + (D / 2) * Math.cos(a);
  };
  const yc = floor - reach(droop) - droop;
  const hn = D * 0.88;
  const nR = xs - flange - Math.max(8, (hn / 2) * angle * 1.25);
  const nL = half ? Math.max(10, W * 0.03) : W - nR;
  return { W, H, half, band, floor, t25, D, th, gap, plates, clipX, clipW, Ls, flange, xs, xc, L, droop, reach, yc, hn, nL, nR, rise: D * 0.06, off: W - xs + t25 };
}

/** The bent bar between two x: a parabola, which is exactly one quadratic segment. */
function shaft(g: Layout, y0: number, d: number, a: number, b: number) {
  const y = (x: number) => y0 + d * ((x - g.xc) / g.L) ** 2;
  const m = (a + b) / 2;
  const slope = (2 * d * (a - g.xc)) / g.L ** 2;
  return `M${r2(a)} ${r2(y(a))}Q${r2(m)} ${r2(y(a) + slope * (m - a))} ${r2(b)} ${r2(y(b))}`;
}

export const KNURL: [number, number][] = [
  [-0.93, -0.58], [-0.55, -0.14], [-0.055, 0.055], [0.14, 0.55], [0.58, 0.93],
];

export function frame(g: Layout, t: number): Frame {
  const f: Frame = {};
  const { xc, xs, L, W } = g;

  let load = 0;
  let shake = 0;
  HIT.forEach((h, i) => {
    load += (SIDE[i] / TOTAL_SIDE) * settle(t - h);
    shake += ring(t - h);
  });

  /* Slack comes out first (more bend, plates still down), then the floor lets go. */
  const slack = g.droop * 0.55 * inOut(clamp((t - PULL) / (BREAK - PULL)));
  const free = t - BREAK;
  let d = g.droop * load + slack;
  let y0 = g.yc;
  let up = 0;
  if (t > PULL) {
    if (free > 0) {
      d = g.droop + g.droop * 0.55 * Math.exp(-3.4 * free) * Math.cos(12 * free);
      up = g.rise * (1 - Math.exp(-4.2 * free) * Math.cos(5 * free));
    }
    y0 = g.floor - g.reach(d) - d - up;
  }
  const a = Math.atan((2 * d) / L);
  const deg = (a * 180) / Math.PI;
  const ys = y0 + d;

  const xl = g.half ? -20 : 2 * xc - xs;
  const whole = shaft(g, y0, d, xl, xs);
  f.bar0 = { d: whole };
  f.bar1 = { d: whole };
  f.bar2 = { d: whole };
  f.bar3 = { d: whole };
  KNURL.forEach(([p, q], i) => {
    const lo = Math.max(xl, xc + p * L);
    const hi = Math.max(lo + 0.1, xc + q * L);
    f[`kn${i}`] = { d: shaft(g, y0, d, lo, hi) };
  });
  f.sideR = { transform: `translate(${r2(xs)} ${r2(ys)}) rotate(${r2(deg)})` };
  f.sideL = { transform: `translate(${r2(2 * xc - xs)} ${r2(ys)}) scale(-1 1) rotate(${r2(deg)})` };

  /* Plates: accelerate in, hit, and come back off the stack by a hair. */
  g.plates.forEach((p, i) => {
    const u = t - HIT[i];
    let dx = 0;
    if (u < 0) dx = g.off * (1 - clamp((u + TRAVEL) / TRAVEL) ** 2.3);
    else dx = g.t25 * 0.32 * Math.abs(ring(u));
    /* the ones already on pass the knock along */
    for (let k = i + 1; k < HIT.length; k++) dx += g.t25 * 0.05 * Math.abs(ring(t - HIT[k]));
    const at = { transform: `translate(${r2(p.x + dx)} 0)` };
    f[`R${i}`] = at;
    f[`L${i}`] = at;
  });
  const c = clamp((t - CLIP[0]) / (CLIP[1] - CLIP[0]));
  const cdx = g.off * (1 - c ** 2) * 0.9;
  const spread = c < 1 ? 4 : 4 + 20 * settle((t - CLIP[1]) * 1.6);
  f.clipR = f.clipL = { transform: `translate(${r2(g.clipX + cdx)} 0)` };
  f.hR0 = f.hL0 = { transform: `rotate(${r2(-spread)})` };
  f.hR1 = f.hL1 = { transform: `rotate(${r2(spread)})` };

  /* Contact with the floor. */
  const bottom = ys + outerDrop(g, a);
  const air = Math.max(0, g.floor - bottom);
  const on = clamp((load * TOTAL_SIDE) / 25) * clamp(1 - air / (g.D * 0.13));
  const sw = g.plates[2].x + g.plates[2].w;
  const grow = air * 0.35;
  f.shR = { x: r2(xs - grow), width: r2(sw + grow * 2), opacity: r2(on * 0.34) };
  f.shL = { x: r2(2 * xc - xs - sw - grow), width: r2(sw + grow * 2), opacity: r2(on * 0.34) };

  /* The number. Its box never changes, so a third digit squeezes the other two. */
  let step = 0;
  HIT.forEach((h, i) => t >= h && (step = i + 1));
  const roll = step === 0 ? 1 : outCubic(clamp((t - HIT[step - 1]) / 0.46));
  const prev = Math.max(0, step - 1);
  const wh = lerp(digitWeight(HUNDREDS[prev]), digitWeight(HUNDREDS[step]), roll);
  const wt = lerp(digitWeight(TENS[prev]), digitWeight(TENS[step]), roll);
  const room = g.nR - g.nL;
  const gp = room * 0.034;
  const gh = gp * clamp(wh / 0.62);
  const u = (room - gp - gh) / (1 + wh + wt);
  const s = Math.min(u * 0.375, g.hn * 0.19);
  const top = g.yc - g.hn / 2 + shake * g.D * 0.006;
  const far = g.hn + s * 0.4;
  const xt = g.nL + u * wh + gh;
  const put = (k: string, ch: Digit | "", right: number, dy: number, show: boolean) => {
    const w = u * digitWeight(ch);
    f[k] = ch && show
      ? { d: glyph(ch, w, g.hn, s), transform: `translate(${r2(right - w)} ${r2(top + dy)})`, visibility: "visible", strokeWidth: ch === "1" ? 0 : r2(s), fill: ch === "1" ? "#0f1013" : "none" }
      : { visibility: "hidden" };
  };
  const moveT = roll < 1 && TENS[prev] !== TENS[step];
  const moveH = roll < 1 && HUNDREDS[prev] !== HUNDREDS[step];
  put("t0", TENS[prev], xt + u * wt, -far * roll, moveT);
  put("t1", TENS[step], xt + u * wt, moveT ? far * (1 - roll) : 0, true);
  put("h0", HUNDREDS[prev], g.nL + u * wh, -far * roll, moveH);
  put("h1", HUNDREDS[step], g.nL + u * wh, moveH ? far * (1 - roll) : 0, true);
  const zt = `translate(${r2(g.nR - u)} ${r2(top)})`;
  f.z0 = { d: glyph("0", u, g.hn, s), transform: zt, strokeWidth: r2(s) };
  f.z1 = { d: zeroFront(u, g.hn, s), transform: zt, strokeWidth: r2(s) };
  f.clip = { x: 0, y: r2(g.yc - g.hn / 2 - 6), width: W, height: r2(g.hn + 12) };
  return f;
}
const outerDrop = (g: Layout, a: number) => (g.plates[2].x + g.plates[2].w) * Math.sin(a) + (g.D / 2) * Math.cos(a);

/** Which label is up, and how far it has rolled in (0..1). */
export function labelAt(t: number) {
  let step = 0;
  HIT.forEach((h, i) => t >= h && (step = i + 1));
  return { step, roll: step === 0 ? 1 : outCubic(clamp((t - HIT[step - 1]) / 0.4)) };
}
