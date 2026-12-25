import { bootEngines } from "@/lib/engines";
import { createStore } from "@/lib/store";

/** Starting the engine: 8 real build stages, and a pair of plates for each one that is done. */
export type Launch = { phase: "idle" | "loading" | "on" | "failed"; done: number };
export const launch = createStore<Launch>({ phase: "idle", done: 0 });

/* The build blocks the main thread between stages, so every stage first waits for a real
   paint. The timeout covers a hidden tab, where frames never come. */
const painted = () =>
  new Promise<void>((r) => {
    let hit = false;
    const go = () => void (hit || ((hit = true), r()));
    requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(go, 0)));
    setTimeout(go, 200);
  });

let cancelled = false;
const stage = () => document.getElementById("dstage");

export function cancelLaunch() {
  if (launch.get().phase !== "loading") return;
  cancelled = true;
  close();
}
function close(phase: Launch["phase"] = "idle") {
  stage()?.classList.remove("load");
  document.documentElement.classList.remove("driving");
  document.body.classList.remove("locked");
  launch.set({ phase, done: 0 });
}

export async function startEngine() {
  if (launch.get().phase === "loading" || launch.get().phase === "on") return;
  cancelled = false;
  window.__armAudio?.();
  launch.set({ phase: "loading", done: 0 });
  stage()?.classList.add("load");
  document.documentElement.classList.add("driving");
  document.body.classList.add("locked");
  try {
    /* the same tap that starts the engine lets the music play */
    (await import("./film/bridge")).default.sound.armSound();
    if (!(await bootEngines()) || !window.__bootDrive) throw new Error("engines did not start");
    const world = await window.__bootDrive(async (n) => {
      if (!cancelled) launch.set({ phase: "loading", done: n });
      await painted();
    });
    if (cancelled) return;
    /* let the last pair land before the road appears */
    await new Promise((r) => setTimeout(r, 420));
    if (cancelled) return;
    stage()?.classList.remove("load");
    world.enter();
    launch.set({ phase: "on", done: 8 });
  } catch (e) {
    if (cancelled) return;
    console.warn("[drive]", e);
    close("failed");
  }
}

/** The game closed itself (Exit, Esc, or the finale). */
export function driveEnded() {
  if (launch.get().phase === "on") launch.set({ phase: "idle", done: 0 });
}
