import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Tabs } from "radix-ui";
import { gsap, reduced } from "@/lib/motion";
import { PLATE } from "@/lib/plates";
import { cn } from "@/lib/utils";
import { OFFERS, SLEEVE_KG, slide, type OfferId } from "./data";
import { useRackIn } from "./useRackIn";
import { Viz } from "./Viz";

/* Geometry in px at --t:1. Everything is a CSS expression, so the resting layout is right
   before any script runs and stays right through a resize. */
const THICK = [106, 92, 78, 66, 58];
const GAP = 6;
const HEAD = 78;
const TAIL = 70;
const SUM = THICK.reduce((a, b) => a + b, 0);
const leftOf = (i: number) => `calc(var(--t) * ${HEAD + THICK.slice(0, i).reduce((a, b) => a + b, 0)}px + ${GAP * (i + 1)}px)`;
/** The open space on the sleeve: what is left when the five plates sit together. */
const OPEN = `(100cqw - var(--t) * ${HEAD + SUM + TAIL}px - ${GAP * 7}px)`;

/* --k1..--k4 say how far each plate has slid towards the end of the bar (0 packed, 1 pushed out).
   A module is simply the space between plate i and plate i+1, so plates wipe it open and shut. */
const k = (i: number) => (i === 0 ? "0" : i === 5 ? "1" : `var(--k${i})`);
const REST = { "--k1": 1, "--k2": 1, "--k3": 1, "--k4": 1, ...Object.fromEntries(THICK.map((_, i) => [`--o${i}`, 0])), "--p": 0 } as CSSProperties;

