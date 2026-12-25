import { useRef } from "react";
import { Photo } from "@/components/system/Photo";
import { gsap, reduced, useGSAP } from "@/lib/motion";

/** One more photo before the form, and two words. The lights in the gym come on in three steps as you reach him. */
export default function Filter() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (reduced()) return;
    gsap.fromTo("[data-dark]", { opacity: 0.72 }, { opacity: 0, ease: "steps(3)", scrollTrigger: { trigger: root.current, start: "top 62%", end: "top 12%", scrub: 0.35 } });
  }, { scope: root });
  return (
    <section ref={root} id="nope" className="px-[var(--edge)]" aria-labelledby="nope-h">
      <div className="relative flex h-[min(92svh,900px)] flex-col justify-end overflow-clip rounded-tile bg-black text-tile">
        <Photo name="fImg" sizes="(min-width: 1024px) 60vw, 100vw" className="absolute inset-0 size-full object-cover object-[52%_36%] lg:left-auto lg:w-[60%] lg:object-[50%_33%]" />
        <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(transparent_46%,rgb(0_0_0/.78)_90%)] lg:bg-[linear-gradient(90deg,#000_40%,transparent_66%)]" />
        <span data-dark aria-hidden="true" className="absolute inset-0 bg-black opacity-0" />
        <h2 id="nope-h" className="display relative p-5 pb-7 text-[clamp(46px,14vw,92px)] lg:max-w-[6em] lg:p-[clamp(32px,4vw,72px)] lg:text-[clamp(64px,7.6vw,150px)]">No shortcuts.</h2>
      </div>
    </section>
  );
}
