import { useCallback, useEffect, useRef, useState } from "react";
import { FiArrowDown } from "react-icons/fi";
import Counter from "@/components/reactbits/Counter";
import { Button } from "@/components/system/Button";
import { PlateEdge } from "@/components/system/Plate";
import { gsap, useGSAP, reduced } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { CHAPTERS, type Chapter, type StoryPhoto } from "./story";
import { REPS } from "./LiftReps";
import { TopBar } from "./LiftChrome";
import ReaderZoom from "./ReaderZoom";
import type { OverlayProps } from "./LiftShell";

/* Short phones get tighter type; phones on their side get photos right, words left. */
const FIT = `
@media (max-height: 720px) and (max-width: 1023px) {
  .rd-l2 { font-size: 15px } .rd-story { font-size: 15px; line-height: 1.4; margin-top: 8px }
}
@media (max-height: 500px) and (orientation: landscape) and (max-width: 1023px) {
  .rd-page { flex-direction: row-reverse; gap: 20px }
  .rd-photos { width: 38vw; height: calc(100dvh - 60px - var(--edge)) }
  .rd-text { padding-top: 56px; padding-bottom: 12px; padding-right: 0; min-width: 0 }
  .rd-num { top: 58px }
  .rd-hook { font-size: 22px }
  .rd-l2 { display: none }
  .rd-story { font-size: 14px }
  .rd-cover { padding-top: 64px } .rd-cover .display { font-size: 60px } .rd-cover > [aria-hidden].mb-auto { height: 90px } .rd-cover [data-fan] { min-height: 90px }
  .rd-cover .mb-7 { margin-bottom: 16px }
}`;
/* Screens: 0 is the cover, 1..13 the chapters, 14 the end. */
const LAST = 14;

