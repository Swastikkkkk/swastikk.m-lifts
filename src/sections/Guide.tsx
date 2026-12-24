import { useCallback, useEffect, useRef, useState } from "react";
import { PlateEdge } from "@/components/system/Plate";
import { goTo, gsap, reduced, useGSAP } from "@/lib/motion";
import { STOPS, type Kg } from "@/lib/plates";
import { loadedStore, useStore } from "@/lib/store";
import { hush, lineStore, speak } from "./guide/line";
import { JUMPS, linesFor, WARM_UP, WARM_UP_SETS, type Key } from "./guide/lines";
import { Mark, paint } from "./guide/Mark";
import { END, labelAt, SIDE } from "./load/scene";

/* The guide is a plate at the front of the nav. It carries the weight of the section you are in,
   says one line when a section arrives, and answers when it is tapped. It lives in the nav's own
   row and its words do too (guide/Words.tsx), so there is nothing on the page it could cover.
   Only the panel you open yourself hangs below the nav, and it goes as soon as you scroll on. */

const touch = () => matchMedia("(max-width:900px),(pointer:coarse)").matches;
/** The game or the story reader has the screen. */
const busy = () => /\b(driving|rd-lock|locked)\b/.test(document.documentElement.className);
const atFoot = () => document.documentElement.classList.contains("at-foot");

/** Where on the page we are, and which plate that is. */
function where(loaded: number): { key: Key; kg: Kg; sig: string } {
  if (loaded) {
    const s = STOPS[loaded - 1];
    return { key: s.id as Key, kg: s.kg, sig: s.id };
  }
  const load = document.getElementById("load");
  if (!load || load.getBoundingClientRect().top > innerHeight * 0.55) return { key: "top", kg: 25, sig: "top" };
  /* the big bar is being loaded: be the plate that just went on it */
  const { step } = labelAt((reduced() ? 1 : window.__load ?? 0) * END);
  return { key: "load", kg: SIDE[Math.max(0, step - 1)], sig: `load${step}` };
}
const rank = (sig: string) => (sig === "top" ? -1 : sig.startsWith("load") ? Number(sig.slice(4)) / 10 : STOPS.findIndex((s) => s.id === sig) + 1);

