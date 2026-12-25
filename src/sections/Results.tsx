import { FaInstagram } from "react-icons/fa6";
import { FiArrowUpRight } from "react-icons/fi";
import { Photo } from "@/components/system/Photo";
import { Heading, StopTag, Tile } from "@/components/system/Tile";
import { IG_URL } from "@/config";
import { Total } from "./results/Total";

export default function Results() {
  return (
    <section id="results" aria-labelledby="resultsH" className="rack grid-cols-1 md:grid-cols-2 lg:grid-cols-12">
      <div className="px-[var(--pad)] pt-[clamp(72px,9vw,150px)] pb-[clamp(20px,3vw,48px)] md:col-span-2 lg:col-span-12">
        <StopTag id="results" className="mb-6" />
        <Heading size="xl"><span id="resultsH">The numbers, <em>not the hype.</em></span></Heading>
      </div>

      <div className="md:col-span-2 lg:col-span-12"><Total /></div>

      <Tile tone="ink" pad={false} className="flex min-h-[118vw] flex-col justify-end md:col-span-2 md:min-h-[640px] lg:col-span-6 lg:min-h-[min(760px,92svh)]">
        <Photo name="gDbb" sizes="(min-width: 1024px) 50vw, 100vw" className="absolute inset-0 size-full object-cover object-[50%_10%] brightness-125" />
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/85 to-transparent" />
        <div className="relative max-w-[34em] p-[var(--pad)]">
          <h3 className="display text-[clamp(38px,10vw,60px)] lg:text-[clamp(40px,4vw,76px)]">Look at them now.</h3>
          <p className="lead mt-3 text-white/80">Natural, and built on the same programming clients train on. Same principles, no shortcuts.</p>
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
