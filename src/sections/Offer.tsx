import { useRef } from "react";
import { Photo } from "@/components/system/Photo";
import { gsap } from "@/lib/motion";
import { useRackIn } from "@/lib/useRackIn";

const GET = ["A plan that’s yours", "Form checks on video", "Food you’ll eat", "Weekly check-ins", "Direct access to me"];

/** Five things, one line each. They slide home one after another when the list comes into view. */
export default function Offer() {
  const list = useRef<HTMLUListElement>(null);
  const rows = () => gsap.utils.toArray<HTMLElement>("li > span", list.current);
  useRackIn(
    list,
    "offer",
    () => gsap.set(rows(), { xPercent: 104 }),
    () => gsap.to(rows(), { xPercent: 0, duration: 0.9, ease: "rack", stagger: 0.09, clearProps: "transform" })
  );
  return (
    <section id="offer" aria-labelledby="offerH" className="rack lg:grid-cols-[minmax(0,40fr)_minmax(0,60fr)]">
      <h2 id="offerH" className="sr-only">What you get</h2>
      <div className="relative hidden min-h-[min(84svh,860px)] overflow-clip rounded-tile bg-ink lg:block">
        <Photo name="gCrowd" sizes="40vw" className="absolute inset-0 size-full object-cover object-[12%_40%]" />
      </div>
      <ul ref={list} className="m-0 flex list-none flex-col justify-center rounded-tile bg-tile px-[var(--pad)] py-[clamp(28px,5vw,80px)]">
        {GET.map((t) => (
          <li key={t} className="display overflow-clip border-b border-line py-[clamp(17px,2.1vw,34px)] text-[clamp(31px,8.7vw,56px)] last:border-0 lg:text-[clamp(38px,4.3vw,86px)]"><span className="block">{t}</span></li>
        ))}
      </ul>
    </section>
  );
}
