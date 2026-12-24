import { useRef } from "react";
import { FiArrowRight } from "react-icons/fi";
import Magnet from "@/components/reactbits/Magnet";
import ClickSpark from "@/components/reactbits/ClickSpark";
import { LinkButton } from "@/components/system/Button";
import { Photo } from "@/components/system/Photo";
import { HERO_SIZES } from "@/lib/images";
import { Tile } from "@/components/system/Tile";
import { WA_DEFAULT } from "@/config";
import { gsap, goTo, reduced, useGSAP } from "@/lib/motion";
import { Goals } from "./hero/Goals";
import "./hero/hero.css";

const jump = (id: string) => (e: React.MouseEvent) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  goTo(id);
};

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const el = root.current;
      if (!el || !contextSafe || reduced()) return;
      const q = gsap.utils.selector(el);
      const [photo] = q(".hero-photo");
      const [ask] = q(".hero-ask");
      const [price] = q(".hero-price");
      const img = q("#heroImg");

      const mm = gsap.matchMedia();
      mm.add({ wide: "(min-width: 960px) and (min-aspect-ratio: 11/10)", all: "all" }, (c) => {
        const wide = !!c.conditions?.wide;
        const st = { trigger: el, start: "top top", end: "bottom top", scrub: true, invalidateOnRefresh: true };
        gsap.fromTo(q(".hero-lens"), { scale: 1, yPercent: 0 }, { scale: 1.07, yPercent: 5, ease: "none", scrollTrigger: st });
        if (wide) gsap.fromTo(photo, { scale: 1 }, { scale: 0.955, transformOrigin: "50% 100%", ease: "none", scrollTrigger: st });
      });

      /* Someone who reloads halfway down the page gets no entrance. */
      if (window.scrollY > window.innerHeight * 0.5) return;

      const skipped = !!window.__slHero;
      const wide = window.matchMedia("(min-width: 960px) and (min-aspect-ratio: 11/10)").matches;
      const words = q(".hero-w");
      const inner = q(".hero-w > span");
      const side = q(".hero-side > *");
      /* The intro was skipped: the hero has already been painted, so it only comes apart a little. */
      const far = (n: number) => (skipped ? n * 72 : n * window.innerWidth);

      gsap.set(photo, { x: far(-1) });
      gsap.set([ask, price], { x: (i) => far(!wide && i === 1 ? -1 : 1) });
      gsap.set(img, { scale: 1.16, transformOrigin: "50% 40%" });
      gsap.set(words, { clipPath: "inset(-8% -12% 0% -12%)" });
      gsap.set(inner, { yPercent: 112 });
      gsap.set(side, { y: 22, autoAlpha: 0 });

      /* The opening shot settles onto this tile: it has to be standing at its final place before
         the shot arrives, and nothing may move on it until the shot is gone. */
      let shot = false;
      const seat = contextSafe(() => {
        shot = true;
        gsap.set(photo, { x: 0 });
        gsap.set(img, { scale: 1 });
      });
      window.addEventListener("sl:intro-shot", seat, { once: true });

      let played = false;
      const play = contextSafe(() => {
        if (played) return;
        played = true;
        const tl = gsap.timeline({
          delay: shot ? 0.12 : 0,
          onComplete: () => {
            gsap.set([ask, price, words, inner, side], { clearProps: "transform,clipPath,opacity,visibility" });
          },
        });
        if (!shot) tl.to(photo, { x: 0, duration: 0.85, ease: "expo.out" }, 0).to(img, { scale: 1, duration: 1.7, ease: "expo.out" }, 0);
        if (wide) {
          /* Each module lands on the one before it, and the stack takes the knock. */
          tl.to(ask, { x: 0, duration: 0.42, ease: "power2.in" }, 0.2)
            .to(photo, { x: -9, duration: 0.07, ease: "power2.out" }, 0.62)
            .to(ask, { x: -9, duration: 0.07, ease: "power2.out" }, 0.62)
            .to([photo, ask], { x: 0, duration: 0.55, ease: "elastic.out(1,.45)" }, 0.69)
            .to(price, { x: 0, duration: 0.42, ease: "power2.in" }, 0.36)
            .to(price, { x: -7, duration: 0.07, ease: "power2.out" }, 0.78)
            .to(price, { x: 0, duration: 0.5, ease: "elastic.out(1,.45)" }, 0.85);
        } else {
          tl.to(ask, { x: 0, duration: 0.75, ease: "rack" }, 0.16).to(price, { x: 0, duration: 0.75, ease: "rack" }, 0.28);
        }
        tl.to(inner, { yPercent: 0, duration: 0.95, ease: "expo.out", stagger: 0.09 }, 0.6).to(side, { y: 0, autoAlpha: 1, duration: 0.7, ease: "power3.out", stagger: 0.08 }, 0.95);
      });

      let timer = 0;
      if (skipped) play();
      else if (document.getElementById("intro")) {
        window.addEventListener("sl:intro-done", play, { once: true });
        /* never leave the hero parked offscreen, but don't start it under an opening that is still running */
        let tries = 0;
        const late = () => {
          if (!window.__slHero && tries++ < 4 && document.querySelector("#intro.run")) timer = window.setTimeout(late, 1500);
          else play();
        };
        timer = window.setTimeout(late, 9000);
      } else timer = window.setTimeout(play, 400);

      return () => {
        clearTimeout(timer);
        window.removeEventListener("sl:intro-done", play);
        window.removeEventListener("sl:intro-shot", seat);
      };
    },
    { scope: root }
  );

  return (
    <section ref={root} className="hero" aria-labelledby="heroH">
      <Tile tone="ink" pad={false} className="hero-photo">
        <div className="hero-pic">
          <div className="absolute inset-0 overflow-clip">
            <div className="hero-lens size-full origin-[50%_30%]">
              <Photo name="heroImg" id="heroImg" priority sizes={HERO_SIZES} />
            </div>
          </div>
          <div className="hero-scrim" />
        </div>
        <div className="hero-text">
          <h1 id="heroH" className="hero-h display">
            <span className="hero-w"><span>Built</span></span>{" "}
            <span className="hero-w text-fog"><span>under</span></span>
            <br />
            <span className="hero-w"><span>the bar.</span></span>
          </h1>
          <div className="hero-side">
            <p className="max-w-[31em] text-[16px] leading-[1.42] text-[#d6d8dd] xl:text-[17px]">
              230 kg off the floor, the heaviest deadlift MUJ has seen. Coached in person in Jaipur, online from anywhere.
            </p>
            <div className="mt-4 flex gap-2.5">
              <Magnet padding={46} magnetStrength={5} maxOffset={9} wrapperClassName="max-[699px]:flex-1" innerClassName="flex">
                <ClickSpark className="flex-1" sparkColor={["#ffffff", "#d6d8dd", "#a3a7b0"]} shape="dot" sparkCount={16} sparkRadius={54} sparkWidth={2.4} gravity={0.5} randomness={0.7} duration={640}>
                  <LinkButton href="#apply" onClick={jump("apply")} tone="tile" className="w-full xl:h-14 xl:px-7">Apply</LinkButton>
                </ClickSpark>
              </Magnet>
              <LinkButton href={WA_DEFAULT} tone="line-ink" icon="whatsapp" className="max-[699px]:flex-1 xl:h-14 xl:px-7">WhatsApp</LinkButton>
            </div>
          </div>
        </div>
      </Tile>

      <Tile pad={false} className="hero-ask flex flex-col gap-4 p-3 pt-5 lg:p-[clamp(12px,1vw,20px)] lg:pt-[clamp(18px,2.6svh,34px)]">
        <div className="flex items-end justify-between gap-4 px-2">
          <h2 id="hero-q" className="h-md">What are you training for?</h2>
        </div>
        <Goals />
        <p className="small px-2 pb-1 text-mute">Quick start, 2 min</p>
      </Tile>

      <a href="#price" onClick={jump("price")} className="hero-price group block rounded-tile">
        <Tile tone="ink" pad={false} className="flex h-full items-end justify-between gap-4 p-5 transition-colors duration-200 group-hover:bg-ink-2 lg:px-7 lg:py-[clamp(16px,2.4svh,28px)]">
          <p className="text-[14px] leading-tight text-fog sm:text-[15px]">
            <span className="whitespace-nowrap">Starting from as low as</span>{" "}
            <span className="display tnum my-1 block text-[clamp(52px,8svh,88px)] text-tile">₹699</span> per month.
          </p>
          <span className="flex flex-col items-end gap-3 self-start text-[14px] leading-tight whitespace-nowrap sm:text-[15px]">
            <span>Applications open</span>
            <FiArrowRight className="size-6 transition-transform duration-300 ease-rack group-hover:translate-x-1" aria-hidden="true" />
          </span>
        </Tile>
      </a>
    </section>
  );
}
