import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { gsap, useGSAP, reduced } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { CHAPTERS } from "./story";
import { REPS, DISC, kgOf, type Disc, type Phase } from "./LiftReps";
import { buzz, clack, lightOn, thud } from "./LiftSound";

const G = 13; // fall, in lift heights per second squared
const W = 23; // stiffness of the shaft
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

interface Geo {
  w: number; h: number; cx: number;
  /** height of a 25, plate thickness unit, half the shaft */
  R: number; th: number; g: number;
  floor: number; lock: number;
  num: number; numTop: number;
  pw: number; ph: number; strap: number;
}
function measure(w: number, h: number, ar: number, lamps: boolean, n: number, foot: number, sides: Disc[][]): Geo {
  const short = h < 500;
  const top = short ? 54 : 74;
  const floor = h - foot;
  const avail = floor - top;
  const R = Math.min(avail * (short ? 0.52 : w > h ? 0.45 : 0.4), w * 0.5, 340);
  /* the heaviest bar of the chapter has to fit, dashed plates included */
  const units = Math.max(3.1, ...sides.map((s) => s.reduce((t, d) => t + DISC[d].w, 0)));
  const gaps = 16 + Math.max(...sides.map((s) => s.length));
  const least = w * 0.2;
  const th = Math.min(R * (w > 700 ? 0.118 : 0.1), (w / 2 - least - gaps) / units);
  const g = Math.max(Math.min(w / 2 - th * units - gaps - R * 0.1, R * 1.2, w * 0.27), least);
  const title = short ? 0 : lamps ? 80 : 44;
  const num = Math.min(w * (n > 99 ? 0.505 : 0.62), avail * (short ? 0.62 : 0.44), 440);
  const numTop = top + title;
  const strap = R * 0.1;
  const lock = Math.max(top + R * 0.5 + 6, numTop + num * (short ? 0.5 : 0.82) + 14);
  const roomH = floor - lock - strap - 10;
  const pw = Math.min(g * 2 - 16, roomH * ar, ar > 1 ? g * 1.9 : 1e4);
  return { w, h, cx: w / 2, R, th, g, floor, lock, num, numTop, pw, ph: pw / ar, strap };
}

/** Where each disc sits on a sleeve, counted from the inner collar. */
function rack(side: Disc[], th: number) {
  let x = 9;
  return side.map((d) => {
    const w = Math.max(5, DISC[d].w * th);
    const at = { d, x, w };
    x += w + 1;
    return at;
  });
}

function End({ dir, phase, geo, dark }: { dir: 1 | -1; phase: Phase; geo: Geo; dark?: boolean }) {
  const discs = rack(phase.side, geo.th);
  const ghosts = rack([...phase.side, ...(phase.ghost ?? [])], geo.th).slice(phase.side.length);
  const last = [...discs, ...ghosts].at(-1);
  const end = last ? last.x + last.w : geo.th * 3.1;
  const X = (x: number, w: number) => (dir === 1 ? x : -x - w);
  const sleeve = geo.R * 0.1;
  const edge = dark ? "rgb(255 255 255 / .22)" : "rgb(15 16 19 / .28)";
  return (
    <>
      <rect x={X(0, end + geo.R * 0.14)} width={end + geo.R * 0.14} y={-sleeve / 2} height={sleeve} rx={2} fill="url(#lift-steel)" stroke="rgb(15 16 19 / .35)" />
      <rect x={X(0, 8)} width={8} y={-geo.R * 0.075} height={geo.R * 0.15} rx={2.5} fill="url(#lift-steel)" stroke="rgb(15 16 19 / .45)" />
      {discs.map(({ d, x, w }, i) => {
        const s = DISC[d], H = geo.R * s.h, px = X(x, w);
        const r = Math.min(5, w * 0.24);
        return (
          <g key={i} data-disc={i}>
            <rect x={px} y={-H / 2} width={w} height={H} rx={r} fill={s.color} stroke={d === 5 || d === 2.5 ? edge : "rgb(0 0 0 / .18)"} strokeWidth={1} />
            {w > 9 && (
              <>
                <rect x={px + w * 0.16} y={-H / 2 + 1} width={1.2} height={H - 2} fill={d === 5 ? "rgb(15 16 19 / .12)" : "rgb(255 255 255 / .3)"} />
                <rect x={px + w * 0.8} y={-H / 2 + 1} width={1.2} height={H - 2} fill="rgb(0 0 0 / .2)" />
              </>
            )}
            {w > 13 && d >= 10 && (
              <text transform={`translate(${px + w / 2} ${-H * 0.32}) rotate(${dir * 90})`} textAnchor="middle" dominantBaseline="central" fill={s.on} fontSize={w * 0.54} fontWeight={700} letterSpacing="-0.3">{d}</text>
            )}
          </g>
        );
      })}
      {ghosts.map(({ d, x, w }, i) => {
        const H = geo.R * DISC[d].h * 1.1;
        return <rect key={`g${i}`} data-ghost x={X(x + 2, w + 2)} y={-H / 2} width={w + 2} height={H} rx={3} fill="none" stroke={dark ? "#a3a7b0" : "#5e6169"} strokeWidth={1.6} strokeDasharray="4 3.5" />;
      })}
      {discs.length > 0 && !ghosts.length && (
        <rect data-clip x={X(end + 2, 7)} width={7} y={-geo.R * 0.07} height={geo.R * 0.14} rx={2} fill="#6f747d" />
      )}
    </>
  );
}

