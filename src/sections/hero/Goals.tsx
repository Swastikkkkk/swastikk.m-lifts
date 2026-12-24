import { useEffect, useId, useRef, useState } from "react";
import { HoverSlab } from "@/components/aceternity/hover-slab";
import ClickSpark from "@/components/reactbits/ClickSpark";
import { GOALS, goalStore, useStore, type Goal } from "@/lib/store";
import { goTo } from "@/lib/motion";
import type { Kg } from "@/lib/plates";
import { cn } from "@/lib/utils";
import { GoalLoad } from "./GoalLoad";

const LOADS: Record<Goal, Kg[]> = {
  "Build muscle": [10, 10, 10, 10],
  "Get stronger": [25, 25, 25],
  Both: [25, 20, 15, 10, 5],
  "Lose fat, keep strength": [20, 10],
};

/** "What are you training for?" Picks the goal the form starts with, then goes there. */
export function Goals() {
  const goal = useStore(goalStore);
  const [over, setOver] = useState<Goal | null>(null);
  const group = useId();
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const lit = over ?? goal;

  const pick = (g: Goal) => {
    goalStore.set(g);
    clearTimeout(timer.current);
    /* long enough to see the plates go home before the page moves */
    timer.current = window.setTimeout(() => goTo("apply"), 250);
  };

  return (
    <ClickSpark className="flex min-h-0 flex-1 flex-col" sparkColor={["#ffffff", "#b7bbc3", "#a3a7b0"]} shape="dot" sparkCount={14} sparkRadius={46} sparkWidth={2.4} gravity={0.5} randomness={0.7} duration={620}>
      <div className="goal-grid" role="group" aria-labelledby="hero-q" onPointerLeave={() => setOver(null)}>
        {GOALS.map((g) => (
          <button
            key={g}
            type="button"
            aria-pressed={goal === g}
            onClick={() => pick(g)}
            onPointerEnter={(e) => e.pointerType === "mouse" && setOver(g)}
            onFocus={(e) => e.currentTarget.matches(":focus-visible") && setOver(g)}
            onBlur={() => setOver(null)}
            className={cn(
              "goal relative isolate overflow-clip rounded-in bg-tile-2 text-left text-[17px] leading-[1.15] font-semibold tracking-[-0.025em] transition-colors duration-200 lg:text-[clamp(17px,1.35vw,22px)]",
              lit === g ? "text-tile" : "text-ink"
            )}
          >
            <HoverSlab show={lit === g} group={group} className="rounded-in bg-ink" />
            <GoalLoad load={LOADS[g]} home={lit === g} className="order-first lg:order-last" />
            <span className="goal-name min-w-0 flex-1 max-lg:flex-none">{g}</span>
          </button>
        ))}
      </div>
    </ClickSpark>
  );
}
