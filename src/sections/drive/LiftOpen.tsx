import { useEffect, useRef, useState } from "react";
import Counter from "@/components/reactbits/Counter";
import { gsap, SplitText, useGSAP, reduced } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { CHAPTERS } from "./story";

/** The chapter a finished rep opens: the print that came up with the bar, the line, the bodyweight. */
export default function LiftOpen({ i, from, rolled }: { i: number; from: DOMRect | null; rolled: boolean }) {
  const c = CHAPTERS[i];
  const prev = i && !rolled ? CHAPTERS[i - 1].kg : c.kg;
  const root = useRef<HTMLDivElement>(null), main = useRef<HTMLDivElement>(null), hook = useRef<HTMLHeadingElement>(null);
  const [kg, setKg] = useState(prev);
  const [pic, setPic] = useState(0);
  const [wide] = useState(() => innerWidth > innerHeight && innerWidth > 640);
  const land = c.photos[0]?.ar > 1;
  const yours = !c.photos.length;

  useEffect(() => {
    const t = setTimeout(() => setKg(c.kg), 650);
    return () => clearTimeout(t);
  }, [c.kg]);

  useGSAP(() => {
    hook.current?.focus({ preventScroll: true });
    if (reduced()) return;
    const el = main.current;
    if (el && from) {
      /* same picture, same place: scale it to the hanging print and open the crop */
      const t = el.getBoundingClientRect();
      const s = Math.max(from.width / t.width, from.height / t.height);
      const ix = Math.max(0, (t.width - from.width / s) / 2), iy = Math.max(0, (t.height - from.height / s) / 2);
      gsap.fromTo(el,
        { x: from.left + from.width / 2 - t.left - t.width / 2, y: from.top + from.height / 2 - t.top - t.height / 2, scale: s, clipPath: `inset(${iy}px ${ix}px round 14px)` },
        { x: 0, y: 0, scale: 1, clipPath: `inset(0px 0px round ${wide || yours ? 22 : 0}px)`, duration: 0.85, ease: "expo.inOut", clearProps: "transform,clipPath" });
    } else if (el) gsap.from(el, { scale: 1.06, opacity: 0, duration: 0.6, ease: "power2.out" });
    gsap.from("[data-ground]", { opacity: 0, duration: 0.45, delay: from ? 0.1 : 0 });
    gsap.from("[data-late]", { opacity: 0, y: 26, duration: 0.6, ease: "rack", stagger: 0.09, delay: from ? 0.55 : 0.2 });
    SplitText.create(hook.current, {
      type: "lines", mask: "lines", autoSplit: true,
      onSplit: (s) => {
        s.masks.forEach((m) => gsap.set(m, { paddingBottom: "0.16em", marginBottom: "-0.16em" })); // room for g and y
        return gsap.from(s.lines, { yPercent: 125, duration: 0.7, ease: "expo.out", stagger: 0.09, delay: from ? 0.55 : 0.2 });
      },
    });
  }, { scope: root });

  const number = yours ? null : (
    <p data-late className="flex items-end gap-2 leading-none">
      <Counter value={kg} intro={false} duration={1.1} bounce={0.12} stagger={0.12} fade={0.1} fontWeight={700} digitStyle={{ marginInline: "-0.028em" }}
        fontSize={wide ? "clamp(56px, min(15vw, 34vh - 62px), 250px)" : c.kg > 99 ? "clamp(88px, min(28vw, 18vh), 170px)" : "clamp(92px, min(33vw, 19vh), 170px)"} />
      <span className={cn("font-semibold tracking-[-0.03em] text-fog", wide ? "pb-[.55em] text-[clamp(16px,1.7vw,26px)]" : "pb-[1.05em] text-[18px]")}>kg</span>
    </p>
  );
  const words = (
    <>
      <h2 ref={hook} tabIndex={-1} className={cn("font-semibold tracking-[-0.04em] outline-none", yours ? "display !leading-[.98]" : "leading-[1.06]")}
        style={{ fontSize: wide ? (yours ? "clamp(40px, 6.4vw, 104px)" : "clamp(25px, min(3.5vw, 6.4vh), 58px)") : yours ? "clamp(38px, 11.6vw, 62px)" : "clamp(26px, min(8.2vw, 4.6vh), 38px)" }}>
        {c.hook}
      </h2>
      <p data-late className={cn("text-fog", wide ? "lead mt-[clamp(8px,2vh,22px)] max-w-[34em]" : "mt-2.5 text-[17px] leading-[1.38] tracking-[-0.016em]")}>{c.line2}</p>
    </>
  );
  const blank = (
    <div ref={main} className={cn("relative grid place-items-center overflow-hidden rounded-[22px] bg-tile text-ink", wide ? "h-full" : "min-h-0 w-full flex-1")} style={wide ? { aspectRatio: 0.72 } : undefined}>
      <span className="display" style={{ fontSize: wide ? "min(52vh, 30vw)" : "min(74vw, 42vh)" }} aria-hidden="true">?</span>
    </div>
  );

  if (wide)
    return (
      <div ref={root} className="absolute inset-0 text-tile">
        <div data-ground className="absolute inset-0 bg-ink" />
        <div className="absolute inset-0 flex gap-[clamp(24px,4vw,72px)] p-[var(--edge)] pt-[68px]">
          <div className="flex h-full max-w-[56vw] shrink-0 items-stretch gap-[var(--gap)]">
            {yours ? blank : c.photos.map((p, n) => (
              <figure key={p.src} className={cn("relative flex min-w-0 flex-col", land ? "w-[56vw]" : "h-full")} {...(n ? { "data-late": true } : {})}>
                <div ref={n ? undefined : main} className={cn("min-h-0 flex-1 overflow-hidden rounded-[22px] bg-ink-3", land && p.src.includes("gp") && "flex-none")} style={land ? (p.src.includes("gp") ? { aspectRatio: p.ar } : undefined) : { aspectRatio: p.ar }}>
                  <img src={p.src} alt={p.alt} draggable={false} className="size-full object-cover" style={{ objectPosition: p.pos }} />
                </div>
                <figcaption className="small truncate pt-2.5 text-fog [@media(max-height:500px)]:hidden">{p.cap}</figcaption>
              </figure>
            ))}
          </div>
          <div className="flex min-w-0 flex-1 flex-col justify-end pb-[92px] pr-[calc(var(--edge)+8px)]">
            <p data-late className="h-md mb-auto pt-1 text-fog [@media(max-height:500px)]:hidden">{c.name}</p>
            {number}
            <div className="mt-[clamp(6px,2vh,24px)]">{words}</div>
          </div>
        </div>
      </div>
    );

  return (
    <div ref={root} className="absolute inset-0 text-tile">
      <div data-ground className="absolute inset-0 bg-ink" />
      {!yours && (
        <div ref={main} className={cn("absolute inset-x-0 overflow-hidden", land && i === 3 ? "top-[72px]" : i === 9 ? "top-[54px] h-[58%]" : "top-0 h-[64%]")} style={land && i === 3 ? { aspectRatio: 1.16 } : undefined}>
          {c.photos.map((p, n) => (
            <img key={p.src} src={p.src} alt={n === pic ? p.alt : ""} aria-hidden={n !== pic} draggable={false}
              className={cn("absolute inset-0 size-full object-cover transition-opacity duration-300", n === pic ? "opacity-100" : "opacity-0")} style={{ objectPosition: p.pos }} />
          ))}
          {!(land && i === 3) && <div className={cn("absolute inset-0", i === 9 ? "bg-[linear-gradient(#0f1013,rgb(15_16_19/0)_9%,rgb(15_16_19/0)_45%,rgb(15_16_19/.72)_78%,#0f1013)]" : "bg-[linear-gradient(rgb(15_16_19/.62),rgb(15_16_19/0)_22%,rgb(15_16_19/0)_38%,rgb(15_16_19/.72)_76%,#0f1013)]")} />}
        </div>
      )}
      <div className="absolute inset-0 flex flex-col justify-end px-5 pb-[calc(var(--edge)+90px)] pt-[66px]">
        {yours && <>{blank}<div className="h-5" /></>}
        {!yours && (
          <p data-late className="text-[16px] tracking-[-0.015em]">
            <span className="font-semibold">{c.name}</span> {c.photos[pic].cap !== c.name && <span className="text-fog">{c.photos[pic].cap}</span>}
          </p>
        )}
        <div className="flex items-end justify-between">
          {number}
          {c.photos.length > 1 && (
            <div data-late className="flex gap-1.5 pb-3">
              {c.photos.map((p, n) => (
                <button key={p.src} type="button" onClick={() => setPic(n)} aria-label={`Photo: ${p.cap}`} aria-pressed={n === pic}
                  className={cn("h-[62px] w-11 overflow-hidden rounded-[8px] transition-[box-shadow,opacity] duration-200", n === pic ? "shadow-[0_0_0_2px_#fff]" : "opacity-70")}>
                  <img src={p.src} alt="" className="size-full object-cover" style={{ objectPosition: p.pos }} />
                </button>
              ))}
            </div>
          )}
        </div>
        {words}
      </div>
    </div>
  );
}
