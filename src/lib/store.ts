import { useSyncExternalStore } from "react";

/* A tiny observable value: enough for the three facts sections share. */
export function createStore<T>(initial: T) {
  let value = initial;
  const subs = new Set<() => void>();
  return {
    get: () => value,
    set(next: T) {
      if (Object.is(next, value)) return;
      value = next;
      subs.forEach((f) => f());
    },
    subscribe(f: () => void) {
      subs.add(f);
      return () => {
        subs.delete(f);
      };
    },
  };
}
export function useStore<T>(s: { get: () => T; subscribe: (f: () => void) => () => void }) {
  return useSyncExternalStore(s.subscribe, s.get, s.get);
}

export type Goal = "Build muscle" | "Get stronger" | "Both" | "Lose fat, keep strength";
export const GOALS: Goal[] = ["Build muscle", "Get stronger", "Both", "Lose fat, keep strength"];
/** Picked in the hero. The form pre-fills "Main goal" and the offer re-racks itself around it. */
export const goalStore = createStore<Goal | null>(null);

export type PlanName = "Foundation" | "Momentum" | "Apex";
/** Picked with a plan's Apply button. The form pre-fills "Plan". */
export const planStore = createStore<PlanName | null>(null);

/** How many of STOPS have been passed: drives the bar in the nav. 0..8 */
export const loadedStore = createStore(0);
