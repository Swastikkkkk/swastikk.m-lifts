import { useEffect, useImperativeHandle, useLayoutEffect, useRef, type Ref } from "react";
import { PLATE, type Kg } from "@/lib/plates";
import { gsap, reduced, useGSAP } from "@/lib/motion";
import { EdgePlate, Sleeve } from "../load/Barbell";

/* Three real bars. Together they are the total; pick one and it comes forward, and from there
   the next lift is made the way you would make it: keep the plates both share, swap the rest. */
export type View = "total" | "squat" | "bench" | "deadlift";
export type Lift = Exclude<View, "total">;
export const LIFTS: { id: Lift; name: string; kg: number; side: Kg[] }[] = [
  { id: "squat", name: "Squat", kg: 180, side: [25, 25, 25, 5] },
  { id: "bench", name: "Bench", kg: 110, side: [25, 20] },
  { id: "deadlift", name: "Deadlift", kg: 230, side: [25, 25, 25, 20, 10] },
];

/* One bar drawn in units where a 25 is 100 high. */
const T25 = 9.6;
const TH = 5.4;
const GAP = 0.45;
const START = 1.4;
const width = (kg: Kg) => T25 * Math.max(PLATE[kg].w, 0.66);
const seats = (side: Kg[]) => {
  let x = START;
  return side.map((kg) => {
    const at = { kg, x, w: width(kg), r: 50 * PLATE[kg].h };
    x += at.w + GAP;
    return at;
  });
};
const LS = START + LIFTS[2].side.reduce<number>((n, kg) => n + width(kg) + GAP, 0) + 9;
const SIZE = { t25: T25, th: TH, flange: 4.2, Ls: LS };

interface Pose { xs: number; L: number; cy: number; D: number; a: number; tag: number }
interface Box { W: number; H: number }

/** Where bar `i` sits when all three are out, and where any bar sits when it is picked. */
const rowPose = ({ W, H }: Box, i: number): Pose => {
  const D = Math.min((H / 3) * 0.9, W * 0.27);
  const xs = W - (LS * D) / 100;
  return { xs, L: xs - W / 2, cy: (H * (i + 0.5)) / 3, D, a: 1, tag: 1 };
};
const bigPose = ({ W, H }: Box): Pose => {
  const crop = W < 520;
  const D = Math.min(H * 0.9, crop ? W * 0.98 : W * 0.48);
  const xs = W - (LS * D) / 100 - (crop ? 0 : W * 0.01);
  return { xs, L: crop ? D * 1.25 : xs - W / 2, cy: H / 2, D, a: 1, tag: 0 };
};

const r2 = (v: number) => Math.round(v * 100) / 100;
const curve = (p: Pose, d: number) => {
  /* Bent through the middle: ends d below the centre. */
  const x0 = p.xs - 2 * p.L;
  const y = p.cy + d * 0.4;
  return `M${r2(x0)} ${r2(y)}Q${r2(p.xs - p.L)} ${r2(y - 2 * d)} ${r2(p.xs)} ${r2(y)}`;
};
const FIRST: Box = { W: 820, H: 600 };

export interface RackHandle { show: (v: View) => void; rack: (onBar: (i: number) => void) => void; strip: () => void }

