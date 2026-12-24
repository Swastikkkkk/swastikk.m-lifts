import { createStore } from "@/lib/store";

/** The words in the nav right now, or null when it is resting. Only the nav's own row shows them. */
export const lineStore = createStore<string | null>(null);

let timer = 0;
export function speak(text: string, ms = 0) {
  clearTimeout(timer);
  lineStore.set(text);
  if (ms) timer = window.setTimeout(() => lineStore.set(null), ms);
}
export function hush() {
  clearTimeout(timer);
  lineStore.set(null);
}
