import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Accordion } from "radix-ui";
import { FiMinus, FiPlus } from "react-icons/fi";
import { gsap, reduced } from "@/lib/motion";
import { PLATE } from "@/lib/plates";
import { OFFERS, PILE_KG, slide, type OfferId } from "./data";
import { useRackIn } from "./useRackIn";
import { Viz } from "./Viz";

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;
const WIDTH = [88, 91, 94, 97, 100];
const TALL = [58, 62, 66, 70, 76];

/**
 * The same plates lying on the floor. Exactly one module is open and they are all the same
 * height, so the page never changes length and nothing below it has to be re-measured.
 */
export function Pile({ order }: { order: OfferId[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(0);
  const [shown, setShown] = useState(true);
  const before = useRef<{ tops: number[]; tapped: number } | null>(null);
  const heads = () => gsap.utils.toArray<HTMLElement>("[data-head]", root.current);

  const go = (to: number) => {
    if (to < 0 || to === open) return;
    before.current = { tops: heads().map((h) => h.getBoundingClientRect().top), tapped: to };
    setOpen(to);
  };
  useIso(() => {
    const b = before.current;
    if (!b || !root.current) return;
    before.current = null;
    const els = heads();
    /* Keep the plate under the thumb exactly where it was. */
    window.scrollBy({ top: els[b.tapped].getBoundingClientRect().top - b.tops[b.tapped], behavior: "instant" });
    /* Tapped low on the screen: bring its module up into view. */
    const head = els[b.tapped].getBoundingClientRect().top;
    const over = root.current.querySelector("[data-panel]")!.getBoundingClientRect().bottom + 12 - innerHeight;
    if (over > 0 && head > 84) window.scrollBy({ top: Math.min(over, head - 84), behavior: reduced() ? "instant" : "smooth" });
    if (reduced()) return;
    els.forEach((h, i) => {
      const d = b.tops[i] - h.getBoundingClientRect().top;
      if (Math.abs(d) > 1) gsap.fromTo(h, { y: d }, { y: 0, duration: 0.62, delay: Math.abs(i - b.tapped) * 0.03, ease: slide, clearProps: "transform" });
    });
    gsap.fromTo(root.current.querySelector("[data-panel]"), { clipPath: "inset(0 0 100% 0 round 20px)" }, { clipPath: "inset(0 0 0% 0 round 20px)", duration: 0.62, ease: slide, clearProps: "clipPath" });
  }, [open]);

  const key = order.join();
  const was = useRef(key);
  useEffect(() => {
    if (was.current === key) return;
    was.current = key;
    setOpen(0);
  }, [key]);

  useRackIn(
    root,
    key,
    () => {
      gsap.set(heads(), { y: -70, autoAlpha: 0 });
      gsap.set(root.current!.querySelector("[data-panel]"), { clipPath: "inset(0 0 100% 0 round 20px)" });
      setShown(false);
    },
    () => {
      const tl = gsap.timeline();
      tl.to(heads(), { y: 0, duration: 0.6, ease: slide, stagger: { each: 0.09, from: "end" } })
        .to(heads(), { autoAlpha: 1, duration: 0.12, stagger: { each: 0.09, from: "end" }, clearProps: "opacity,visibility" }, 0)
        .to(root.current!.querySelector("[data-panel]"), { clipPath: "inset(0 0 0% 0 round 20px)", duration: 0.6, ease: "power3.out", clearProps: "clipPath" }, 0.4)
        .call(() => setShown(true), undefined, 0.5);
    }
  );

  return (
    <Accordion.Root ref={root} type="single" value={order[open]} onValueChange={(v) => go(order.indexOf(v as OfferId))} className="flex flex-col items-center gap-1.5">
      {order.map((id, i) => {
        const p = PLATE[PILE_KG[i]];
        const on = i === open;
        const Icon = on ? FiMinus : FiPlus;
        const rim = p.kg === 5 ? "rgb(15 16 19 / .13)" : "rgb(0 0 0 / .2)";
        return (
          <Accordion.Item key={i} value={id} className="contents">
            <Accordion.Header data-head className="relative z-10 flex" style={{ width: `${WIDTH[i]}%` }}>
              <Accordion.Trigger
                className="relative flex w-full items-center justify-between gap-3 overflow-clip rounded-[13px] px-[clamp(15px,4.6vw,20px)] text-left text-[clamp(16px,4.6vw,18px)] leading-tight font-semibold tracking-[-0.03em] sm:text-[22px]"
                style={{ height: TALL[i], background: p.color, color: p.on, boxShadow: p.kg === 5 ? "inset 0 0 0 1px rgb(15 16 19 / .16)" : undefined }}
              >
                <span className="absolute inset-x-0 top-[13%] h-px" style={{ background: rim }} />
                <span className="absolute inset-x-0 bottom-[13%] h-px" style={{ background: rim }} />
                <span>{OFFERS[id].title}</span>
                <Icon className="size-5 shrink-0" aria-hidden="true" />
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Content data-panel className="w-full overflow-clip rounded-[20px] bg-tile">
              <div className="flex h-[504px] flex-col p-2 sm:h-[600px] sm:p-2.5">
                <p className="lead px-3 pt-2.5 pb-3.5 sm:text-[21px]">{OFFERS[id].line}</p>
                <div className="min-h-0 flex-1 overflow-clip rounded-[14px] bg-tile-2">
                  <Viz id={id} kg={PILE_KG[i]} play={shown} />
                </div>
              </div>
            </Accordion.Content>
          </Accordion.Item>
        );
      })}
    </Accordion.Root>
  );
}