export default function Guide() {
  const btn = useRef<HTMLButtonElement>(null);
  const under = useRef<SVGSVGElement>(null);
  const over = useRef<SVGSVGElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const loaded = useStore(loadedStore);
  const at = useRef<{ key: Key; kg: Kg; sig: string }>({ key: "top", kg: 25, sig: "top" });
  const [open, setOpen] = useState(false);
  const [tip, setTip] = useState("");
  const isOpen = useRef(false);
  isOpen.current = open;
  const tipI = useRef(0);
  const [onTouch, setOnTouch] = useState(false);
  useEffect(() => setOnTouch(touch()), []);

  /* ---------- the plate ---------- */
  const rubber = (m: SVGSVGElement) => m.querySelector("[data-rubber]");
  /** A plate goes on: over the end of the sleeve, a quarter roll, home. Or comes off the same way. */
  const rack = useCallback((kg: Kg, on = true) => {
    const a = under.current!, b = over.current!;
    gsap.killTweensOf([a, b, rubber(a), rubber(b)]);
    if (reduced()) {
      paint(b, kg);
      return gsap.set(b, { scale: 1, opacity: 1 });
    }
    const was = Number(b.querySelector("[data-num]")!.textContent) as Kg;
    if (on) {
      paint(a, was);
      paint(b, kg);
      gsap.set(a, { opacity: 1, scale: 1 });
      gsap.fromTo(b, { opacity: 0 }, { opacity: 1, duration: 0.1, ease: "none" });
      gsap.fromTo(b, { scale: 1.36 }, { scale: 1, duration: 0.3, ease: "power2.in", onComplete: () => {
        gsap.set(a, { opacity: 0 });
        gsap.fromTo(b, { scale: 0.945 }, { scale: 1, duration: 0.6, ease: "elastic.out(1,.42)" });
      } });
      gsap.fromTo(rubber(b), { rotation: -90 }, { rotation: 0, duration: 0.75, ease: "power3.out" });
    } else {
      /* the one leaving is on the lower layer's back for a moment, so swap them */
      paint(a, kg);
      gsap.set(a, { opacity: 1, scale: 1 });
      gsap.to(rubber(b), { rotation: 90, duration: 0.34, ease: "power2.in" });
      gsap.to(b, { scale: 1.36, duration: 0.34, ease: "power2.in" });
      gsap.to(b, { opacity: 0, duration: 0.14, delay: 0.2, ease: "none", onComplete: () => {
        paint(b, kg);
        gsap.set(rubber(b), { rotation: 0 });
        gsap.set(b, { scale: 1, opacity: 1 });
        gsap.set(a, { opacity: 0 });
      } });
    }
  }, []);
  /** Turn on the sleeve without changing weight. */
  const roll = useCallback((deg: number, duration: number) => {
    const b = over.current!;
    if (reduced() || gsap.isTweening(b)) return;
    gsap.fromTo(rubber(b), { rotation: 0 }, { rotation: deg, duration, ease: "power2.inOut", overwrite: true, onComplete: () => void gsap.set(rubber(b), { rotation: 0 }) });
  }, []);

  /* ---------- the panel ---------- */
  const closing = useRef(0);
  const close = useCallback((refocus = false) => {
    clearTimeout(closing.current);
    setOpen(false);
    if (refocus) btn.current?.focus({ preventScroll: true });
  }, []);
  const arm = useCallback(() => {
    clearTimeout(closing.current);
    closing.current = window.setTimeout(function later() {
      /* never pull it away from a pointer or from the keyboard */
      if (panel.current?.matches(":hover,:focus-within") || btn.current?.matches(":focus-visible")) closing.current = window.setTimeout(later, 2500);
      else close();
    }, 8000);
  }, [close]);
  const ask = () => {
    const { tips } = linesFor(at.current.key, touch());
    setTip(tips[tipI.current++ % tips.length]);
    hush();
    setOpen(true);
    arm();
    if (reduced()) return;
    roll(90, 0.5);
    gsap.fromTo(over.current, { scale: 0.92 }, { scale: 1, duration: 0.6, ease: "elastic.out(1,.42)" });
  };

  useGSAP(
    () => {
      const el = panel.current;
      if (!el) return;
      if (reduced()) return void gsap.set(el, { autoAlpha: open ? 1 : 0 });
      if (open) {
        gsap.to(el, { autoAlpha: 1, duration: 0.14, ease: "none", overwrite: true });
        gsap.fromTo(el, { y: -18, scale: 0.97 }, { y: 0, scale: 1, duration: 0.5, ease: "rack" });
        gsap.fromTo(el.querySelectorAll("[data-jump]"), { y: -10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, ease: "rack", stagger: 0.035, delay: 0.05 });
      } else gsap.to(el, { autoAlpha: 0, y: -8, duration: 0.16, ease: "power2.in", overwrite: true });
    },
    { dependencies: [open] }
  );
  useGSAP(
    () => {
      if (open && !reduced()) gsap.fromTo("[data-tip]", { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, ease: "rack", overwrite: true });
    },
    { dependencies: [tip], scope: panel }
  );

  useEffect(() => {
    if (!open) return;
    const from = scrollY;
    const out = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panel.current?.contains(t) && !btn.current?.contains(t)) close();
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && close(true);
    const moved = () => Math.abs(scrollY - from) > 90 && close();
    addEventListener("pointerdown", out);
    addEventListener("keydown", key);
    addEventListener("scroll", moved, { passive: true });
    return () => {
      removeEventListener("pointerdown", out);
      removeEventListener("keydown", key);
      removeEventListener("scroll", moved);
    };
  }, [open, close]);

  /* ---------- where we are, and speaking up ---------- */
  const look = useRef<() => void>(() => {});
  useEffect(() => {
    const said = new Set<Key>();
    let form = false, warmed = false, warming: gsap.core.Timeline | null = null;
    let settle = 0, raf = 0, still = performance.now(), wide = innerWidth;
    const alive = () => !busy() && !atFoot() && !document.hidden && !isOpen.current && !reduced();
    /* on a phone the line takes the place of the wordmark for a moment, so it only does it twice */
    const aloud = (k: Key) => !touch() || k === "load" || k === "drive";

    const greet = () => {
      const { key } = at.current;
      if (said.has(key) || !alive() || form || !aloud(key) || !window.__slHero) return;
      said.add(key);
      speak(linesFor(key, touch()).hello, touch() ? 3200 : 4000);
      roll(90, 0.6);
    };
    look.current = () => {
      raf = 0;
      const was = at.current, now = where(loadedStore.get());
      if (now.sig === was.sig) return;
      at.current = now;
      warming?.kill();
      warming = null;
      rack(now.kg, rank(now.sig) > rank(was.sig));
      if (now.key === was.key) return;
      tipI.current = 0;
      hush();
      clearTimeout(settle);
      /* a jump link flies past several sections: only the one it lands on speaks */
      settle = window.setTimeout(greet, 650);
    };
    const queue = () => {
      still = performance.now();
      raf ||= requestAnimationFrame(look.current);
    };
    at.current = where(loadedStore.get());
    paint(over.current!, at.current.kg);
    addEventListener("scroll", queue, { passive: true });

    /* first quiet moment on a big screen: warm-up sets, then the working weight */
    const warmUp = () => {
      const kg = at.current.kg;
      warming = gsap.timeline({ onComplete: () => void (warming = null), onInterrupt: hush });
      warming.add(() => speak(WARM_UP[0], 3200), 0);
      WARM_UP_SETS.forEach((w, i) => warming!.add(() => void rack(w), 0.5 + i * 0.95));
      warming.add(() => {
        rack(25);
        speak(WARM_UP[1], 2600);
      }, 4.6);
      if (kg !== 25) warming.add(() => void rack(kg), 7.6);
    };
    let rest = 0;
    const idle = (ms: number) => {
      rest = window.setTimeout(() => {
        if (alive() && !warming && !lineStore.get() && performance.now() - still > 1500) {
          /* the section has had its say and somebody has been reading for a while */
          if (!warmed && !touch() && !form && said.has(at.current.key) && at.current.key !== "load") {
            warmed = true;
            warmUp();
          } else roll(360, 2.2);
        }
        idle(14000 + Math.random() * 9000);
      }, ms);
    };
    idle(9000);
    /* a phone's toolbar sliding away is a resize too, but not one that moves the nav */
    const resized = () => {
      if (innerWidth === wide) return;
      wide = innerWidth;
      hush();
    };

    /* the first hello waits until the opening has played and the hero has landed */
    const hello = () => (settle = window.setTimeout(greet, 2600));
    if (window.__slHero) hello();
    else addEventListener("sl:intro-done", hello, { once: true });

    /* nobody talks over someone filling in the form */
    const io = new IntersectionObserver((e) => {
      form = e[e.length - 1].isIntersecting;
      if (form) hush();
    });
    const card = document.getElementById("card") ?? document.getElementById("apply");
    if (card) io.observe(card);
    const mo = new MutationObserver(() => {
      if (!busy() && !atFoot()) return;
      warming?.kill();
      hush();
      if (busy()) close();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    addEventListener("resize", resized);
    return () => {
      cancelAnimationFrame(raf);
      [settle, rest, closing.current].forEach(clearTimeout);
      warming?.kill();
      hush();
      io.disconnect();
      mo.disconnect();
      removeEventListener("scroll", queue);
      removeEventListener("resize", resized);
      removeEventListener("sl:intro-done", hello);
    };
  }, [rack, roll, close]);
  useEffect(() => look.current(), [loaded]);

  return (
    <>
      <button
        ref={btn}
        type="button"
        aria-label="Ask Swastik"
        aria-expanded={open}
        aria-controls="guide-panel"
        onClick={ask}
        onPointerEnter={(e) => e.pointerType === "mouse" && roll(90, 0.55)}
        className="group relative grid h-full shrink-0 place-items-center border-0 bg-transparent px-2 focus-visible:rounded-full focus-visible:outline-offset-[-3px] lg:px-2.5"
      >
        <span className="relative block size-10 transition-[scale] duration-200 group-active:scale-[.94] lg:size-11">
          <Mark ref={under} kg={25} className="absolute inset-0 size-full opacity-0" />
          <Mark ref={over} kg={25} className="absolute inset-0 size-full" />
        </span>
      </button>
      <p role="status" className="sr-only">{open ? tip : ""}</p>
      <div
        ref={panel}
        id="guide-panel"
        role="group"
        aria-label="Swastik"
        onPointerLeave={arm}
        className="invisible absolute top-[calc(100%+8px)] left-0 w-full origin-top-left rounded-tile bg-tile p-2.5 opacity-0 shadow-[0_0_0_1px_rgb(15_16_19/.07),0_30px_60px_-20px_rgb(15_16_19/.4)] sm:w-[400px]"
      >
        <p data-tip="" aria-hidden="true" className="flex min-h-[72px] items-center px-3 pt-1.5 pb-3 text-[17px] leading-[1.34] font-medium tracking-[-0.02em]">
          <span>{tip}</span>
        </p>
        <div className="grid grid-cols-4 gap-1.5">
          {JUMPS(onTouch).map((j) => (
            <button
              key={j.id}
              data-jump=""
              type="button"
              onClick={() => {
                close();
                goTo(j.id);
              }}
              className="flex h-12 items-center justify-center gap-2 rounded-in border-0 bg-chalk px-1 text-[15px] font-semibold tracking-[-0.02em] transition-colors duration-200 hover:bg-tile-2 active:bg-tile-2"
            >
              <PlateEdge kg={j.kg} size={22} thick={0.28} />
              {j.label}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
