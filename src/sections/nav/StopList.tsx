import { useRef } from "react";
import { gsap, reduced, useGSAP } from "@/lib/motion";
import { PLATE, STOPS } from "@/lib/plates";
import { cn } from "@/lib/utils";

/** The same bar stood on end: collar at the top, one plate per stop, read downwards like the page. */
export function StopList({ loaded, onPick }: { loaded: number; onPick: (id: string) => void }) {
  const root = useRef<HTMLOListElement>(null);
  useGSAP(
    () => {
      if (reduced()) return;
      gsap.from("[data-slab]", { y: 34, opacity: 0, duration: 0.5, ease: "rack", stagger: 0.028 });
    },
    { scope: root }
  );
  return (
    <ol ref={root} className="relative m-0 list-none px-0 pt-3 pb-0">
      <li aria-hidden="true" className="pointer-events-none absolute top-0 bottom-3 left-[51px] w-[10px] rounded-b-[3px] bg-steel" />
      <li aria-hidden="true" className="pointer-events-none absolute top-0 left-[39px] h-[7px] w-[34px] rounded-[2px] bg-[#8f939c]" />
      {STOPS.map((s, i) => {
        const p = PLATE[s.kg];
        const on = i < loaded;
        return (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => onPick(s.id)}
              aria-current={i === loaded - 1 ? "location" : undefined}
              className="flex h-[50px] w-full items-center gap-3 rounded-in pr-2.5 sm:pr-4 text-left active:bg-chalk"
            >
              <span className="flex w-[112px] shrink-0 justify-center">
                <span
                  data-slab=""
                  className="relative block rounded-[4px]"
                  style={{
                    width: 98 * p.h,
                    height: 34 * p.w,
                    background: on ? p.color : "#fff",
                    boxShadow: !on || s.kg === 5 ? "inset 0 0 0 1px rgb(15 16 19 / .22)" : "inset 0 1px 0 rgb(255 255 255 / .2), inset 0 -1px 0 rgb(0 0 0 / .22)",
                  }}
                />
              </span>
              <span className={cn("flex-1 text-[16px] tracking-[-0.02em] whitespace-nowrap sm:text-[17px]", i === loaded - 1 ? "font-semibold" : "font-medium")}>{s.name}</span>
              <span className="tnum small whitespace-nowrap text-mute">2 x {s.kg} kg</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