export default function Reader({ jump, onClose, onApply, onOther }: OverlayProps) {
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(jump ? jump.i + 1 : 0);
  const now = useRef(at);
  const num = useRef<HTMLParagraphElement>(null);
  const [zoom, setZoom] = useState<{ photo: StoryPhoto; from: DOMRect } | null>(null);
  const ch = at > 0 && at < LAST ? CHAPTERS[at - 1] : null;
  const dark = ch ? !!REPS[at - 1].dark : at === LAST;

  const go = useCallback((n: number, smooth = true) => {
    const el = box.current?.children[Math.max(0, Math.min(LAST, n))] as HTMLElement | undefined;
    if (el && box.current) box.current.scrollTo({ top: el.offsetTop, behavior: smooth && !reduced() ? "smooth" : "instant" });
  }, []);

  useEffect(() => { if (jump) go(jump.i + 1, false); }, [jump, go]);

  /* whichever screen crosses the middle owns the number and the ground */
  useEffect(() => {
    const el = box.current!;
    const f = () => {
      const mid = el.scrollTop + el.clientHeight / 2;
      let n = 0;
      [...el.children].forEach((c, i) => { if ((c as HTMLElement).offsetTop <= mid) n = i; });
      /* a chapter taller than the screen (big text settings) takes the number along */
      const c = el.children[n] as HTMLElement, extra = c.offsetHeight - el.clientHeight;
      if (num.current) num.current.style.transform = extra > 1 ? `translateY(${-Math.max(0, Math.min(extra, el.scrollTop - c.offsetTop))}px)` : "";
      if (n !== now.current) { now.current = n; setAt(n); }
    };
    el.addEventListener("scroll", f, { passive: true });
    return () => el.removeEventListener("scroll", f);
  }, []);
  useEffect(() => { CHAPTERS.slice(Math.max(0, at - 1), at + 2).forEach((c) => c.photos.forEach((p) => { new Image().src = p.src; })); }, [at]);

  useEffect(() => {
    if (zoom) return;
    const kd = (e: KeyboardEvent) => {
      const k = e.code, btn = (e.target as HTMLElement).closest?.("button,a");
      const d = ["ArrowDown", "ArrowRight", "PageDown"].includes(k) || (k === "Space" && !btn && !e.shiftKey) ? 1 : ["ArrowUp", "ArrowLeft", "PageUp"].includes(k) || (k === "Space" && !btn) ? -1 : 0;
      if (d) { e.preventDefault(); go(now.current + d); }
      else if (k === "Home") { e.preventDefault(); go(0); }
      else if (k === "End") { e.preventDefault(); go(LAST); }
    };
    addEventListener("keydown", kd);
    return () => removeEventListener("keydown", kd);
  }, [go, zoom]);

  return (
    <div
      data-reader={at}
      className={cn("absolute inset-0 transition-[background-color,color] duration-500", dark ? "bg-ink text-tile [--soft:var(--color-fog)]" : "bg-chalk text-ink [--soft:var(--color-mute)]")}
      style={{ "--ph": "clamp(116px, 100dvh - 490px, 56dvh)", "--num": "clamp(76px, min(27vw, 13.5dvh), 150px)" } as React.CSSProperties}
    >
      <style>{FIT}</style>
      <div ref={box} tabIndex={-1} className="absolute inset-0 snap-y snap-mandatory overflow-y-auto overscroll-contain outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <section className="relative flex min-h-dvh snap-start flex-col justify-end rd-cover px-5 pb-[calc(var(--edge)+20px)] pt-20 lg:px-10 lg:pb-12">
          <Fan />
          <h2 className="display text-[clamp(60px,14.5vw,230px)]">The whole story.</h2>
          <div className="mt-6 flex flex-col gap-6 lg:mt-[4.2vw] lg:flex-row lg:items-end lg:justify-between">
            <p className="lead max-w-[25em] text-[var(--soft)]">Thirteen short chapters. Scroll, swipe or use the arrow keys.</p>
            <Button size="lg" icon="none" onClick={() => go(1)} className="max-md:w-full">
              <span className="flex items-center gap-2.5">Start reading <FiArrowDown aria-hidden="true" /></span>
            </Button>
          </div>
        </section>

        {CHAPTERS.map((c, i) => <Page key={c.n} c={c} on={at === i + 1} onZoom={(photo, from) => setZoom({ photo, from })} />)}

        <section className="relative flex min-h-dvh snap-start flex-col justify-end rd-cover px-5 pb-[calc(var(--edge)+20px)] pt-20 lg:px-10 lg:pb-12">
          <div aria-hidden="true" className="mb-auto flex h-[34dvh] items-center gap-[3px] self-center">
            <EmptyBar />
          </div>
          <h2 className="display text-[clamp(52px,11.5vw,190px)]">The next chapter is yours.</h2>
          <div className="mt-7 flex flex-wrap gap-2.5 lg:mt-10">
            <Button size="lg" tone="tile" onClick={onApply} className="max-md:w-full">Start your chapter</Button>
            <Button size="lg" tone="line-ink" icon="none" onClick={() => onOther(0)} className="max-md:w-full">Lift through it</Button>
          </div>
        </section>
      </div>

      {/* his bodyweight: the one thing that stays put while the story goes past */}
      <p
        ref={num}
        aria-hidden="true"
        className={cn("rd-num pointer-events-none absolute left-4 z-10 flex items-end leading-none transition-opacity duration-300 lg:left-9", "top-[calc(60px+var(--ph)+8px)] lg:bottom-[2.6vw] lg:top-auto", ch ? "opacity-100" : "opacity-0")}
      >
        <span className="contents text-[length:var(--num)] lg:text-[min(23vw,44dvh)] [&>span]:!text-[length:inherit]">
          <span className="block text-[length:var(--num)] lg:text-[min(21vw,40dvh)]">
            <Counter value={ch ? ch.kg : at === LAST ? 102 : 68} intro={false} duration={0.9} bounce={0.1} stagger={0.08} fade={0.08} fontSize="1em" fontWeight={700} digitStyle={{ marginInline: "-0.028em" }} />
          </span>
        </span>
        <span className="pb-[.45em] pl-1.5 lg:pl-3 text-[17px] font-semibold tracking-[-0.03em] text-[var(--soft)] lg:pb-[2.6vw] lg:text-[clamp(18px,1.7vw,28px)]">kg</span>
      </p>

      <TopBar at={at - 1} dark={dark} onClose={onClose} onPick={(i) => go(i + 1)}>
        <button type="button" onClick={() => onOther(Math.max(0, Math.min(12, at - 1)))} className={cn("flex h-11 items-center gap-2.5 rounded-full px-3 text-[15px] font-semibold tracking-[-0.02em]", dark ? "hover:bg-white/15" : "hover:bg-black/8")}>
          <MiniBar /> Lift
        </button>
      </TopBar>
      {zoom && <ReaderZoom {...zoom} onClose={() => setZoom(null)} />}
    </div>
  );
}