export function Rack({ ref, onPick, className }: { ref: Ref<RackHandle>; onPick: (v: Lift) => void; className?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const box = useRef<Box>(FIRST);
  const view = useRef<View>("total");
  const tl = useRef<gsap.core.Timeline | null>(null);
  const bars = useRef(LIFTS.map((l, i) => ({ ...rowPose(FIRST, i), out: l.side.map(() => ({ x: 0 })) })));
  const parts = useRef<{ g: SVGGElement; path: SVGPathElement[]; side: SVGGElement[]; plates: SVGGElement[][]; stamps: SVGGElement[]; tag: SVGGElement; txt: SVGTextElement[]; hit: SVGRectElement }[]>([]);

  const { contextSafe } = useGSAP({ scope: svg });

  const render = () => {
    bars.current.forEach((b, i) => {
      const el = parts.current[i];
      if (!el) return;
      const on = b.a > 0.002;
      el.g.style.visibility = on ? "visible" : "hidden";
      if (!on) return;
      const s = b.D / 100;
      const far = reach(b, box.current);
      const load = LIFTS[i].side.reduce((n, kg, j) => n + kg * (1 - Math.min(1, Math.abs(b.out[j].x) / far)), 0);
      const d = b.L * 0.022 * (load / 105);
      const deg = (Math.atan((2 * d) / b.L) * 180) / Math.PI;
      const y = b.cy + d * 0.4;
      const th = TH * s;
      el.g.style.opacity = String(r2(b.a));
      const path = curve(b, d);
      const w = [th, th * 0.3, th * 0.16];
      const dy = [0, th * 0.33, -th * 0.24];
      el.path.forEach((p, n) => {
        p.setAttribute("d", path);
        p.setAttribute("stroke-width", String(r2(w[n])));
        p.setAttribute("transform", `translate(0 ${r2(dy[n])})`);
      });
      el.side[0].setAttribute("transform", `translate(${r2(b.xs - 2 * b.L)} ${r2(y)}) scale(${-s} ${s}) rotate(${r2(deg)})`);
      el.side[1].setAttribute("transform", `translate(${r2(b.xs)} ${r2(y)}) scale(${s}) rotate(${r2(deg)})`);
      SEATS[i].forEach((seat, j) => {
        const t = `translate(${r2(seat.x + b.out[j].x)} 0)`;
        /* solid well before the sleeve, gone before the edge of the picture */
        const seen = String(r2(Math.min(1, Math.max(0, (far - b.out[j].x) / (far * 0.4)))));
        for (const s of el.plates) {
          s[j].setAttribute("transform", t);
          s[j].style.opacity = seen;
        }
      });
      el.stamps.forEach((n) => (n.style.opacity = String(b.D > 150 ? 1 : 0)));
      const fs = Math.min(b.D * 0.27, 54);
      const inset = 9 * s;
      el.tag.style.opacity = String(r2(b.tag));
      el.txt[0].setAttribute("x", String(r2(b.xs - 2 * b.L + inset)));
      el.txt[1].setAttribute("x", String(r2(b.xs - inset)));
      el.txt.forEach((n) => {
        n.setAttribute("y", String(r2(b.cy - d - th * 0.5 - fs * 0.34)));
        n.setAttribute("font-size", String(r2(fs)));
      });
      el.hit.setAttribute("y", String(r2(b.cy - box.current.H / 6)));
      el.hit.setAttribute("height", String(r2(box.current.H / 3)));
      el.hit.setAttribute("width", String(box.current.W));
      el.hit.style.pointerEvents = view.current === "total" ? "auto" : "none";
    });
  };

  const park = () => {
    bars.current.forEach((b, i) => {
      const pick = view.current === LIFTS[i].id;
      Object.assign(b, view.current === "total" ? rowPose(box.current, i) : { ...bigPose(box.current), a: pick ? 1 : 0 });
      b.out.forEach((o) => (o.x = 0));
    });
  };

  useIso(() => {
    const el = svg.current!;
    parts.current = [...el.querySelectorAll<SVGGElement>("[data-bar]")].map((g) => {
      const side = [...g.querySelectorAll<SVGGElement>("[data-side]")];
      return {
        g, side,
        path: [...g.querySelectorAll<SVGPathElement>("[data-shaft]")],
        plates: side.map((s) => [...s.querySelectorAll<SVGGElement>("[data-plate]")]),
        stamps: [...g.querySelectorAll<SVGGElement>("[data-stamp]")],
        tag: g.querySelector<SVGGElement>("[data-tag]")!,
        txt: [...g.querySelectorAll<SVGTextElement>("[data-tag] text")],
        hit: g.querySelector<SVGRectElement>("[data-hit]")!,
      };
    });
    const measure = () => {
      const W = el.clientWidth;
      const H = el.clientHeight;
      if (!W || !H || (W === box.current.W && H === box.current.H)) return;
      const waiting = !tl.current && bars.current.some((b) => b.out[0].x > 0);
      box.current = { W, H };
      el.setAttribute("viewBox", `0 0 ${W} ${H}`);
      tl.current?.progress(1).kill();
      park();
      if (waiting) strip();
      render();
    };
    measure();
    render();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const strip = () => {
    bars.current.forEach((b) => b.out.forEach((o) => (o.x = reach(b, box.current))));
    render();
  };

  /** Slide plates `from`.. of bar i home, each one knocking the stack when it lands. */
  const load = (t: gsap.core.Timeline, i: number, from: number, at: number, step = 0.13) => {
    const b = bars.current[i];
    for (let j = from; j < b.out.length; j++) {
      const s = at + (j - from) * step;
      t.to(b.out[j], { x: 0, duration: 0.36, ease: "power2.in" }, s);
      const hit = b.out.slice(0, j + 1);
      t.to(hit, { x: 1.1, duration: 0.05, ease: "power2.out", stagger: { each: 0.008, from: "end" } }, s + 0.361)
        .to(hit, { x: 0, duration: 0.07, ease: "power1.in" }, s + 0.43);
    }
    return at + (b.out.length - from - 1) * step + 0.36;
  };

  useImperativeHandle(ref, () => ({
    strip,
    rack: contextSafe((onBar: (i: number) => void) => {
      tl.current?.progress(1).kill();
      strip();
      const t = (tl.current = gsap.timeline({ onUpdate: render, onComplete: render }));
      let at = 0.1;
      LIFTS.forEach((_, i) => {
        const end = load(t, i, 0, at, 0.12);
        t.call(() => onBar(i), [], end - 0.2);
        at = end - 0.12;
      });
    }),
    show: contextSafe((v: View) => {
      if (v === view.current) return;
      tl.current?.progress(1).kill();
      const was = view.current;
      park();
      view.current = v;
      if (reduced()) {
        park();
        render();
        return;
      }
      const t = (tl.current = gsap.timeline({ onUpdate: render, onComplete: render }));
      const all = bars.current;
      const big = bigPose(box.current);
      const idx = (x: View) => LIFTS.findIndex((l) => l.id === x);
      if (was === "total") {
        const k = idx(v);
        all.forEach((b, i) => {
          if (i === k) {
            const { tag, ...pose } = big;
            t.to(b, { ...pose, duration: 0.8, ease: "expo.inOut" }, 0).to(b, { tag, duration: 0.22, ease: "power1.out" }, 0);
          }
          else t.to(b, { cy: b.cy + (i < k ? -1 : 1) * box.current.H * 0.5, a: 0, duration: 0.4, ease: "power2.in" }, 0);
        });
        t.to(all[k].out, { x: 1.3, duration: 0.07, stagger: 0.03, ease: "power2.out" }, 0.66).to(all[k].out, { x: 0, duration: 0.09, stagger: 0.03, ease: "power1.in" }, 0.75);
      } else if (v === "total") {
        const k = idx(was);
        all.forEach((b, i) => {
          const row = rowPose(box.current, i);
          if (i !== k) Object.assign(b, row, { cy: row.cy + (i < k ? -1 : 1) * box.current.H * 0.5, a: 0 });
          t.to(b, { ...row, duration: i === k ? 0.75 : 0.6, ease: i === k ? "expo.inOut" : "expo.out" }, i === k ? 0 : 0.32);
        });
      } else {
        const a = idx(was);
        const b = idx(v);
        const A = LIFTS[a].side;
        const B = LIFTS[b].side;
        let same = 0;
        while (same < A.length && A[same] === B[same]) same++;
        const far = reach(big, box.current);
        const off = all[a].out.slice(same).reverse();
        if (off.length) t.to(off, { x: far, duration: 0.34, ease: "power2.in", stagger: 0.07 }, 0);
        const swap = off.length ? 0.34 + (off.length - 1) * 0.07 : 0;
        t.call(() => {
          Object.assign(all[b], big);
          all[b].out.forEach((o, j) => (o.x = j < same ? 0 : far));
          all[a].a = 0;
        }, [], swap + 0.001);
        load(t, b, same, swap + 0.01);
      }
    }),
  }));

  return (
    <svg ref={svg} viewBox={`0 0 ${FIRST.W} ${FIRST.H}`} className={className} aria-hidden="true">
      {LIFTS.map((l, i) => {
        const p = rowPose(FIRST, i);
        const s = p.D / 100;
        const th = TH * s;
        return (
          <g key={l.id} data-bar={l.id}>
            <g fill="none">
              <path data-shaft d={curve(p, 0)} stroke="#c3c7ce" strokeWidth={th} />
              <path data-shaft d={curve(p, 0)} stroke="#8d929b" strokeWidth={th * 0.3} transform={`translate(0 ${th * 0.33})`} />
              <path data-shaft d={curve(p, 0)} stroke="#eff0f3" strokeWidth={th * 0.16} transform={`translate(0 ${-th * 0.24})`} />
            </g>
            {[0, 1].map((n) => (
              <g key={n} data-side transform={`translate(${n ? p.xs : p.xs - 2 * p.L} ${p.cy}) scale(${n ? s : -s} ${s})`}>
                <Sleeve {...SIZE} />
                {SEATS[i].map((seat, j) => (
                  <g key={j} data-plate transform={`translate(${seat.x} 0)`}>
                    <EdgePlate kg={seat.kg} w={seat.w} r={seat.r} th={TH} gap={GAP} flip={!n} />
                  </g>
                ))}
              </g>
            ))}
            <g data-tag fill="#fff" fontWeight={600} letterSpacing="-.04em">
              <text x={p.xs - 2 * p.L + 9 * s} y={p.cy - th * 1.4} fontSize={48}>{l.name}</text>
              <text x={p.xs - 9 * s} y={p.cy - th * 1.4} fontSize={48} textAnchor="end">{l.kg}</text>
            </g>
            <rect data-hit x={0} y={(i * FIRST.H) / 3} width={FIRST.W} height={FIRST.H / 3} fill="transparent" className="cursor-pointer" onClick={() => onPick(l.id)} />
          </g>
        );
      })}
    </svg>
  );
}
const SEATS = LIFTS.map((l) => seats(l.side));
/** How far out, in bar units, a plate has to be to have left the picture. */
const reach = (p: Pose, b: Box) => ((b.W - p.xs) / p.D) * 100 + T25 * 3;
const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;
