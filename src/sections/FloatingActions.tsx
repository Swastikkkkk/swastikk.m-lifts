import { useEffect, useState } from "react";
import { FaWhatsapp } from "react-icons/fa6";
import { WA_DEFAULT } from "@/config";

const hide =
  "[html.at-foot_&]:invisible [html.at-foot_&]:opacity-0 [html.driving_&]:invisible [html.driving_&]:opacity-0 [html.rd-lock_&]:invisible [html.rd-lock_&]:opacity-0";

/** WhatsApp, always within reach. Apply is in the nav. */
export default function FloatingActions() {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      const vh = window.innerHeight;
      const hero = document.querySelector(".hero")?.getBoundingClientRect();
      /* the game's map sits in the same corner */
      const map = document.querySelector("[data-trackmap]")?.getBoundingClientRect();
      const onMap = !!map && map.width > 0 && map.top < vh && map.bottom > vh - 110;
      /* never over the form's own buttons */
      const form = document.getElementById("card")?.getBoundingClientRect();
      const onForm = !!form && form.top < vh - 90 && form.bottom > 0;
      setPast((!hero || hero.bottom < vh * 0.35) && !onMap && !onForm);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <a
      data-past={past}
      href={WA_DEFAULT}
      target="_blank"
      rel="noopener"
      aria-label="Message Swastik on WhatsApp"
      className={`fixed right-[calc(var(--edge)+4px)] bottom-[max(calc(var(--edge)+4px),env(safe-area-inset-bottom))] z-40 grid size-14 place-items-center rounded-full bg-tile shadow-[0_0_0_1px_rgb(15_16_19/.08),0_12px_28px_-12px_rgb(15_16_19/.35)] transition-[opacity,visibility,background-color,scale] duration-300 hover:bg-chalk active:scale-[.97] data-[past=false]:invisible data-[past=false]:opacity-0 ${hide}`}
    >
      <FaWhatsapp className="size-[26px]" aria-hidden="true" />
    </a>
  );
}
