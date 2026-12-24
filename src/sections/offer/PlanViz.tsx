import { useLayoutEffect, useEffect, useRef, useState } from "react";
import { Flip, gsap, reduced } from "@/lib/motion";
import { PLATE } from "@/lib/plates";
import { cn } from "@/lib/utils";
import type { VizProps } from "./Viz";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const WORK = 12;
const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** The same twelve blocks of work, stacked on whichever days you have. */
export function PlanViz({ kg, play }: VizProps) {
  const [on, setOn] = useState([true, true, false, true, true, false, false]);
  const root = useRef<HTMLDivElement>(null);
  const before = useRef<Flip.FlipState | null>(null);
  const days = on.filter(Boolean).length;

  let next = 0;
  let seen = 0;
  const cols = on.map((d) => {
    if (!d) return [];
    const n = Math.floor(WORK / days) + (seen++ < WORK % days ? 1 : 0);
    return Array.from({ length: n }, () => next++);
  });

  const toggle = (i: number, el: HTMLElement) => {
    const n = days + (on[i] ? -1 : 1);
    if (n < 2 || n > 6) {
      if (!reduced()) gsap.fromTo(el, { x: 0 }, { keyframes: { x: [0, -5, 4, -2, 0] }, duration: 0.32, clearProps: "transform" });
      return;
    }
    if (!reduced()) before.current = Flip.getState(root.current!.querySelectorAll("[data-block]"));
    setOn(on.map((v, k) => (k === i ? !v : v)));
  };

  useIso(() => {
    if (!before.current || !root.current) return;
    Flip.from(before.current, {
      targets: root.current.querySelectorAll("[data-block]"),
      duration: 0.6,
      ease: "rack",
      stagger: 0.018,
      scale: true,
    });
    before.current = null;
  }, [on]);

  useEffect(() => {
    if (!play || reduced() || !root.current) return;
    const t = gsap.from(root.current.querySelectorAll("[data-block]"), {
      yPercent: -260,
      autoAlpha: 0,
      duration: 0.5,
      ease: "rack",
      stagger: 0.03,
      delay: 0.22,
      clearProps: "transform,opacity,visibility",
    });
    return () => {
      t.revert();
    };
  }, [play]);

  const p = PLATE[kg];
  /* The white 5 needs ink behind it to read as a colour. */
  const white = kg === 5;
  return (
    <div ref={root} className="flex h-full flex-col gap-4 p-4 sm:p-6">
      <div className="flex items-end justify-between gap-4">
        <p className="flex items-end gap-3" aria-live="polite">
          <span className="display tnum text-[56px] sm:text-[84px]">{days}</span>
          <span className="pb-0.5 leading-tight font-medium sm:pb-2">
            days
            <br />a week
          </span>
        </p>
        <p className="small max-w-[15ch] pb-0.5 text-right text-mute sm:pb-2">Tap the days you can train.</p>
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-7 gap-1 sm:gap-2">
        {DAYS.map((d, i) => (
          <button
            key={d}
            type="button"
            aria-pressed={on[i]}
            aria-label={`${d}, ${on[i] ? "training" : "off"}`}
            onClick={(e) => toggle(i, e.currentTarget)}
            className={cn(
              "flex min-w-0 flex-col rounded-[12px] p-1 transition-colors duration-300 sm:rounded-[16px] sm:p-1.5",
              on[i] ? (white ? "bg-ink" : "bg-tile") : "bg-ink/[.045] hover:bg-ink/[.08]"
            )}
          >
            <span className="flex min-h-0 w-full flex-1 flex-col-reverse gap-1">
              {cols[i].map((b, row) => (
                <span
                  key={b}
                  data-block
                  data-flip-id={`b${b}`}
                  className="block w-full shrink-0 rounded-[6px] sm:rounded-[9px]"
                  style={{
                    height: "calc((100% - 20px) / 6)",
                    background: row === 0 ? p.color : white ? "#5e6169" : "var(--color-ink)",
                  }}
                />
              ))}
            </span>
            <span className={cn("block w-full pt-1.5 pb-1 text-center text-[13px] font-medium sm:text-[14px]", on[i] ? (white ? "text-tile" : "text-ink") : "text-mute")}>
              {d.slice(0, 3)}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
