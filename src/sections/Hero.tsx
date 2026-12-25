import { useEffect, useRef } from "react";
import { LinkButton, Button } from "@/components/system/Button";
import { Photo } from "@/components/system/Photo";
import { bootEngines } from "@/lib/engines";
import { goTo, gsap, reduced, useGSAP } from "@/lib/motion";
import { armSound } from "./drive/film/sound";
import { preloadStory } from "./drive/StoryOverlays";
import { storyUI } from "./drive/storyUI";

/** One photo, one line. The lights come up on him, the line rises, and the story is one tap away. */
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => void bootEngines(), []);

  useGSAP(
    () => {
      if (reduced()) return;
      gsap.timeline()
        .fromTo("[data-lens]", { scale: 1.09 }, { scale: 1, duration: 2.6, ease: "power3.out" }, 0)
        .fromTo("[data-night]", { opacity: 0.92 }, { keyframes: { opacity: [0.92, 0.55, 0.8, 0.12, 0.3, 0] }, duration: 1.3, ease: "none" }, 0)
        .fromTo("[data-line] > span", { yPercent: 112 }, { yPercent: 0, duration: 1, ease: "expo.out", stagger: 0.09 }, 0.55)
        .fromTo("[data-after]", { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out" }, 1.15);
      gsap.fromTo("[data-drift]", { yPercent: 0 }, { yPercent: 7, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
    },
    { scope: root }
  );

  return (
    <section ref={root} className="hero px-[var(--edge)] pt-[var(--edge)]" aria-labelledby="heroH">
      <div className="relative flex h-[calc(100svh-2*var(--edge))] min-h-[560px] flex-col justify-end overflow-clip rounded-tile bg-black text-tile">
        <div data-drift className="absolute inset-0 lg:left-auto lg:w-[56%]">
          <div data-lens className="size-full origin-[50%_35%]">
            <Photo name="gDbb" priority sizes="(min-width: 1024px) 56vw, 100vw" className="size-full object-cover object-[50%_18%] brightness-[1.22] lg:object-[50%_21%]" />
          </div>
          <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(transparent_42%,rgb(0_0_0/.62)_70%,#000_96%)] lg:bg-[linear-gradient(90deg,#000,transparent_34%,transparent_78%,rgb(0_0_0/.7)),linear-gradient(transparent_62%,rgb(0_0_0/.6))]" />
        </div>
        <div data-night aria-hidden="true" className="absolute inset-0 bg-black opacity-0" />
        <div className="relative p-5 pb-6 lg:p-[clamp(32px,4vw,72px)]">
          <h1 id="heroH" className="display text-[clamp(46px,14.6vw,104px)] whitespace-nowrap lg:text-[clamp(72px,min(8.6vw,17svh),190px)]">
            {["They", "laughed at", "these arms."].map((l) => (
              <span key={l} data-line className="-mb-[.12em] block overflow-clip pb-[.12em]"><span className="block">{l} </span></span>
            ))}
          </h1>
          <div data-after className="mt-6 flex gap-2 lg:mt-9">
            <Button size="lg" tone="tile" icon="none" className="h-[60px] flex-1 lg:flex-none lg:px-9 lg:text-[19px]" onClick={() => { armSound(); storyUI.set("film"); }} onPointerDown={preloadStory}>Watch the story</Button>
            <LinkButton size="lg" tone="line-ink" icon="none" href="#apply" className="h-[60px] lg:px-9 lg:text-[19px]" onClick={(e) => { e.preventDefault(); goTo("apply"); }}>Apply</LinkButton>
          </div>
        </div>
      </div>
    </section>
  );
}
