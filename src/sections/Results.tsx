import { useRef } from "react";
import { FaInstagram } from "react-icons/fa6";
import { FiArrowUpRight } from "react-icons/fi";
import { Photo } from "@/components/system/Photo";
import { Heading, StopTag, Tile } from "@/components/system/Tile";
import { IG_URL } from "@/config";
import { gsap, reduced, useGSAP } from "@/lib/motion";
import { Total } from "./results/Total";

export default function Results() {
  const root = useRef<HTMLElement>(null);

  /* 102 starts at the size of 68 and grows to its own. The figures are set in true proportion. */
  useGSAP(
    () => {
      if (reduced()) return;
      const now = root.current!.querySelector<HTMLElement>(".bw-now")!;
      const k = 68 / 102;
      gsap
        .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".bw", start: "top 88%", end: "top 30%", scrub: 0.4, invalidateOnRefresh: true } })
        .fromTo(now, { scale: k, transformOrigin: "0% 78%" }, { scale: 1 }, 0)
        .fromTo(".bw-kg", { x: () => -now.offsetWidth * (1 - k) }, { x: 0 }, 0);
    },
    { scope: root }
  );

  return (
    <section ref={root} id="results" aria-labelledby="resultsH" className="rack grid-cols-1 md:grid-cols-2 lg:grid-cols-12">
      <div className="px-[var(--pad)] pt-[clamp(72px,9vw,150px)] pb-[clamp(20px,3vw,48px)] md:col-span-2 lg:col-span-12">
        <StopTag id="results" className="mb-6" />
        <Heading size="xl"><span id="resultsH">The numbers, <em>not the hype.</em></span></Heading>
      </div>

      <div className="md:col-span-2 lg:col-span-12"><Total /></div>

      <Tile className="bw flex flex-col justify-between gap-8 [container-type:inline-size] md:col-span-2 lg:col-span-6 lg:min-h-[440px]">
        <h3 className="display tnum flex items-baseline whitespace-nowrap" aria-label="68 to 102 kg">
          <span aria-hidden="true" className="text-[22cqw]">68</span>
          <span aria-hidden="true" className="mx-[2.2cqw] text-[5cqw] font-semibold tracking-[-0.03em] text-mute">to</span>
          <span aria-hidden="true" className="bw-now text-[33cqw]">102</span>
          <span aria-hidden="true" className="bw-kg ml-[1.6cqw] text-[5cqw] font-semibold tracking-[-0.03em] text-mute">kg</span>
        </h3>
        <div className="max-w-[32em]">
          <p className="lead">Every kilo was earned on the same programming clients train on. Same principles, no shortcuts.</p>
          <p className="small mt-3 text-mute">swastikk.m, bodyweight, natural</p>
        </div>
      </Tile>

      <div className="flex flex-col justify-between gap-6 px-[var(--pad)] py-10 md:rounded-tile md:bg-tile-2 lg:col-span-3 lg:p-[clamp(20px,2.4vw,40px)]">
        <h3 className="display text-[clamp(44px,12vw,72px)] md:text-[60px] lg:text-[clamp(38px,3.7vw,68px)]">Founding cohort</h3>
        <div>
          <p className="lead">Coaching is new enough that early clients get direct, daily access while the spots are still open.</p>
          <p className="small mt-3 text-mute">Limited intake, Jaipur and online</p>
        </div>
      </div>

      <a href={IG_URL} target="_blank" rel="noopener" className="group relative flex min-h-[420px] flex-col justify-end overflow-clip rounded-tile bg-ink text-tile lg:col-span-3 lg:min-h-0">
        <Photo name="gCurl" sizes="(min-width: 1024px) 25vw, 96vw" className="absolute inset-0 size-full object-cover object-[40%_0%] transition-transform duration-700 ease-rack group-hover:scale-[1.03]" />
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/80 to-transparent" />
        <span className="relative flex items-end justify-between gap-3 p-[clamp(20px,2vw,32px)]">
          <span className="min-w-0">
            <span className="flex items-center gap-2 text-[15px] font-medium"><FaInstagram className="size-[1.15em]" aria-hidden="true" />More on Instagram</span>
            <span className="h-md mt-1 block lg:text-[clamp(20px,1.8vw,34px)]">@swastikk.m</span>
          </span>
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-tile text-ink transition-transform duration-300 ease-rack group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
            <FiArrowUpRight className="size-5" aria-hidden="true" />
          </span>
        </span>
      </a>
    </section>
  );
}
