import { useRef, type ReactNode } from "react";
import { gsap, reduced, useGSAP } from "@/lib/motion";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { lineStore } from "./line";

const ROLL = { duration: 0.5, ease: "rack" } as const;

/* Two places for the plate's words, both inside the nav, so nothing on the page is ever under them.

   Wide:   a slot after the wordmark. It opens to exactly the width of the line, and the only
           thing that gives way is bare steel, because the bar next to it is `flex-1`.
   Narrow: there is no bare steel, so the whole row rolls up and the line takes its place. */

/** Wide screens. `children` is what the slot says at rest. */
export function WordSlot({ children, className }: { children?: ReactNode; className?: string }) {
  const root = useRef<HTMLSpanElement>(null);
  const line = useStore(lineStore);

  useGSAP(
    () => {
      const el = root.current!;
      const rest = el.querySelector<HTMLElement>("[data-rest]")!;
      const say = el.querySelector<HTMLElement>("[data-say]")!;
      const text = say.firstElementChild as HTMLElement;
      if (!el.offsetParent) return;
      const quick = reduced();
      if (!line) {
        if (!text.textContent) return;
        gsap.timeline({ onComplete: () => { text.textContent = ""; gsap.set(el, { clearProps: "width" }); } })
          .to(say, { yPercent: -100, ...ROLL, overwrite: true }, 0)
          .set(say, { autoAlpha: 0 })
          .fromTo(rest, { yPercent: 100, autoAlpha: 1 }, { yPercent: 0, ...ROLL, overwrite: true }, 0)
          .to(el, { width: rest.offsetWidth, duration: 0.55, ease: "power3.inOut", overwrite: true }, 0);
        return;
      }
      /* how much steel can the bar spare? */
      const bar = [...el.parentElement!.querySelectorAll<HTMLElement>("[data-need]")].find((b) => b.offsetParent);
      const free = bar ? bar.clientWidth + el.offsetWidth - Number(bar.dataset.need) : 0;
      const talking = !!text.textContent;
      const put = () => {
        text.textContent = line;
        text.style.width = "max-content";
        text.style.maxWidth = `${Math.max(120, free)}px`;
        const r = document.createRange();
        r.selectNodeContents(text);
        return Math.ceil(r.getBoundingClientRect().width) + 2;
      };
      const tl = gsap.timeline();
      if (talking && !quick) tl.to(say, { yPercent: -100, duration: 0.2, ease: "power2.in", overwrite: true });
      else tl.fromTo(rest, { yPercent: 0 }, { yPercent: -100, duration: quick ? 0 : 0.3, ease: "power2.in", overwrite: true }, 0).set(rest, { autoAlpha: 0 });
      tl.add(() => {
        const w = put();
        gsap.to(el, { width: w, duration: quick ? 0 : 0.6, ease: "rack", overwrite: true });
        gsap.fromTo(say, { yPercent: 100, autoAlpha: 1 }, { yPercent: 0, ...ROLL, duration: quick ? 0 : 0.5, overwrite: true });
      }, talking ? 0.2 : 0.16);
    },
    { dependencies: [line], scope: root }
  );

  return (
    <span ref={root} className={cn("relative h-full shrink-0 overflow-clip", className)}>
      <span data-rest="" className="flex h-full w-max items-center">{children}</span>
      <span data-say="" aria-hidden="true" className="invisible absolute inset-y-0 left-0 flex w-max items-center">
        <span className="block text-[15px] leading-[1.22] font-medium tracking-[-0.016em] text-balance text-ink" />
      </span>
    </span>
  );
}

/** Narrow screens: wraps the row, and swaps it for the line. */
export function WordRow({ children, className }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const line = useStore(lineStore);
  useGSAP(
    () => {
      const el = root.current!;
      const row = el.querySelector<HTMLElement>("[data-row]")!;
      const say = el.querySelector<HTMLElement>("[data-say-row]")!;
      const text = say.firstElementChild!;
      if (line && say.offsetParent) {
        const talking = !!text.textContent;
        text.textContent = line;
        gsap.set(el, { overflow: "clip" });
        if (talking) gsap.fromTo(say, { yPercent: 100 }, { yPercent: 0, ...ROLL, overwrite: true });
        else {
          gsap.to(row, { yPercent: -100, ...ROLL, overwrite: true });
          gsap.to(row, { autoAlpha: 0, duration: 0.22, ease: "none" });
          gsap.fromTo(say, { yPercent: 100, autoAlpha: 1 }, { yPercent: 0, ...ROLL, overwrite: true });
        }
      } else if (text.textContent) {
        /* one move for both, so they stay edge to edge and never cross */
        gsap.killTweensOf([say, row]);
        gsap.set(row, { autoAlpha: 1, yPercent: -100 + Number(gsap.getProperty(say, "yPercent")) });
        gsap.to([say, row], { yPercent: "+=100", ...ROLL, onComplete: () => {
          text.textContent = "";
          gsap.set(say, { autoAlpha: 0 });
          gsap.set(row, { clearProps: "all" });
          gsap.set(el, { clearProps: "overflow" });
        } });
      }
    },
    { dependencies: [line], scope: root }
  );
  return (
    <div ref={root} className={cn("relative h-full min-w-0 flex-1", className)}>
      <div data-row="" className="flex h-full items-center">{children}</div>
      <span data-say-row="" aria-hidden="true" className="invisible absolute inset-0 flex items-center pr-3 md:hidden">
        <span className="block text-[14.5px] leading-[1.22] font-medium tracking-[-0.018em] text-balance text-ink" />
      </span>
    </div>
  );
}
