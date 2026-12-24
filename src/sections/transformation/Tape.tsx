import { forwardRef, useImperativeHandle, useRef, type PointerEvent } from "react";

const FROM = 60, TO = 110;
export const LO = 68, HI = 102;
const TICKS = Array.from({ length: TO - FROM + 1 }, (_, i) => FROM + i);
export interface TapeHandle { set: (kg: number) => void }

/** The scale: a tape from 60 to 110 that slides under a fixed needle. Drag it sideways to weigh in yourself. */
export const Tape = forwardRef<TapeHandle, { onInput: (kg: number) => void }>(function Tape({ onInput }, ref) {
  const tape = useRef<HTMLDivElement>(null);
  const gain = useRef<HTMLDivElement>(null);
  const kg = useRef(HI);
  const from = useRef<{ x: number; kg: number; u: number } | null>(null);

  useImperativeHandle(ref, () => ({
    set(v) {
      kg.current = v;
      tape.current!.style.transform = `translateX(calc(var(--u) * ${FROM - v}))`;
      gain.current!.style.transform = `scaleX(${(v - LO) / (HI - LO)})`;
    },
  }));

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    from.current = { x: e.clientX, kg: kg.current, u: tape.current!.offsetWidth / (TO - FROM) };
  };
  const move = (e: PointerEvent) => {
    const f = from.current;
    if (f) onInput(Math.min(HI, Math.max(LO, f.kg - (e.clientX - f.x) / f.u)));
  };
  const up = () => (from.current = null);

  return (
    <div
      aria-hidden="true"
      className="relative cursor-grab touch-pan-y overflow-clip select-none active:cursor-grabbing [--u:clamp(13px,1.35vw,24px)]"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      <div ref={tape} className="relative left-1/2 h-[clamp(84px,14svh,150px)]" style={{ width: `calc(var(--u) * ${TO - FROM})`, transform: `translateX(calc(var(--u) * ${FROM - HI}))` }}>
        <div className="absolute inset-x-0 top-0 h-[2px] bg-ink/15" />
        <div ref={gain} className="absolute top-0 h-[10px] origin-left bg-ink" style={{ left: `calc(var(--u) * ${LO - FROM})`, width: `calc(var(--u) * ${HI - LO})` }} />
        {TICKS.map((v) => {
          const major = v % 5 === 0, end = v === LO || v === HI;
          return (
            <div key={v} className="absolute top-0 h-full" style={{ left: `calc(var(--u) * ${v - FROM})` }}>
              <i className={`absolute top-0 -ml-px w-[2px] ${end ? "h-[66%] bg-ink" : major ? "h-[36%] bg-ink/45" : "h-[20%] bg-ink/25"}`} />
              {major && <b className="tnum absolute top-[42%] -translate-x-1/2 text-[clamp(14px,1.25vw,20px)] font-medium text-mute">{v}</b>}
              {end && (
                <span className="absolute top-[74%] -translate-x-1/2 tnum text-[clamp(18px,1.7vw,28px)] leading-none font-semibold tracking-[-0.03em]">
                  {v}
                </span>
              )}
            </div>
          );
        })}
      </div>
      {/* the needle never moves, he does */}
      <svg viewBox="0 0 24 60" className="absolute top-0 left-1/2 h-[clamp(40px,7svh,72px)] -translate-x-1/2" aria-hidden="true">
        <path d="M2 0H22L13.4 56.5a1.4 1.4 0 0 1-2.8 0Z" fill="#0f1013" stroke="#fff" strokeWidth="2" />
      </svg>
    </div>
  );
});
