import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef } from "react";
import { gsap, reduced } from "@/lib/motion";
import type { Kg } from "@/lib/plates";
import type { HoldKind } from "./script";
import type { Lay } from "./frame";
import { buzz, clack, thud } from "./sound";

/* A bar you pull with your thumb, in the few places where the story earns it. Hands lead,
   plates follow through a springy shaft. No weight is ever written on it. */
interface Pull {
  side: Kg[];
  /** seconds from floor to lockout, held without a break */
  secs: number;
  /** sticking points: where (0..1), how wide, how deep (0..1) */
  stick?: [number, number, number][];
  /** height a pull dies at */
  cap?: number;
  /** one side comes up before the other */
  sway?: (p: number, t: number) => number;
}
const PULLS: Record<HoldKind, Pull> = {
  crooked: { side: [25, 25], secs: 1.9, stick: [[0.52, 0.12, 0.8]], sway: (p, t) => 0.2 * Math.sin(p * Math.PI) * (0.65 + 0.35 * Math.sin(t * 7)) },
  fail: { side: [25, 25, 15], secs: 1.7, cap: 0.44 },
  strip: { side: [25, 25, 25, 25, 2.5], secs: 1.9, cap: 0.62, stick: [[0.6, 0.14, 0.6]] },
  record: { side: [25, 25, 20, 15, 10, 5, 2.5, 2.5], secs: 4.1, stick: [[0.3, 0.08, 0.5], [0.62, 0.13, 0.88]] },
  slow: { side: [], secs: 3 },
};
const DISC: Record<Kg, { c: string; h: number; w: number }> = {
  25: { c: "#9c1a25", h: 1, w: 1 }, 20: { c: "#1b3d86", h: 1, w: 0.86 }, 15: { c: "#b98a08", h: 0.88, w: 0.74 },
  10: { c: "#175f36", h: 0.74, w: 0.62 }, 5: { c: "#b9bbc0", h: 0.54, w: 0.5 }, 2.5: { c: "#33363c", h: 0.43, w: 0.42 },
};
const G = 13, W = 23; // fall, in lift heights per second squared; stiffness of the shaft
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const heavyOf = (side: Kg[]) => side.reduce<number>((n, d) => n + d, 0) / 111;

interface Geo { cx: number; R: number; th: number; g: number; floor: number; lock: number; left: number; right: number }
function measure(L: Lay): Geo {
  /* The bar is nearer than the photo: on a phone its plates run out of the frame. On a wide
     screen it lies across the foot of the photo and a little past it. */
  const cx = L.wide ? L.box.x + L.box.w / 2 : L.W / 2;
  const half = L.wide ? Math.min(L.box.w * 0.68, L.W - cx - 12) : L.W * 0.5;
  const floor = L.H * (L.wide ? 0.9 : 0.72);
  const R = Math.min(L.H * (L.wide ? 0.4 : 0.27), half * 1.25);
  const g = half * (L.wide ? 0.6 : 0.69), th = R * 0.1;
  return { cx, R, th, g, floor, lock: floor - R / 2 - L.H * (L.wide ? 0.27 : 0.2), left: cx - half, right: cx + half };
}
function rack(side: Kg[], th: number) {
  let x = 9;
  return side.map((d) => {
    const w = Math.max(5, DISC[d].w * th), at = { d, x, w };
    x += w + 1.2;
    return at;
  });
}
function End({ dir, side, geo }: { dir: 1 | -1; side: Kg[]; geo: Geo }) {
  const discs = rack(side, geo.th), last = discs.at(-1);
  const len = Math.max(geo.th * 4.4, last ? last.x + last.w + geo.R * 0.14 : 0);
  const X = (x: number, w: number) => (dir === 1 ? x : -x - w);
  return (
    <>
      <rect x={X(0, len)} width={len} y={-geo.R * 0.05} height={geo.R * 0.1} rx={2} fill="url(#fb-steel)" />
      <rect x={X(0, 8)} width={8} y={-geo.R * 0.08} height={geo.R * 0.16} rx={2.5} fill="url(#fb-steel)" />
      {discs.map(({ d, x, w }, i) => {
        const H = geo.R * DISC[d].h, px = X(x, w);
        return (
          <g key={i} data-disc={i}>
            <rect x={px} y={-H / 2} width={w} height={H} rx={Math.min(5, w * 0.26)} fill={DISC[d].c} />
            <rect x={px} y={-H / 2} width={w} height={H} rx={Math.min(5, w * 0.26)} fill="url(#fb-round)" />
            <rect x={px + (dir === 1 ? w * 0.12 : w * 0.78)} y={-H / 2 + 2} width={Math.max(1, w * 0.09)} height={H - 4} fill="url(#fb-edge)" />
          </g>
        );
      })}
    </>
  );
}

