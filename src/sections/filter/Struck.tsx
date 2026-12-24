import { useEffect, useRef, useState } from "react";
import { FiX } from "react-icons/fi";
import { gsap, reduced, useGSAP } from "@/lib/motion";
import { Chalk } from "./Chalk";

interface Row { x: number; y: number; w: number }

/** A line that does not pass. The chalk follows the text as it actually wrapped, row by row. */
export function Struck({ children, seed }: { children: string; seed: number }) {
  const li = useRef<HTMLLIElement>(null);
  const text = useRef<HTMLElement>(null);
  const [m, setM] = useState<{ rows: Row[]; h: number } | null>(null);

  useEffect(() => {
    const el = text.current!, box = el.parentElement!;
    let was = "";
    const measure = () => {
      const o = box.getBoundingClientRect(), fs = parseFloat(getComputedStyle(el).fontSize);
      const r = document.createRange();
      r.selectNodeContents(el);
      const rows: Row[] = [];
      for (const c of r.getClientRects()) {
        const y = c.top - o.top + c.height / 2, prev = rows[rows.length - 1];
        if (prev && Math.abs(prev.y - y) < fs * 0.4) prev.w = Math.max(prev.w, c.right - o.left - prev.x);
        else rows.push({ x: c.left - o.left, y, w: c.width });
      }
      const next = { rows, h: Math.round(fs * 0.19) }, key = JSON.stringify(next);
      if (key !== was) {
        was = key;
        setM(next);
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, []);

  useGSAP(() => {
    if (!m || reduced()) return;
    const strikes = gsap.utils.toArray<HTMLElement>("[data-strike]", li.current);
    const tl = gsap.timeline({ scrollTrigger: { trigger: li.current, start: "top 74%", end: "top 40%", scrub: 0.35 } });
    strikes.forEach((s, i) => tl.fromTo(s, { clipPath: "inset(-20% 100% -20% 0%)" }, { clipPath: "inset(-20% 0% -20% 0%)", ease: "power2.inOut", duration: 1 / strikes.length }, i / strikes.length));
    tl.fromTo(text.current, { color: "#ffffff" }, { color: "#a3a7b0", duration: 0.5, ease: "none" }, 0.5)
      .fromTo("[data-x]", { scale: 0, rotate: -90 }, { scale: 1, rotate: 0, duration: 0.3, ease: "back.out(2)" }, 0.8);
  }, { scope: li, dependencies: [m], revertOnUpdate: true });

  return (
    <li ref={li} className="flex gap-[.32em]">
      <span className="mt-[.12em] grid size-[.82em] shrink-0 place-items-center rounded-full bg-ink-2 text-fog shadow-[inset_0_0_0_2px_rgb(255_255_255/.24)]" aria-hidden="true">
        <FiX data-x className="size-[.46em]" strokeWidth={3} />
      </span>
      <span className="relative min-w-0 text-balance">
        <span className="sr-only">Crossed out: </span>
        <s ref={text} className="text-fog" style={{ textDecorationLine: m ? "none" : "line-through" }}>{children}</s>
        {m?.rows.map((r, i) => (
          <span key={i} data-strike className="pointer-events-none absolute block" style={{ left: r.x - m.h, top: r.y - m.h * 1.28 }}>
            <Chalk w={Math.round(r.w + m.h * 2.6)} h={m.h} seed={seed + i} />
          </span>
        ))}
      </span>
    </li>
  );
}
