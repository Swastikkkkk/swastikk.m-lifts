import { useCallback, useEffect, useRef, useState } from "react";
import { FiArrowLeft, FiArrowRight, FiBookOpen, FiVolume2, FiVolumeX } from "react-icons/fi";
import { gsap, reduced } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { CHAPTERS } from "./story";
import { REPS } from "./LiftReps";
import { setSound } from "./LiftSound";
import LiftStage from "./LiftStage";
import LiftOpen from "./LiftOpen";
import { TopBar, iconBtn } from "./LiftChrome";
import type { OverlayProps } from "./LiftShell";

const KEY = "sl_lift";
const saved = () => {
  try { const n = Number(localStorage.getItem(KEY)); return Number.isInteger(n) && n > 0 && n < 13 ? n : 0; } catch { return 0; }
};

export default function Lift({ jump, onClose, onApply, onOther }: OverlayProps) {
  const [i, setI] = useState<number | null>(null);
  /* the chapter that is open over the stage, and where its print was hanging */
  const [open, setOpen] = useState<{ i: number; from: DOMRect | null; rolled: boolean } | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [sound, setSoundOn] = useState(false);
  const [run, setRun] = useState(0);
  const panel = useRef<HTMLDivElement>(null), root = useRef<HTMLDivElement>(null);

  useEffect(() => { setOpen(null); setI(jump ? jump.i : saved()); }, [jump]);
  useEffect(() => {
    if (i === null) return;
    try { localStorage.setItem(KEY, String(i)); } catch { /* private mode */ }
    CHAPTERS.slice(i, i + 2).forEach((c) => c.photos.forEach((p) => { new Image().src = p.src; }));
  }, [i]);
  useEffect(() => () => setSound(false), []);

  const refocus = () => root.current?.closest<HTMLElement>("[role=dialog]")?.focus({ preventScroll: true });
  const toStage = useCallback((n: number) => {
    refocus();
    setI(n); setRun((r) => r + 1); setLeaving(true);
    const done = () => { setOpen(null); setLeaving(false); };
    if (reduced() || !panel.current) return done();
    gsap.to(panel.current, { yPercent: -100, duration: 0.55, ease: "power3.inOut", onComplete: done });
  }, []);
  const show = useCallback((n: number, from: DOMRect | null = null, rolled = false) => {
    setLeaving(false);
    setI(n); setOpen({ i: n, from, rolled });
  }, []);
  const onLift = useCallback((from: DOMRect | null, rolled: boolean) => { if (i !== null) show(i, from, rolled); }, [i, show]);

  const at = open && !leaving ? open.i : i;
  const showing = !!open && !leaving;
  const last = at === 12;
  const next = useCallback(() => { if (showing && at !== null && at < 12) toStage(at + 1); }, [showing, at, toStage]);
  const back = useCallback(() => { if (at) show(at - 1, null, true); }, [at, show]);

  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      if (e.repeat || at === null) return;
      const onButton = (e.target as HTMLElement).closest?.("button,a");
      if (e.code === "ArrowLeft") { e.preventDefault(); back(); }
      else if (e.code === "ArrowRight") { e.preventDefault(); if (showing) next(); else show(at); }
      else if (showing && !onButton && (e.code === "Space" || e.code === "Enter")) { e.preventDefault(); next(); }
    };
    addEventListener("keydown", kd);
    return () => removeEventListener("keydown", kd);
  }, [at, showing, back, next, show]);

  if (i === null || at === null) return null;
  const dark = showing || REPS[at].dark;
  const hover = dark ? "hover:bg-white/15" : "hover:bg-black/8";
  return (
    <div ref={root} data-lift={showing ? "open" : "stage"} data-chapter={at + 1} className="absolute inset-0">
      <LiftStage key={`${i}-${run}`} i={i} live={!showing} onLift={onLift} />
      {open && (
        <div ref={panel} key={open.i} className="absolute inset-0 z-10">
          <LiftOpen i={open.i} from={open.from} rolled={open.rolled} />
        </div>
      )}

      <TopBar at={at} dark={dark} onClose={onClose}>
        <button type="button" onClick={() => { setSound(!sound); setSoundOn(!sound); }} aria-pressed={sound} aria-label="Sound" className={cn(iconBtn, hover)}>
          {sound ? <FiVolume2 /> : <FiVolumeX />}
        </button>
        <button type="button" onClick={() => onOther(at)} className={cn("flex h-11 items-center gap-2 rounded-full px-3 text-[15px] font-semibold tracking-[-0.02em] [&_svg]:size-[19px]", hover)}>
          <FiBookOpen aria-hidden="true" /> Read
        </button>
      </TopBar>

      <div className={cn("absolute inset-x-[calc(var(--edge)+12px)] bottom-[calc(var(--edge)+14px)] z-20 flex items-center justify-between gap-3", showing && "sm:landscape:justify-end")}>
        {at > 0 ? (
          <button type="button" onClick={back} aria-label="Previous chapter" className={cn(iconBtn, "size-14", dark ? "bg-white/12 text-tile hover:bg-white/20" : "bg-tile-2 text-ink hover:bg-chalk")}><FiArrowLeft /></button>
        ) : <span />}
        {!showing ? (
          <button type="button" onClick={() => show(at)} className={cn("h-14 rounded-full px-6 text-[17px] font-semibold tracking-[-0.02em]", dark ? "bg-white/12 text-tile hover:bg-white/20" : "bg-tile-2 text-ink hover:bg-chalk")}>Skip rep</button>
        ) : last ? (
          <div className="flex min-w-0 items-center justify-end gap-2 max-sm:flex-1">
            <button type="button" onClick={() => toStage(0)} className="hidden h-14 rounded-full px-5 text-[17px] font-semibold tracking-[-0.02em] text-tile hover:bg-white/12 sm:block">Lift it again</button>
            <button type="button" onClick={onApply} className="flex h-14 items-center justify-center gap-2.5 whitespace-nowrap rounded-full bg-tile px-6 text-[17px] font-semibold tracking-[-0.02em] text-ink hover:bg-tile-2 max-sm:flex-1">Start your chapter <FiArrowRight aria-hidden="true" /></button>
          </div>
        ) : (
          <button type="button" onClick={next} className="flex h-14 items-center justify-center gap-2.5 rounded-full bg-tile px-7 text-[17px] font-semibold tracking-[-0.02em] text-ink hover:bg-tile-2 max-sm:flex-1">Next rep <FiArrowRight aria-hidden="true" /></button>
        )}
      </div>
    </div>
  );
}
