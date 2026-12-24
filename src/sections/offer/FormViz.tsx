import { useEffect, useRef, useState } from "react";
import { Slider } from "radix-ui";
import { FiPause, FiPlay } from "react-icons/fi";
import { gsap, reduced } from "@/lib/motion";
import { PLATE } from "@/lib/plates";
import type { VizProps } from "./Viz";

/* A side-on deadlift solved from the bar: arms hang from the shoulder to the bar,
   the torso angle sets the hip, two-bone IK finds the knee. Units are centimetres. */
const S = 1.62;
const GX = 214;
const GY = 306;
const LEG = 43;
const TORSO = 52;
const ARM = 64;
const X = (x: number) => +(GX + x * S).toFixed(1);
const Y = (y: number) => +(GY - y * S).toFixed(1);
const sm = (t: number) => {
  const u = Math.min(1, Math.max(0, t));
  return u * u * (3 - 2 * u);
};
/** How far the bar swings out in front of the mid-foot: the fault in the clip. */
const drift = (t: number) => 15 * Math.pow(Math.sin(Math.PI * Math.min(1, t / 0.92)), 1.6) * (1 - 0.35 * t);

function pose(t: number) {
  const bar = { x: drift(t), y: 22.5 + (82 - 22.5) * t };
  const lean = ((40 + 50 * sm((t - 0.42) / 0.58)) * Math.PI) / 180;
  const sh = { x: bar.x * 0.45 + 3 - 8 * t, y: 0 };
  sh.y = bar.y + Math.sqrt(ARM * ARM - (sh.x - bar.x) ** 2);
  const hip = { x: sh.x - TORSO * Math.cos(lean), y: sh.y - TORSO * Math.sin(lean) };
  const an = { x: -5, y: 8 };
  const dx = hip.x - an.x;
  const dy = hip.y - an.y;
  const d = Math.min(Math.hypot(dx, dy), LEG * 2 - 0.2);
  const h = Math.sqrt(LEG * LEG - (d / 2) ** 2);
  const knee = { x: an.x + dx / 2 + (dy / d) * h, y: an.y + dy / 2 - (dx / d) * h };
  const head = { x: sh.x + 15 * Math.cos(lean - 0.12), y: sh.y + 19 * Math.sin(Math.max(lean, 0.95)) };
  return { bar, sh, hip, knee, an, head };
}
const N = 48;
const PATH = Array.from({ length: N + 1 }, (_, i) => pose(i / N).bar);
const trace = (t: number) => {
  const pts = PATH.slice(0, Math.floor(t * N) + 1).concat(pose(t).bar);
  return "M" + pts.map((b) => `${X(b.x)},${Y(b.y)}`).join("L");
};
const WORST = 0.4;

