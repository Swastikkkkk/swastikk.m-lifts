import { useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { Dialog } from "radix-ui";
import { FiArrowLeft, FiArrowRight, FiX } from "react-icons/fi";
import { Photo } from "@/components/system/Photo";
import { IMG } from "@/lib/images";
import { gsap, reduced, useGSAP } from "@/lib/motion";
import type { Shot } from "./FocusCards";

interface Props {
  shots: Shot[];
  /** null = closed */
  index: number | null;
  onIndex: (i: number) => void;
  onClosed: () => void;
  /** the card a photo grows out of and goes back into */
  cardOf: (i: number) => HTMLElement | null | undefined;
  sizes?: string;
}

/* Aceternity's Expandable Card: the cropped card and the full photo are the same object.
   The full photo starts scaled and clipped to exactly what the card was showing. */
export function ExpandableCard(props: Props) {
  const { index } = props;
  return (
    <Dialog.Root open={index !== null}>
      <Dialog.Portal>{index !== null && <Stage {...props} index={index} />}</Dialog.Portal>
    </Dialog.Root>
  );
}

function Stage({ shots, index, onIndex, onClosed, cardOf, sizes }: Props & { index: number }) {
  const root = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [last, setLast] = useState<{ i: number; dir: number } | null>(null);
  const closing = useRef(false);
  const shot = shots[index];

  const fromCard = () => {
    const card = cardOf(index), f = frame.current;
    if (!card || !f) return null;
    gsap.set(f, { clearProps: "transform,clipPath" });
    const c = card.getBoundingClientRect(), d = f.getBoundingClientRect(), m = IMG[shot.name];
    const s = Math.max(c.width / m.w, c.height / m.h), k = (m.w * s) / d.width;
    const x = c.left - (m.w * s - c.width) * (shot.at[0] / 100), y = c.top - (m.h * s - c.height) * (shot.at[1] / 100);
    const l = (c.left - x) / k, t = (c.top - y) / k;
    return {
      x: x - d.left, y: y - d.top, scale: k, transformOrigin: "0 0",
      clipPath: `inset(${t}px ${Math.max(0, d.width - l - c.width / k)}px ${Math.max(0, d.height - t - c.height / k)}px ${l}px round 6px)`,
    };
  };
  const rest = { x: 0, y: 0, scale: 1, clipPath: "inset(0px 0px 0px 0px round 20px)" };

  useGSAP(() => {
    if (reduced()) return;
    const from = fromCard();
    if (from) gsap.fromTo(frame.current, from, { ...rest, duration: 0.7, ease: "expo.out" });
    gsap.from("[data-veil]", { opacity: 0, duration: 0.35, ease: "none" });
    gsap.from("[data-ui]", { opacity: 0, duration: 0.3, delay: 0.25 });
  }, { scope: root });

  // while a photo is out, its slot in the rack is empty
  useLayoutEffect(() => {
    const img = cardOf(index)?.querySelector("img");
    if (!img) return;
    img.style.opacity = "0";
    return () => {
      img.style.opacity = "";
    };
  }, [cardOf, index]);

  // next photo slides over the last one from the side you asked for
  useGSAP(() => {
    if (!last || reduced()) return;
    gsap.fromTo("[data-now]", { clipPath: last.dir > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)", xPercent: last.dir * 6 }, { clipPath: "inset(0 0 0 0%)", xPercent: 0, duration: 0.6, ease: "expo.out" });
  }, { scope: root, dependencies: [last] });

  const go = (dir: number) => {
    const n = index + dir;
    if (closing.current || n < 0 || n >= shots.length) return;
    setLast({ i: index, dir });
    onIndex(n);
  };
  const close = () => {
    if (closing.current) return;
    closing.current = true;
    const to = reduced() ? null : fromCard();
    if (!to) return onClosed();
    gsap.set(frame.current, { ...rest, transformOrigin: "0 0" });
    gsap.to("[data-ui]", { opacity: 0, duration: 0.12 });
    gsap.to("[data-veil]", { opacity: 0, duration: 0.4, delay: 0.08, ease: "none" });
    gsap.to(frame.current, { ...to, duration: 0.5, ease: "expo.inOut", onComplete: onClosed });
  };

  const from = useRef<{ x: number; y: number } | null>(null);
  const up = (e: PointerEvent) => {
    const f = from.current;
    from.current = null;
    if (!f) return;
    const dx = e.clientX - f.x, dy = e.clientY - f.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    else if (dy > 90) close();
  };

  const m = IMG[shot.name];
  const ui = "grid size-12 shrink-0 place-items-center rounded-full bg-ink-3 text-white transition-colors duration-200 hover:bg-white hover:text-ink disabled:pointer-events-none disabled:opacity-35 focus-visible:outline-white";
  return (
    <Dialog.Content
      ref={root}
      aria-describedby={undefined}
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center text-white outline-none"
      onEscapeKeyDown={(e) => { e.preventDefault(); close(); }}
      onInteractOutside={(e) => e.preventDefault()}
      onCloseAutoFocus={(e) => {
        e.preventDefault();
        cardOf(index)?.querySelector("button")?.focus({ preventScroll: true });
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
    >
      <div data-veil className="absolute inset-0 bg-ink" onClick={close} />
      <div
        ref={frame}
        className="relative touch-none overflow-clip rounded-[20px] bg-ink-2 select-none [--room:180px] max-lg:-top-[36px] lg:[--room:48px]"
        style={{ aspectRatio: `${m.w} / ${m.h}`, width: `min(100vw - 16px, calc((100svh - var(--room)) * ${m.w / m.h}))` }}
        onPointerDown={(e) => (from.current = { x: e.clientX, y: e.clientY })}
        onPointerUp={up}
        onPointerCancel={() => (from.current = null)}
      >
        {last && <Photo key={`p${last.i}`} name={shots[last.i].name} sizes={sizes} alt="" priority draggable={false} className="absolute inset-0 size-full object-cover" />}
        <div data-now className="absolute inset-0">
          <Photo key={shot.name} name={shot.name} sizes={sizes} priority draggable={false} className="size-full object-cover" />
        </div>
      </div>
      <div data-ui className="absolute inset-x-0 bottom-0 flex h-[88px] items-center gap-3 px-4 lg:px-8">
        <Dialog.Title className="h-md min-w-0 flex-1 max-sm:text-[20px]" aria-live="polite">{shot.caption}</Dialog.Title>
        <button type="button" className={ui} aria-label="Previous photo" disabled={index === 0} onClick={() => go(-1)}><FiArrowLeft className="size-5" /></button>
        <button type="button" className={ui} aria-label="Next photo" disabled={index === shots.length - 1} onClick={() => go(1)}><FiArrowRight className="size-5" /></button>
        <button type="button" className={ui} aria-label="Close" onClick={close}><FiX className="size-5" /></button>
      </div>
    </Dialog.Content>
  );
}
