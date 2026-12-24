import { useRef, useState } from "react";
import { ToggleGroup } from "radix-ui";
import Counter from "@/components/reactbits/Counter";
import { Tile } from "@/components/system/Tile";
import { ScrollTrigger, reduced, useGSAP } from "@/lib/motion";
import { LIFTS, Rack, type RackHandle, type View } from "./Rack";

const TOTAL = LIFTS.reduce((n, l) => n + l.kg, 0); // 520
const VIEWS: { id: View; label: string }[] = [{ id: "total", label: "Total" }, ...LIFTS.map((l) => ({ id: l.id as View, label: l.name }))];
const COPY: Record<View, { head: string; body: string }> = {
  total: { head: "Squat, bench, deadlift total", body: "180 squat, 110 bench, 230 deadlift. Pulled conventional, on a competition platform." },
  squat: { head: "Squat", body: "The 20 kg bar, then 25, 25, 25 and 5 on each side." },
  bench: { head: "Bench", body: "The 20 kg bar, then 25 and 20 on each side." },
  deadlift: { head: "Deadlift", body: "The 20 kg bar, then 25, 25, 25, 20 and 10 on each side. Pulled conventional, on a competition platform." },
};

export function Total() {
  const root = useRef<HTMLDivElement>(null);
  const rack = useRef<RackHandle>(null);
  const [view, setView] = useState<View>("total");
  const [value, setValue] = useState(TOTAL);
  const touched = useRef(false);

  const pick = (v: View) => {
    touched.current = true;
    setView(v);
    setValue(v === "total" ? TOTAL : LIFTS.find((l) => l.id === v)!.kg);
    rack.current?.show(v);
  };

  /* First look: three empty bars, 60 kg. They get loaded one after the other and the number adds up. */
  useGSAP(
    () => {
      const el = root.current!;
      if (reduced() || el.getBoundingClientRect().top < window.innerHeight * 0.6) return;
      rack.current?.strip();
      setValue(LIFTS.length * 20);
      ScrollTrigger.create({
        trigger: el,
        start: "top 55%",
        once: true,
        onEnter: () => {
          if (touched.current) return;
          let sum = LIFTS.length * 20;
          rack.current?.rack((i) => {
            sum += LIFTS[i].kg - 20;
            if (!touched.current) setValue(sum);
          });
        },
      });
    },
    { scope: root }
  );

  const at = VIEWS.findIndex((v) => v.id === view);
  return (
    <Tile ref={root} tone="ink" pad={false} className="grid lg:min-h-[min(720px,86svh)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[auto_1fr]">
      <div className="p-[var(--pad)] pb-0">
        <div className="flex items-start leading-none" role="img" aria-label={`${value} kg`}>
          <span aria-hidden="true" className="display -ml-[.035em] text-[clamp(120px,41vw,250px)] lg:text-[clamp(170px,18vw,360px)]">
            <Counter value={value} fontSize="inherit" fontWeight={700} duration={0.6} bounce={0.12} fade={0.08} intro={false} gap={0} digitStyle={{ letterSpacing: "-.05em" }} />
          </span>
          <span aria-hidden="true" className="h-md mt-[.55em] text-fog">kg</span>
        </div>

        <ToggleGroup.Root
          type="single"
          value={view}
          onValueChange={(v) => v && pick(v as View)}
          aria-label="Show the total or one lift"
          className="relative mt-6 grid grid-cols-4 rounded-full bg-ink-2 p-1 lg:mt-9 lg:max-w-[460px]"
        >
          <span aria-hidden="true" className="absolute inset-y-1 left-1 w-[calc((100%-8px)/4)] rounded-full bg-tile transition-transform duration-500 ease-rack" style={{ transform: `translateX(${at * 100}%)` }} />
          {VIEWS.map((v) => (
            <ToggleGroup.Item
              key={v.id}
              value={v.id}
              className="relative h-12 rounded-full text-[15px] font-semibold tracking-[-0.02em] text-fog transition-colors duration-300 hover:text-tile focus-visible:outline-white data-[state=on]:text-ink sm:text-[16px]"
            >
              {v.label}
            </ToggleGroup.Item>
          ))}
        </ToggleGroup.Root>
      </div>
      <div className="relative mt-3 h-[clamp(320px,94vw,560px)] overflow-clip lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:h-auto">
        <Rack ref={rack} onPick={pick} className="absolute inset-x-[clamp(14px,2vw,32px)] inset-y-[clamp(12px,2vw,32px)] h-[calc(100%-2*clamp(12px,2vw,32px))] w-[calc(100%-2*clamp(14px,2vw,32px))] overflow-visible" />
      </div>
      <div className="min-h-[150px] p-[var(--pad)] pt-3 sm:min-h-0 lg:self-end" aria-live="polite">
        <div className="max-w-[30em]">
          <h3 className="lead font-semibold">{COPY[view].head}</h3>
          <p className="lead mt-1 text-fog lg:min-h-[4.4em]">{COPY[view].body}</p>
        </div>
      </div>
    </Tile>
  );
}