function Page({ c, on, onZoom }: { c: Chapter; on: boolean; onZoom: (p: StoryPhoto, from: DOMRect) => void }) {
  const ref = useRef<HTMLElement>(null);
  const seen = useRef(false);
  /* photos slide home against the edge, like plates, the first time a chapter comes up */
  useGSAP(() => {
    if (!on || seen.current || reduced()) return;
    seen.current = true;
    gsap.from("[data-print]", { x: (k: number) => 90 + k * 70, duration: 0.75, ease: "rack", stagger: 0.07, clearProps: "transform" });
  }, { dependencies: [on], scope: ref });
  const land = c.photos[0]?.ar > 1;
  const hero = land && c.photos[0].ar > 1.775;
  return (
    <section ref={ref} aria-label={`Chapter ${c.n}, ${c.name}`} className="rd-page relative flex min-h-dvh snap-start flex-col overflow-hidden lg:flex-row-reverse lg:gap-[clamp(24px,4vw,80px)]">
      <div className={cn("rd-photos mt-[60px] flex h-[var(--ph)] shrink-0 gap-[var(--gap)] px-[var(--edge)] lg:mt-0 lg:h-dvh lg:pb-[var(--edge)] lg:pl-0 lg:pt-[64px]", c.photos.length < 3 && !land && "lg:max-w-[56vw]", land ? "lg:w-[56vw]" : "lg:max-w-[56vw]", land && !hero && "lg:items-center")}>
        {c.photos.map((p) => (
          <button key={p.src} data-print type="button" onClick={(e) => onZoom(p, e.currentTarget.getBoundingClientRect())} aria-label={`Enlarge photo: ${p.cap}`}
            className={cn("group relative min-w-0 flex-1 cursor-zoom-in overflow-hidden rounded-tile bg-tile-2 text-left", land ? "h-full lg:flex-1" : "lg:h-full lg:flex-[0_1_auto]", land && !hero && "lg:h-auto")}
            style={{ "--ar": p.ar } as React.CSSProperties}>
            <span className={cn("block size-full", !hero && "lg:[aspect-ratio:var(--ar)]", !land && "lg:w-auto")}>
              <img src={p.src} alt={p.alt} loading={c.n < 3 ? "eager" : "lazy"} draggable={false} className="absolute inset-0 size-full object-cover" style={{ objectPosition: p.pos }} />
            </span>
            <span className="small absolute inset-x-0 bottom-0 hidden bg-[linear-gradient(rgb(15_16_19/0),rgb(15_16_19/.72))] px-4 pb-3.5 pt-12 font-medium text-white lg:block">{p.cap}</span>
          </button>
        ))}
        {!c.photos.length && (
          <div data-print className="grid flex-1 place-items-center rounded-tile border-2 border-dashed border-current/30 lg:w-[44vw]">
            <span className="display text-[calc(var(--ph)*.8)] lg:text-[46dvh]" aria-hidden="true">?</span>
          </div>
        )}
      </div>

      <div className="rd-text flex flex-1 flex-col px-5 pb-6 lg:min-w-0 lg:pb-[calc(min(21vw,40dvh)+1.6vw)] lg:pl-10 lg:pr-0 lg:pt-[84px]">
        <div className="flex h-[calc(var(--num)+14px)] shrink-0 flex-col items-end justify-center text-right lg:h-auto lg:items-start lg:text-left">
          <span className="text-[14px] text-[var(--soft)] md:text-[17px] lg:text-[17px]">Chapter {c.n}</span>
          <h2 className="max-w-[7.6em] text-[19px] md:text-[26px] font-semibold leading-[1.1] tracking-[-0.03em] lg:max-w-none lg:text-[clamp(20px,1.7vw,28px)]">{c.name}</h2>
        </div>
        <p className="rd-hook text-[clamp(23px,min(7.4vw,3.7dvh),46px)] font-semibold leading-[1.08] tracking-[-0.04em] text-balance lg:mt-[2.4dvh] lg:text-[clamp(28px,min(3.5vw,6dvh),62px)]">{c.hook}</p>
        <p className="rd-l2 mt-2 text-[17px] leading-[1.35] md:text-[20px] tracking-[-0.016em] text-[var(--soft)] lg:mt-[1.6dvh] lg:text-[clamp(17px,1.35vw,22px)]">{c.line2}</p>
        <p className="rd-story mt-3 text-[16px] leading-[1.46] md:text-[19px] tracking-[-0.012em] lg:mt-[2.4dvh] lg:max-w-[36em] lg:text-[clamp(16px,1.28vw,21px)]">{c.story}</p>
      </div>
    </section>
  );
}

