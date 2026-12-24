import { useImperativeHandle, useRef, type PointerEvent, type Ref } from "react";
import { Photo } from "@/components/system/Photo";
import type { ImgName } from "@/lib/images";
import { gsap, reduced, useGSAP } from "@/lib/motion";
import { cn } from "@/lib/utils";

export interface Shot {
  name: ImgName;
  caption: string;
  /** object-position in %, picked so the narrow slice still lands on him */
  at: [number, number];
}
export interface FocusCardsHandle { card: (i: number) => HTMLElement | null }
const OPEN = 6;

/* Aceternity's Focus Cards, racked: the cards share one sleeve, so the one in focus can only
   open by squeezing its neighbours. Sideways on a wide screen, stacked on a phone. */
export function FocusCards({ shots, active, onActive, onOpen, sizes, className, ref }: {
  shots: Shot[];
  active: number;
  onActive: (i: number) => void;
  onOpen: (i: number) => void;
  sizes?: string;
  className?: string;
  ref?: Ref<FocusCardsHandle>;
}) {
  const root = useRef<HTMLUListElement>(null);
  const cards = () => gsap.utils.toArray<HTMLElement>("[data-card]", root.current);
  const racked = useRef(false);
  const hover = useRef(0);

  useImperativeHandle(ref, () => ({ card: (i) => cards()[i] ?? null }));

  const rack = (i: number) => {
    const quiet = reduced(), all = cards();
    all.forEach((c, n) => {
      const on = n === i, delay = quiet ? 0 : Math.abs(n - i) * 0.025, duration = quiet ? 0 : 0.75;
      gsap.to(c, { flexGrow: on ? OPEN : 1, duration, delay, ease: "rack", overwrite: "auto" });
      gsap.to(c.querySelector("[data-shade]"), { opacity: on ? 0 : 1, duration: quiet ? 0 : 0.45, overwrite: "auto" });
      gsap.to(c.querySelector("[data-cap]"), { opacity: on ? 1 : 0, duration: quiet ? 0 : 0.3, delay: on && !quiet ? 0.18 : 0, overwrite: "auto" });
      gsap.to(c.querySelector("[data-spine]"), { opacity: on ? 0 : 1, duration: quiet ? 0 : 0.3, delay: on || quiet ? 0 : 0.2, overwrite: "auto" });
    });
  };

  // all five arrive the same size; the first one to take the weight opens
  useGSAP(() => {
    if (reduced()) {
      racked.current = true;
      return;
    }
    const all = cards();
    gsap.set(all, { flexGrow: 1 });
    gsap.set("[data-shade], [data-spine]", { opacity: 1 });
    gsap.set("[data-cap]", { opacity: 0 });
    gsap.to({}, {
      duration: 0.01,
      scrollTrigger: { trigger: root.current, start: "top 62%", once: true },
      onComplete: () => {
        racked.current = true;
        rack(Number(root.current!.dataset.active));
      },
    });
  }, { scope: root });

  useGSAP(() => {
    if (racked.current) rack(active);
  }, { scope: root, dependencies: [active] });

  const press = useRef<{ x: number; y: number; wasOpen: boolean; swiped: boolean } | null>(null);
  const move = (e: PointerEvent) => {
    const p = press.current;
    if (!p || p.swiped || e.pointerType === "mouse") return;
    const dx = e.clientX - p.x;
    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(e.clientY - p.y) * 1.4) {
      p.swiped = true;
      onActive(gsap.utils.clamp(0, shots.length - 1, active + (dx < 0 ? 1 : -1)));
    }
  };

  return (
    <ul
      ref={root}
      data-active={active}
      className={cn("flex touch-pan-y flex-col gap-[3px] overflow-clip rounded-tile bg-chalk [contain:layout_paint] lg:flex-row", className)}
    >
      {shots.map((s, i) => {
        const on = i === active;
        return (
          <li
            key={s.name}
            data-card
            className="relative min-h-0 min-w-0 basis-0 overflow-clip rounded-[6px] bg-ink"
            style={{ flexGrow: i === 0 ? OPEN : 1 }}
          >
            <button
              type="button"
              aria-haspopup="dialog"
              aria-label={`${s.caption}. Open full screen`}
              className="group absolute inset-0 block size-full outline-offset-[-6px] focus-visible:outline-white"
              onPointerDown={(e) => (press.current = { x: e.clientX, y: e.clientY, wasOpen: on, swiped: false })}
              onPointerMove={move}
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                clearTimeout(hover.current);
                hover.current = window.setTimeout(() => onActive(i), 70);
              }}
              onPointerLeave={() => clearTimeout(hover.current)}
              onFocus={(e) => e.currentTarget.matches(":focus-visible") && onActive(i)}
              onClick={(e) => {
                const p = press.current;
                press.current = null;
                if (p?.swiped) return;
                clearTimeout(hover.current);
                // a tap first opens the slice; keyboard focus has already done that
                if (e.detail === 0 || p?.wasOpen) onOpen(i);
                else onActive(i);
              }}
            >
              <Photo name={s.name} sizes={sizes} draggable={false} className="size-full object-cover select-none" style={{ objectPosition: `${s.at[0]}% ${s.at[1]}%` }} />
              <span data-shade className="absolute inset-0 bg-linear-to-r from-black/70 to-black/25 lg:bg-linear-to-t" style={{ opacity: i === 0 ? 0 : 1 }} />
              <span data-cap className="absolute inset-x-0 bottom-0 block bg-linear-to-t from-black/75 to-transparent px-5 pt-20 pb-4 text-left whitespace-nowrap text-white lg:px-7 lg:pb-6" style={{ opacity: i === 0 ? 1 : 0 }}>
                <span className="h-md">{s.caption}</span>
              </span>
              <span
                data-spine
                className="absolute inset-0 flex items-center px-5 text-[17px] font-semibold tracking-[-0.02em] whitespace-nowrap text-white lg:items-end lg:justify-center lg:px-0 lg:pb-6"
                style={{ opacity: i === 0 ? 0 : 1 }}
              >
                <span className="lg:rotate-180 lg:[writing-mode:vertical-rl]">{s.caption}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
