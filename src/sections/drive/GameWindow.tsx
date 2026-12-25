import { useRef } from "react";
import { Button } from "@/components/system/Button";
import { Heading, StopTag } from "@/components/system/Tile";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion";
import { useStore } from "@/lib/store";
import { armSound } from "./film/sound";
import { launch, startEngine } from "./launch";
import { preloadStory } from "./StoryOverlays";
import { storyUI } from "./storyUI";
import { TrackMap } from "./TrackMap";

/* the film is opened from the tap itself, so its sound is allowed to start */
const watch = () => { armSound(); storyUI.set("film"); };
const read = () => storyUI.set("read");
const SHOTS = [1, 2, 3];

const TouchWays = () => (
  <>
    <Button size="lg" tone="tile" icon="none" className="h-[60px] flex-1 px-3 md:flex-none md:px-8 md:text-[18px]" onClick={watch} onPointerDown={preloadStory}>
      Watch the story
    </Button>
    <Button size="lg" tone="line-ink" icon="none" className="h-[60px] px-5 md:px-8 md:text-[18px]" onClick={read} onPointerDown={preloadStory}>
      Read it
    </Button>
  </>
);

/** The front of the game: stills shot inside the world, cut like an arcade's attract mode. */
export function GameWindow() {
  const root = useRef<HTMLDivElement>(null);
  const { phase } = useStore(launch);
  const failed = phase === "failed";

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const shots = gsap.utils.toArray<HTMLElement>("[data-shot]");
        const HOLD = 6, FADE = 0.9, tl = gsap.timeline({ repeat: -1, paused: true, defaults: { ease: "none" } });
        shots.forEach((s, i) => {
          const t = i * HOLD;
          if (i) tl.fromTo(s, { opacity: 0 }, { opacity: 1, duration: FADE, ease: "power2.inOut" }, t - FADE);
          tl.fromTo(s.firstElementChild, { scale: 1.015, xPercent: i % 2 ? 0.7 : -0.7 }, { scale: 1.075, xPercent: i % 2 ? -0.7 : 0.7, duration: HOLD + FADE, immediateRender: i === 0 }, i ? t - FADE : 0);
        });
        /* back to the first shot by uncovering it */
        tl.to(shots.slice(1), { opacity: 0, duration: FADE, ease: "power2.inOut" }, shots.length * HOLD - FADE);
        ScrollTrigger.create({ trigger: root.current, start: "top bottom", end: "bottom top", onToggle: (s) => (s.isActive ? tl.play() : tl.pause()) });
        gsap.fromTo("[data-shots]", { yPercent: -3 }, { yPercent: 3, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
      });
    },
    { scope: root }
  );

  /* on a wide screen the module always fits under the nav, so the ways in are never cut off */
  return (
    <div ref={root} className="relative flex h-[max(620px,min(92svh,1040px))] lg:h-[max(516px,min(100svh-100px,1040px))] flex-col justify-between overflow-clip rounded-tile bg-[#2b2a28] text-ink max-md:h-[max(690px,min(90svh,800px))] max-md:bg-[#08090b]">
      <div data-shots className="drive-shots absolute inset-x-0 -inset-y-[4%]" aria-hidden="true">
        {SHOTS.map((n) => (
          <div key={n} data-shot className="absolute inset-0 overflow-clip" style={n > 1 ? { opacity: 0 } : undefined}>
            <picture className="contents">
              <source media="(max-width: 767px)" srcSet={`/assets/img/drive-${n}m.webp?v=4`} />
              <img src={`/assets/img/drive-${n}.webp?v=4`} width={1600} height={900} loading="lazy" decoding="async" alt="" className="size-full object-cover object-[72%_66%] max-md:object-[50%_0%]" />
            </picture>
          </div>
        ))}
      </div>

      {/* daylight behind white type: a neutral shade, only where the words are */}
      <div className="absolute inset-0 bg-[linear-gradient(105deg,rgb(15_16_19/.62),rgb(15_16_19/.3)_34%,transparent_56%)] max-md:bg-[linear-gradient(rgb(15_16_19/.42),transparent_62%)]" aria-hidden="true" />

      <div className="relative p-[var(--pad)] text-tile lg:pb-0">
        <StopTag id="drive" className="text-tile" />
        <Heading size="xl" className="mt-4 max-w-[7.6em] lg:text-[clamp(44px,min(7.4vw,14svh),124px)] lg:[@media(max-height:760px)]:mt-3 max-md:text-[clamp(46px,14.6vw,72px)] [&_em]:text-tile/75">
          <span className="only-road">Drive</span>
          <span className="only-touch">Watch</span> <span className="only-road">through</span> <em>the story.</em>
        </Heading>
        <p className="lead only-touch mt-3 max-w-[30ch] font-medium max-md:text-[16px] max-md:leading-[1.4]">They laughed at his arms. This is what he did about it. Three minutes, sound on.</p>
        <div className="only-touch">
          <div className="-mx-1 mt-[18px] flex gap-2 md:hidden">
            <TouchWays />
          </div>
        </div>
      </div>

      <div className="relative flex items-end justify-between gap-6 p-[clamp(14px,1.6vw,26px)] lg:pt-0">
        {/* desktop: the copy and the three ways in share one module, so any shot can run behind it */}
        <div className="only-road">
          <div className="max-w-[620px] rounded-[26px] bg-tile p-[clamp(18px,1.7vw,28px)]">
            <p className="max-w-[46ch] text-[clamp(17px,1.25vw,20px)] leading-[1.42] font-medium tracking-[-0.018em]" role={failed ? "alert" : undefined}>
              {failed
                ? "The 3D road can't run on this device. Watch the story or read it instead."
                : "They laughed at his arms. This is what he did about it. One road, start to finish, with the whole story told along the way."}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button id="dstart" size="lg" className="h-[60px] px-8 text-[18px]" onClick={() => void startEngine()} onPointerEnter={() => window.__warmDrive?.()} disabled={failed}>
                Start engine
              </Button>
              <Button size="lg" tone="line" icon="none" className="h-[60px] px-5 text-[16px]" onClick={watch} onPointerEnter={preloadStory}>
                Watch it instead
              </Button>
              <Button id="dreadb" size="lg" tone="line" icon="none" className="h-[60px] px-5 text-[16px]" onClick={read} onPointerEnter={preloadStory}>
                Read it
              </Button>
            </div>
          </div>
        </div>
        <div className="only-touch">
          <div className="hidden gap-2 md:flex">
            <TouchWays />
          </div>
        </div>
        <TrackMap className="hidden w-[clamp(176px,min(17vw,30svh),270px)] shrink-0 rounded-[24px] bg-tile p-4 pb-3.5 lg:block" />
      </div>
    </div>
  );
}
