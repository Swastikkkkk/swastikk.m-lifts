import { useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion";
import { CHAPTERS } from "./story";
import { TRACK, TRACK_BOX, TRACK_STOPS, TRACK_U } from "./track";

/** The circuit from above, running a slow demo lap the way an arcade cabinet does. */
export function TrackMap({ className }: { className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const done = useRef<SVGPathElement>(null);
  const car = useRef<SVGGElement>(null);
  const [at, setAt] = useState(0);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const p = path.current!, len = p.getTotalLength(), lap = { u: TRACK_U[0] };
        const lapTween = gsap.to(lap, {
          u: 1, duration: 34, ease: "none", repeat: -1, paused: true,
          onUpdate() {
            const a = p.getPointAtLength(lap.u * len), b = p.getPointAtLength(((lap.u + 0.004) % 1) * len);
            const deg = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 90;
            car.current!.setAttribute("transform", `translate(${a.x} ${a.y}) rotate(${deg})`);
            done.current!.style.strokeDashoffset = String(1 - lap.u);
            let i = 0;
            while (i < 12 && lap.u >= TRACK_U[i + 1]) i++;
            setAt(i);
          },
        });
        const st = ScrollTrigger.create({ trigger: root.current, start: "top bottom", end: "bottom top", onToggle: (s) => (s.isActive ? lapTween.play() : lapTween.pause()) });
        if (st.isActive) lapTween.play();
      });
    },
    { scope: root }
  );

  return (
    <div ref={root} data-trackmap className={className} aria-hidden="true">
      <svg viewBox={TRACK_BOX} className="block w-full">
        <path ref={path} d={TRACK} fill="none" stroke="#d5d8de" strokeWidth="8" strokeLinejoin="round" />
        <path ref={done} d={TRACK} fill="none" stroke="#0f1013" strokeWidth="8" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" style={{ strokeDashoffset: 1 - TRACK_U[0] }} />
        {TRACK_STOPS.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i === at ? 6.2 : 4.2} fill={i <= at ? "#0f1013" : "#fff"} stroke={i <= at ? "#fff" : "#0f1013"} strokeWidth="1.8" />
        ))}
        <g ref={car} transform={`translate(${TRACK_STOPS[0][0]} ${TRACK_STOPS[0][1]}) rotate(60)`}>
          <path d="M0 -9 6.2 7 0 3.6 -6.2 7Z" fill="#d01f2d" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" />
        </g>
      </svg>
      <p className="mt-3 text-[15px] leading-tight font-semibold tracking-[-0.02em]">{CHAPTERS[at].name}</p>
      <p className="small text-mute">Chapter {at + 1} of 13</p>
    </div>
  );
}
