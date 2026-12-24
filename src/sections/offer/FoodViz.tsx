import { useEffect, useRef, useState, type ReactNode } from "react";
import { FiMinus, FiPlus } from "react-icons/fi";
import { gsap, reduced } from "@/lib/motion";
import { PLATE } from "@/lib/plates";
import { cn } from "@/lib/utils";
import type { VizProps } from "./Viz";

const STEEL = "#b7bbc3";
const g = (a: number, r: number) => [+(Math.cos(a) * r).toFixed(1), +(Math.sin(a) * r).toFixed(1)] as const;
/* Golden-angle scatter: looks hand-tossed, renders the same everywhere. */
const scatter = (n: number, R: number) => Array.from({ length: n }, (_, i) => ({ p: g(i * 2.39996, R * Math.sqrt((i + 0.6) / n)), rot: (i * 67) % 180 }));

const Bowl = ({ fill, children }: { fill: string; children?: ReactNode }) => (
  <>
    <circle r="50" fill={STEEL} />
    <circle r="47" fill="#e7e9ec" />
    <circle r="41" fill={fill} />
    {children}
  </>
);
/* Each part is drawn inside a circle of radius 50. */
const PARTS: { id: string; name: string; art: ReactNode }[] = [
  {
    id: "roti",
    name: "Roti",
    art: (
      <>
        <circle cx="4" cy="5" r="45" fill="#cfd2d8" />
        <circle cx="-2" cy="-3" r="45" fill="#dfe1e5" stroke="#c3c7ce" strokeWidth="1.5" />
        {scatter(11, 34).map(({ p, rot }, i) => (
          <ellipse key={i} cx={p[0] - 2} cy={p[1] - 3} rx={3 + (i % 4) * 1.5} ry={2 + (i % 3)} fill={i % 3 ? "#a3a7b0" : "#5e6169"} transform={`rotate(${rot} ${p[0]} ${p[1]})`} />
        ))}
      </>
    ),
  },
  {
    id: "dal",
    name: "Dal",
    art: (
      <Bowl fill="#8b8f98">
        <path d="M-28 -14A32 32 0 0 1 -6 -31" fill="none" stroke="#c9ccd2" strokeWidth="4" strokeLinecap="round" />
        {scatter(15, 30).map(({ p }, i) => (
          <circle key={i} cx={p[0]} cy={p[1]} r={i % 4 ? 1.8 : 3} fill={i % 4 ? "#0f1013" : "#dfe1e5"} />
        ))}
      </Bowl>
    ),
  },
  {
    id: "rice",
    name: "Rice",
    art: (
      <Bowl fill="#ffffff">
        {scatter(64, 38).map(({ p, rot }, i) => (
          <rect key={i} x="-3.6" y="-1.2" width="7.2" height="2.4" rx="1.2" fill={i % 3 ? "#d3d6db" : "#b7bbc3"} transform={`translate(${p[0]} ${p[1]}) rotate(${rot})`} />
        ))}
      </Bowl>
    ),
  },
  {
    id: "sabzi",
    name: "Sabzi",
    art: (
      <Bowl fill="#3a3d44">
        {scatter(17, 32).map(({ p, rot }, i) => (
          <rect key={i} x="-6" y="-5" width={i % 3 ? 12 : 9} height={i % 2 ? 9 : 11} rx="3" fill={["#0f1013", "#a3a7b0", "#dfe1e5", "#5e6169"][i % 4]} transform={`translate(${p[0]} ${p[1]}) rotate(${rot})`} />
        ))}
      </Bowl>
    ),
  },
  {
    id: "curd",
    name: "Curd",
    art: (
      <Bowl fill="#ffffff">
        <path d="M0 0c4-3 9 1 8 7-2 9-15 10-21 2-8-12 2-27 17-26 19 1 28 20 20 36" fill="none" stroke="#cfd2d8" strokeWidth="5" strokeLinecap="round" />
      </Bowl>
    ),
  },
  {
    id: "salad",
    name: "Salad",
    art: (
      <>
        {[
          [-18, -20, 25],
          [20, -14, 24],
          [2, 20, 26],
        ].map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <circle r={r} fill="#5e6169" />
            <circle r={r - 3} fill="#f1f2f4" />
            {Array.from({ length: 6 }, (_, k) => {
              const [a, b] = g((k * Math.PI) / 3 + i, r * 0.45);
              return <ellipse key={k} cx={a} cy={b} rx="3.4" ry="1.7" fill="#b7bbc3" transform={`rotate(${k * 60 + i * 57.3} ${a} ${b})`} />;
            })}
          </g>
        ))}
        <circle cx="-26" cy="20" r="14" fill="none" stroke="#a3a7b0" strokeWidth="3.4" />
        <circle cx="-26" cy="20" r="8" fill="none" stroke="#a3a7b0" strokeWidth="2.4" />
      </>
    ),
  },
];
const Q = 77;
/** n portions packed around the hub; fewer portions, bigger portions. */
function place(slot: number, n: number) {
  const s = Math.sin(Math.PI / n);
  const r = (Q * s) / (1 + s);
  const a = -Math.PI / 2 + (slot * 2 * Math.PI) / n;
  return { x: 100 + Math.cos(a) * (Q - r), y: 100 + Math.sin(a) * (Q - r), scale: (r * 0.93) / 50 };
}
const at = ({ x, y, scale }: { x: number; y: number; scale: number }) => `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale.toFixed(4)})`;
const START = PARTS.map((_, i) => ({ ...place(i, PARTS.length), a: 0 }));

