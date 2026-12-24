import { useImperativeHandle, useRef, type Ref } from "react";
import { cn } from "@/lib/utils";
import { halfShaft, pose, slabs, type Geo } from "./geometry";

export interface LiftHandle {
  /** bend and lift are 0..1 */
  set: (bend: number, lift: number) => void;
  lamps: () => SVGCircleElement[];
  fit: () => void;
}
/* tallest ink in "Swastik" per 1px of type: the dot of the i in Poppins 700 */
const CAP = 0.79;
const LETTERS = 7;

export function Lift({ geo: g, stretch = 1, className, ref }: { geo: Geo; /** how much taller than drawn the word may be pulled */ stretch?: number; className?: string; ref: Ref<LiftHandle> }) {
  const svg = useRef<SVGSVGElement>(null);
  const word = useRef<SVGTextElement>(null);
  const wordBox = useRef<SVGGElement>(null);
  const m = useRef({ sx: 1, sy: 1, cap: g.fontSize * CAP, max: g.fontSize * CAP + g.hang, bend: 0.3, lift: 1 });

  const draw = () => {
    const el = svg.current;
    const { bend, lift, max, sx, sy } = m.current;
    if (!el) return;
    const p = pose(g, bend, lift * max);
    el.querySelectorAll("[data-shaft]").forEach((n) => n.setAttribute("d", p.shaft));
    el.querySelector("[data-left]")?.setAttribute("transform", p.left);
    el.querySelector("[data-right]")?.setAttribute("transform", p.right);
    /* the word hangs from the bar, so its middle letters lead the way the bar's middle does */
    const whip = (Math.max(0, bend - 0.3) * g.bend) / sy;
    let was = 0;
    const dy = Array.from({ length: LETTERS }, (_, i) => {
      const t = (i / (LETTERS - 1)) * 2 - 1;
      const at = -whip * (1 - t * t);
      const d = at - was;
      was = at;
      return d.toFixed(2);
    });
    word.current?.setAttribute("dy", dy.join(" "));
    wordBox.current?.setAttribute("transform", `translate(${g.W / 2} ${((1 - lift) * max).toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)})`);
  };

  const fit = () => {
    const el = svg.current;
    const text = word.current;
    if (!el || !text) return;
    const { width, height } = el.getBoundingClientRect();
    if (!width) return;
    const tall = (g.W * height) / width;
    text.removeAttribute("dy");
    const sx = g.wordW / text.getComputedTextLength();
    const cap = g.fontSize * CAP * sx;
    const room = tall - g.H - g.hang - 6;
    const sy = Math.min(stretch, Math.max(1, room / cap));
    Object.assign(m.current, { sx, sy: sx * sy, cap: cap * sy, max: cap * sy + g.hang });
    const top = g.H + m.current.max + 4;
    el.setAttribute("viewBox", `0 ${-top} ${g.W} ${top}`);
    /* a tall phone has air above the plates: the lamps move up there and grow into it */
    const air = tall - top;
    const big = stretch > 1 && air > g.lamp.r * 5 ? Math.min(2.1, air / (g.lamp.r * 3.4)) : 0;
    const y = big ? -(top + air * 0.42) : -(m.current.max + g.H / 2 + g.lamp.up);
    el.querySelector("[data-lamps]")?.setAttribute("transform", `translate(${g.W / 2} ${y}) scale(${big || 1})`);
    draw();
  };

  useImperativeHandle(ref, () => ({
    set: (bend, lift) => {
      m.current.bend = bend;
      m.current.lift = lift;
      draw();
    },
    lamps: () => Array.from(svg.current?.querySelectorAll<SVGCircleElement>("[data-lamp]") ?? []),
    fit,
  }));

  const max = g.fontSize * CAP + g.hang;
  const top = g.H + max + 4;
  const p = pose(g, 0.3, max);
  const hw = halfShaft(g);
  const side = slabs(g);
  const end = side[side.length - 1];
  const stack = (
    <>
      <rect x={-1} y={-g.steel * 0.86} width={end.x + end.w + g.stub} height={g.steel * 1.72} rx={2} fill="#b7bbc3" />
      <rect x={end.x + end.w} y={-g.steel * 0.86} width={g.stub - 1} height={g.steel * 0.5} rx={1.5} fill="#d5d8dd" />
      <rect x={0} y={-g.steel * 1.9} width={g.collar} height={g.steel * 3.8} rx={3} fill="#8f939c" />
      {side.map((s, i) => (
        <g key={i}>
          <rect x={s.x} y={-s.h / 2} width={s.w} height={s.h} rx={Math.min(s.w * 0.2, g.H * 0.034)} fill={s.color} stroke={s.kg === 2.5 ? "rgb(255 255 255 / .3)" : "none"} strokeWidth={g.H * 0.006} />
          {/* the machined lip either side of a calibrated plate */}
          <rect x={s.x + s.w * 0.14} y={-s.h / 2 + g.H * 0.012} width={Math.max(0.6, s.w * 0.05)} height={s.h - g.H * 0.024} fill={s.kg === 5 ? "#0f1013" : "#fff"} opacity={s.kg === 5 ? 0.14 : 0.24} />
          <rect x={s.x + s.w * 0.82} y={-s.h / 2 + g.H * 0.012} width={Math.max(0.6, s.w * 0.05)} height={s.h - g.H * 0.024} fill="#000" opacity={0.22} />
        </g>
      ))}
    </>
  );

  return (
    <svg ref={svg} viewBox={`0 ${-top} ${g.W} ${top}`} preserveAspectRatio="xMidYMax meet" className={cn("absolute inset-0 h-full w-full overflow-visible [clip-path:inset(-400px_-40px_0_-40px)]", className)} aria-hidden="true">
      <g ref={wordBox} transform={`translate(${g.W / 2} 0)`}>
        <text ref={word} textAnchor="middle" fill="#fff" fontSize={g.fontSize} fontWeight={700} letterSpacing={-0.045 * g.fontSize} style={{ fontKerning: "normal" }}>
          Swastik
        </text>
      </g>
      <path data-shaft="" d={p.shaft} fill="none" stroke="#b7bbc3" strokeWidth={g.steel} />
      {/* knurl, smooth in the middle, with the two ring marks */}
      <path data-shaft="" d={p.shaft} fill="none" stroke="#7d818a" strokeWidth={g.steel * 0.72} strokeDasharray={`${g.steel * 0.11} ${g.steel * 0.17}`} />
      <path data-shaft="" d={p.shaft} fill="none" stroke="#b7bbc3" strokeWidth={g.steel} pathLength={100} strokeDasharray="0 43 14 43" />
      <path data-shaft="" d={p.shaft} fill="none" stroke="#e7e9ec" strokeWidth={g.steel} pathLength={100} strokeDasharray={`0 20 ${120 / hw} ${60 - 120 / hw} ${120 / hw} 100`} />
      <g data-left="" transform={p.left}>{stack}</g>
      <g data-right="" transform={p.right}>{stack}</g>
      <g data-lamps="" transform={`translate(${g.W / 2} ${-(max + g.H / 2 + g.lamp.up)})`}>
        {[-1, 0, 1].map((n) => (
          <g key={n} transform={`translate(${n * (g.lamp.r * 2 + g.lamp.gap)} 0)`}>
            <circle r={g.lamp.r - g.H * 0.004} fill="#191a1e" stroke="rgb(255 255 255 / .26)" strokeWidth={g.H * 0.008} />
            <circle data-lamp="" r={g.lamp.r} fill="#fff" />
          </g>
        ))}
      </g>
    </svg>
  );
}
