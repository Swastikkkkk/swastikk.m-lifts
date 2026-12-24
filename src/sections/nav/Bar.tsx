import { useRef, type CSSProperties } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { FloatingDock, type DockItem } from "@/components/aceternity/FloatingDock";
import { PlateEdge } from "@/components/system/Plate";
import { goTo, gsap, reduced, useGSAP } from "@/lib/motion";
import { PLATE, STOPS } from "@/lib/plates";
import { cn } from "@/lib/utils";

const SHAFT = 1400;
const GAP = 1;
const COLLAR = 0.2;

interface Props {
  loaded: number;
  /** height of a 25 in px */
  size: number;
  thick: number;
  /** px of bare sleeve past the last plate */
  stub: number;
  /** free px to the right of the sleeve for the plates to grow into */
  room?: number;
  /** real buttons that magnify under the pointer; without it the bar is only a drawing */
  dock?: boolean;
  className?: string;
}

/** One end of the bar. Plates come in over the end of the sleeve and hit the stack. */
export function Bar({ loaded, size, thick, stub, room = 0, dock, className }: Props) {
  const root = useRef<HTMLSpanElement>(null);
  const prev = useRef(0);
  const end = useRef({ y: 0 });
  const target = useMotionValue(0);
  const shift = useSpring(target, { mass: 0.1, stiffness: 210, damping: 17 });

  const dims = STOPS.map((s) => ({
    w: Math.max(3, Math.round(size * thick * PLATE[s.kg].w)),
    h: Math.round(size * PLATE[s.kg].h),
  }));
  const stack = dims.reduce((n, d) => n + d.w + GAP, 0);
  const collar = Math.round(size * COLLAR);
  const steel = Math.max(4, Math.round(size * 0.17));

  useGSAP(
    (_, contextSafe) => {
      const el = root.current;
      if (!el || !contextSafe) return;
      const plates = gsap.utils.toArray<HTMLElement>("[data-plate]", el);
      const from = prev.current;
      prev.current = loaded;
      if (from === loaded) return;

      if (reduced()) {
        plates.forEach((p, i) => gsap.set(p, { opacity: i < loaded ? 1 : 0, x: 0 }));
        return;
      }
      const load = el.querySelector<HTMLElement>("[data-end]");
      const paths = el.querySelectorAll<SVGPathElement>("[data-shaft]");
      const bar = end.current;
      const draw = () => {
        const d = shaft(bar.y);
        paths.forEach((p) => p.setAttribute("d", d));
        gsap.set(load, { y: bar.y, rotation: bar.y * 0.34 });
      };
      /* the end of the bar dips under the load, then rings out */
      const whip = (a: number, duration: number) =>
        gsap.to(bar, { keyframes: { y: [a, -a * 0.62, a * 0.36, -a * 0.18, a * 0.07, 0], ease: "sine.inOut" }, duration, overwrite: "auto", onUpdate: draw });

      if (loaded > from) {
        const tl = gsap.timeline();
        for (let i = from; i < loaded; i++) {
          const at = (i - from) * 0.09;
          const run = dims.slice(i).reduce((n, d) => n + d.w, stub) + 14;
          tl.fromTo(plates[i], { x: run }, { x: 0, duration: 0.85, ease: "rack", overwrite: true }, at);
          tl.fromTo(plates[i], { opacity: 0 }, { opacity: 1, duration: 0.09, ease: "none" }, at);
          const hit = at + 0.17;
          if (i) tl.to(plates.slice(0, i), { keyframes: { x: [0, -1.6 - STOPS[i].kg * 0.05, 0] }, duration: 0.3, ease: "power2.out" }, hit);
        }
        const last = (loaded - from - 1) * 0.09 + 0.17;
        if (loaded === STOPS.length) {
          /* 230: the whole bar whips once and the plates rattle on the sleeve */
          tl.add(whip(size * 0.2, 1.5), last + 0.1);
          tl.to(plates, { keyframes: { x: [0, 5, 0, 2, 0] }, duration: 0.8, ease: "sine.inOut", stagger: 0.022 }, last + 0.16);
        } else tl.add(whip(0.7 + STOPS[loaded - 1].kg * size * 0.0022, 0.7), last);
      } else {
        for (let i = from - 1; i >= loaded; i--) {
          const at = (from - 1 - i) * 0.05;
          gsap.to(plates[i], { x: stub + 22, duration: 0.24, delay: at, ease: "power2.in", overwrite: true });
          gsap.to(plates[i], { opacity: 0, duration: 0.1, delay: at + 0.14, ease: "none" });
        }
      }
    },
    { scope: root, dependencies: [loaded] }
  );

  const items: DockItem[] = STOPS.map((s, i) => ({
    key: s.id,
    ...dims[i],
    ariaLabel: `${s.name}, 2 x ${s.kg} kg`,
    label: (
      <>
        {s.name}
        <span className="tnum text-fog">2 x {s.kg} kg</span>
      </>
    ),
    current: i === loaded - 1,
    onSelect: () => goTo(s.id),
  }));
  const slot = (i: number) => {
    const s = STOPS[i];
    const fit: CSSProperties = { width: "100%", height: "100%" };
    return (
      <>
        <span className="absolute inset-0 bg-tile/70 shadow-[inset_0_0_0_1px_rgb(15_16_19/.22)]" style={{ borderRadius: Math.max(1.5, size * 0.045) }} />
        <PlateEdge kg={s.kg} size={size} data-plate="" className="absolute inset-0" style={{ ...fit, opacity: 0, borderRadius: Math.max(1.5, size * 0.045), ...(s.kg === 5 && { boxShadow: "inset 0 0 0 1px rgb(15 16 19 / .42)" }) }} />
      </>
    );
  };

  return (
    <span ref={root} data-need={stack + stub + room + collar + 16} className={cn("relative block h-full min-w-0 overflow-x-clip", className)}>
      <motion.span className="absolute inset-y-0 block" style={{ x: shift, left: `calc(100% - ${stack + stub + room + collar}px)` }}>
        <svg width={SHAFT} height="40" viewBox={`0 -20 ${SHAFT} 40`} className="absolute top-1/2 right-full -translate-y-1/2 overflow-visible" fill="none" aria-hidden="true">
          <path data-shaft="" d={shaft(0)} stroke="#a9adb5" strokeWidth={steel * 0.62} />
          <path data-shaft="" d={shaft(0)} stroke="#80848d" strokeWidth={steel * 0.62 - 1.6} strokeDasharray="1.1 1.9" />
        </svg>
        <span data-end="" className="flex h-full origin-left items-center">
          <span className="relative z-[1] block shrink-0 rounded-[2px] bg-[#8f939c]" style={{ width: collar - 1, height: size * 0.36, marginRight: 1 }} />
          <span className="relative block h-full">
            <span className="absolute top-1/2 left-0 block -translate-y-1/2 rounded-r-[2px] bg-steel shadow-[inset_0_1px_0_rgb(255_255_255/.55),inset_0_-1px_0_rgb(0_0_0/.16)]" style={{ right: -stub, height: steel }} />
            {dock ? (
              <FloatingDock items={items} gap={GAP} shift={target} renderItem={(_, i) => slot(i)} />
            ) : (
              <span className="relative flex h-full items-center" style={{ gap: GAP, paddingRight: GAP }}>
                {dims.map((d, i) => (
                  <span key={STOPS[i].id} className="relative block shrink-0" style={{ width: d.w, height: d.h }}>
                    {slot(i)}
                  </span>
                ))}
              </span>
            )}
          </span>
        </span>
      </motion.span>
    </span>
  );
}

/* only the last stretch bends; the lifter is holding the rest */
const shaft = (y: number) => `M0 0H${SHAFT - 340}C${SHAFT - 200} 0 ${SHAFT - 90} ${(y * 0.42).toFixed(2)} ${SHAFT} ${y.toFixed(2)}`;