export function Sleeve({ order }: { order: OfferId[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(0);
  const [shown, setShown] = useState(true);
  const ks = useRef([0, 1, 1, 1, 1, 1]);
  const at = useRef(0);
  const busy = useRef(false);
  const intent = useRef<number | undefined>(undefined);

  const paint = () => {
    for (let i = 1; i < 5; i++) root.current?.style.setProperty(`--k${i}`, ks.current[i].toFixed(5));
  };
  const seat = (to: number) => {
    gsap.killTweensOf(ks.current);
    for (let i = 1; i < 5; i++) ks.current[i] = i > to ? 1 : 0;
    paint();
  };
  const go = (to: number) => {
    window.clearTimeout(intent.current);
    if (to === at.current) return;
    const from = at.current;
    at.current = to;
    setOpen(to);
    if (reduced()) return seat(to);
    busy.current = true;
    const right = to > from;
    gsap.killTweensOf(ks.current);
    let last = 0;
    for (let i = 1; i < 5; i++) {
      const goal = i > to ? 1 : 0;
      if (Math.abs(ks.current[i] - goal) < 0.001) continue;
      const wait = Math.max(0, right ? i - from - 1 : from - i) * 0.055;
      last = Math.max(last, wait);
      gsap.to(ks.current, { [i]: goal, duration: 0.72, delay: wait, ease: slide, onUpdate: paint });
    }
    gsap.delayedCall(last + 0.6, () => {
      busy.current = false;
    });
  };

  /* A new order means a new load: start again from the first plate. */
  const key = order.join();
  const was = useRef(key);
  useEffect(() => {
    if (was.current === key) return;
    was.current = key;
    at.current = 0;
    setOpen(0);
    seat(0);
  }, [key]);

  const vars = (o: number) => Object.fromEntries(THICK.map((_, i) => [`--o${i}`, o]));
  useRackIn(
    root,
    key,
    () => {
      gsap.set(root.current, { ...vars(1), "--p": 1 });
      setShown(false);
    },
    () => {
      const el = root.current;
      const tl = gsap.timeline();
      THICK.forEach((_, i) => tl.to(el, { [`--o${i}`]: 0, duration: 0.85, ease: slide }, i * 0.11));
      tl.to(el, { "--p": 0, duration: 0.7, ease: "power4.inOut" }, 0.35);
      tl.call(() => setShown(true), undefined, 0.6);
    }
  );
  useEffect(() => () => window.clearTimeout(intent.current), []);

  return (
    <Tabs.Root value={order[open]} onValueChange={(v) => go(order.indexOf(v as OfferId))} asChild>
      <div
        ref={root}
        style={REST}
        className="@container relative h-[clamp(540px,68vh,720px)] overflow-clip rounded-tile bg-ink [--in:14px] [--t:.78] xl:[--t:1] 2xl:[--t:1.18]"
      >
        <Bar />
        {order.map((id, i) => {
          const on = open === i;
          const item = OFFERS[id];
          return (
            <Tabs.Content
              key={i}
              value={id}
              forceMount
              inert={!on}
              tabIndex={-1}
              className="absolute inset-y-[var(--in)] outline-none"
              style={{
                left: `calc(${leftOf(i)} + var(--t) * ${THICK[i]}px + ${GAP}px)`,
                width: `calc(${OPEN} - ${GAP}px)`,
                clipPath: `inset(0 calc((1 - ${k(i + 1)}) * ${OPEN} + var(--p) * 100%) 0 calc(${k(i)} * ${OPEN}) round var(--radius-in))`,
              }}
            >
              <div className="@container h-full bg-tile">
                <div className="grid h-full grid-rows-[auto_minmax(0,1fr)] gap-2.5 p-2.5 @min-[720px]:grid-cols-[minmax(0,.72fr)_minmax(0,1fr)] @min-[720px]:grid-rows-1">
                  <div className="flex flex-col gap-3 p-4 @min-[720px]:justify-between @min-[720px]:p-6">
                    <h3 className="display text-[36px] leading-[.98] @min-[720px]:text-[clamp(44px,3.95vw,76px)]">{item.title}</h3>
                    <p className="lead max-w-[24ch] text-mute @max-[719px]:max-w-none">{item.line}</p>
                  </div>
                  <div className="min-h-0 overflow-clip rounded-in bg-tile-2">
                    <Viz id={id} kg={SLEEVE_KG[i]} play={on && shown} />
                  </div>
                </div>
              </div>
            </Tabs.Content>
          );
        })}
        <Tabs.List aria-label="What you get" className="pointer-events-none absolute inset-0">
          {order.map((id, i) => {
            const p = PLATE[SLEEVE_KG[i]];
            const light = p.kg === 5;
            return (
              <Tabs.Trigger
                key={i}
                value={id}
                onPointerMove={(e) => {
                  if (e.pointerType !== "mouse" || busy.current || at.current === i || intent.current) return;
                  intent.current = window.setTimeout(() => {
                    intent.current = undefined;
                    go(i);
                  }, 170);
                }}
                onPointerLeave={() => {
                  window.clearTimeout(intent.current);
                  intent.current = undefined;
                }}
                className="group pointer-events-auto absolute top-1/2 cursor-pointer outline-none"
                style={{
                  left: leftOf(i),
                  width: `calc(var(--t) * ${THICK[i]}px)`,
                  height: `calc((100% - 2 * var(--in)) * ${p.h})`,
                  transform: `translate(calc(${k(i)} * ${OPEN} + var(--o${i}) * 100cqw), -50%)`,
                }}
              >
                <span
                  className="absolute inset-0 rounded-[14px] group-focus-visible:shadow-[0_0_0_3px_var(--color-ink),0_0_0_6px_#fff]"
                  style={{ background: p.color }}
                />
                {/* the raised rims either side of the weight-forged groove */}
                <span className="absolute inset-y-0 left-[13%] w-px" style={{ background: light ? "rgb(15 16 19 / .14)" : "rgb(0 0 0 / .22)" }} />
                <span className="absolute inset-y-0 right-[13%] w-px" style={{ background: light ? "rgb(15 16 19 / .14)" : "rgb(0 0 0 / .22)" }} />
                <span className="relative flex h-full flex-col items-center justify-between py-[calc(var(--t)*24px)]" style={{ color: p.on }}>
                  <span
                    className={cn("leading-none font-semibold tracking-[-0.03em] whitespace-nowrap transition-opacity duration-300 [writing-mode:vertical-rl]", open === i && "opacity-0")}
                    style={{ fontSize: `calc(var(--t) * ${[33, 31, 28, 25, 23][i]}px)` }}
                  >
                    {OFFERS[id].title}
                  </span>
                  <span className="tnum font-bold tracking-[-0.04em]" style={{ fontSize: `calc(var(--t) * ${[30, 27, 24, 21, 20][i]}px)`, lineHeight: 1 }} aria-hidden="true">
                    {p.kg}
                  </span>
                </span>
              </Tabs.Trigger>
            );
          })}
        </Tabs.List>
      </div>
    </Tabs.Root>
  );
}

/** Shaft, collar and sleeve, in flat steel. */
function Bar() {
  return (
    <div aria-hidden="true" className="absolute inset-0">
      <span className="absolute top-1/2 left-0 h-[calc(var(--t)*20px)] w-[calc(var(--t)*50px)] -translate-y-1/2 bg-[#8b8f98]" />
      <span className="absolute top-1/2 h-[calc(var(--t)*34px)] -translate-y-1/2 rounded-r-[6px] bg-steel" style={{ left: "calc(var(--t) * 60px)", right: "calc(var(--t) * 20px)" }}>
        <span className="absolute inset-x-0 top-[22%] h-[16%] bg-white/45" />
        <span className="absolute inset-x-0 bottom-0 h-[24%] rounded-br-[6px] bg-black/15" />
      </span>
      <span className="absolute top-1/2 h-[calc(var(--t)*104px)] w-[calc(var(--t)*36px)] -translate-y-1/2 rounded-[8px] bg-[#d4d7dc]" style={{ left: "calc(var(--t) * 42px)" }}>
        <span className="absolute inset-y-0 right-[24%] w-px bg-black/20" />
      </span>
    </div>
  );
}
