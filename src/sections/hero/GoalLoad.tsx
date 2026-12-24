import { useRef } from "react";
import { PlateEdge } from "@/components/system/Plate";
import { PLATE, type Kg } from "@/lib/plates";
import { gsap, reduced, useGSAP } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** One sleeve of a bar, edge-on. Plates hang loose until `home`, then slide against the collar. */
export function GoalLoad({ load, home, className }: { load: Kg[]; home: boolean; className?: string }) {
  const root = useRef<HTMLSpanElement>(null);
  const ready = useRef(false);
  useGSAP(
    () => {
      if (reduced()) return;
      const plates = gsap.utils.toArray<HTMLElement>("[data-p]", root.current);
      const loose = (i: number) => 6 + i * 6;
      if (!ready.current) {
        ready.current = true;
        gsap.set(plates, { x: home ? 0 : loose });
        return;
      }
      if (home) gsap.to(plates, { x: 0, duration: 0.26, ease: "power3.in", stagger: 0.05, overwrite: true });
      else gsap.to(plates, { x: loose, duration: 0.5, ease: "power3.out", stagger: { each: 0.03, from: "end" }, overwrite: true });
    },
    { dependencies: [home], scope: root }
  );
  return (
    <span ref={root} className={cn("goal-load relative flex items-center", className)} aria-hidden="true">
      <span className="absolute top-1/2 right-0 h-[7px] w-full max-w-[152px] -translate-y-1/2 bg-steel lg:max-w-none" style={{ borderRadius: "4px 0 0 4px" }} />
      <span className="relative flex w-full max-w-[126px] items-center gap-px lg:max-w-none lg:pl-[18px]">
        <span className="h-[calc(var(--p)*.3)] w-[7px] shrink-0 rounded-[2px] bg-[#8d929b]" />
        {load.map((kg, i) => (
          <PlateEdge key={i} data-p kg={kg} style={{ height: `calc(var(--p) * ${PLATE[kg].h})`, width: `calc(var(--p) * ${0.29 * PLATE[kg].w})`, borderRadius: 3 }} />
        ))}
      </span>
    </span>
  );
}