/* Four prints fanned out behind the cover line: 68 kg to now. */
function Fan() {
  const r = useRef<HTMLDivElement>(null);
  const pics = [CHAPTERS[0], CHAPTERS[6], CHAPTERS[8], CHAPTERS[11]].map((c) => c.photos[0]);
  useGSAP(() => {
    if (reduced()) return;
    gsap.from("[data-fan]", { x: (k: number) => 160 + k * 90, duration: 0.95, ease: "rack", stagger: 0.09, delay: 0.25, clearProps: "transform" });
  }, { scope: r });
  return (
    <div ref={r} aria-hidden="true" className="mb-7 flex min-h-0 flex-1 gap-[var(--gap)] lg:mb-10">
      {pics.map((p) => (
        <div key={p.src} data-fan className="relative min-h-[150px] flex-1 overflow-hidden rounded-tile bg-tile-2">
          <img src={p.src} alt="" className="absolute inset-0 size-full object-cover" style={{ objectPosition: p.pos }} />
        </div>
      ))}
    </div>
  );
}
function MiniBar() {
  return (
    <span aria-hidden="true" className="flex items-center gap-px">
      <PlateEdge kg={10} size={20} thick={0.22} /><PlateEdge kg={25} size={20} thick={0.22} />
      <span className="h-[3px] w-2.5 bg-steel" />
      <PlateEdge kg={25} size={20} thick={0.22} /><PlateEdge kg={10} size={20} thick={0.22} />
    </span>
  );
}
function EmptyBar() {
  return (
    <svg viewBox="0 0 340 30" className="w-[min(88vw,1100px)]">
      <rect x="0" y="9" width="70" height="12" rx="2" fill="#b7bbc3" /><rect x="270" y="9" width="70" height="12" rx="2" fill="#b7bbc3" />
      <rect x="70" y="12" width="200" height="6" fill="#8f949d" />
      <rect x="66" y="3" width="8" height="24" rx="2" fill="#a3a7b0" /><rect x="266" y="3" width="8" height="24" rx="2" fill="#a3a7b0" />
    </svg>
  );
}
