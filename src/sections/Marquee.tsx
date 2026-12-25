import { useRef } from "react";
import { PlateFace } from "@/components/system/Plate";
import { gsap, reduced, ScrollTrigger, useGSAP } from "@/lib/motion";
import type { Kg } from "@/lib/plates";
import { cn } from "@/lib/utils";

type Item = [text: string, plates: Kg[]];
const BIG: Item[] = [["the arms they laughed at", [25, 20, 5]], ["same arms, different sentence", [15, 20]], ["no shortcuts", [25, 10, 15]]];
const SMALL: Item[] = [["competition platform", [25]], ["natural", [10]], ["three days a week", [20]], ["13 chapters", [15]]];

/* Diameter of each disc in em of its row, so a 25 stands taller than a 5. */
const SIZE: Record<Kg, number> = { 25: 1, 20: 0.92, 15: 0.82, 10: 0.7, 5: 0.52, 2.5: 0.42 };

/** Type and plates share one floor line; the plates stand on it and roll as the row travels. */
function Row({ items, copies, dir, className }: { items: Item[]; copies: number; dir: 1 | -1; className?: string }) {
  return (
    <div className={cn("relative isolate", className)}>
      <span className="absolute inset-x-0 top-full -z-10 h-[max(2px,.018em)] bg-steel" />
      <div data-row={dir} className="flex w-max items-end whitespace-nowrap will-change-transform">
        {Array.from({ length: copies }, (_, c) => (
          <div key={c} data-copy className="flex shrink-0 items-end">
            {items.map(([text, plates]) => (
              <span key={text} className="flex items-end">
                <span className="tnum block leading-[.72]">{text}</span>
                <span className="mx-[.2em] flex items-end gap-[.05em]">
                  {plates.map((kg) => (
                    <PlateFace key={kg} kg={kg} data-disc={SIZE[kg]} style={{ width: `${SIZE[kg]}em`, height: `${SIZE[kg]}em` }} />
                  ))}
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** The story in a few words, rolling. React Bits' ScrollVelocity on the GSAP ticker: same drift, same shove
    from the scroll, plus discs whose turn is exactly the distance they have covered. */
export default function Marquee() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || reduced()) return;
      const rows = gsap.utils.toArray<HTMLElement>("[data-row]", el).map((row) => ({
        row,
        dir: Number(row.dataset.row),
        first: row.querySelector<HTMLElement>("[data-copy]")!,
        discs: [...row.querySelectorAll<SVGElement>("[data-disc]")],
        width: 0,
        em: 0,
        x: 0,
        roll: 0,
      }));
      const measure = () =>
        rows.forEach((r) => {
          const w = r.first.offsetWidth;
          r.x = r.width ? (r.x / r.width) * w : r.dir > 0 ? -w * 0.5 : 0;
          r.width = w;
          r.em = parseFloat(getComputedStyle(r.row).fontSize);
        });

      let heading = 1;
      let push = 0;
      const tick = (_: number, dtMs: number) => {
        const dt = Math.min(dtMs, 64) / 1000;
        const v = trigger.getVelocity();
        if (Math.abs(v) > 40) heading = Math.sign(v);
        /* Heavy things take a moment to speed up, and longer to give it back. */
        const want = heading * (1 + Math.min(Math.abs(v) / 420, 9));
        push += (want - push) * (1 - Math.exp(-dt * (Math.abs(want) > Math.abs(push) ? 7 : 2.2)));
        rows.forEach((r) => {
          if (!r.width) return;
          const step = -r.dir * push * r.em * 0.42 * dt;
          r.roll += step;
          r.x = gsap.utils.wrap(-r.width, 0, r.x + step);
          r.row.style.transform = `translate3d(${r.x.toFixed(2)}px,0,0)`;
          r.discs.forEach((d) => {
            const radius = (Number(d.dataset.disc) * r.em) / 2;
            d.style.transform = `rotate(${(r.roll / radius).toFixed(4)}rad)`;
          });
        });
      };
      const trigger = ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        onToggle: (s) => (s.isActive ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)),
      });
      measure();
      if (trigger.isActive) gsap.ticker.add(tick);
      const ro = new ResizeObserver(measure); /* also catches the web font arriving */
      rows.forEach((r) => ro.observe(r.first));
      return () => {
        gsap.ticker.remove(tick);
        ro.disconnect();
      };
    },
    { scope: root }
  );

  return (
    <div ref={root} id="mq" aria-hidden="true" className="font-bold select-none overflow-x-clip py-[clamp(64px,9vw,160px)] tracking-[-0.05em]">
      <Row items={SMALL} copies={4} dir={-1} className="text-[clamp(28px,3.6vw,72px)]" />
      <Row items={BIG} copies={2} dir={1} className="mt-[clamp(36px,4.6vw,92px)] text-[clamp(92px,14.5vw,300px)]" />
    </div>
  );
}
