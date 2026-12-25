import { useRef } from "react";
import { FiArrowRight, FiBookOpen, FiRotateCcw } from "react-icons/fi";
import { Photo } from "@/components/system/Photo";
import { gsap, reduced, useGSAP } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Then and now, side by side, and the question. */
export default function EndCard({ wide, onApply, onAgain, onRead }: { wide: boolean; onApply: () => void; onAgain: () => void; onRead: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    if (reduced()) return;
    gsap.timeline({ defaults: { ease: "expo.out" } })
      .from("[data-a]", { yPercent: 6, opacity: 0, duration: 1 }, 0.1)
      .from("[data-b]", { yPercent: 6, opacity: 0, duration: 1 }, 0.55)
      .from("[data-t]", { y: 30, opacity: 0, duration: 0.8, stagger: 0.12 }, 1);
  }, { scope: root });
  const quiet = "flex h-13 items-center justify-center gap-2 rounded-full px-5 text-[16px] font-semibold tracking-[-0.02em] hover:bg-white/12";
  const ground = wide ? undefined : "linear-gradient(#000 72%,transparent)";
  return (
    <div ref={root} data-end className={cn("absolute inset-0 flex bg-black text-white", wide ? "flex-row-reverse items-stretch gap-[4vw] pr-0 pl-[6vw]" : "flex-col overflow-y-auto")}>
      <div className={cn("flex min-h-0 gap-[3px]", wide ? "h-full w-[56%] shrink-0" : "min-h-[260px] flex-1")} style={{ maskImage: ground, WebkitMaskImage: ground }}>
        <figure data-a className="relative min-w-0 flex-1 overflow-hidden">
          <Photo name="bImg" priority sizes="(min-width: 700px) 30vw, 50vw" className="absolute inset-0 size-full object-cover object-[42%_4%]" />
        </figure>
        <figure data-b className="relative min-w-0 flex-[1.5] overflow-hidden">
          <Photo name="aImg" priority sizes="(min-width: 700px) 60vw, 100vw" className="absolute inset-0 size-full object-cover object-[50%_62%]" />
        </figure>
      </div>
      <div className={cn("flex flex-col", wide ? "min-w-0 flex-1 justify-end pb-[9vh]" : "px-[22px] pb-[max(22px,env(safe-area-inset-bottom))] pt-3")}>
        <p data-t className="font-bold leading-[1] tracking-[-0.05em]" style={{ fontSize: wide ? "clamp(40px, min(5.2vw, 12vh), 104px)" : "clamp(42px, 12.6vw, 60px)" }}>“This was mine. What’s yours?”</p>
        <div data-t className={cn("mt-6 flex gap-2", wide ? "flex-wrap items-center" : "flex-col")}>
          <button type="button" onClick={onApply} className="flex h-15 items-center justify-center gap-2.5 rounded-full bg-white px-9 text-[18px] font-semibold tracking-[-0.02em] text-black hover:bg-white/85">Apply <FiArrowRight aria-hidden="true" /></button>
          <div className={cn("flex", !wide && "justify-center")}>
            <button type="button" onClick={onAgain} className={quiet}><FiRotateCcw aria-hidden="true" /> Play again</button>
            <button type="button" onClick={onRead} className={quiet}><FiBookOpen aria-hidden="true" /> Read it</button>
          </div>
        </div>
      </div>
    </div>
  );
}
