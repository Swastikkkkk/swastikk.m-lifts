import { useEffect } from "react";
import { Button } from "@/components/system/Button";
import { Photo } from "@/components/system/Photo";
import { useStore } from "@/lib/store";
import { cancelLaunch, launch } from "./launch";

/** The wait: the lights come up on him, one step for each of the 8 stages the world is built in. */
export function Loading() {
  const { phase, done } = useStore(launch);
  const show = phase === "loading";
  useEffect(() => {
    if (!show) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && cancelLaunch();
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [show]);
  if (!show) return null;
  return (
    <div className="fixed inset-0 z-[160] overflow-hidden bg-black text-tile" role="status" aria-label="Loading the 3D road">
      <div className="absolute inset-y-0 right-0 w-full lg:w-[60%]" aria-hidden="true">
        <Photo name="fImg" priority sizes="(min-width: 1024px) 60vw, 100vw" className="size-full object-cover object-[50%_33%] transition-[filter] duration-700 ease-linear" style={{ filter: `brightness(${0.12 + (done / 8) * 1.1})` }} />
        <span className="absolute inset-0 bg-[linear-gradient(90deg,#000,transparent_40%,transparent_80%,#000)]" />
      </div>
      <div className="absolute inset-x-[var(--gut)] bottom-[clamp(24px,5vh,54px)] flex items-center gap-6">
        <span className="h-[3px] flex-1 overflow-clip rounded-full bg-white/20"><span className="block h-full origin-left bg-white transition-transform duration-500 ease-out" style={{ transform: `scaleX(${done / 8})` }} /></span>
        <Button tone="line-ink" icon="none" onClick={cancelLaunch}>Cancel</Button>
      </div>
    </div>
  );
}
