import { useEffect, useRef } from "react";
import { LinkButton } from "@/components/system/Button";
import { IG_URL, WA_DEFAULT } from "@/config";
import { goTo, gsap, ScrollTrigger, useGSAP } from "@/lib/motion";
import { Lift, type LiftHandle } from "./footer/Lift";
import { TALL, WIDE } from "./footer/geometry";

/** The end of the page: 230 kg is on the bar, so it gets pulled. */
export default function Footer() {
  const root = useRef<HTMLElement>(null);
  const wide = useRef<LiftHandle>(null);
  const tall = useRef<LiftHandle>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const html = document.documentElement;
    const io = new IntersectionObserver((e) => html.classList.toggle("at-foot", e[e.length - 1].isIntersecting), { rootMargin: "0px 0px -12% 0px" });
    io.observe(el);
    const fit = () => {
      wide.current?.fit();
      tall.current?.fit();
    };
    fit();
    document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit);
    const stage = el.querySelector("[data-stage]");
    if (stage) ro.observe(stage);
    return () => {
      io.disconnect();
      ro.disconnect();
      html.classList.remove("at-foot");
    };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const both = [wide.current, tall.current].filter((x): x is LiftHandle => !!x);
        const lamps = both.map((b) => b.lamps());
        const s = { bend: 0, lift: 0 };
        const render = () => both.forEach((b) => b.set(s.bend, s.lift));
        render();
        gsap.set(lamps.flat(), { opacity: 0 });
        gsap.set("[data-stop]", { color: "#ffffff" });
        gsap.set("[data-start]", { color: "#7d818a" });

        /* Three referees, never quite together. The headline changes sides with them. */
        const good = gsap.timeline({ paused: true });
        lamps.forEach((l) => {
          good.set(l[0], { opacity: 1 }, 0.12).set(l[2], { opacity: 1 }, 0.27).set(l[1], { opacity: 1 }, 0.4);
        });
        good.to("[data-stop]", { color: "#7d818a", duration: 0.35 }, 0.12).to("[data-start]", { color: "#ffffff", duration: 0.35 }, 0.12);

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          onUpdate: () => {
            render();
            if (s.lift > 0.995) good.play();
            else if (good.time() > 0) good.pause(0);
          },
          scrollTrigger: { trigger: root.current, start: "top 30%", end: "bottom bottom", scrub: 0.5, invalidateOnRefresh: true },
        });
        /* slack out of the bar, plates break, the grind past the knee, lockout, the bar settles */
        tl.to(s, { bend: 1, duration: 0.3, ease: "power2.inOut" }, 0.06)
          .to(s, { lift: 0.5, duration: 0.2, ease: "power1.in" }, 0.33)
          .to(s, { lift: 0.66, duration: 0.13 }, 0.53)
          .to(s, { bend: 0.8, duration: 0.2 }, 0.34)
          .to(s, { bend: 1.08, duration: 0.12 }, 0.54)
          .to(s, { lift: 1, duration: 0.16, ease: "power2.out" }, 0.66)
          .to(s, { bend: -0.1, duration: 0.1, ease: "sine.in" }, 0.7)
          .to(s, { bend: 0.5, duration: 0.05, ease: "sine.inOut" }, 0.8)
          .to(s, { bend: 0.22, duration: 0.04, ease: "sine.inOut" }, 0.85)
          .to(s, { bend: 0.3, duration: 0.03, ease: "sine.inOut" }, 0.89)
          .to({}, { duration: 0.08 }, 0.92);
        return () => {
          s.bend = 0.3;
          s.lift = 1;
          render();
        };
      });
      /* the page above this grows while sections mount and images land */
      const t = gsap.delayedCall(1.2, () => ScrollTrigger.refresh());
      return () => {
        t.kill();
        mm.revert();
      };
    },
    { scope: root }
  );

  return (
    <footer ref={root} className="relative mt-[var(--gap)] h-[210svh] px-[var(--edge)] pb-[var(--edge)] max-md:h-[190svh] motion-reduce:h-auto">
      <div className="sticky top-[var(--edge)] flex h-[calc(100svh-2*var(--edge))] min-h-[480px] flex-col overflow-clip rounded-tile bg-ink text-tile">
        <div className="flex shrink-0 flex-col gap-5 px-[var(--pad)] pt-[88px] md:flex-row md:items-end md:justify-between lg:pt-[calc(76px+2svh)]">
          <h2 className="display text-[clamp(40px,min(13.4vw,9.4svh),64px)] md:text-[clamp(40px,min(5.8vw,8.2svh),96px)]">
            <span data-stop="" className="block text-[#7d818a]">Stop reading.</span>
            <span data-start="" className="block text-tile">Start lifting.</span>
          </h2>
          <LinkButton
            href="#apply"
            tone="tile"
            size="lg"
            className="self-start md:mb-1 md:self-end"
            onClick={(e) => {
              e.preventDefault();
              goTo("apply");
            }}
          >
            Apply now
          </LinkButton>
        </div>

        <div data-stage="" className="relative mx-2 mt-5 min-h-0 flex-1 lg:mx-[clamp(8px,1.6vw,28px)] lg:mt-5">
          <Lift ref={wide} geo={WIDE} stretch={1.7} className="hidden md:block" />
          <Lift ref={tall} geo={TALL} stretch={2.2} className="md:hidden" />
        </div>

        {/* the platform: the word comes up from behind it */}
        <div className="relative flex shrink-0 flex-wrap items-center justify-between gap-x-6 border-t border-line-ink bg-ink-2 px-[var(--pad)] py-2 text-[15px] text-fog">
          <p className="py-2">swastikk.m, powerbuilding coaching</p>
          <p className="-mx-3 flex flex-wrap">
            <a href="/assets/drive/CREDITS.txt" target="_blank" rel="noopener" className="flex min-h-11 items-center px-3 hover:text-tile">
              Piano: Salamander Grand Piano by Alexander Holm, CC BY 3.0
            </a>
            <a href={IG_URL} target="_blank" rel="noopener" className="flex h-11 items-center px-3 font-medium text-tile underline decoration-white/25 underline-offset-4 hover:decoration-white">
              Instagram
            </a>
            <a href={WA_DEFAULT} target="_blank" rel="noopener" className="flex h-11 items-center px-3 font-medium text-tile underline decoration-white/25 underline-offset-4 hover:decoration-white">
              WhatsApp
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
