import { useRef, useState } from "react";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import { gsap, reduced, ScrollTrigger, useGSAP } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { CHAPTERS } from "./story";
import { preloadStory } from "./StoryOverlays";
import { storyUI } from "./storyUI";

const openAt = (i: number) => {
  storyUI.set("read");
  window.dispatchEvent(new CustomEvent("sl:chapter", { detail: i }));
};

/* The thirteen boards on one stretch of road. Scrolling the strip is driving it: the car covers
   the width of the module while the chapters go by, and the board beside it lights up. */
export function RoadStrip() {
  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const car = useRef<HTMLDivElement>(null);
  const dashes = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(0);
  const [edge, setEdge] = useState<"start" | "mid" | "end">("start");

  useGSAP(
    () => {
      const sc = scroller.current!, c = car.current!;
      const boards = gsap.utils.toArray<HTMLElement>("[data-board]", sc);
      const wheels = gsap.utils.toArray<HTMLElement>("[data-wheel]", c);
      const drive = () => {
        const max = Math.max(1, sc.scrollWidth - sc.clientWidth), p = gsap.utils.clamp(0, 1, sc.scrollLeft / max);
        const pad = 14, dock = sc.clientWidth >= 1000 ? 124 : 0; // the arrows' own space
        const x = pad + p * (sc.clientWidth - c.offsetWidth - pad * 2 - dock);
        gsap.set(c, { x });
        gsap.set(dashes.current, { x: -(sc.scrollLeft % 96) });
        /* the wheels turn for the ground they really cover: the road's travel plus the car's own */
        gsap.set(wheels, { rotation: ((sc.scrollLeft + x) / (c.offsetWidth * 0.096)) * 57.3 });
        const nose = x + c.offsetWidth * 0.62 + sc.scrollLeft;
        let best = 0, d = Infinity;
        boards.forEach((b, i) => {
          const q = Math.abs(b.offsetLeft + b.offsetWidth / 2 - nose);
          if (q < d) (d = q), (best = i);
        });
        setOn(p > 0.995 ? boards.length - 1 : p < 0.005 ? 0 : best);
        setEdge(p < 0.005 ? "start" : p > 0.995 ? "end" : "mid");
      };
      drive();
      sc.addEventListener("scroll", drive, { passive: true });
      addEventListener("resize", drive);
      if (!reduced()) {
        const idle = gsap.to("[data-body]", { y: -1.4, duration: 0.09, repeat: -1, yoyo: true, ease: "sine.inOut", paused: true });
        ScrollTrigger.create({ trigger: root.current, start: "top bottom", end: "bottom top", onToggle: (s) => (s.isActive ? idle.play() : idle.pause()) });
      }
      return () => {
        sc.removeEventListener("scroll", drive);
        removeEventListener("resize", drive);
      };
    },
    { scope: root }
  );

  const step = (dir: 1 | -1) => {
    const sc = scroller.current!;
    sc.scrollBy({ left: dir * sc.clientWidth * 0.72, behavior: reduced() ? "auto" : "smooth" });
  };

  return (
    <div ref={root} className="relative overflow-clip rounded-tile bg-tile-2" onPointerEnter={preloadStory}>
      <div ref={scroller} className="road-scroll relative z-10 overflow-x-auto overscroll-x-contain" tabIndex={-1}>
        <ol className="flex w-max gap-[clamp(10px,1vw,16px)] px-[clamp(14px,1.6vw,26px)] pt-[clamp(14px,1.6vw,26px)] pb-[92px]">
          {CHAPTERS.map((c, i) => (
            <li key={c.n} data-board className="relative w-[172px] pb-9 lg:w-[210px]">
              {[18, 78].map((l) => (
                <span key={l} aria-hidden="true" className="absolute bottom-0 h-10 w-2 bg-ink" style={{ left: `${l}%` }} />
              ))}
              <button
                type="button"
                onClick={() => openAt(i)}
                aria-label={`Read chapter ${c.n}, ${c.name}`}
                className={cn(
                  "group relative block w-full rounded-[20px] p-1.5 text-left transition-[background-color,color,translate] duration-300 ease-rack hover:-translate-y-1.5",
                  i === on ? "bg-ink text-tile" : "bg-tile text-ink"
                )}
              >
                <span className="block aspect-[21/20] overflow-clip rounded-[15px] bg-chalk">
                  {c.photo ? (
                    <img src={`/assets/img/drive-ch${c.n}.webp?v=2`} width={420} height={400} loading="lazy" decoding="async" alt="" className="size-full object-cover" />
                  ) : (
                    <span className={cn("grid size-full content-end p-3 text-[22px] leading-[1.02] font-bold tracking-[-0.045em] lg:text-[26px]", i === on ? "bg-ink-3" : "")}>{c.hook}</span>
                  )}
                </span>
                <span className="block px-2 pt-2.5 pb-2">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="text-[34px] leading-none font-bold tracking-[-0.055em] tnum lg:text-[42px]">
                      {c.photo ? c.kg : "You"}
                      {c.photo && <span className={cn("ml-1 text-[15px] font-semibold tracking-[-0.02em]", i === on ? "text-fog" : "text-mute")}>kg</span>}
                    </span>
                    <span className={cn("text-[15px] font-medium tnum", i === on ? "text-fog" : "text-mute")}>{c.n}</span>
                  </span>
                  <span className="mt-1.5 block truncate text-[15px] font-semibold tracking-[-0.02em]">{c.name}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      {/* the road itself stays put; its centre line slides under the car */}
      <div className="absolute inset-x-0 bottom-0 h-[92px] bg-[#26282d]" aria-hidden="true">
        <div className="absolute inset-x-0 top-[7px] h-[3px] bg-white/85" />
        <div ref={dashes} className="absolute bottom-[13px] left-0 flex w-[calc(100%+96px)] gap-12 overflow-clip">
          {Array.from({ length: 24 }, (_, i) => <span key={i} className="h-[5px] w-12 shrink-0 bg-white/85" />)}
        </div>
      </div>
      <div ref={car} className="pointer-events-none absolute bottom-[17px] left-0 z-20 w-[176px] lg:w-[214px]" aria-hidden="true">
        <div data-body>
          <img src="/assets/img/drive-car.webp?v=2" width={856} height={244} alt="" className="block w-full" />
        </div>
        {[21.36, 79.43].map((l) => (
          <img key={l} data-wheel src="/assets/img/drive-wheel.webp?v=2" width={180} height={180} alt="" className="absolute w-[16.1%]" style={{ left: `${l - 8.05}%`, bottom: 0 }} />
        ))}
      </div>
      <div className="absolute right-[186px] bottom-5 z-20 hidden gap-1.5 lg:flex">
        {([[-1, FiArrowLeft, "Back along the road", "start"], [1, FiArrowRight, "Further along the road", "end"]] as const).map(([d, Icon, label, dead]) => (
          <button key={d} type="button" aria-label={label} disabled={edge === dead} onClick={() => step(d)} className="grid size-[52px] place-items-center rounded-full bg-tile text-ink transition-[opacity,background-color,color] duration-200 hover:bg-ink hover:text-tile disabled:pointer-events-none disabled:opacity-30">
            <Icon className="size-5" aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
}
