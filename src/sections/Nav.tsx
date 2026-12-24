import { useRef, useState } from "react";
import { Popover } from "radix-ui";
import Counter from "@/components/reactbits/Counter";
import { useBarLoading } from "@/lib/bar";
import { goTo, gsap, reduced, useGSAP } from "@/lib/motion";
import { FULL_KG, totalFor } from "@/lib/plates";
import { loadedStore, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import Guide from "./Guide";
import { WordRow, WordSlot } from "./guide/Words";
import { Bar } from "./nav/Bar";
import { StopList } from "./nav/StopList";

const jump = (id: string) => (e: React.MouseEvent) => {
  e.preventDefault();
  goTo(id);
};

export default function Nav() {
  useBarLoading();
  const loaded = useStore(loadedStore);
  const total = totalFor(loaded);
  const [open, setOpen] = useState(false);

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-[var(--edge)] pt-[max(var(--edge),env(safe-area-inset-top))] transition-[opacity,visibility] duration-300 [html.driving_&]:invisible [html.driving_&]:opacity-0 [html.rd-lock_&]:invisible [html.rd-lock_&]:opacity-0">
        <Popover.Anchor asChild>
          <nav
            aria-label="Main"
            className="pointer-events-auto relative flex h-14 items-center rounded-full bg-tile/95 pr-1.5 shadow-[0_0_0_1px_rgb(15_16_19/.07),0_10px_30px_-12px_rgb(15_16_19/.22)] backdrop-blur-md lg:h-16 lg:pr-2"
          >
            <Guide />
            <WordRow>
              <a href="#top" onClick={jump("top")} className="flex h-full shrink-0 items-center text-[17px] font-semibold tracking-[-0.035em] lg:text-[20px]" aria-label="swastikk.m, back to top">
                swastikk<span className="text-mute">.m</span>
              </a>
              <WordSlot className="ml-4 hidden md:block">
                <span className="small hidden text-mute xl:block">Powerbuilding coaching</span>
              </WordSlot>

              {/* wide screens: the nav is the bar, every plate is a way down the page */}
              <Bar dock loaded={loaded} size={42} thick={0.5} stub={32} room={72} className="ml-7 hidden flex-1 lg:block" />
              <Total value={total} className="mr-6 -ml-7 hidden w-[92px] lg:flex" size={27} />

              {/* phones and tablets: the same bar opens the list */}
              <Popover.Trigger
                aria-label={`${total} of ${FULL_KG} kg loaded. Jump to a section`}
                className="ml-2 flex h-full min-w-0 flex-1 items-center border-0 bg-transparent p-0 min-[400px]:ml-3 sm:ml-4 lg:hidden"
              >
                <Bar loaded={loaded} size={27} thick={0.26} stub={5} className="flex-1" />
                <Total value={total} className="mx-2 max-[349px]:hidden max-[385px]:[&>:last-child]:hidden sm:mr-5 sm:ml-4 sm:w-[54px]" size={18} hidden />
              </Popover.Trigger>
            </WordRow>

            <a
              href="#apply"
              onClick={jump("apply")}
              className="flex h-11 shrink-0 items-center gap-2 rounded-full bg-tile-2 px-[18px] text-[15px] font-semibold tracking-[-0.02em] transition-[background-color,scale] duration-200 active:scale-[.97] lg:h-12 lg:bg-ink lg:px-6 lg:text-[16px] lg:text-tile lg:hover:bg-ink-3"
            >
              Apply <span className="hidden font-medium text-fog lg:inline">2 min</span>
            </a>
          </nav>
        </Popover.Anchor>
      </header>

      <Popover.Portal>
        <Popover.Content
          align="center"
          sideOffset={8}
          collisionPadding={0}
          aria-label="Sections"
          onCloseAutoFocus={(e) => e.preventDefault()}
          className="z-50 w-[var(--radix-popover-trigger-width)] rounded-tile bg-tile p-2 pt-0 shadow-[0_0_0_1px_rgb(15_16_19/.07),0_30px_60px_-20px_rgb(15_16_19/.4)] outline-none sm:max-w-[440px] lg:hidden"
        >
          <StopList
            loaded={loaded}
            onPick={(id) => {
              setOpen(false);
              goTo(id);
            }}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/** The running total. It gets one push when the bar is full. */
function Total({ value, size, className, hidden }: { value: number; size: number; className?: string; hidden?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  useGSAP(
    () => {
      if (value === FULL_KG && !reduced())
        gsap.fromTo(ref.current, { scale: 1 }, { keyframes: { scale: [1, 1.16, 0.98, 1] }, duration: 0.8, delay: 0.35, ease: "sine.inOut", transformOrigin: "0% 60%" });
    },
    { dependencies: [value] }
  );
  return (
    <span ref={ref} aria-hidden={hidden} className={cn("flex shrink-0 items-baseline gap-1 font-bold tracking-[-0.04em]", className)}>
      <Counter value={value} fontSize={size} intro={false} duration={0.6} bounce={0.12} fade={0.12} motionBlur={false} />
      <span className="font-medium text-mute" style={{ fontSize: Math.max(12, size * 0.56), letterSpacing: "-0.02em" }}>
        kg
      </span>
    </span>
  );
}
