import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";

/* Import gsap from here, never from "gsap" directly, so plugins are registered once. */
gsap.registerPlugin(ScrollTrigger, SplitText, Flip, CustomEase, useGSAP);
if (typeof window !== "undefined") {
  /* "rack": the move of a plate sliding home against the collar. Fast, one tiny rebound. */
  CustomEase.create("rack", "M0,0 C0.14,0.62 0.2,1.045 0.42,1.03 0.6,1.018 0.7,1 1,1");
}

export const reduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let going: gsap.core.Tween | null = null;
/** Smooth jump to a section. Re-aims every frame, because pinned scenes and lazy
    content above the target change its position on the way. Any touch or wheel takes over. */
export function goTo(id: string, instant = false) {
  const el = document.getElementById(id);
  if (!el) return;
  going?.kill();
  const aim = () => {
    const top = id === "top" ? 0 : el.getBoundingClientRect().top + scrollY - 84;
    return Math.max(0, Math.min(top, document.documentElement.scrollHeight - innerHeight));
  };
  const land = () => {
    if (!el.matches("a,button,input,[tabindex]")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  };
  if (instant || reduced()) {
    scrollTo({ top: aim(), behavior: "instant" });
    land();
    return;
  }
  const from = scrollY;
  const o = { p: 0 };
  const stop = () => going?.kill();
  const off = () => ["wheel", "touchstart", "keydown"].forEach((e) => removeEventListener(e, stop));
  ["wheel", "touchstart", "keydown"].forEach((e) => addEventListener(e, stop, { passive: true }));
  going = gsap.to(o, {
    p: 1,
    duration: Math.min(1.7, 0.7 + Math.abs(aim() - from) / 9000),
    ease: "power3.inOut",
    onUpdate: () => scrollTo({ top: from + (aim() - from) * o.p, behavior: "instant" }),
    onComplete: () => {
      off();
      land();
    },
    onInterrupt: off,
  });
}

export { gsap, ScrollTrigger, SplitText, Flip, useGSAP };
