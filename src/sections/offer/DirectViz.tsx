import { useEffect, useRef } from "react";
import { FaWhatsapp } from "react-icons/fa6";
import { FiArrowUp } from "react-icons/fi";
import { Photo } from "@/components/system/Photo";
import { WA_DEFAULT } from "@/config";
import { gsap, reduced } from "@/lib/motion";
import { PLATE } from "@/lib/plates";
import type { VizProps } from "./Viz";

const Line = ({ w, dark }: { w: number; dark?: boolean }) => <span className={dark ? "block h-2.5 rounded-full bg-white/30" : "block h-2.5 rounded-full bg-ink/20"} style={{ width: w }} />;

/** The shape of a conversation, and a composer that is the real thing. */
export function DirectViz({ kg, play }: VizProps) {
  const root = useRef<HTMLDivElement>(null);
  const p = PLATE[kg];
  useEffect(() => {
    const el = root.current;
    if (!play || !el || reduced()) return;
    const q = gsap.utils.selector(el);
    const ctx = gsap.context(() => {
      gsap
        .timeline({ delay: 0.3 })
        .from(q("[data-you]"), { y: 70, scale: 0.7, autoAlpha: 0, transformOrigin: "100% 100%", duration: 0.5, ease: "rack", stagger: 0.22 })
        .from(q("[data-him]"), { scale: 0.5, autoAlpha: 0, transformOrigin: "0% 100%", duration: 0.4, ease: "rack" }, "+=.15")
        .fromTo(q("[data-dots]"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.15 }, "+=.75")
        .fromTo(q("[data-reply]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, "<.08")
        .from(q("[data-reply] > *"), { scaleX: 0, transformOrigin: "0 50%", duration: 0.35, ease: "power3.out", stagger: 0.07 }, "<")
        .fromTo(q("[data-dots] i"), { y: 0 }, { y: -5, duration: 0.22, repeat: 3, yoyo: true, stagger: 0.1, ease: "sine.inOut" }, 0.95);
    }, el);
    return () => ctx.revert();
  }, [play]);

  return (
    <div ref={root} className="flex h-full flex-col p-4 sm:p-6">
      <div className="flex items-center gap-3 border-b border-line pb-3.5">
        <span className="relative block size-11 shrink-0 overflow-clip rounded-full bg-steel">
          <Photo name="aImg" sizes="141px" alt="" className="absolute" style={{ width: 141, height: "auto", maxWidth: "none", left: -48, top: -86 }} />
        </span>
        <span className="text-[17px] font-semibold tracking-[-0.02em]">Swastik</span>
      </div>
      <div className="flex min-h-0 flex-1 flex-col justify-end gap-2 overflow-clip py-4" aria-hidden="true">
        <div data-you className="ml-auto rounded-[20px] rounded-br-[6px] bg-tile p-1.5">
          <svg viewBox="0 0 190 116" className="block h-[116px] w-[190px]">
            <rect width="190" height="116" rx="15" fill="var(--color-ink)" />
            <path d="M0 97H190" stroke="rgb(255 255 255 / .18)" strokeWidth="2" />
            <path d="M34 72H156" stroke="#b7bbc3" strokeWidth="5" strokeLinecap="round" />
            {[44, 134].map((px) => (
              <g key={px}>
                <rect x={px} y="47" width="12" height="50" rx="3" fill={p.color} />
                <rect x={px + (px < 90 ? -9 : 14)} y="55" width="7" height="34" rx="2.5" fill="#5e6169" />
              </g>
            ))}
            <circle cx="95" cy="52" r="20" fill="#fff" />
            <path d="M89.5 42.5v19l15-9.5z" fill="var(--color-ink)" strokeLinejoin="round" />
          </svg>
        </div>
        <div data-you className="ml-auto grid gap-2 rounded-[20px] rounded-br-[6px] bg-tile px-4 py-3.5">
          <Line w={168} />
          <Line w={96} />
        </div>
        <div data-him className="relative mr-auto rounded-[20px] rounded-bl-[6px] bg-ink px-4 py-3.5">
          <div data-reply className="grid gap-2">
            <Line w={186} dark />
            <Line w={204} dark />
            <Line w={124} dark />
          </div>
          <span data-dots className="invisible absolute inset-0 flex items-center gap-1.5 px-5 opacity-0">
            {[0, 1, 2].map((i) => (
              <i key={i} className="block size-2 rounded-full bg-white/70" />
            ))}
          </span>
        </div>
      </div>
      <a
        href={WA_DEFAULT}
        target="_blank"
        rel="noopener"
        aria-label="Message me on WhatsApp"
        className="group flex h-14 items-center gap-3 rounded-full bg-tile pr-2 pl-5 font-medium shadow-[inset_0_0_0_1.5px_var(--color-line)] transition-shadow hover:shadow-[inset_0_0_0_1.5px_var(--color-ink)]"
      >
        <FaWhatsapp className="size-5" aria-hidden="true" />
        <span className="flex-1">Message me</span>
        <span className="grid size-10 place-items-center rounded-full bg-ink text-tile transition-transform duration-300 ease-rack group-hover:-translate-y-0.5">
          <FiArrowUp className="size-5" aria-hidden="true" />
        </span>
      </a>
    </div>
  );
}