export function FormViz({ kg, play }: VizProps) {
  const [t, setT] = useState(1);
  const [running, setRunning] = useState(false);
  const tw = useRef<gsap.core.Tween | null>(null);
  const run = (from = 0, delay = 0) => {
    tw.current?.kill();
    if (reduced()) return setT(1);
    const o = { v: from };
    setT(from);
    setRunning(true);
    tw.current = gsap.to(o, {
      v: 1,
      delay,
      duration: 2.6 * (1 - from),
      ease: "sine.inOut",
      onUpdate: () => setT(o.v),
      onComplete: () => setRunning(false),
    });
  };
  const stop = () => {
    tw.current?.kill();
    setRunning(false);
  };
  useEffect(() => {
    if (play) run(0, 0.4);
    return () => {
      tw.current?.kill();
    };
  }, [play]);

  const { bar, sh, hip, knee, an, head } = pose(t);
  const p = PLATE[kg];
  const worst = pose(WORST).bar;
  const told = sm((t - 0.86) / 0.14);
  const rim = kg === 5 ? "rgb(15 16 19 / .35)" : "rgb(0 0 0 / .2)";
  const Icon = running ? FiPause : FiPlay;

  return (
    <div className="flex h-full flex-col gap-3 p-4 sm:p-6">
      <div className="relative min-h-0 flex-1 overflow-clip rounded-[16px] bg-tile">
        <svg viewBox="92 14 304 316" className="absolute inset-0 size-full" role="img" aria-label="Side view of a deadlift with the bar path traced. The bar swings forward on the way up. A dashed line shows the straighter path.">
          <path d={`M104 ${GY + 1}H384`} stroke="rgb(15 16 19 / .16)" strokeWidth="2" strokeLinecap="round" />
          <g stroke="var(--color-ink)" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d={`M${X(an.x - 4)} ${Y(3.6)}H${X(an.x + 16)}`} strokeWidth="11" />
            <path d={`M${X(an.x)} ${Y(an.y)}L${X(knee.x)} ${Y(knee.y)}`} strokeWidth="19" />
            <path d={`M${X(knee.x)} ${Y(knee.y)}L${X(hip.x)} ${Y(hip.y)}`} strokeWidth="27" />
            <path d={`M${X(hip.x)} ${Y(hip.y)}L${X(sh.x)} ${Y(sh.y)}`} strokeWidth="34" />
          </g>
          <circle cx={X(head.x)} cy={Y(head.y)} r="17.5" fill="var(--color-ink)" />
          <path d={`M${X(sh.x)} ${Y(sh.y)}L${X(bar.x)} ${Y(bar.y)}`} stroke="var(--color-tile)" strokeWidth="18" strokeLinecap="round" />
          <path d={`M${X(sh.x)} ${Y(sh.y)}L${X(bar.x)} ${Y(bar.y)}`} stroke="#6b6e77" strokeWidth="13" strokeLinecap="round" />
          <circle cx={X(bar.x)} cy={Y(bar.y)} r={22.5 * S} fill={p.color} stroke={rim} strokeWidth="1.2" />
          <circle cx={X(bar.x)} cy={Y(bar.y)} r={19.6 * S} fill="none" stroke={kg === 5 ? "rgb(15 16 19 / .16)" : "rgb(255 255 255 / .3)"} strokeWidth="1.3" />
          <circle cx={X(bar.x)} cy={Y(bar.y)} r="10" fill="#c9ccd2" />
          <path d={trace(t)} fill="none" stroke="var(--color-tile)" strokeWidth="8" strokeLinejoin="round" strokeLinecap="round" />
          <path d={trace(t)} fill="none" stroke="var(--color-ink)" strokeWidth="3.6" strokeLinejoin="round" strokeLinecap="round" />
          <circle cx={X(bar.x)} cy={Y(bar.y)} r="5" fill="var(--color-ink)" />
          <g opacity={told}>
            <path d={`M${X(0)} ${Y(22.5)}V${Y(82)}`} stroke="var(--color-ink)" strokeWidth="2.6" strokeDasharray="1 7" strokeLinecap="round" />
            <circle cx={X(worst.x)} cy={Y(worst.y)} r={15 + (1 - told) * 16} fill="none" stroke="var(--color-ink)" strokeWidth="2.6" />
            <path d={`M${X(worst.x) + 15} ${Y(worst.y)}H290`} stroke="var(--color-ink)" strokeWidth="2" />
            <text x="297" y={Y(worst.y) - 2} fontSize="16" fontWeight="600" letterSpacing="-.3" fill="var(--color-ink)">Bar drifts</text>
            <text x="297" y={Y(worst.y) + 18} fontSize="16" fontWeight="600" letterSpacing="-.3" fill="var(--color-ink)">forward</text>
          </g>
        </svg>
        {["top-3.5 left-3.5 border-t-[2.5px] border-l-[2.5px] rounded-tl-[10px]", "top-3.5 right-3.5 border-t-[2.5px] border-r-[2.5px] rounded-tr-[10px]", "bottom-3.5 left-3.5 border-b-[2.5px] border-l-[2.5px] rounded-bl-[10px]", "right-3.5 bottom-3.5 border-r-[2.5px] border-b-[2.5px] rounded-br-[10px]"].map((c) => (
          <span key={c} className={`pointer-events-none absolute size-7 border-ink ${c}`} aria-hidden="true" />
        ))}
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label={running ? "Pause the clip" : "Play the clip"}
          onClick={() => (running ? stop() : run(t > 0.97 ? 0 : t))}
          className="grid size-12 shrink-0 place-items-center rounded-full bg-ink text-tile transition-colors hover:bg-ink-3"
        >
          <Icon className={running ? "size-5" : "size-5 translate-x-px"} aria-hidden="true" />
        </button>
        <Slider.Root
          value={[t]}
          min={0}
          max={1}
          step={0.01}
          onValueChange={([v]) => {
            stop();
            setT(v);
          }}
          className="relative flex h-12 flex-1 touch-none items-center select-none"
        >
          <Slider.Track className="relative h-1.5 flex-1 rounded-full bg-ink/15">
            <Slider.Range className="absolute h-full rounded-full bg-ink" />
          </Slider.Track>
          <Slider.Thumb aria-label="Scrub through the lift" className="block h-8 w-3 cursor-grab rounded-[4px] bg-ink active:cursor-grabbing" />
        </Slider.Root>
      </div>
    </div>
  );
}
