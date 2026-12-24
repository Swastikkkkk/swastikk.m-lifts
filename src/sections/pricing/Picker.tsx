import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { RadioGroup } from "radix-ui";
import { gsap, reduced, ScrollTrigger } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { PLANS, POPULAR } from "./data";
import { Block, Head, Price } from "./parts";

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Phones and tablets: the staircase is the switch, and the stack under it gains or loses a block. */
export function Picker() {
  const root = useRef<HTMLDivElement>(null);
  const [tier, setTier] = useState(POPULAR);
  const before = useRef<{ tier: number; tops: Map<string, number> } | null>(null);
  const parts = () => gsap.utils.toArray<HTMLElement>("[data-stack] [data-part]", root.current);

  const pick = (to: number) => {
    if (to === tier) return;
    before.current = { tier, tops: new Map(parts().map((el) => [el.dataset.part!, el.getBoundingClientRect().top])) };
    setTier(to);
  };
  useIso(() => {
    const b = before.current;
    if (!b) return;
    before.current = null;
    if (!reduced()) {
      parts().forEach((el) => {
        const was = b.tops.get(el.dataset.part!);
        if (was === undefined) {
          gsap.fromTo(el, { y: -90, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.55, delay: 0.06, ease: "rack", clearProps: "all" });
        } else {
          const d = was - el.getBoundingClientRect().top;
          if (Math.abs(d) > 1) gsap.fromTo(el, { y: d }, { y: 0, duration: 0.5, ease: "rack", clearProps: "transform" });
        }
      });
    }
    /* The page just changed length: re-measure everything pinned or triggered below. */
    const t = gsap.delayedCall(0.7, () => ScrollTrigger.refresh());
    return () => {
      t.kill();
    };
  }, [tier]);

  return (
    <div ref={root} className="px-[var(--edge)]">
      <RadioGroup.Root
        aria-label="Plan"
        value={PLANS[tier].name}
        onValueChange={(v) => pick(PLANS.findIndex((p) => p.name === v))}
        className="grid grid-cols-3 items-end gap-1.5 pb-3 sm:gap-2"
      >
        {PLANS.map((p, i) => {
          const on = i === tier;
          return (
            <RadioGroup.Item
              key={p.name}
              value={p.name}
              className={cn(
                "flex min-w-0 flex-col justify-between rounded-[18px] px-3 pt-3 pb-3 text-left transition-colors duration-300 sm:rounded-[22px] sm:px-5 sm:py-4",
                on ? "bg-ink text-tile" : "bg-tile text-ink",
                ["h-[84px] sm:h-[104px]", "h-[106px] sm:h-[132px]", "h-[128px] sm:h-[160px]"][i]
              )}
            >
              <span className="text-[14px] leading-tight font-medium tracking-[-0.02em] sm:text-[17px]">
                {p.name}
                {i === POPULAR && <span className={cn("block text-[13px] font-normal sm:text-[14px]", on ? "text-fog" : "text-mute")}>Most popular</span>}
              </span>
              <Price tier={i} className="text-[27px] sm:text-[48px]" />
            </RadioGroup.Item>
          );
        })}
      </RadioGroup.Root>
      <div data-stack className="flex flex-col gap-[var(--gap)]">
        <div key="head" data-part="head" className="relative z-10">
          <Head tier={tier} />
        </div>
        {PLANS.slice(0, tier + 1)
          .reverse()
          .map((b) => (
            <div key={b.name} data-part={b.name}>
              <Block plan={b} own={b.name === PLANS[tier].name} />
            </div>
          ))}
      </div>
    </div>
  );
}