export interface StageProps {
  /** chapter index */
  i: number;
  /** false while the previous chapter still covers the stage */
  live: boolean;
  /** the lift is over: open the chapter. `from` is where the print hangs, `rolled` if the number already moved */
  onLift: (from: DOMRect | null, rolled: boolean) => void;
}

export default function LiftStage({ i, live, onLift }: StageProps) {
  const c = CHAPTERS[i], rep = REPS[i];
  const prevKg = i ? CHAPTERS[i - 1].kg : c.kg;
  const photo = c.photos[0];
  const ar = photo ? (photo.ar > 1.775 ? 0.74 : clamp(photo.ar, 0.56, 1.2)) : 0.72; // the record photo is cropped to him

  const root = useRef<HTMLDivElement>(null);
  const L = useRef<SVGGElement>(null), Rt = useRef<SVGGElement>(null);
  const shaft = useRef<SVGGElement>(null), bar = useRef<SVGGElement>(null);
  const straps = useRef<SVGPathElement>(null);
  const print = useRef<HTMLDivElement>(null), num = useRef<HTMLSpanElement>(null), numBox = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null), dust = useRef<SVGGElement>(null);
  const ring = useRef<HTMLDivElement>(null), arc = useRef<SVGCircleElement>(null);
  const foot = useRef<HTMLDivElement>(null);

  const [size, setSize] = useState<{ w: number; h: number; foot: number } | null>(null);
  const [pi, setPi] = useState(0);
  const [cue, setCue] = useState<{ text: string; big?: boolean }>({ text: rep.phases[0].cue });
  const [sign, setSign] = useState<{ load: string; note: string }>(rep.phases[0]);
  const [lamps, setLamps] = useState(0);
  const [finePointer, setFine] = useState(false);
  const phase = rep.phases[pi];
  const bench = phase.kind.startsWith("bench");

  useLayoutEffect(() => {
    const el = root.current!;
    const read = () => setSize({ w: el.clientWidth, h: el.clientHeight, foot: foot.current!.offsetHeight + parseFloat(getComputedStyle(foot.current!).bottom || "0") });
    read();
    setFine(!window.matchMedia("(pointer: coarse)").matches);
    const ro = new ResizeObserver(read);
    ro.observe(el); ro.observe(foot.current!);
    return () => ro.disconnect();
  }, []);
  const geo = useMemo(() => (size ? measure(size.w, size.h, ar, !!rep.lamps, Math.max(c.kg, prevKg), size.foot, rep.phases.map((q) => [...q.side, ...(q.ghost ?? [])])) : null), [size, ar, rep, c.kg, prevKg]);

  /* Everything the loop touches lives here, outside React. */
  const S = useRef({
    mode: "load" as "load" | "live" | "lock" | "strip" | "over",
    hold: false, auto: false, forced: false, off: false,
    P: 0, Pv: 0, H: 0, Hv: 0, eff: 0, t: 0, strain: 0, peak: 0, reps: 0, dir: 1, tilt: 0,
    rest: 0, rise: 1, b: 0, heavy: 0, v0: 1, sticky: 0, base: 0, shown: "",
  }).current;
  const timers = useRef<gsap.core.Tween[]>([]);
  const later = useCallback((s: number, f: () => void) => { timers.current.push(gsap.delayedCall(s, f)); }, []);
  const say = useCallback((text: string, big?: boolean) => setCue((q) => (q.text === text ? q : { text, big })), []);

  const finish = useCallback(() => {
    if (S.off) return;
    S.off = true; S.mode = "over";
    const r = print.current?.getBoundingClientRect();
    onLift(r && r.height > 20 && (S.P > 0.3) ? r : null, prevKg === c.kg || S.P > 0.9);
  }, [S, onLift, prevKg, c.kg]);

  useEffect(() => () => { timers.current.forEach((t) => t.kill()); timers.current = []; }, []);

  /* The next bar for this chapter, or the chapter itself. */
  const advance = useCallback(() => {
    if (pi + 1 < rep.phases.length) setPi(pi + 1);
    else finish();
  }, [pi, rep.phases.length, finish]);

  const place = useCallback((k: Geo, ph: Phase) => {
    const big = ph.side.length ? Math.max(...ph.side.map((d) => DISC[d].h)) : 0;
    const pad = k.floor - k.R * 0.6;
    S.rest = ph.kind.startsWith("bench") ? pad - 9 : k.floor - (big ? (k.R * big) / 2 : k.R * 0.075);
    S.rise = Math.max(60, S.rest - k.lock);
    S.heavy = (kgOf(ph.side) - 20) / 222.5;
    S.b = (k.R * (0.008 + 0.058 * Math.pow(S.heavy, 1.25))) / S.rise;
    const speed = (p: number) => (ph.stick ?? []).reduce((v, [at, w, d]) => v * (1 - d * Math.exp(-(((p - at) / w) ** 2))), 1);
    let sum = 0;
    for (let n = 0; n < 100; n++) sum += 0.01 / speed((n + 0.5) / 100);
    S.v0 = sum / ph.secs;
  }, [S]);

  const draw = useCallback(() => {
    if (!geo || !L.current || !Rt.current || !shaft.current) return;
    const k = geo;
    const y = (p: number) => S.rest - p * S.rise;
    const jit = S.sticky * (0.6 + S.heavy * 2.2);
    const jy = (Math.random() - 0.5) * jit, jx = (Math.random() - 0.5) * jit * 0.7;
    const lift = S.tilt * k.R * 0.5;
    const yl = Math.min(S.rest, y(S.P) - lift), yr = Math.min(S.rest, y(S.P) + lift);
    const yh = y(S.H) + jy;
    const xl = k.cx - k.g + jx, xr = k.cx + k.g + jx;
    const hx = k.g * 0.44;
    const lean = Math.atan2(yr - yl, k.g * 2);
    const hl = yh - Math.sin(lean) * hx, hr = yh + Math.sin(lean) * hx;
    /* flat between the hands, one curve out to the collar, and the sleeve carries on along its end */
    const bow = (k.g - hx) * 0.25, run = k.g - hx - bow;
    const cl = hl - Math.sin(lean) * bow, cr = hr + Math.sin(lean) * bow;
    const tl = -Math.atan2(yl - cl, run), tr = Math.atan2(yr - cr, run);
    const deg = 180 / Math.PI;
    L.current.setAttribute("transform", `translate(${xl} ${yl}) rotate(${tl * deg})`);
    Rt.current.setAttribute("transform", `translate(${xr} ${yr}) rotate(${tr * deg})`);
    const d = `M${xl} ${yl} Q${k.cx - hx - bow + jx} ${cl} ${k.cx - hx + jx} ${hl} L${k.cx + hx + jx} ${hr} Q${k.cx + hx + bow + jx} ${cr} ${xr} ${yr}`;
    const paths = shaft.current.children;
    for (const n of [0, 1, 4]) paths[n].setAttribute("d", d);
    paths[2].setAttribute("d", `M${k.cx - hx + jx} ${hl + 0.5} L${k.cx - hx * 0.3 + jx} ${hl + (hr - hl) * 0.35 + 0.5}`);
    paths[3].setAttribute("d", `M${k.cx + hx * 0.3 + jx} ${hr - (hr - hl) * 0.35 + 0.5} L${k.cx + hx + jx} ${hr + 0.5}`);
    if (print.current && straps.current) {
      const top = yh + k.strap, sx = Math.min(k.pw * 0.34, hx);
      print.current.style.transform = `translate3d(${k.cx - k.pw / 2 + jx}px, ${top}px, 0) rotate(${lean * deg * 0.6}deg)`;
      straps.current.setAttribute("d", `M${k.cx - sx} ${yh} L${k.cx - sx} ${top + 1} M${k.cx + sx} ${yh} L${k.cx + sx} ${top + 1}`);
    }
    if (num.current) {
      const p = clamp(S.P);
      let txt = String(prevKg);
      if (c.n === 13) txt = p > 0.55 ? "?" : String(c.kg);
      else if (prevKg !== c.kg) txt = String(Math.round(rep.climb ? rep.climb(p, prevKg, c.kg) : prevKg + (c.kg - prevKg) * clamp((p - 0.12) / 0.8)));
      if (txt !== S.shown) { S.shown = txt; num.current.textContent = txt; }
    }
    if (arc.current) arc.current.style.strokeDashoffset = String(100 - clamp(S.P / (phase.cap ? phase.cap / 0.92 : 1)) * 100);
  }, [geo, S, prevKg, c, rep, phase]);

  const impact = useCallback((k: number) => {
    if (!geo) return;
    thud(k); buzz(k > 0.45 ? [34, 40, 14] : 16);
    if (world.current && k > 0.25) gsap.fromTo(world.current, { y: 9 * k }, { y: 0, duration: 0.5, ease: "elastic.out(1.1,0.35)", overwrite: true });
    if (numBox.current && k > 0.25) gsap.fromTo(numBox.current, { y: -16 * k }, { y: 0, duration: 0.55, ease: "bounce.out", overwrite: true });
    if (!dust.current || bench || k < 0.2) return;
    [...dust.current.children].forEach((el, n) => {
      const side = n % 2 ? 1 : -1, a = Math.random();
      gsap.fromTo(el,
        { attr: { cx: geo.cx + side * (geo.g + geo.th * (0.5 + a * 3)), cy: geo.floor - 2, r: 3 }, opacity: 0.55 * k },
        { attr: { cx: `+=${side * (10 + Math.random() * 60) * (Math.random() > 0.3 ? 1 : -1)}`, cy: `-=${8 + Math.random() * 46 * k}`, r: 8 + Math.random() * 20 * k }, opacity: 0, duration: 0.7 + Math.random() * 0.6, ease: "power3.out", overwrite: true });
    });
  }, [geo, bench]);

  /* Set the bar down with these plates, slide them home, then hand over control. */
  useGSAP(() => {
    if (!geo) return;
    const fresh = S.base !== pi + 1;
    place(geo, phase);
    if (!fresh) { draw(); return; } // only the window changed size
    S.base = pi + 1;
    Object.assign(S, { mode: "load", auto: false, forced: false, P: 0, Pv: 0, H: 0, Hv: 0, eff: 0, strain: 0, peak: 0, reps: 0, dir: 1, tilt: 0, sticky: 0 });
    draw();
  }, { dependencies: [geo, pi, place, draw], scope: root });

  useGSAP(() => {
    if (!geo || !live) return;
    const say0 = () => { say(phase.cue); setSign({ load: phase.load, note: phase.note }); };
    say0();
    if (reduced()) { say("Tap to open the chapter"); return; }
    const ready = () => {
      S.mode = "live";
      if (phase.kind === "watch" || phase.kind === "bench-watch") later(0.55, () => { S.auto = true; });
    };
    const n = phase.side.length;
    if (!n) { gsap.from(bar.current, { y: -34, duration: 0.5, ease: "bounce.out", clearProps: "transform", onComplete: ready }); return; }
    const step = Math.min(0.13, 0.62 / n), dur = 0.5;
    [L.current, Rt.current].forEach((side, s) => {
      side?.querySelectorAll<SVGGElement>("[data-disc]").forEach((el, k) => {
        gsap.from(el, { x: (s ? 1 : -1) * geo.w * 0.6, duration: dur, delay: 0.12 + k * step, ease: "rack" });
        if (s) later(0.12 + k * step + dur * 0.36, () => clack(DISC[phase.side[k]].h));
      });
    });
    gsap.from(root.current!.querySelectorAll("[data-clip],[data-ghost]"), { opacity: 0, duration: 0.25, delay: 0.12 + n * step + 0.3 });
    later(0.12 + n * step + 0.3, ready);
  }, { dependencies: [pi, live, !!geo], scope: root });

  /* The loop. Hands (H) lead, plates (P) follow through a springy shaft. */
  useEffect(() => {
    if (!geo || !live || reduced()) return;
    const locked = () => {
      S.mode = "lock"; S.sticky = 0; S.tilt = 0;
      buzz(24); clack(0.6);
      if (rep.lamps) {
        say("Hold it");
        [1, 2, 3].forEach((n) => later(0.55 + n * 0.26, () => { setLamps(n); lightOn(); buzz(10); }));
        later(2.3, finish);
      } else later(phase.kind === "watch" ? 0.95 : bench ? 0.7 : 0.5, advance);
    };
    const giveUp = (after: number, text: string, big?: boolean) => {
      S.forced = true; S.sticky = 0;
      say(text, big);
      later(after, advance);
    };
    const strip = () => {
      S.mode = "strip";
      const n = phase.side.length;
      say("All of it gone"); 
      for (let k = n - 1, q = 0; k >= 0; k--, q++) {
        later(0.35 + q * 0.3, () => {
          root.current?.querySelectorAll("[data-clip]").forEach((e) => gsap.to(e, { opacity: 0, duration: 0.15 }));
          [L.current, Rt.current].forEach((side, s) => {
            const el = side?.querySelector(`[data-disc="${k}"]`);
            if (!el) return;
            const out = (s ? 1 : -1) * geo.th * 1.6;
            const drop = geo.floor - (S.rest - S.P * S.rise) - (geo.R * DISC[phase.side[k]].h) / 2;
            gsap.timeline()
              .to(el, { x: out, duration: 0.14, ease: "power2.in" })
              .to(el, { y: drop, x: out * 1.7, duration: 0.24, ease: "power2.in", onComplete: () => { if (s) { impact(0.42); } } })
              .to(el, { x: out * 6, opacity: 0, duration: 0.45, ease: "power2.out" });
          });
          clack(0.8);
          S.heavy = Math.max(0, (S.heavy * k) / (k + 1));
          S.b *= k / (k + 1);
          if (k === 0) {
            setSign({ load: "Empty bar", note: "One decision, for his health" });
            const next = geo.floor - geo.R * 0.075;
            const shift = (next - S.rest) / S.rise;
            S.rest = next; S.P += shift; S.H += shift;
            S.reps = 1; // plates are off: let it down to the floor
          }
        });
      }
    };
    const speed = (p: number) => (phase.stick ?? []).reduce((v, [at, w, d]) => v * (1 - d * Math.exp(-(((p - at) / w) ** 2))), 1);

    const sub = (dt: number) => {
      S.t += dt;
      if (S.strain > 0.5 && !S.hold && !S.forced && S.mode === "live" && phase.cap && phase.kind !== "strip") giveUp(1.15, `${phase.load.replace(" kg", "")} stays down`);
      const pulling = S.mode === "live" && (S.hold || S.auto) && !S.forced;
      let want = 0;
      if (pulling) {
        S.eff += (1 - S.eff) * Math.min(1, dt * 7);
        const slack = S.P <= 0 && S.H < S.b;
        const f = speed(S.P);
        want = slack ? Math.max(S.b / 0.32, 0.2) : S.v0 * f * S.eff;
        S.sticky = slack ? S.heavy * 0.35 : (1 - f) * (0.35 + S.heavy);
        if (phase.cap && !slack) {
          const u = S.P / phase.cap;
          want *= Math.max(0, 1 - u ** 6);
          if (u > 0.86) {
            S.strain += dt; S.sticky = 0.7 + S.strain * 0.5;
            if (phase.kind === "strip") { if (S.strain > 0.35) { S.sticky = 0; strip(); } }
            else if (S.strain > 1.25) giveUp(1.15, `${phase.load.replace(" kg", "")} stays down`);
            else if (S.strain > 0.15) say("It stops here");
          }
        }
        if (phase.kind === "triple") {
          if (S.dir < 0) want = -1.7;
          if (S.dir > 0 && S.P > 0.86) S.dir = -1;
          if (S.dir < 0 && S.P < 0.02) { S.dir = 1; S.reps++; impact(0.3); if (S.reps < 3) say(String(S.reps + 1), true); }
          if (S.dir > 0 && S.reps === 0 && S.P > 0.02) say("1", true);
          if (S.reps === 2 && S.dir > 0 && S.P > 0.5) { buzz([90, 40, 60]); giveUp(1.7, "Stop"); return; }
        }
        S.Hv = want; S.H += want * dt;
      } else if (S.mode === "lock") {
        S.Hv += ((1 + S.b - S.H) * 150 - S.Hv * 15) * dt; S.H += S.Hv * dt;
      } else if (S.mode === "strip") {
        const down = S.reps ? -0.55 : S.P > 0.42 ? -0.1 : 0;
        S.Hv = S.H > 0 ? down : 0; S.H = Math.max(0, S.H + S.Hv * dt);
        if (S.reps && S.H <= 0 && !S.forced) { S.forced = true; impact(0.12); later(0.95, finish); }
      } else {
        S.eff = 0;
      }

      const free = !pulling && S.mode === "live";
      if (free) {
        /* let go: the plates fall, the middle of the shaft rings after them */
        if (S.P > 0) S.Pv -= G * dt; else S.Pv = Math.max(0, S.Pv);
        S.P += S.Pv * dt;
        S.Hv += ((S.P - S.H) * W * W * 1.6 - (S.Hv - S.Pv) * 9) * dt; S.H += S.Hv * dt;
        S.sticky *= 1 - Math.min(1, dt * 20);
      } else if (S.mode !== "load") {
        const a = W * W * (S.H - S.P - S.b) - 16 * (S.Pv - S.Hv);
        if (S.P > 0 || a > 0) { S.Pv += a * dt; S.P += S.Pv * dt; }
      }
      if (S.P < 0) {
        const hit = Math.abs(S.Pv);
        S.P = 0;
        if (free && hit > 0.5) impact(clamp((hit / 4.2) * (0.35 + S.heavy * 0.8)));
        S.Pv = free && hit > 0.9 ? hit * 0.2 : 0;
        if (free && !S.forced && S.peak > 0.12) { say(S.peak > 0.7 ? "So close. Again." : "Dropped it. Again."); S.peak = 0; }
        S.strain = 0;
      }
      if (pulling) {
        if (S.peak <= 0.012 && S.P > 0.012) { buzz(12); if (phase.holding) say(phase.holding); }
        S.peak = Math.max(S.peak, S.P);
        if (!phase.cap && phase.kind !== "triple" && S.P >= 0.99) locked();
      }
      const sway = phase.sway && S.P > 0 && S.mode === "live" ? phase.sway(clamp(S.P), S.t) * Math.min(1, S.P * 12) : 0;
      S.tilt += (sway - S.tilt) * Math.min(1, dt * 12);
    };
    const tick = () => {
      const dt = Math.min(1 / 24, gsap.ticker.deltaRatio(60) / 60);
      for (let n = 0; n < 5; n++) sub(dt / 5);
      draw();
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [geo, live, phase, rep, bench, S, draw, impact, advance, finish, later, say]);

  /* Hold: thumb, mouse, space or enter. */
  useEffect(() => {
    if (!live) return;
    const up = () => {
      S.hold = false;
      if (ring.current) gsap.to(ring.current, { opacity: 0, scale: 0.7, duration: 0.25, overwrite: true });
    };
    const kd = (e: KeyboardEvent) => {
      if ((e.code !== "Space" && e.code !== "Enter") || (e.target as HTMLElement).closest?.("button,a")) return;
      e.preventDefault();
      if (e.repeat) return;
      if (reduced()) finish(); else S.hold = true;
    };
    const ku = (e: KeyboardEvent) => { if (e.code === "Space" || e.code === "Enter") S.hold = false; };
    addEventListener("pointerup", up); addEventListener("pointercancel", up); addEventListener("blur", up);
    addEventListener("keydown", kd); addEventListener("keyup", ku);
    return () => {
      S.hold = false;
      removeEventListener("pointerup", up); removeEventListener("pointercancel", up); removeEventListener("blur", up);
      removeEventListener("keydown", kd); removeEventListener("keyup", ku);
    };
  }, [live, S, finish]);
  const press = (e: React.PointerEvent) => {
    if (!live || e.button > 0) return;
    if (reduced()) return finish();
    S.hold = true;
    const b = root.current!.getBoundingClientRect();
    gsap.set(ring.current, { x: e.clientX - b.left - 70, y: e.clientY - b.top - 70 });
    gsap.fromTo(ring.current, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "rack", overwrite: true });
  };

  const dark = rep.dark;
  const kgText = c.n === 13 ? c.kg : prevKg;
  return (
    <div
      ref={root}
      data-stage={c.n}
      onPointerDown={press}
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
      className={cn("absolute inset-0 touch-none select-none overflow-hidden [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none]", dark ? "bg-ink text-tile" : "bg-chalk text-ink", live && "cursor-grab active:cursor-grabbing")}
    >
      {geo && (
        <div ref={world} className="absolute inset-0">
          <div className={cn("absolute inset-x-0 flex flex-col items-center gap-3", geo.h < 500 && "items-start pl-6")} style={{ top: geo.h < 500 ? 62 : 74 }}>
            <h2 className="h-md">{c.name}</h2>
            {rep.lamps && (
              <div className={cn("flex gap-3", geo.h < 500 && "flex-row")} role="img" aria-label={lamps === 3 ? "Three white lights: good lift" : "Three judges' lights, not lit yet"}>
                {[1, 2, 3].map((n) => (
                  <span key={n} className={cn("size-6 rounded-full transition-colors duration-150", lamps >= n ? "bg-white" : "bg-ink-3 shadow-[inset_0_0_0_1.5px_rgb(255_255_255/.2)]")} />
                ))}
              </div>
            )}
          </div>
          <div ref={numBox} className="absolute inset-x-0 flex justify-center" style={{ top: geo.numTop, height: geo.num * 0.82 }}>
            <p className="display tnum relative !leading-[.82]" style={{ fontSize: geo.num }}>
              <span ref={num}>{kgText}</span>
              <span className={cn("absolute left-full top-[.1em] pl-[max(5px,.2em)] font-semibold leading-none tracking-[-0.03em]", dark ? "text-fog" : "text-mute")} style={{ fontSize: Math.max(17, geo.num * 0.09) }}>kg</span>
            </p>
          </div>

          {/* the chapter's print comes up out of the floor with the bar */}
          <div className="absolute inset-x-0 top-0 overflow-hidden" style={{ height: bench ? geo.floor - geo.R * 0.6 : geo.floor }} aria-hidden="true">
            <div ref={print} className={cn("absolute left-0 top-0 overflow-hidden rounded-[10px] shadow-[0_10px_30px_rgb(0_0_0/.22)] will-change-transform", photo ? "bg-ink-3" : "grid place-items-center bg-tile")} style={{ width: geo.pw, height: geo.ph }}>
              {photo ? <img src={photo.src} alt="" draggable={false} className="pointer-events-none size-full object-cover" style={{ objectPosition: photo.pos }} />
                : <span className="display text-ink" style={{ fontSize: geo.pw * 0.8 }}>?</span>}
            </div>
          </div>

          <svg className="pointer-events-none absolute inset-0" width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w} ${geo.h}`} aria-hidden="true">
            <defs>
              <linearGradient id="lift-steel" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#9ca1a9" /><stop offset=".24" stopColor="#f1f2f4" /><stop offset=".5" stopColor="#c3c7ce" /><stop offset=".78" stopColor="#8b9099" /><stop offset="1" stopColor="#6f747d" />
              </linearGradient>
            </defs>
            {bench && (
              <g fill={dark ? "#25272c" : "#0f1013"}>
                <rect x={geo.cx - geo.g * 0.55} width={geo.g * 1.1} y={geo.floor - geo.R * 0.6} height={geo.R * 0.13} rx={geo.R * 0.05} />
                <rect x={geo.cx - geo.g * 0.42} width={geo.R * 0.055} y={geo.floor - geo.R * 0.5} height={geo.R * 0.5} fill="#8f949d" />
                <rect x={geo.cx + geo.g * 0.42 - geo.R * 0.055} width={geo.R * 0.055} y={geo.floor - geo.R * 0.5} height={geo.R * 0.5} fill="#8f949d" />
              </g>
            )}
            <g ref={bar}>
              <path ref={straps} fill="none" stroke={dark ? "#d7dade" : "#0f1013"} strokeWidth={Math.max(3, geo.R * 0.022)} />
              <g ref={shaft} fill="none" strokeLinejoin="round">
                <path stroke="#7c818a" strokeWidth={geo.R * 0.056} />
                <path stroke="#c6cad1" strokeWidth={geo.R * 0.036} />
                <path stroke="#7c818a" strokeWidth={geo.R * 0.036} strokeDasharray="1 2.6" opacity=".6" />
                <path stroke="#7c818a" strokeWidth={geo.R * 0.036} strokeDasharray="1 2.6" opacity=".6" />
                <path stroke="#f4f5f7" strokeWidth={Math.max(1, geo.R * 0.009)} transform={`translate(0 ${-geo.R * 0.009})`} />
              </g>
              <g key={`p${pi}`}>
                <g ref={L}><End dir={-1} phase={phase} geo={geo} dark={dark} /></g>
                <g ref={Rt}><End dir={1} phase={phase} geo={geo} dark={dark} /></g>
              </g>
            </g>
            <g ref={dust} fill={dark ? "#a3a7b0" : "#b9bdc5"}>
              {Array.from({ length: 22 }, (_, n) => <circle key={n} cx="0" cy="0" r="0" opacity="0" />)}
            </g>
          </svg>
        </div>
      )}

      {/* the platform: a module the plates stand on */}
      <div ref={foot} className={cn("absolute inset-x-[var(--edge)] bottom-[var(--edge)] flex flex-col items-center rounded-tile px-4 pb-[84px] pt-5 lg:landscape:pb-6 text-center [@media(max-height:500px)]:pt-3 [@media(max-height:500px)]:pb-[14px]", dark ? "bg-ink-2" : "bg-tile")}>
        <p className="text-[16px] tracking-[-0.015em]">
          <span className="font-semibold tnum">{sign.load}</span>{" "}
          <span className={dark ? "text-fog" : "text-mute"}>{sign.note}</span>
        </p>
        <p className={cn("h-md mt-1.5 !text-[clamp(24px,2.6vw,34px)]", cue.big && "tnum")} aria-live="polite">{cue.text}</p>
        {finePointer && (
          <p className={cn("small mt-1.5", dark ? "text-fog" : "text-mute")}>Hold the space bar, or press and hold the mouse</p>
        )}
      </div>

      <div ref={ring} className="pointer-events-none absolute left-0 top-0 size-[140px] opacity-0" aria-hidden="true">
        <svg viewBox="0 0 140 140" className="size-full -rotate-90">
          <circle cx="70" cy="70" r="62" fill="none" stroke={dark ? "rgb(255 255 255 / .16)" : "rgb(15 16 19 / .12)"} strokeWidth="7" />
          <circle ref={arc} cx="70" cy="70" r="62" fill="none" stroke={dark ? "#fff" : "#0f1013"} strokeWidth="7" strokeLinecap="round" pathLength={100} strokeDasharray="100" strokeDashoffset="100" />
        </svg>
      </div>
    </div>
  );
}
