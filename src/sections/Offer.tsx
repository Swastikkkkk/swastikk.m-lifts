import { useEffect, useRef, useState } from "react";
import { Heading, StopTag } from "@/components/system/Tile";
import { goalStore, useStore, type Goal } from "@/lib/store";
import { orderFor } from "./offer/data";
import { Pile } from "./offer/Pile";
import { Sleeve } from "./offer/Sleeve";

export default function Offer() {
  const root = useRef<HTMLElement>(null);
  const goal = useStore(goalStore);
  const [racked, setRacked] = useState<Goal | null>(null);

  /* Only ever re-rack while nobody is looking; it loads in again on the next visit. */
  useEffect(() => {
    if (goal === racked || !root.current) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) setRacked(goal);
    });
    io.observe(root.current);
    return () => io.disconnect();
  }, [goal, racked]);

  const order = orderFor(racked);
  return (
    <section ref={root} id="offer" className="pt-[clamp(72px,9vw,150px)]">
      <div className="flex flex-col gap-5 px-[var(--gut)] pb-[clamp(28px,3.4vw,56px)]">
        <StopTag id="offer" />
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <Heading>
            Everything <em>you</em> need.
          </Heading>
          {racked && <p className="pb-1.5 text-mute">Racked for: {racked}</p>}
        </div>
      </div>
      <div className="px-[var(--edge)]">
        <div className="hidden lg:block">
          <Sleeve order={order} />
        </div>
        <div className="lg:hidden">
          <Pile order={order} />
        </div>
      </div>
    </section>
  );
}
