import { useCallback, useEffect, useRef, useState } from "react";
import { FiPlay } from "react-icons/fi";
import { Button } from "@/components/system/Button";
import { gsap, useGSAP, reduced } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { CHAPTERS, type Chapter, type StoryPhoto } from "./story";
import { TopBar } from "./StoryChrome";
import ReaderZoom from "./ReaderZoom";
import type { OverlayProps } from "./StoryShell";

type Zoom = (p: StoryPhoto, from: DOMRect) => void;
const LAST = CHAPTERS.length - 1;

/** The story as a photo book: big prints on black, a few words under them. */
export default function Reader({ jump, onClose, onApply, onOther }: OverlayProps) {
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(jump ? jump.i : 0);
  const now = useRef(at);
  const [zoom, setZoom] = useState<{ photo: StoryPhoto; from: DOMRect } | null>(null);

  const go = useCallback((n: number, smooth = true) => {
    const el = box.current?.children[Math.max(0, Math.min(LAST, n))] as HTMLElement | undefined;
    if (el && box.current) box.current.scrollTo({ top: el.offsetTop, behavior: smooth && !reduced() ? "smooth" : "instant" });
  }, []);
  useEffect(() => { if (jump) go(jump.i, false); }, [jump, go]);

  useEffect(() => {
    const el = box.current!;
    const f = () => {
      const mid = el.scrollTop + el.clientHeight * 0.45;
      let n = 0;
      [...el.children].forEach((c, i) => { if ((c as HTMLElement).offsetTop <= mid) n = i; });
      if (n !== now.current) { now.current = n; setAt(n); }
    };
    el.addEventListener("scroll", f, { passive: true });
    return () => el.removeEventListener("scroll", f);
  }, []);

  useEffect(() => {
    if (zoom) return;
    const kd = (e: KeyboardEvent) => {
      const el = box.current!;
      if (e.code === "ArrowRight" || e.code === "ArrowLeft") { e.preventDefault(); go(now.current + (e.code === "ArrowRight" ? 1 : -1)); }
      else if (e.code === "Home") { e.preventDefault(); go(0); }
      else if (e.code === "End") { e.preventDefault(); go(LAST); }
      else if (["ArrowDown", "ArrowUp", "PageDown", "PageUp"].includes(e.code)) {
        e.preventDefault();
        const far = e.code.startsWith("Page") ? el.clientHeight * 0.9 : 140;
        el.scrollBy({ top: e.code.endsWith("Down") ? far : -far, behavior: reduced() ? "instant" : "smooth" });
      }
    };
    addEventListener("keydown", kd);
    return () => removeEventListener("keydown", kd);
  }, [go, zoom]);

  /* prints come up as they are reached */
  useGSAP(() => {
    if (reduced()) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      gsap.fromTo(e.target, { opacity: 0, scale: 1.05 }, { opacity: 1, scale: 1, duration: 1.1, ease: "power3.out" });
    }), { root: box.current, threshold: 0.12 });
    box.current!.querySelectorAll("[data-print]").forEach((el) => { gsap.set(el, { opacity: 0 }); io.observe(el); });
    return () => io.disconnect();
  }, { scope: box });

  return (
    <div data-reader={at + 1} className="absolute inset-0 bg-black text-white">
      <div ref={box} tabIndex={-1} className="absolute inset-0 overflow-y-auto overscroll-contain outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {CHAPTERS.map((c) => <Page key={c.n} c={c} onZoom={(photo, from) => setZoom({ photo, from })} onApply={onApply} onWatch={() => onOther(0)} />)}
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-10 h-24 bg-linear-to-b from-black/75 to-transparent" />
      <TopBar at={at} dark onClose={onClose} onPick={go}>
        <button type="button" onClick={() => onOther(at)} className="flex h-11 items-center gap-2 rounded-full px-3 text-[15px] font-semibold tracking-[-0.02em] hover:bg-white/15 [&_svg]:size-[18px]">
          <FiPlay aria-hidden="true" /> Watch
        </button>
      </TopBar>
      {zoom && <ReaderZoom {...zoom} onClose={() => setZoom(null)} />}
    </div>
  );
}

function Print({ p, n, onZoom, className, style }: { p: StoryPhoto; n: number; onZoom: Zoom; className?: string; style?: React.CSSProperties }) {
  return (
    <button type="button" onClick={(e) => onZoom(p, e.currentTarget.getBoundingClientRect())} aria-label={`Enlarge photo: ${p.alt}`} className={cn("block min-w-0 cursor-zoom-in overflow-hidden", className)} style={style}>
      <img data-print src={p.src} width={p.w} height={p.h} alt={p.alt} loading={n < 3 ? "eager" : "lazy"} decoding="async" draggable={false} className="size-full object-cover" style={{ objectPosition: p.pos }} />
    </button>
  );
}

