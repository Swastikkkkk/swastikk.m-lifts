import { useRef, type ReactNode } from "react";
import { gsap, reduced, useGSAP } from "@/lib/motion";
import { PLATE } from "@/lib/plates";
import { cn } from "@/lib/utils";
import { SECTION_KG } from "./logic";

/** rest: on the floor. pull: straining while the form sends. lock: standing with it. */
export type Mood = "rest" | "pull" | "lock";

/* Everything is sized off --ps, the height of a 25. */
const T = 0.15;
const END = "calc(var(--ps) * .84)";

function End({ side }: { side: "l" | "r" }) {
  return (
    <div
      data-end={side}
      className={cn("absolute inset-y-0 flex items-center gap-[2px]", side === "l" ? "left-0 flex-row-reverse" : "right-0")}
      style={{ width: END, transformOrigin: side === "l" ? "100% 50%" : "0% 50%" }}
    >
      <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 rounded-[3px] bg-steel" style={{ height: "calc(var(--ps) * .1)" }} />
      <span className="relative shrink-0 rounded-[2px] bg-[#8d929b]" style={{ width: "calc(var(--ps) * .055)", height: "calc(var(--ps) * .24)" }} />
      {SECTION_KG.map((kg, i) => {
        const p = PLATE[kg];
        return (
          <span key={i} className="relative shrink-0 rounded-[4px] bg-tile-2" style={{ width: `calc(var(--ps) * ${T * p.w})`, height: `calc(var(--ps) * ${p.h})` }}>
            <span
              data-plate={i}
              className="invisible absolute inset-0 rounded-[4px]"
              style={{ background: p.color, boxShadow: "inset -1px 0 0 rgb(0 0 0 / .24), inset 1px 0 0 rgb(255 255 255 / .22)" }}
            />
          </span>
        );
      })}
    </div>
  );
}

/** The bar across the top of the form. `on[i]` puts section i's pair of plates on it. */
export function Barbell({ on, mood, instant, children }: { on: boolean[]; mood: Mood; instant: boolean; children?: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const was = useRef<boolean[]>(on.map(() => false));
  const pose = useRef({ y: 0, f: 0 });
  const key = on.map(Number).join("");

  /* The shaft is one curve and the ends follow its slope, so the bar whips like a real one. */
  const paint = () => {
    const el = root.current;
    if (!el) return;
    const { y, f } = pose.current;
    const w = el.querySelector("svg")!.clientWidth || 200;
    el.querySelector("[data-shaft]")!.setAttribute("d", `M0 30 Q50 ${30 - 2 * f} 100 30`);
    const a = (Math.atan((4 * f) / w) * 180) / Math.PI;
    gsap.set(el.querySelector("[data-lift]"), { y });
    gsap.set(el.querySelector("[data-total]"), { y: -f });
    gsap.set(el.querySelector('[data-end="l"]'), { rotation: -a });
    gsap.set(el.querySelector('[data-end="r"]'), { rotation: a });
  };

  const { contextSafe } = useGSAP(() => {}, { scope: root });
  const whip = contextSafe((from: number) => {
    gsap.fromTo(pose.current, { f: from }, { f: 0, duration: 1.1, ease: "elastic.out(1.1,0.22)", overwrite: "auto", onUpdate: paint });
  });

  useGSAP(
    () => {
      const el = root.current!;
      const still = instant || reduced();
      let n = 0;
      on.forEach((want, i) => {
        if (want === was.current[i]) return;
        const l = el.querySelector(`[data-end="l"] [data-plate="${i}"]`);
        const r = el.querySelector(`[data-end="r"] [data-plate="${i}"]`);
        const off = el.offsetWidth * 0.3;
        if (still) gsap.set([l, r], { x: 0, autoAlpha: want ? 1 : 0, overwrite: true });
        else if (want) {
          const at = n++ * 0.12;
          gsap.set([l, r], { autoAlpha: 1 });
          gsap.fromTo(l, { x: -off }, { x: 0, duration: 0.7, delay: at, ease: "rack", overwrite: "auto" });
          gsap.fromTo(r, { x: off }, { x: 0, duration: 0.7, delay: at + 0.04, ease: "rack", overwrite: "auto" });
          gsap.delayedCall(at + 0.22, () => whip(-0.012 * el.offsetWidth));
        } else {
          gsap.to(l, { x: -off, duration: 0.4, ease: "power2.in", overwrite: "auto", onComplete: () => void gsap.set(l, { autoAlpha: 0 }) });
          gsap.to(r, { x: off, duration: 0.4, ease: "power2.in", overwrite: "auto", onComplete: () => void gsap.set(r, { autoAlpha: 0 }) });
        }
      });
      was.current = on;
    },
    { scope: root, dependencies: [key] }
  );

  useGSAP(
    () => {
      const o = pose.current;
      if (mood === "rest" && !o.y && !o.f) return;
      gsap.killTweensOf(o);
      const bend = root.current!.querySelector("svg")!.clientWidth * 0.036;
      const up = root.current!.offsetHeight * 0.11;
      if (reduced()) {
        o.f = 0;
        o.y = mood === "lock" ? -up : 0;
        return paint();
      }
      if (mood === "pull") {
        gsap.timeline({ onUpdate: paint })
          .to(o, { f: bend, duration: 0.45, ease: "power2.out" })
          .to(o, { y: -up * 0.45, duration: 2.4, ease: "power1.out" })
          .to(o, { f: bend * 0.84, duration: 0.07, ease: "sine.inOut", yoyo: true, repeat: -1 }, 0.45);
      } else if (mood === "lock") {
        gsap.timeline({ onUpdate: paint })
          .to(o, { y: -up, duration: 0.42, ease: "power3.out" })
          .to(o, { f: 0, duration: 1.3, ease: "elastic.out(1.2,0.2)" }, 0.2);
      } else {
        gsap.timeline({ onUpdate: paint })
          .to(o, { y: 0, duration: 0.3, ease: "power2.in" })
          .to(o, { f: 0, duration: 1, ease: "elastic.out(1.3,0.2)" }, 0.28);
      }
    },
    { scope: root, dependencies: [mood] }
  );

  return (
    <div ref={root} className="relative h-[var(--ps)]">
      <div data-lift className="absolute inset-0">
        <svg viewBox="0 0 100 60" preserveAspectRatio="none" className="absolute top-1/2 h-[60px] -translate-y-1/2 overflow-visible" style={{ left: END, right: END, width: `calc(100% - 2 * ${END})` }}>
          <path data-shaft d="M0 30 Q50 30 100 30" fill="none" stroke="#a4a9b2" strokeWidth="6" vectorEffect="non-scaling-stroke" />
        </svg>
        <End side="l" />
        <End side="r" />
        <div data-total className="absolute inset-0">{children}</div>
      </div>
    </div>
  );
}
