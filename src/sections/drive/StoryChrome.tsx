/* On phones the marks only show progress (too small to tap); from tablets up the reader's are buttons. */
import type { ReactNode } from "react";
import { FiX } from "react-icons/fi";
import { cn } from "@/lib/utils";

export const iconBtn =
  "grid size-11 shrink-0 place-items-center rounded-full transition-colors duration-200 [&_svg]:size-[21px]";

/** Thirteen marks. Done ones are solid, the current one stands up. */
export function Marks({ at, dark, onPick }: { at: number; dark?: boolean; onPick?: (i: number) => void }) {
  const mark = (i: number) => (
    <span
      className={cn(
        "block w-[4px] rounded-[1.5px] bg-current transition-[height,opacity] duration-300 ease-rack",
        i === at ? "h-6" : "h-3",
        i <= at ? "opacity-100" : "opacity-25"
      )}
    />
  );
  const label = at < 0 ? "Start" : at > 12 ? "The end" : `Chapter ${at + 1} of 13`;
  return (
    <div className={cn("flex h-11 items-center", dark ? "text-tile" : "text-ink")}>
      <span className="sr-only" role="status">{label}</span>
      {Array.from({ length: 13 }, (_, i) =>
        onPick ? (
          <button key={i} type="button" onClick={() => onPick(i)} aria-label={`Go to chapter ${i + 1}`} aria-current={i === at ? "step" : undefined} className="pointer-events-none grid h-11 w-[9px] place-items-center md:pointer-events-auto md:w-6">{mark(i)}</button>
        ) : (
          <span key={i} aria-hidden="true" className="grid w-[9px] place-items-center">{mark(i)}</span>
        )
      )}
    </div>
  );
}

export function TopBar({ at, dark, onPick, onClose, children }: { at: number; dark?: boolean; onPick?: (i: number) => void; onClose: () => void; children?: ReactNode }) {
  return (
    <div className={cn("absolute inset-x-0 top-0 z-30 flex h-[60px] items-center justify-between pl-[18px] pr-2 md:pl-6 md:pr-4", dark ? "text-tile" : "text-ink")}>
      <Marks at={at} dark={dark} onPick={onPick} />
      <div className="flex items-center">
        {children}
        <button type="button" onClick={onClose} aria-label="Close the story" className={cn(iconBtn, dark ? "hover:bg-white/15" : "hover:bg-black/8")}><FiX /></button>
      </div>
    </div>
  );
}
