import { useRef, type ReactNode } from "react";
import { gsap, reduced, useGSAP } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { PLANS } from "./data";
import { Block, Head } from "./parts";

const COL = ["col-start-1 row-start-3", "col-start-2 row-start-2 row-span-2", "col-start-3 row-start-1 row-span-3"];

/**
 * Three bars side by side, each loaded with one block more than the last. The blocks line up
 * from the floor, and the heading stands in the space the shorter stacks leave open.
 */
export function Stairs({ heading, intro }: { heading: ReactNode; intro: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || reduced() || !el.offsetHeight || el.getBoundingClientRect().top < innerHeight) return;
      const cols = gsap.utils.toArray<HTMLElement>("[data-col]", el);
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 62%", once: true } });
      cols.forEach((c, i) => {
        /* bottom block first, head last: the way you would build it */
        const parts = gsap.utils.toArray<HTMLElement>("[data-part]", c).reverse();
        tl.from(parts, { y: -130, duration: 0.55, ease: "rack", stagger: 0.12 }, i * 0.12);
        tl.from(parts, { autoAlpha: 0, duration: 0.14, stagger: 0.12 }, i * 0.12);
      });
    },
    { scope: root }
  );

  /* Pointing at a plan pushes its blocks together into one piece. */
  const press = (c: HTMLElement, on: boolean) => {
    if (reduced()) return;
    const parts = gsap.utils.toArray<HTMLElement>("[data-press]", c).reverse();
    const gap = parseFloat(getComputedStyle(c).rowGap) || 0;
    parts.forEach((p, i) => gsap.to(p, { y: on ? i * (gap - 2) : 0, duration: on ? 0.42 : 0.3, delay: on ? i * 0.03 : 0, ease: on ? "rack" : "power2.out", overwrite: "auto" }));
    root.current!.querySelectorAll<HTMLElement>("[data-col]").forEach((o) => {
      if (o !== c) gsap.to(o.querySelectorAll("[data-press]"), { y: 0, duration: 0.3, ease: "power2.out", overwrite: "auto" });
    });
  };

  return (
    <div ref={root} className="grid grid-cols-3 grid-rows-[auto_1fr_auto] gap-x-[var(--gap)] px-[var(--edge)]">
      <div className="col-span-2 col-start-1 row-start-1 pl-[var(--pad)]">{heading}</div>
      <div className="col-start-1 row-start-2 max-w-[440px] pt-6 pr-4 pb-10 pl-[var(--pad)]">{intro}</div>
      {PLANS.map((p, tier) => (
        <article
          key={p.name}
          data-col
          aria-label={p.name}
          onPointerEnter={(e) => e.pointerType === "mouse" && press(e.currentTarget, true)}
          onPointerLeave={(e) => press(e.currentTarget, false)}
          onFocus={(e) => press(e.currentTarget, true)}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && press(e.currentTarget, false)}
          className={cn("group/col flex flex-col justify-end gap-[var(--gap)] self-end", COL[tier])}
        >
          <div data-part>
            <div data-press>
              <Head tier={tier} />
            </div>
          </div>
          {PLANS.slice(0, tier + 1)
            .reverse()
            .map((b) => (
              <div key={b.name} data-part>
                <div data-press>
                  <Block plan={b} own={b.name === p.name} />
                </div>
              </div>
            ))}
        </article>
      ))}
    </div>
  );
}
