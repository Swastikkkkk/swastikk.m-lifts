import { useRef } from "react";
import { FiMail } from "react-icons/fi";
import { SL_CFG } from "@/config";
import { LinkButton } from "@/components/system/Button";
import { Photo } from "@/components/system/Photo";
import { gsap, reduced, useGSAP } from "@/lib/motion";
import { leadMail, leadWhatsApp, type Vals } from "./logic";

/** The judges' call. Three lamps, then the verdict. */
export function Done({ vals, delivered }: { vals: Vals; delivered: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const first = (vals["Full name"] || "").trim().split(" ")[0] || "lifter";
  useGSAP(
    () => {
      if (reduced()) return;
      gsap.timeline({ delay: 0.35 })
        .from("[data-lamp]", { backgroundColor: "#25272c", scale: 0.92, duration: 0.09, stagger: 0.28, ease: "none" })
        .from("[data-call]", { yPercent: 110, duration: 0.7, ease: "rack" }, "+=0.12")
        .from("[data-after]", { autoAlpha: 0, y: 14, duration: 0.5, stagger: 0.08, ease: "power2.out" }, "-=0.35");
      gsap.from("[data-shot] img", { scale: 1.12, duration: 1.8, ease: "power3.out" });
    },
    { scope: root }
  );
  return (
    <div ref={root} className="grid overflow-clip rounded-in bg-ink text-tile sm:min-h-[560px] sm:grid-cols-[1.25fr_1fr]">
      <div className="flex flex-col p-6 sm:p-9">
        <div className="flex gap-3" aria-hidden="true">
          {[0, 1, 2].map((i) => <span key={i} data-lamp className="size-12 rounded-full bg-white sm:size-16" />)}
        </div>
        <div className="mt-10 sm:mt-auto">
          <h3 id="apply-q" tabIndex={-1} className="display overflow-clip pb-[.12em] text-[clamp(52px,15.5vw,68px)] outline-none sm:text-[84px]">
            <span data-call className="block">Good lift.</span>
          </h3>
          <p data-after className="lead mt-3 max-w-[36ch] text-fog">
            {delivered
              ? `Application\u2019s in, ${first}. I\u2019ll message you on WhatsApp soon. Go eat something with protein in it.`
              : `Saved, ${first}. One tap left: send it to me on WhatsApp and I\u2019ll read it today.`}
          </p>
          {!delivered && (
            <div data-after className="mt-6 flex flex-wrap gap-2">
              <LinkButton tone="tile" size="lg" icon="whatsapp" href={leadWhatsApp(vals)}>Send on WhatsApp</LinkButton>
              {SL_CFG.EMAIL && (
                <LinkButton tone="line-ink" size="lg" icon="none" href={leadMail(vals)}>
                  <span className="inline-flex items-center gap-2.5"><FiMail aria-hidden="true" />Email it instead</span>
                </LinkButton>
              )}
            </div>
          )}
        </div>
      </div>
      <div data-shot className="relative h-[320px] overflow-clip sm:h-auto">
        <Photo name="fImg" sizes="(min-width: 640px) 40vw, 92vw" className="absolute inset-0 size-full object-cover object-[50%_46%] sm:inset-auto sm:top-[-46%] sm:left-0 sm:h-[176%] sm:max-w-none" />
      </div>
    </div>
  );
}
