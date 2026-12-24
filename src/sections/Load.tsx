import { useLayoutEffect, useEffect, useRef, useState } from "react";
import { Tile } from "@/components/system/Tile";
import { gsap, reduced, useGSAP } from "@/lib/motion";
import { Barbell } from "./load/Barbell";
import { END, LABELS, frame, labelAt, layout, type Layout } from "./load/scene";

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;
const ATTR: Record<string, string> = { strokeWidth: "stroke-width" };

/* What the server draws, before the real box is known. */
const FIRST = layout(1412, 870);

export default function Load() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const time = useRef(END);
  const [g, setG] = useState<Layout>(FIRST);
  const draw = useRef<(t: number) => void>(() => {});

  /* Re-rack for the size of the stage. Toolbars sliding away on phones don't count. */
  useIso(() => {
    const el = stage.current!;
    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w && h) setG((o) => (o.W === w && o.H === h ? o : layout(w, h)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useIso(() => {
    const parts = [...svg.current!.querySelectorAll<SVGElement>("[data-k]")].map((el) => ({ el, k: el.dataset.k!, last: {} as Record<string, string | number> }));
    const labels = [...root.current!.querySelectorAll<HTMLElement>("[data-label]")];
    const hints = [...root.current!.querySelectorAll<HTMLElement>("[data-hint]")];
    draw.current = (t) => {
      time.current = t;
      const f = frame(g, t);
      for (const p of parts) {
        const next = f[p.k];
        for (const a in next) {
          if (p.last[a] === next[a]) continue;
          p.last[a] = next[a];
          p.el.setAttribute(ATTR[a] ?? a, String(next[a]));
        }
      }
      const { step, roll } = labelAt(t);
      labels.forEach((el, i) => {
        const on = i === step;
        const off = i === step - 1 && roll < 1;
        el.style.visibility = on || off ? "visible" : "hidden";
        el.style.transform = on ? `translateY(${(1 - roll) * 110}%)` : off ? `translateY(${-roll * 110}%)` : "none";
      });
      const done = Math.min(1, Math.max(0, (t - 4.6) / 0.5));
      hints[0].style.opacity = String(1 - Math.min(1, done * 2));
      hints[1].style.opacity = String(Math.max(0, done * 2 - 1));
    };
    draw.current(time.current);
  }, [g]);

  useGSAP(
    () => {
      if (reduced()) {
        window.__load = 1;
        return;
      }
      const o = { t: 0 };
      draw.current(0);
      gsap.to(o, {
        t: END,
        ease: "none",
        onUpdate: () => draw.current(o.t),
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: () => `+=${window.innerHeight * 1.5}`,
          pin: true,
          pinSpacing: true, /* off by default inside a flex column, which main is */
          scrub: 0.35,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (s) => {
            window.__load = s.progress;
          },
        },
      });
    },
    { scope: root }
  );

  const f = frame(g, time.current);
  return (
    <section ref={root} id="load" aria-labelledby="loadH" className="h-svh min-h-[560px] px-[var(--edge)] py-[var(--gap)]">
      <Tile ref={stage} pad={false} className="size-full">
        <svg ref={svg} viewBox={`0 0 ${g.W} ${g.H}`} className="absolute inset-0 size-full select-none" role="img" aria-label="A barbell being loaded from an empty 20 kg bar to a 230 kg deadlift: 25, 25, 25, 20 and 10 kg on each side">
          <Barbell g={g} f={f} />
        </svg>
        <div
          className="absolute inset-x-0 bottom-0 flex flex-col justify-center gap-1.5 pr-[var(--pad)] pl-[92px] md:pl-[calc(var(--pad)+76px)] md:flex-row md:items-center md:justify-between"
          style={{ height: g.band }}
        >
          <div className="display grid overflow-clip pb-[.26em] -mb-[.14em] text-[clamp(34px,4.6vw,76px)] whitespace-nowrap" aria-hidden="true">
            {LABELS.map((l, i) => (
              <span key={l} data-label className="[grid-area:1/1]" style={i < LABELS.length - 1 ? { visibility: "hidden" } : undefined}>
                {l}
              </span>
            ))}
          </div>
          <div className="md:text-right">
            <h2 id="loadH" className="lead font-semibold">Competition deadlift, 230 kg</h2>
            <p className="grid text-[15px] text-mute md:text-[16px]">
              <span data-hint className="[grid-area:1/1]" style={{ opacity: 0 }}>Scroll to load the bar</span>
              <span data-hint className="[grid-area:1/1]">This page loads the same way.</span>
            </p>
          </div>
        </div>
      </Tile>
    </section>
  );
}
