import { useEffect, useRef, useState } from "react";
import { FaWhatsapp } from "react-icons/fa6";
import { FiArrowRight } from "react-icons/fi";
import { WA_DEFAULT } from "@/config";
import { goTo, gsap, reduced, useGSAP } from "@/lib/motion";

const hide =
  "[html.at-foot_&]:invisible [html.at-foot_&]:opacity-0 [html.driving_&]:invisible [html.driving_&]:opacity-0 [html.rd-lock_&]:invisible [html.rd-lock_&]:opacity-0";

export default function FloatingActions() {
  const root = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  const [past, setPast] = useState(false);

  useEffect(() => {
    let far = false;
    let card = false;
    const sync = () => setShow(far && !card);
    const onScroll = () => {
      const vh = window.innerHeight;
      const bar = document.getElementById("load")?.getBoundingClientRect();
      /* the loading scene has its own words down there */
      const loading = !!bar && bar.top < vh * 0.5 && bar.bottom > vh * 0.5;
      far = window.scrollY > vh * 0.6 && !loading;
      const hero = document.querySelector(".hero")?.getBoundingClientRect();
      /* the game's map sits in the same corner */
      const map = document.querySelector("[data-trackmap]")?.getBoundingClientRect();
      const onMap = !!map && map.width > 0 && map.top < vh && map.bottom > vh - 110;
      setPast((!hero || hero.bottom < vh * 0.35) && !onMap);
      sync();
    };
    const form = document.getElementById("card") ?? document.getElementById("apply");
    const io = new IntersectionObserver((e) => {
      card = e[e.length - 1].isIntersecting;
      sync();
    });
    if (form) io.observe(form);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  /* Apply racks out from behind the WhatsApp module and goes back the same way. */
  useGSAP(
    () => {
      const d = reduced() ? 0 : show ? 0.7 : 0.28;
      gsap.to("#mcta", { xPercent: show ? 0 : 34, duration: d, ease: show ? "rack" : "power2.in", overwrite: "auto" });
      gsap.to("#mcta", { autoAlpha: show ? 1 : 0, duration: reduced() ? 0 : 0.2, overwrite: "auto" });
    },
    { scope: root, dependencies: [show] }
  );

  return (
    <div
      ref={root}
      data-past={past}
      className={`pointer-events-none fixed right-[var(--edge)] bottom-[max(var(--edge),env(safe-area-inset-bottom))] z-40 flex items-center gap-[var(--gap)] transition-[opacity,visibility] duration-300 data-[past=false]:invisible data-[past=false]:opacity-0 ${hide}`}
    >
      {/* hidden until JS says otherwise, the nav has Apply too */}
      <a
        id="mcta"
        href="#apply"
        onClick={(e) => {
          e.preventDefault();
          goTo("apply");
        }}
        style={{ visibility: "hidden" }}
        className="pointer-events-auto flex h-14 w-[min(calc(100vw-184px),240px)] items-center gap-2 rounded-full bg-ink pr-5 pl-6 text-[17px] font-semibold tracking-[-0.02em] text-tile shadow-[0_0_0_1px_rgb(255_255_255/.14),0_12px_28px_-12px_rgb(15_16_19/.55)] active:bg-ink-3 md:hidden"
      >
        Apply <span className="font-medium text-fog">2 min</span>
        <FiArrowRight className="ml-auto size-5" aria-hidden="true" />
      </a>
      <a
        href={WA_DEFAULT}
        target="_blank"
        rel="noopener"
        aria-label="Message Swastik on WhatsApp"
        className="pointer-events-auto relative z-[1] flex size-14 items-center justify-center gap-2.5 rounded-full bg-tile text-[16px] font-semibold tracking-[-0.02em] shadow-[0_0_0_1px_rgb(15_16_19/.08),0_12px_28px_-12px_rgb(15_16_19/.35)] transition-[background-color,scale] duration-200 hover:bg-chalk active:scale-[.97] md:w-auto md:pr-6 md:pl-5"
      >
        <FaWhatsapp className="size-[26px] md:size-[22px]" aria-hidden="true" />
        <span className="hidden md:inline">WhatsApp</span>
      </a>
    </div>
  );
}
