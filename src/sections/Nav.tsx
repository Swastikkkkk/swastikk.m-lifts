import { useState } from "react";
import { FiMenu, FiX } from "react-icons/fi";
import { Popover } from "radix-ui";
import { goTo } from "@/lib/motion";
import { STOPS } from "@/lib/stops";

const jump = (id: string) => (e: React.MouseEvent) => {
  e.preventDefault();
  goTo(id);
};

export default function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-[var(--edge)] pt-[max(var(--edge),env(safe-area-inset-top))] transition-[opacity,visibility,translate] duration-500 ease-out [html.opening_&]:-translate-y-6 [html.opening_&]:opacity-0 [html.driving_&]:invisible [html.driving_&]:opacity-0 [html.rd-lock_&]:invisible [html.rd-lock_&]:opacity-0">
        <Popover.Anchor asChild>
          <nav aria-label="Main" className="pointer-events-auto relative flex h-14 items-center justify-between rounded-full bg-tile/95 pr-1.5 pl-5 shadow-[0_0_0_1px_rgb(15_16_19/.07),0_10px_30px_-12px_rgb(15_16_19/.22)] backdrop-blur-md lg:h-16 lg:pr-2 lg:pl-7">
            <a href="#top" onClick={jump("top")} className="flex h-full items-center text-[18px] font-semibold tracking-[-0.035em] lg:text-[21px]" aria-label="swastikk.m, back to top">
              swastikk<span className="text-mute">.m</span>
            </a>
            <div className="flex items-center gap-1">
              {STOPS.slice(0, 3).map((s) => (
                <a key={s.id} href={`#${s.id}`} onClick={jump(s.id)} className="hidden h-12 items-center rounded-full px-5 text-[17px] font-medium tracking-[-0.02em] transition-colors duration-200 hover:bg-chalk lg:flex">{s.name}</a>
              ))}
              <Popover.Trigger aria-label="Menu" className="grid size-11 place-items-center rounded-full border-0 bg-transparent lg:hidden">
                {open ? <FiX className="size-[22px]" aria-hidden="true" /> : <FiMenu className="size-[22px]" aria-hidden="true" />}
              </Popover.Trigger>
              <a href="#apply" onClick={jump("apply")} className="flex h-11 items-center rounded-full bg-ink px-5 text-[16px] font-semibold tracking-[-0.02em] text-tile transition-[background-color,scale] duration-200 hover:bg-ink-3 active:scale-[.97] lg:h-12 lg:px-7 lg:text-[17px]">Apply</a>
            </div>
          </nav>
        </Popover.Anchor>
      </header>
      <Popover.Portal>
        <Popover.Content align="center" sideOffset={8} collisionPadding={0} aria-label="Sections" onCloseAutoFocus={(e) => e.preventDefault()} className="z-50 w-[var(--radix-popover-trigger-width)] rounded-tile bg-tile p-3 shadow-[0_0_0_1px_rgb(15_16_19/.07),0_30px_60px_-20px_rgb(15_16_19/.4)] outline-none lg:hidden">
          {STOPS.map((s) => (
            <button key={s.id} type="button" onClick={() => { setOpen(false); goTo(s.id); }} className="display flex h-[62px] w-full items-center rounded-in px-3 text-left text-[34px] active:bg-chalk">{s.name}</button>
          ))}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