export interface BarHandle { press: (v: boolean) => void; /** give up waiting for the thumb */ auto: () => void }
export interface BarProps {
  lay: Lay;
  kind?: HoldKind;
  /** no pull: an empty bar lying on the floor, or getting its first plates back */
  still?: "empty" | "plates";
  live: boolean;
  frozen: boolean;
  /** how far up the bar is, 0..1, every frame */
  onRise?: (p: number, hold: boolean) => void;
  /** the bar has given its answer: locked out, failed, or about to be emptied */
  onAnswer?: () => void;
  onDrop?: () => void;
}

export const Bar = forwardRef<BarHandle, BarProps>(function Bar({ lay, kind, still, live, frozen, onRise, onAnswer, onDrop }, ref) {
  const geo = useMemo(() => measure(lay), [lay]);
  const pull: Pull = useMemo(() => (kind ? PULLS[kind] : { side: still === "plates" ? [10] : [], secs: 1 }), [kind, still]);
  const root = useRef<SVGSVGElement>(null), L = useRef<SVGGElement>(null), Rt = useRef<SVGGElement>(null), shaft = useRef<SVGGElement>(null), dust = useRef<SVGGElement>(null), shade = useRef<SVGEllipseElement>(null);
  const S = useRef({ mode: "live" as "live" | "lock" | "strip", hold: false, auto: false, forced: false, done: false, P: 0, Pv: 0, H: 0, Hv: 0, eff: 0, t: 0, strain: 0, peak: 0, tilt: 0, sticky: 0, rest: 0, rise: 1, b: 0, heavy: 0, v0: 1, empty: false }).current;
  const cb = useRef({ onRise, onAnswer, onDrop });
  cb.current = { onRise, onAnswer, onDrop };
  const jobs = useRef<gsap.core.Animation[]>([]);

  useImperativeHandle(ref, () => ({ press: (v) => { S.hold = v; }, auto: () => { S.auto = true; } }), [S]);

  const restOf = useCallback((side: Kg[]) => geo.floor - (side.length ? (geo.R * Math.max(...side.map((d) => DISC[d].h))) / 2 : geo.R * 0.08), [geo]);
  const speed = useCallback((p: number) => (pull.stick ?? []).reduce((v, [at, w, d]) => v * (1 - d * Math.exp(-(((p - at) / w) ** 2))), 1), [pull]);

  const draw = useCallback(() => {
    if (!L.current || !Rt.current || !shaft.current) return;
    const k = geo, y = (p: number) => S.rest - p * S.rise;
    const jit = S.sticky * (0.6 + S.heavy * 2.2), jy = (Math.random() - 0.5) * jit, jx = (Math.random() - 0.5) * jit * 0.7;
    const lift = S.tilt * k.R * 0.5;
    const yl = Math.min(S.rest, y(S.P) - lift), yr = Math.min(S.rest, y(S.P) + lift), yh = y(S.H) + jy;
    const xl = k.cx - k.g + jx, xr = k.cx + k.g + jx, hx = k.g * 0.44;
    const lean = Math.atan2(yr - yl, k.g * 2);
    const hl = yh - Math.sin(lean) * hx, hr = yh + Math.sin(lean) * hx;
    const bow = (k.g - hx) * 0.25, run = k.g - hx - bow;
    const cl = hl - Math.sin(lean) * bow, cr = hr + Math.sin(lean) * bow, deg = 180 / Math.PI;
    L.current.setAttribute("transform", `translate(${xl} ${yl}) rotate(${-Math.atan2(yl - cl, run) * deg})`);
    Rt.current.setAttribute("transform", `translate(${xr} ${yr}) rotate(${Math.atan2(yr - cr, run) * deg})`);
    const d = `M${xl} ${yl} Q${k.cx - hx - bow + jx} ${cl} ${k.cx - hx + jx} ${hl} L${k.cx + hx + jx} ${hr} Q${k.cx + hx + bow + jx} ${cr} ${xr} ${yr}`;
    [...shaft.current.children].forEach((p) => p.setAttribute("d", d));
    shade.current?.setAttribute("opacity", String(0.75 - clamp(S.P) * 0.4));
  }, [geo, S]);

  /* set the bar down */
  useEffect(() => {
    const side = S.empty ? [] : pull.side;
    S.rest = restOf(side);
    S.rise = Math.max(60, restOf(pull.side) - geo.lock);
    S.heavy = heavyOf(side);
    S.b = (geo.R * (0.006 + 0.034 * Math.pow(S.heavy, 1.25))) / S.rise;
    let sum = 0;
    for (let n = 0; n < 100; n++) sum += 0.01 / speed((n + 0.5) / 100);
    S.v0 = sum / pull.secs;
    draw();
  }, [geo, pull, S, draw, restOf, speed]);

  /* a shot that starts over starts with the bar on the floor */
  useEffect(() => {
    if (!live) return;
    Object.assign(S, { mode: "live", hold: false, auto: false, forced: false, done: false, P: 0, Pv: 0, H: 0, Hv: 0, eff: 0, strain: 0, peak: 0, tilt: 0, sticky: 0, empty: false });
    S.rest = restOf(pull.side); S.heavy = heavyOf(pull.side);
    S.b = (geo.R * (0.006 + 0.034 * Math.pow(S.heavy, 1.25))) / S.rise;
    const discs = root.current!.querySelectorAll("[data-disc]");
    if (discs.length) gsap.set(discs, { x: 0, y: 0, opacity: 1 });
    draw();
    if (still === "plates") {
      const off = (s: number) => (s ? 1 : -1) * geo.th * 9;
      if (!reduced())
        [L.current, Rt.current].forEach((side, s) => {
          side?.querySelectorAll("[data-disc]").forEach((el) => {
            jobs.current.push(gsap.fromTo(el, { x: off(s), opacity: 0 }, { x: 0, opacity: 1, duration: 1.1, delay: 0.7, ease: "rack", onStart: () => { if (s) jobs.current.push(gsap.delayedCall(0.36, () => clack(0.5))); } }));
          });
        });
    }
    return () => { jobs.current.forEach((j) => j.kill()); jobs.current = []; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live]);

  useEffect(() => { jobs.current.forEach((j) => j.paused(frozen)); }, [frozen]);

  const impact = useCallback((k: number) => {
    thud(k); buzz(k > 0.45 ? [34, 40, 14] : 16);
    if (!root.current || !dust.current || k < 0.2 || reduced()) return;
    gsap.fromTo(root.current, { y: 9 * k }, { y: 0, duration: 0.5, ease: "elastic.out(1.1,0.35)", overwrite: true });
    [...dust.current.children].forEach((el, n) => {
      const s = n % 2 ? 1 : -1, a = Math.random();
      gsap.fromTo(el,
        { attr: { cx: geo.cx + s * (geo.g + geo.th * (0.5 + a * 3)), cy: geo.floor - 2, r: 3 }, opacity: 0.3 * k },
        { attr: { cx: `+=${s * (10 + Math.random() * 60) * (Math.random() > 0.3 ? 1 : -1)}`, cy: `-=${8 + Math.random() * 46 * k}`, r: 8 + Math.random() * 22 * k }, opacity: 0, duration: 0.8 + Math.random() * 0.7, ease: "power3.out", overwrite: true });
    });
  }, [geo]);

  useEffect(() => {
    if (!live || frozen || !kind) return;
    const answer = () => { if (!S.done) { S.done = true; cb.current.onAnswer?.(); } };
    if (reduced()) {
      /* no motion: the bar simply stands where the story leaves it */
      const t = setTimeout(() => {
        S.P = S.H = pull.cap ? 0 : 1; S.empty = kind === "strip";
        if (S.empty) { S.rest = restOf([]); gsap.set(root.current!.querySelectorAll("[data-disc]"), { opacity: 0 }); }
        draw(); cb.current.onRise?.(S.P, false); answer();
      }, 1200);
      return () => clearTimeout(t);
    }
    const giveUp = () => { S.forced = true; S.sticky = 0; buzz([60, 40, 30]); jobs.current.push(gsap.delayedCall(0.4, answer)); };
    const strip = () => {
      S.mode = "strip"; S.sticky = 0;
      answer();
      const n = pull.side.length;
      for (let k = n - 1, q = 0; k >= 0; k--, q++)
        jobs.current.push(gsap.delayedCall(0.5 + q * 0.34, () => {
          [L.current, Rt.current].forEach((side, s) => {
            const el = side?.querySelector(`[data-disc="${k}"]`);
            if (!el) return;
            const out = (s ? 1 : -1) * geo.th * 1.6, drop = geo.floor - (S.rest - S.P * S.rise) - (geo.R * DISC[pull.side[k]].h) / 2;
            jobs.current.push(gsap.timeline()
              .to(el, { x: out, duration: 0.14, ease: "power2.in" })
              .to(el, { y: drop, x: out * 1.7, duration: 0.26, ease: "power2.in", onComplete: () => { if (s) impact(0.42); } })
              .to(el, { x: out * 6, opacity: 0, duration: 0.5, ease: "power2.out" }));
          });
          clack(0.8);
          S.heavy *= k / (k + 1); S.b *= k / (k + 1);
          if (!k) {
            const next = restOf([]), shift = (next - S.rest) / S.rise;
            S.rest = next; S.P += shift; S.H += shift; S.empty = true;
          }
        }));
    };
    const sub = (dt: number) => {
      S.t += dt;
      if (S.strain > 0.45 && !S.hold && !S.auto && !S.forced && kind === "fail") giveUp();
      const pulling = S.mode === "live" && (S.hold || S.auto) && !S.forced;
      if (pulling) {
        S.eff += (1 - S.eff) * Math.min(1, dt * 7);
        const slack = S.P <= 0 && S.H < S.b, f = speed(S.P);
        let want = slack ? Math.max(S.b / 0.32, 0.2) : S.v0 * f * S.eff;
        S.sticky = slack ? S.heavy * 0.35 : (1 - f) * (0.35 + S.heavy);
        if (pull.cap && !slack) {
          const u = S.P / pull.cap;
          want *= Math.max(0, 1 - u ** 6);
          if (u > 0.86) {
            S.strain += dt; S.sticky = 0.7 + S.strain * 0.5;
            if (kind === "strip") { if (S.strain > 0.5) strip(); } else if (S.strain > 1.15) giveUp();
          }
        }
        S.Hv = want; S.H += want * dt;
      } else if (S.mode === "lock") {
        S.Hv += ((1 + S.b - S.H) * 150 - S.Hv * 15) * dt; S.H += S.Hv * dt;
      } else if (S.mode === "strip") {
        S.Hv = S.H > 0 ? (S.empty ? -0.5 : S.P > 0.46 ? -0.08 : 0) : 0; S.H = Math.max(0, S.H + S.Hv * dt);
      } else S.eff = 0;

      const free = !pulling && S.mode === "live";
      if (free) {
        if (S.P > 0) S.Pv -= G * dt; else S.Pv = Math.max(0, S.Pv);
        S.P += S.Pv * dt;
        S.Hv += ((S.P - S.H) * W * W * 1.6 - (S.Hv - S.Pv) * 9) * dt; S.H += S.Hv * dt;
        S.sticky *= 1 - Math.min(1, dt * 20);
      } else {
        const a = W * W * (S.H - S.P - S.b) - 16 * (S.Pv - S.Hv);
        if (S.P > 0 || a > 0) { S.Pv += a * dt; S.P += S.Pv * dt; }
      }
      if (S.P < 0) {
        const speedIn = Math.abs(S.Pv);
        S.P = 0;
        if (free && speedIn > 0.5) impact(clamp((speedIn / 4.2) * (0.35 + S.heavy * 0.8)));
        S.Pv = free && speedIn > 0.9 ? speedIn * 0.2 : 0;
        if (free && !S.forced && S.peak > 0.12) { S.peak = 0; cb.current.onDrop?.(); }
        S.strain = 0;
      }
      if (pulling) {
        if (S.peak <= 0.012 && S.P > 0.012) buzz(12);
        S.peak = Math.max(S.peak, S.P);
        if (!pull.cap && S.P >= 0.99) { S.mode = "lock"; S.sticky = 0; buzz(24); clack(0.6); answer(); }
      }
      const sway = pull.sway && S.P > 0 && S.mode === "live" ? pull.sway(clamp(S.P), S.t) * Math.min(1, S.P * 12) : 0;
      S.tilt += (sway - S.tilt) * Math.min(1, dt * 12);
    };
    const tick = () => {
      const dt = Math.min(1 / 24, gsap.ticker.deltaRatio(60) / 60);
      for (let n = 0; n < 5; n++) sub(dt / 5);
      draw();
      cb.current.onRise?.(clamp(S.P / (pull.cap ?? 1)), S.hold);
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [live, frozen, kind, pull, geo, S, draw, impact, restOf, speed]);

  return (
    <svg ref={root} data-bar={kind ?? still} className="pointer-events-none absolute inset-0" width={lay.W} height={lay.H} viewBox={`0 0 ${lay.W} ${lay.H}`} aria-hidden="true">
      <defs>
        <linearGradient id="fb-steel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7d828a" /><stop offset=".22" stopColor="#eceef0" /><stop offset=".5" stopColor="#a4a8b0" /><stop offset=".8" stopColor="#5c6068" /><stop offset="1" stopColor="#3c3f45" />
        </linearGradient>
        <linearGradient id="fb-round" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".26" /><stop offset=".08" stopColor="#fff" stopOpacity=".06" /><stop offset=".42" stopColor="#000" stopOpacity=".1" /><stop offset="1" stopColor="#000" stopOpacity=".8" />
        </linearGradient>
        <linearGradient id="fb-edge" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".5" /><stop offset=".5" stopColor="#fff" stopOpacity=".12" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="fb-shade"><stop offset="0" stopColor="#000" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse ref={shade} cx={geo.cx} cy={geo.floor + 2} rx={geo.right - geo.cx} ry={geo.R * 0.16} fill="url(#fb-shade)" opacity=".75" />
      <g ref={shaft} fill="none" strokeLinejoin="round">
        <path stroke="#4a4e55" strokeWidth={geo.R * 0.058} />
        <path stroke="#a9adb5" strokeWidth={geo.R * 0.036} />
        <path stroke="#f0f1f3" strokeWidth={Math.max(1, geo.R * 0.009)} transform={`translate(0 ${-geo.R * 0.01})`} />
      </g>
      <g ref={L}><End dir={-1} side={pull.side} geo={geo} /></g>
      <g ref={Rt}><End dir={1} side={pull.side} geo={geo} /></g>
      <g ref={dust} fill="#cfd2d8">{Array.from({ length: 18 }, (_, n) => <circle key={n} cx="0" cy="0" r="0" opacity="0" />)}</g>
    </svg>
  );
});