function Words({ c, className }: { c: Chapter; className?: string }) {
  return (
    <div className={className}>
      <h2 className="display text-[clamp(44px,13.6vw,76px)] lg:text-[clamp(52px,min(5.4vw,11dvh),112px)]">{c.name}</h2>
      <p className="mt-6 text-[clamp(24px,7vw,34px)] leading-[1.14] font-semibold tracking-[-0.035em] text-balance lg:mt-[4dvh] lg:text-[clamp(24px,min(2.2vw,4.4dvh),44px)]">“{c.quote}”</p>
      {c.story && <p className="mt-4 max-w-[34em] text-[18px] leading-[1.5] tracking-[-0.014em] text-white/72 lg:mt-[2.6dvh] lg:text-[clamp(17px,min(1.3vw,2.6dvh),23px)]">{c.story}</p>}
    </div>
  );
}

/* Phones: a print as wide as the screen, the words, then the other prints two abreast.
   Wide screens: the words on the left, prints as tall as the window on the right. */
function Page({ c, onZoom, onApply, onWatch }: { c: Chapter; onZoom: Zoom; onApply: () => void; onWatch: () => void }) {
  const [first, ...rest] = c.photos;
  const land = first.w > first.h, last = c.n === 13;
  const label = `Chapter ${c.n}, ${c.name}`;

  if (c.n === 10)
    return (
      <section aria-label={label} className="relative flex min-h-dvh flex-col justify-end overflow-hidden pb-14 lg:pb-[9dvh]">
        <Print p={{ ...first, pos: "48% 0%" }} n={c.n} onZoom={onZoom} className="absolute inset-0 size-full max-lg:bottom-[30dvh] max-lg:h-[76dvh]" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(transparent_34%,rgb(0_0_0/.72)_58%,#000_78%)] lg:bg-[linear-gradient(90deg,rgb(0_0_0/.88),rgb(0_0_0/.5)_34%,transparent_60%)]" />
        <div className="pointer-events-none relative px-5 lg:w-[44vw] lg:px-[4vw]">
          <p className="display text-[27vw] whitespace-nowrap lg:text-[min(12.5vw,30dvh)]">230 kg</p>
          <Words c={c} className="mt-8 lg:[&_h2]:text-[clamp(36px,min(3.4vw,7dvh),72px)]" />
        </div>
      </section>
    );

  if (last)
    return (
      <section aria-label={label} className="flex min-h-dvh flex-col lg:h-dvh lg:flex-row-reverse lg:gap-[4vw]">
        <div className="flex h-[64dvh] shrink-0 gap-[3px] lg:h-full lg:w-[54vw]">
          {c.photos.map((p, k) => <Print key={p.src} p={p} n={c.n} onZoom={onZoom} className={k ? "flex-[1.2]" : "flex-1"} />)}
        </div>
        <div className="flex flex-1 flex-col justify-end px-5 pt-8 pb-[max(28px,env(safe-area-inset-bottom))] lg:min-w-0 lg:pr-0 lg:pb-[9dvh] lg:pl-[4vw]">
          <h2 className="sr-only">{c.name}</h2>
          <p className="display text-[clamp(44px,13.6vw,76px)] lg:text-[clamp(48px,min(5.2vw,11dvh),108px)]">“{c.quote}”</p>
          <div className="mt-7 flex flex-wrap gap-2.5">
            <Button size="lg" tone="tile" onClick={onApply} className="max-md:w-full">Apply</Button>
            <Button size="lg" tone="line-ink" icon="none" onClick={onWatch} className="max-md:w-full">Watch the story</Button>
          </div>
        </div>
      </section>
    );

  return (
    <section aria-label={label} className={cn("flex flex-col pb-16 lg:min-h-dvh lg:flex-row-reverse lg:gap-[4vw] lg:pb-[3px]", c.photos.length === 3 && "lg:gap-[2.5vw]")}>
      {/* the book on a wide screen: full-height prints side by side */}
      <div className="hidden shrink-0 gap-[3px] lg:flex lg:h-dvh lg:w-[60vw] lg:justify-end">
        {c.photos.map((p) => (
          <Print key={p.src} p={p} n={c.n} onZoom={onZoom} className={cn("h-full", p.w > p.h && !land ? "flex-[1.1]" : "flex-1", land && "h-auto self-center")} style={land ? { aspectRatio: "1.45" } : { maxWidth: `min(${Math.round(p.w * 1.6)}px, 44vw)` }} />
        ))}
      </div>
      <Print p={first} n={c.n} onZoom={onZoom} className={cn("w-full lg:hidden", land ? "h-[58dvh]" : "h-[86dvh]")} />
      <Words c={c} className={cn("px-5 lg:flex lg:min-w-0 lg:flex-1 lg:flex-col lg:justify-end lg:pr-0 lg:pb-[9dvh] lg:pl-[4vw]", "pt-7 lg:pt-24")} />
      {rest.length > 0 && (
        <div className="mt-9 flex gap-[3px] lg:hidden">
          {rest.map((p) => <Print key={p.src} p={p} n={c.n} onZoom={onZoom} className={cn("flex-1", rest.length > 1 ? "h-[46dvh]" : p.w > p.h ? "h-[44dvh]" : "h-[78dvh]")} />)}
        </div>
      )}
    </section>
  );
}
