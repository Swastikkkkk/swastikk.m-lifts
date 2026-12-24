import { useEffect, useRef, useState } from "react";
import { gsap, reduced } from "@/lib/motion";
import { PLATE } from "@/lib/plates";
import type { VizProps } from "./Viz";

const W = 440;
const x = (w: number) => 30 + w * 63.3;
const plan = (w: number) => 318 - w * 43;
const NOW = 3;
const PAST = [plan(0), plan(1) - 9, plan(2) + 8];
const REACH = 74;
const H = 392;
const END = plan(6);

/** The program re-aims itself from wherever this week actually landed. */
export function CheckinViz({ kg, play }: VizProps) {
  const [v, setV] = useState(0.72);
  const svg = useRef<SVGSVGElement>(null);
  const o = useRef({ v: 0.72 });
  const p = PLATE[kg];
  const to = (n: number, live?: boolean) => {
    gsap.killTweensOf(o.current);
    const c = Math.max(-1, Math.min(1, n));
    if (live || reduced()) {
      o.current.v = c;
      return setV(c);
    }
    gsap.to(o.current, { v: c, duration: 0.6, ease: "rack", onUpdate: () => setV(o.current.v) });
  };
  useEffect(() => {
    if (!play || reduced()) return;
    o.current.v = 0;
    setV(0);
    const t = gsap.to(o.current, { v: 0.72, duration: 0.9, ease: "rack", delay: 0.7, onUpdate: () => setV(o.current.v) });
    return () => {
      t.kill();
    };
  }, [play]);

  const y = plan(NOW) + v * REACH;
  /* Behind: ease off, then build back. Ahead: keep some of the lead. */
  const end = END + (v > 0 ? v * 20 : v * 26);
  const c1 = { x: x(4), y: y - 6 + (v > 0 ? 6 : -14) };
  const c2 = { x: x(5), y: end + 34 };
  const next = `M${x(NOW)} ${y}C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${x(6)} ${end}`;
  const at = (t: number) => {
    const m = 1 - t;
    const f = (a: number, b: number, c: number, d: number) => m ** 3 * a + 3 * m * m * t * b + 3 * m * t * t * c + t ** 3 * d;
    return [f(x(NOW), c1.x, c2.x, x(6)), f(y, c1.y, c2.y, end)] as const;
  };
  const drag = (e: React.PointerEvent) => {
    const r = svg.current!.getBoundingClientRect();
    const k = Math.min(r.width / W, r.height / H);
    const top = r.top + (r.height - H * k) / 2;
    to(((e.clientY - top) / k - plan(NOW)) / REACH, true);
  };
  const word = v > 0.15 ? "Behind the plan" : v < -0.15 ? "Ahead of the plan" : "On the plan";

  return (
    <div className="flex h-full flex-col gap-3 p-4 sm:p-6">
      <div className="flex items-end justify-between gap-4">
        <p className="h-md">{word}</p>
        <p className="small max-w-[19ch] text-right text-mute">Drag this week. The program moves with it.</p>
      </div>
      <div className="relative min-h-0 flex-1">
        <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full overflow-visible select-none">
          {Array.from({ length: 7 }, (_, w) => (
            <path key={w} d={`M${x(w)} 20V346`} stroke="rgb(15 16 19 / .1)" strokeWidth={w === NOW ? 0 : 1.5} />
          ))}
          <rect x={x(NOW) - 27} y="20" width="54" height="326" rx="16" fill="var(--color-tile)" />
          <path d={`M${x(0)} ${plan(0)}L${x(6)} ${plan(6)}`} stroke="#8b8f98" strokeWidth="2.6" strokeDasharray="1 8" strokeLinecap="round" />
          <path d={`M${x(0)} ${PAST[0]}L${x(1)} ${PAST[1]}L${x(2)} ${PAST[2]}L${x(NOW)} ${y}`} fill="none" stroke="var(--color-ink)" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
          <path d={next} fill="none" stroke="var(--color-ink)" strokeWidth="5" strokeLinecap="round" strokeDasharray="13 11" />
          {PAST.map((py, w) => (
            <circle key={w} cx={x(w)} cy={py} r="8" fill="var(--color-ink)" />
          ))}
          {[0.34, 0.67, 1].map((t) => {
            const [cx, cy] = at(t);
            return <circle key={t} cx={cx} cy={cy} r="8" fill="var(--color-tile-2)" stroke="var(--color-ink)" strokeWidth="4" />;
          })}
          <g
            role="slider"
            tabIndex={0}
            aria-label="This week's result"
            aria-orientation="vertical"
            aria-valuemin={-10}
            aria-valuemax={10}
            aria-valuenow={Math.round(-v * 10)}
            aria-valuetext={word}
            transform={`translate(${x(NOW)} ${y})`}
            className="cursor-grab touch-none outline-none active:cursor-grabbing [&:focus-visible_[data-focus]]:opacity-100"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drag(e);
            }}
            onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && drag(e)}
            onKeyDown={(e) => {
              const d = { ArrowUp: -0.25, ArrowRight: -0.25, ArrowDown: 0.25, ArrowLeft: 0.25 }[e.key];
              if (d) {
                e.preventDefault();
                e.stopPropagation();
                to(o.current.v + d);
              }
            }}
          >
            <circle r="34" fill="transparent" />
            <circle data-focus r="30" fill="none" stroke="var(--color-p20)" strokeWidth="2.5" opacity="0" />
            <circle r="24" fill={p.color} stroke={kg === 5 ? "rgb(15 16 19 / .35)" : "rgb(0 0 0 / .2)"} />
            <circle r="20.5" fill="none" stroke={kg === 5 ? "rgb(15 16 19 / .16)" : "rgb(255 255 255 / .32)"} strokeWidth="1.2" />
            <circle r="8" fill="#c9ccd2" />
            <circle r="3" fill="var(--color-ink)" />
          </g>
          <g fontSize="14.5" fontWeight="500" letterSpacing="-.2" fill="var(--color-mute)" textAnchor="middle">
            <text x={x(1)} y="376">Weeks done</text>
            <text x={x(NOW)} y="376" fill="var(--color-ink)" fontWeight="600">This week</text>
            <text x={x(5)} y="376">Weeks to come</text>
          </g>
        </svg>
      </div>
    </div>
  );
}
