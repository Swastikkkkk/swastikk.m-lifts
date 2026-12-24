import { FiCheck } from "react-icons/fi";
import { LinkButton } from "@/components/system/Button";
import { PlateEdge } from "@/components/system/Plate";
import { waPlan } from "@/config";
import { goTo } from "@/lib/motion";
import { planStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { PLANS, POPULAR, type Plan } from "./data";

/** The sleeve for a tier: one plate per block it is built from. */
export function Loaded({ tier, dark, size = 46 }: { tier: number; dark?: boolean; size?: number }) {
  return (
    <span aria-hidden="true" className="relative flex items-center" style={{ height: size }}>
      <span className={cn("absolute inset-y-0 my-auto h-[5px] rounded-full", dark ? "bg-white/30" : "bg-steel")} style={{ left: -6, right: -10 }} />
      <span className="relative flex items-center gap-[2px]">
        {PLANS.slice(0, tier + 1).map((p) => (
          <PlateEdge key={p.name} kg={p.kg} size={size} thick={0.26} />
        ))}
      </span>
    </span>
  );
}

/** Set still on purpose: a price that counts up is a wrong price for a second. */
export function Price({ tier, className }: { tier: number; className?: string }) {
  return (
    <span className={cn("display tnum inline-block leading-none whitespace-nowrap", className)}>
      <span className="pr-[.05em]">₹</span>
      {PLANS[tier].label.slice(1)}
    </span>
  );
}

/** Everything about a plan except its features. */
export function Head({ tier, className }: { tier: number; className?: string }) {
  const p = PLANS[tier];
  const dark = tier === POPULAR;
  return (
    <div className={cn("@container rounded-tile", dark ? "bg-ink text-tile" : "bg-tile", className)}>
      <div className="flex flex-col p-6 @min-[400px]:p-8">
        <div className="flex h-12 items-start justify-between gap-3">
          <div>
            <h3 className="h-md">{p.name}</h3>
            {dark && <p className="small pt-0.5 text-fog">Most popular</p>}
          </div>
          <span className="pr-2.5">
            <Loaded tier={tier} dark={dark} />
          </span>
        </div>
        <p className="pt-6">
          <Price tier={tier} className="text-[clamp(64px,25.5cqw,150px)]" />
          <span className={cn("block pt-1 text-[17px]", dark ? "text-fog" : "text-mute")}>/ month</span>
        </p>
        <p className="pt-5 text-[18px] leading-snug font-semibold tracking-[-0.02em]">
          <span className={cn("small block pb-0.5 font-normal", dark ? "text-fog" : "text-mute")}>Best for</span>
          {p.best}
        </p>
        <p className={cn("pt-3 text-[15px] leading-normal", dark ? "text-fog" : "text-mute")}>{p.about}</p>
        <div className="flex flex-wrap gap-2 pt-6">
          <LinkButton
            href="#apply"
            tone={dark ? "tile" : "ink"}
            aria-label={`Apply for ${p.name}`}
            className="grow"
            onClick={(e) => {
              e.preventDefault();
              planStore.set(p.name);
              goTo("apply");
            }}
          >
            Apply
          </LinkButton>
          <LinkButton href={waPlan(p.name, p.label)} tone={dark ? "line-ink" : "line"} icon="whatsapp" aria-label={`Ask on WhatsApp about ${p.name}`} className="grow">
            Ask on WhatsApp
          </LinkButton>
        </div>
      </div>
    </div>
  );
}

/** One module of a plan. The same block, unchanged, turns up in every tier above it. */
export function Block({ plan, own, className }: { plan: Plan; own: boolean; className?: string }) {
  const dark = plan.name === PLANS[POPULAR].name;
  return (
    <div data-block={plan.name} className={cn("rounded-tile p-6 xl:px-8", dark ? "bg-ink text-tile" : "bg-tile", className)}>
      <p className="flex items-center gap-3 pb-3.5 font-semibold tracking-[-0.02em]">
        <PlateEdge kg={plan.kg} size={24} thick={0.34} />
        {!own ? `Everything in ${plan.name}` : plan === PLANS[0] ? plan.name : `${plan.name} adds`}
      </p>
      <ul className="grid gap-2.5">
        {plan.adds.map((a) => (
          <li key={a} className={cn("flex gap-3 text-[15px] leading-[1.4]", own ? "" : dark ? "text-fog transition-colors duration-300 group-focus-within/col:text-tile group-hover/col:text-tile" : "text-mute transition-colors duration-300 group-focus-within/col:text-ink group-hover/col:text-ink")}>
            <FiCheck className="mt-[3px] size-4 shrink-0" aria-hidden="true" />
            {a}
          </li>
        ))}
      </ul>
    </div>
  );
}
