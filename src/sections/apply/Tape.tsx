import { memo, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { FiMinus, FiPlus } from "react-icons/fi";
import { gsap, reduced } from "@/lib/motion";
import type { SliderStep } from "./logic";

const SP = 13; // px per unit

/* His own two numbers on the weight tape: where he started and where he is. */
const MARKS: Record<string, Record<number, string>> = { "Current weight (kg)": { 68: "me, then", 102: "me, now" } };

const Ticks = memo(function Ticks({ st }: { st: SliderStep }) {
  const marks = MARKS[st.label] || {};
  const from = st.min - 14, to = st.max + 14;
  return (
    <>
      {Array.from({ length: to - from + 1 }, (_, i) => {
        const n = from + i, live = n >= st.min && n <= st.max;
        const ten = n % 10 === 0, five = n % 5 === 0;
        return (
          <span key={n} className="absolute top-0 flex -translate-x-1/2 flex-col items-center" style={{ left: (n - st.min) * SP, opacity: live ? 1 : 0.22 }}>
            <i className="block w-[1.5px] bg-ink" style={{ height: ten ? 28 : five ? 21 : 13, opacity: ten ? 0.9 : five ? 0.55 : 0.28 }} />
            {ten && live && <b className="tnum mt-2.5 text-[15px] leading-none font-semibold">{n}</b>}
            {marks[n] && <em className="absolute top-[60px] text-[13px] leading-none whitespace-nowrap text-mute not-italic">{marks[n]}</em>}
          </span>
        );
      })}
    </>
  );
});

function Bump({ label, icon: Icon, onBump }: { label: string; icon: typeof FiPlus; onBump: () => void }) {
  const t = useRef<{ to?: number; iv?: number }>({});
  const fn = useRef(onBump);
  useEffect(() => { fn.current = onBump; });
  const stop = () => { clearTimeout(t.current.to); clearInterval(t.current.iv); };
  useEffect(() => stop, []);
  return (
    <button
      type="button"
      aria-label={label}
      className="grid size-14 shrink-0 touch-manipulation place-items-center rounded-full bg-chalk text-[22px] transition-[background-color,scale] duration-150 select-none hover:bg-tile-2 active:scale-[.92] active:bg-ink active:text-tile sm:size-16"
      onPointerDown={(e) => {
        if (e.button) return;
        fn.current();
        stop();
        t.current.to = window.setTimeout(() => { t.current.iv = window.setInterval(() => fn.current(), 60); }, 380);
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
      onClick={(e) => { if (e.detail === 0) fn.current(); }}
    >
      <Icon aria-hidden="true" />
    </button>
  );
}

/** A number you set by pulling a tape measure under a needle, holding - or +, or typing. */
export function Tape({ st, value, onChange, onEnter }: { st: SliderStep; value: number; onChange: (n: number) => void; onEnter: () => void }) {
  const strip = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const pos = useRef({ v: value });
  const now = useRef(value);
  const drag = useRef<{ x: number; v: number; moved: number; lx: number; lt: number; vel: number } | null>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const clamp = (n: number) => Math.max(st.min, Math.min(st.max, n));

  const paint = () => gsap.set(strip.current, { x: -(pos.current.v - st.min) * SP });
  const emit = (n: number) => {
    const v = clamp(Math.round(n));
    if (v !== now.current) { now.current = v; onChange(v); }
  };
  const glide = (to: number, duration = 0.35) => {
    gsap.killTweensOf(pos.current);
    if (reduced()) { pos.current.v = to; paint(); emit(to); return; }
    gsap.to(pos.current, { v: to, duration, ease: "power3.out", onUpdate: () => { paint(); if (duration > 0.35) emit(pos.current.v); }, onComplete: () => emit(to) });
  };
  const set = (n: number) => { const v = clamp(Math.round(n)); emit(v); glide(v); };

  useEffect(() => {
    paint();
    const o = pos.current;
    return () => { gsap.killTweensOf(o); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const down = (e: PointerEvent) => {
    if (e.button) return;
    gsap.killTweensOf(pos.current);
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, v: pos.current.v, moved: 0, lx: e.clientX, lt: e.timeStamp, vel: 0 };
  };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    d.moved = Math.max(d.moved, Math.abs(dx));
    const dt = Math.max(1, e.timeStamp - d.lt);
    d.vel = d.vel * 0.6 + ((e.clientX - d.lx) / dt) * 0.4;
    d.lx = e.clientX;
    d.lt = e.timeStamp;
    let v = d.v - dx / SP;
    if (v < st.min) v = st.min - (st.min - v) * 0.3;
    if (v > st.max) v = st.max + (v - st.max) * 0.3;
    pos.current.v = v;
    paint();
    emit(v);
  };
  const up = (e: PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (d.moved < 5) {
      if (e.type === "pointercancel") return glide(now.current);
      const r = box.current!.getBoundingClientRect();
      return set(pos.current.v + (e.clientX - r.left - r.width / 2) / SP);
    }
    const throwBy = e.timeStamp - d.lt > 80 || e.type === "pointercancel" ? 0 : (d.vel * 260) / SP;
    const to = clamp(Math.round(pos.current.v - throwBy));
    glide(to, Math.min(1.1, 0.36 + Math.abs(to - pos.current.v) * 0.03));
  };
  const keys = (e: KeyboardEvent) => {
    const by: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 };
    if (e.key in by) { e.preventDefault(); set(now.current + by[e.key]); }
    else if (e.key === "Home") { e.preventDefault(); set(st.min); }
    else if (e.key === "End") { e.preventDefault(); set(st.max); }
    else if (e.key === "Enter") { e.preventDefault(); onEnter(); }
  };

  const text = draft ?? String(value);
  return (
    <div>
      <div data-rack className="flex items-center justify-between gap-2">
        <Bump label="Decrease" icon={FiMinus} onBump={() => set(now.current - 1)} />
        <div className="flex min-w-0 items-baseline justify-center gap-1.5">
          {/* the hidden twin gives the field the exact width of its number */}
          <span className="tnum display relative inline-block text-[clamp(84px,25vw,104px)] leading-none sm:text-[120px]">
          <span aria-hidden="true" className="invisible px-[.04em] whitespace-pre">{text || "0"}</span>
          <input
            className="absolute inset-0 w-full bg-transparent text-center caret-ink outline-none selection:bg-tile-2 selection:text-ink"
            type="text"
            inputMode="numeric"
            enterKeyHint="next"
            autoComplete="off"
            aria-label={st.label}
            value={text}
            onFocus={(e) => { setDraft(String(value)); const t = e.currentTarget; requestAnimationFrame(() => t.select()); }}
            onChange={(e) => {
              const d = e.target.value.replace(/\D/g, "").slice(0, 3);
              setDraft(d);
              if (d && +d >= st.min && +d <= st.max) set(+d);
            }}
            onBlur={() => { if (draft) set(+draft); setDraft(null); }}
            onKeyDown={(e) => {
              if (e.key === "Enter") { e.preventDefault(); if (draft) set(+draft); onEnter(); }
              if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                e.preventDefault();
                set(now.current + (e.key === "ArrowUp" ? 1 : -1));
                setDraft(String(now.current));
              }
            }}
          />
          </span>
          <span className="text-[22px] font-semibold tracking-[-0.03em] text-mute sm:text-[30px]">{st.unit}</span>
        </div>
        <Bump label="Increase" icon={FiPlus} onBump={() => set(now.current + 1)} />
      </div>
      <div
        data-rack
        ref={box}
        role="slider"
        tabIndex={0}
        data-focus
        aria-label={`${st.label} slider`}
        aria-valuemin={st.min}
        aria-valuemax={st.max}
        aria-valuenow={value}
        aria-valuetext={`${value} ${st.unit}`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={keys}
        className="relative mt-3 h-[86px] cursor-grab touch-pan-y overflow-clip rounded-in bg-chalk select-none active:cursor-grabbing sm:mt-4 sm:h-[92px]"
      >
        <div ref={strip} aria-hidden="true" className="absolute top-0 left-1/2 pt-px sm:top-0.5" style={{ transform: `translateX(${-(value - st.min) * SP}px)` }}>
          <Ticks st={st} />
        </div>
        <span aria-hidden="true" className="absolute top-0 left-1/2 h-[34px] w-[4px] -translate-x-1/2 rounded-b-full bg-ink" />
      </div>
      <p data-rack className="small mt-2 text-center text-mute">Drag the tape, hold a button or type it.</p>
    </div>
  );
}
