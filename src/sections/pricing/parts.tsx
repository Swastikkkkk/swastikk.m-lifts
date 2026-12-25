import { FiCheck } from "react-icons/fi";
import { LinkButton } from "@/components/system/Button";
import { waPlan } from "@/config";
import { goTo } from "@/lib/motion";
import { planStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { PLANS, POPULAR, type Plan } from "./data";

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
        </div>
        <p className="pt-6">
          <Price tier={tier} className="text-[clamp(64px,25.5cqw,150px)]" />
          <span className={cn("block pt-1 text-[17px]", dark ? "text-fog" : "text-mute")}>/ month</span>
        </p>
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
            WhatsApp
          </LinkButton>
        </div>
      </div>
    </div>
  );
}

/** What a plan adds. Whatever comes with it from the plans below is one line, not the list again. */
export function Block({ plan, own, className }: { plan: Plan; own: boolean; className?: string }) {
  const dark = plan.name === PLANS[POPULAR].name;
  return (
    <div data-block={plan.name} className={cn("rounded-tile px-6 xl:px-8", own ? "py-6" : "py-4", dark ? "bg-ink text-tile" : "bg-tile", className)}>
      {own ? (
        <ul className="grid gap-3">
          {plan.adds.map((a) => (
            <li key={a} className="flex gap-3 text-[18px] leading-[1.3] font-medium tracking-[-0.02em]">
              <FiCheck className="mt-[3px] size-[18px] shrink-0" aria-hidden="true" />
              {a}
            </li>
          ))}
        </ul>
      ) : (
        <p className={cn("text-[16px] font-medium tracking-[-0.02em]", dark ? "text-fog" : "text-mute")}>+ {plan.name}</p>
      )}
    </div>
  );
}
