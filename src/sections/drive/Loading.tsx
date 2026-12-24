import { useEffect, useLayoutEffect, useState } from "react";
import { Button } from "@/components/system/Button";
import { PlateEdge } from "@/components/system/Plate";
import { STOPS, totalFor } from "@/lib/plates";
import { useStore } from "@/lib/store";
import { cancelLaunch, launch } from "./launch";

/* What the engine is doing while it has finished n of its 8 stages. */
const DOING = ["Fetching the world", "Surveying the valley", "Raising the hills", "Laying the road", "Putting up the boards", "Planting the trees", "Parking the cars", "Switching on the lights", "Ready"];

/** The wait, as a bar being loaded: one pair of plates per finished build stage, 230 kg and you drive. */
export function Loading() {
  const { phase, done } = useStore(launch);
  const show = phase === "loading";
  const [size, setSize] = useState(300);

  useLayoutEffect(() => {
    if (show) setSize(Math.round(Math.min(innerHeight * 0.44, innerWidth * 0.205)));
  }, [show]);
  useEffect(() => {
    if (!show) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && cancelLaunch();
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [show]);

  if (!show) return null;
  const side = (dir: 1 | -1) => (
    <div className={`flex items-center gap-[3px] ${dir < 0 ? "flex-row-reverse" : ""}`}>
      <span className="bg-steel" style={{ width: size * 0.07, height: size * 0.15, borderRadius: 4 }} />
      {STOPS.map((s, i) => (
        <span key={s.id} className="rack-in block" style={{ transform: i < done ? "none" : `translateX(${dir * 70}vw)` }}>
          <PlateEdge kg={s.kg} size={size} thick={0.23} className="block" />
        </span>
      ))}
    </div>
  );
  return (
    <div className="fixed inset-0 z-[160] overflow-hidden bg-chalk text-ink" role="status" aria-label="Loading the 3D road">
      <div className="absolute inset-x-0 top-[7vh] flex items-center justify-center" style={{ height: size }} aria-hidden="true">
        <span className="absolute inset-x-0 mx-auto rounded-full bg-steel" style={{ height: Math.max(8, size * 0.04), width: size * 4.5 }} />
        <div className="relative flex items-center" style={{ gap: size * 1.1 }}>
          {side(-1)}
          {side(1)}
        </div>
      </div>
      <div className="absolute inset-x-[var(--gut)] bottom-[clamp(24px,5vh,54px)] flex items-end justify-between gap-6">
        <div>
          <p className="display tnum text-[clamp(110px,19vw,340px)] leading-[0.76] tracking-[-0.065em]">
            {totalFor(done)}
            <span className="ml-[0.2em] text-[0.18em] font-semibold tracking-[-0.03em] text-mute">kg</span>
          </p>
          <p className="lead mt-[clamp(18px,3.6vh,38px)] font-medium text-mute">{DOING[done]}</p>
        </div>
        <Button tone="tile" icon="none" onClick={cancelLaunch}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