/** A thali that happens to be a plate. Take a part off and the rest fills the space. */
export function FoodViz({ kg, play }: VizProps) {
  const [off, setOff] = useState<string[]>([]);
  const svg = useRef<SVGSVGElement>(null);
  const live = useRef(START.map((s) => ({ ...s, y: s.y })));
  const p = PLATE[kg];

  const draw = () => {
    svg.current?.querySelectorAll<SVGGElement>("[data-part]").forEach((el, i) => el.setAttribute("transform", at(live.current[i])));
  };
  const settle = (gone: string[], from?: boolean) => {
    const left = PARTS.filter((x) => !gone.includes(x.id));
    PARTS.forEach((part, i) => {
      const s = left.indexOf(part);
      const a = Math.atan2(live.current[i].y - 100, live.current[i].x - 100);
      const to = s < 0 ? { x: 100 + Math.cos(a) * 170, y: 100 + Math.sin(a) * 170, scale: live.current[i].scale } : place(s, left.length);
      if (reduced()) {
        Object.assign(live.current[i], to);
        return draw();
      }
      gsap.to(live.current[i], { ...to, duration: s < 0 ? 0.45 : 0.7, ease: s < 0 ? "power2.in" : "rack", delay: from ? 0.2 + i * 0.07 : s < 0 ? 0 : 0.08, onUpdate: draw, overwrite: true });
    });
  };
  const toggle = (id: string) => {
    const gone = off.includes(id) ? off.filter((x) => x !== id) : [...off, id];
    if (PARTS.length - gone.length < 3) return;
    setOff(gone);
    settle(gone);
  };
  useEffect(() => {
    if (!play || reduced()) return;
    live.current.forEach((o) => {
      const a = Math.atan2(o.y - 100, o.x - 100);
      o.x = 100 + Math.cos(a) * 170;
      o.y = 100 + Math.sin(a) * 170;
    });
    draw();
    settle(off, true);
    const all = live.current;
    return () => gsap.killTweensOf(all);
  }, [play]);

  const light = kg === 5;
  return (
    <div className="flex h-full flex-col gap-3 p-4 sm:p-6">
      <div className="relative min-h-0 flex-1">
        <svg ref={svg} viewBox="0 0 200 200" className="absolute inset-0 size-full overflow-visible" role="img" aria-label="A thali seen from above, split into its parts.">
          <circle cx="100" cy="100" r="99" fill={p.color} stroke={light ? "rgb(15 16 19 / .3)" : "rgb(0 0 0 / .18)"} strokeWidth="1" />
          <circle cx="100" cy="100" r="92" fill="none" stroke={light ? "rgb(15 16 19 / .16)" : "rgb(255 255 255 / .3)"} strokeWidth="1.2" />
          <circle cx="100" cy="100" r="85" fill="#c9ccd2" />
          <circle cx="100" cy="100" r="82" fill="#dfe1e5" />
          <circle cx="100" cy="100" r="13" fill="#c9ccd2" />
          <circle cx="100" cy="100" r="5.5" fill="var(--color-ink)" />
          {PARTS.map((x, i) => (
            <g key={x.id} data-part transform={at(START[i])}>
              {x.art}
            </g>
          ))}
        </svg>
      </div>
      <div>
        <p className="small pb-2.5 text-mute">Take off what you won't eat.</p>
        <div className="grid grid-cols-3 gap-1.5">
          {PARTS.map((x) => {
            const gone = off.includes(x.id);
            const Icon = gone ? FiPlus : FiMinus;
            return (
              <button
                key={x.id}
                type="button"
                aria-pressed={!gone}
                aria-disabled={!gone && PARTS.length - off.length <= 3}
                onClick={() => toggle(x.id)}
                className={cn(
                  "flex h-11 items-center justify-between rounded-[12px] px-3.5 text-[15px] font-medium transition-colors aria-disabled:opacity-60",
                  gone ? "bg-ink/[.045] text-mute line-through decoration-1 hover:bg-ink/[.08]" : "bg-tile hover:bg-chalk"
                )}
              >
                {x.name}
                <Icon className="size-4 text-mute" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
