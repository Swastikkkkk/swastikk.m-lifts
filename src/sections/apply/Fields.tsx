import { useLayoutEffect, useRef, type ReactNode } from "react";
import { FiCheck } from "react-icons/fi";
import { cn } from "@/lib/utils";
import { fmtTel, get, normTel, toggleMulti, type Answers, type Multi, type Step } from "./logic";
import { Tape } from "./Tape";

export interface FieldProps {
  st: Step;
  a: Answers;
  bad: boolean;
  onChange: (v: unknown) => void;
  /** answered with a tap: store it and move on */
  onPick: (v: string) => void;
  onEnter: () => void;
}

/** One tappable module. Goes ink when chosen, and shows its number key on machines with a mouse. */
function Opt({ on, n, className, children, onClick }: { on: boolean; n: number; className?: string; children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      data-rack
      data-opt
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "group/opt relative flex w-full touch-manipulation items-center gap-3 rounded-in px-5 text-left text-[18px] leading-tight font-semibold tracking-[-0.022em] transition-[background-color,color,scale] duration-150 select-none active:scale-[.98] sm:text-[20px]",
        on ? "bg-ink text-tile" : "bg-chalk text-ink hover:bg-tile-2",
        className
      )}
    >
      <span className="flex grow items-center justify-between gap-3">{children}</span>
      <span className="pointer-events-none grid size-6 shrink-0 place-items-center">
        {on ? (
          <FiCheck className="size-6" aria-hidden="true" />
        ) : (
          <kbd aria-hidden="true" className="tnum hidden size-7 place-items-center rounded-[8px] bg-tile font-sans text-[14px] font-medium text-mute [@media(hover:hover)_and_(pointer:fine)]:grid">{n}</kbd>
        )}
      </span>
    </button>
  );
}

/* Typed answers get the same footprint as the options: one big well, tap anywhere in it to type. */
const well = "flex h-[234px] cursor-text items-center rounded-in bg-chalk px-5 transition-shadow duration-200 focus-within:shadow-[inset_0_0_0_2.5px_var(--color-ink)] sm:h-[256px] sm:px-8";
const typed = "w-full min-w-0 bg-transparent font-bold tracking-[-0.045em] caret-ink outline-none placeholder:text-ink/25";

function Phone({ value, bad, onChange, onEnter }: { value: string; bad: boolean; onChange: (v: string) => void; onEnter: () => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const caret = useRef<number | null>(null);
  /* Regrouping "98765 43210" moves the caret to the end; put it back after the same digit. */
  useLayoutEffect(() => {
    if (caret.current === null || !ref.current) return;
    const n = caret.current;
    ref.current.setSelectionRange(n > 5 ? n + 1 : n, n > 5 ? n + 1 : n);
    caret.current = null;
  });
  return (
    <label data-rack className={cn(well, "flex-col items-start justify-center gap-2 sm:gap-3")}>
      <span className="tnum text-[20px] font-semibold tracking-[-0.03em] text-mute sm:text-[28px]">+91</span>
      <input
        ref={ref}
        data-focus
        data-type
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        enterKeyHint="go"
        placeholder="98765 43210"
        aria-label="WhatsApp number"
        aria-invalid={bad}
        aria-describedby="apply-hint apply-err"
        className={cn(typed, "tnum text-[clamp(34px,10.4vw,42px)] leading-tight sm:text-[72px]")}
        value={fmtTel(value)}
        onChange={(e) => {
          const el = e.target, raw = el.value, at = el.selectionStart ?? raw.length;
          const d = normTel(raw);
          caret.current = at >= raw.length ? null : Math.min(d.length, raw.slice(0, at).replace(/\D/g, "").length);
          onChange(d);
        }}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); onEnter(); } }}
      />
    </label>
  );
}

export function Field({ st, a, bad, onChange, onPick, onEnter }: FieldProps) {
  const v = get(a, st);
  switch (st.type) {
    case "choice":
      return (
        <div role="group" aria-labelledby="apply-q" className="grid gap-1.5 sm:gap-2">
          {st.opts.map((o, i) => {
            const [name, price] = o.split(" \u00b7 ");
            return (
              <Opt key={o} n={i + 1} on={v === o} onClick={() => onPick(o)} className="min-h-[54px] sm:min-h-[58px]">
                <span>{name}</span>
                {price && <span className={cn("tnum text-[16px] font-medium sm:text-[18px]", v === o ? "text-fog" : "text-mute")}>{price}</span>}
              </Opt>
            );
          })}
        </div>
      );
    case "tiles":
      return (
        <div role="group" aria-labelledby="apply-q" className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 sm:gap-2">
          {st.opts.map((o, i) => (
            <Opt key={o} n={i + 1} on={v === o} onClick={() => onPick(o)} className="h-[114px] items-start p-4 sm:h-[256px] sm:p-5">
              <span className="absolute bottom-4 left-4 flex items-baseline gap-1.5 sm:bottom-5 sm:left-5 sm:flex-col sm:gap-1">
                <b className="display tnum text-[60px] leading-[.8] sm:text-[84px]">{o}</b>
                <span className={cn("text-[16px] font-medium", v === o ? "text-fog" : "text-mute")}>{st.unit}</span>
              </span>
            </Opt>
          ))}
        </div>
      );
    case "multi": {
      const m = v as Multi;
      const other = m.sel.includes("Other");
      return (
        <div>
          <div role="group" aria-labelledby="apply-q" className="grid grid-cols-2 gap-1.5 sm:gap-2">
            {st.opts.map((o, i) => (
              <Opt key={o} n={i + 1} on={m.sel.includes(o)} onClick={() => onChange(toggleMulti(st, m, o))} className={cn("min-h-[54px] gap-0.5 px-4 text-[clamp(15.5px,4.4vw,17px)] whitespace-nowrap sm:min-h-[58px] sm:px-5", o === st.excl && "col-span-2")}>
                {o}
              </Opt>
            ))}
          </div>
          <input
            data-other
            type="text"
            aria-label="Other injuries"
            placeholder="Tell me in a few words (optional)"
            enterKeyHint="next"
            hidden={!other}
            value={m.other}
            onChange={(e) => onChange({ sel: m.sel, other: e.target.value })}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); onEnter(); } }}
            className="mt-1.5 h-[54px] w-full rounded-in bg-tile px-4 text-[17px] font-medium shadow-[inset_0_0_0_2px_var(--color-ink)] outline-none placeholder:text-mute sm:mt-2 sm:h-[58px] sm:px-5 sm:text-[19px]"
          />
        </div>
      );
    }
    case "slider":
      return <Tape st={st} value={Number(v)} onChange={onChange} onEnter={onEnter} />;
    case "tel":
      return <Phone value={String(v)} bad={bad} onChange={onChange} onEnter={onEnter} />;
    default: {
      const t = String(v);
      return (
        <label data-rack className={well}>
        <input
          data-focus
          data-type
          type="text"
          autoComplete={st.type === "text" ? st.auto : "off"}
          autoCapitalize="words"
          spellCheck={false}
          enterKeyHint="next"
          placeholder={st.type === "text" ? st.ph : ""}
          aria-labelledby="apply-q"
          aria-invalid={bad}
          aria-describedby="apply-err"
          value={t}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); onEnter(); } }}
          className={cn(typed, "leading-tight", t.length > 26 ? "text-[17px] sm:text-[34px]" : t.length > 15 ? "text-[25px] sm:text-[48px]" : "text-[36px] sm:text-[72px]")}
        />
        </label>
      );
    }
  }
}
