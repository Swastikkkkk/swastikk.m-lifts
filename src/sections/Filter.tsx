import { useRef } from "react";
import { FiCheck } from "react-icons/fi";
import { Photo } from "@/components/system/Photo";
import { Heading, StopTag, Tile } from "@/components/system/Tile";
import { gsap, reduced, useGSAP } from "@/lib/motion";
import { Struck } from "./filter/Struck";

const NOPE = ["Abs in 21 days.", "Nod, then do curls anyway.", "Consistency as a vibe."];

/* Judged like a lift: each excuse is crossed out and its lamp stays dark. The line that stays
   gets three white lights, which is a good lift, and they are what lights him in the mirror. */
export default function Filter() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    if (reduced()) return;
    const at = { trigger: "[data-yes]", start: "top 78%", end: "top 48%", scrub: 0.35 };
    gsap.timeline({ scrollTrigger: at })
      .fromTo("[data-lamp]", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, stagger: 0.3, ease: "back.out(1.8)" }, 0)
      .fromTo("[data-dark]", { opacity: 0.72 }, { opacity: 0, duration: 0.9, ease: "steps(3)" }, 0);
  }, { scope: root });

  return (
    <section ref={root} className="filter rack lg:grid-cols-[minmax(0,64fr)_minmax(0,36fr)]" aria-labelledby="nope-h">
      <Tile tone="ink" className="flex flex-col gap-[clamp(56px,7vw,120px)] py-[clamp(24px,3.6vw,60px)]">
        <StopTag id="nope" dark />
        <div>
          <div id="nope-h"><Heading size="md" dark>This is <em>not</em> for you if</Heading></div>
          <ul id="nope" className="display mt-[clamp(28px,3.4vw,56px)] flex scroll-mt-[220px] flex-col gap-[.42em] text-[clamp(35px,5.6vw,112px)] leading-[1.02]">
            {NOPE.map((t, i) => <Struck key={t} seed={i * 5 + 3}>{t}</Struck>)}
            <li data-yes className="mt-[.5em] text-balance">
              <span className="mb-[.3em] flex gap-[.18em]" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="relative size-[1.15em] rounded-full bg-ink-2 shadow-[inset_0_0_0_2px_rgb(255_255_255/.24)]">
                    <span data-lamp className="absolute inset-0 grid place-items-center rounded-full bg-white text-ink">
                      <FiCheck className="size-[.56em]" strokeWidth={3} />
                    </span>
                  </span>
                ))}
              </span>
              <span className="sr-only">What stays: </span>
              Three days a week, and the truth.
            </li>
          </ul>
        </div>
      </Tile>
      <Tile pad={false} tone="ink" className="aspect-[4/5] lg:aspect-auto">
        <Photo name="fImg" sizes="(min-width: 1024px) 45vw, 100vw" className="absolute inset-0 size-full object-cover object-[55%_38%]" />
        <span data-dark className="absolute inset-0 bg-black opacity-0" />
      </Tile>
    </section>
  );
}
