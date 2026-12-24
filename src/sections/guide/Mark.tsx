import { forwardRef } from "react";
import { PLATE, type Kg } from "@/lib/plates";

/* The plate as a small mark: rubber that can roll, and a black hub whose number always stands
   upright. Two of these sit on top of each other so one can slide on over the other. */
export const Mark = forwardRef<SVGSVGElement, { kg: Kg; className?: string }>(function Mark({ kg, className }, ref) {
  const p = PLATE[kg];
  return (
    <svg ref={ref} viewBox="0 0 100 100" className={className} aria-hidden="true">
      <g data-rubber="" style={{ transformOrigin: "50px 50px" }}>
        <circle data-disc="" cx="50" cy="50" r="49.3" fill={p.color} />
        <circle data-edge="" cx="50" cy="50" r="48" fill="none" strokeWidth="2.4" stroke={edge(kg)} />
        {/* the raised ring is cast in four pieces: that is what you see turn */}
        <circle data-ring="" cx="50" cy="50" r="38.6" fill="none" strokeWidth="3.2" strokeLinecap="round" pathLength="360" strokeDasharray="62 28" strokeDashoffset="-14" stroke={cast(kg)} />
      </g>
      <circle cx="50" cy="50" r="29" fill="#0f1013" />
      <circle cx="50" cy="50" r="27.4" fill="none" stroke="rgb(255 255 255 / .24)" strokeWidth="1.5" />
      <text data-num="" x="49.2" y={numY(kg)} textAnchor="middle" fill="#fff" fontWeight="700" letterSpacing="-1.8" fontSize={numSize(kg)}>{kg}</text>
    </svg>
  );
});
const edge = (kg: Kg) => (kg === 5 ? "rgb(15 16 19 / .3)" : "rgb(0 0 0 / .24)");
const cast = (kg: Kg) => (kg === 5 ? "rgb(15 16 19 / .26)" : kg === 15 ? "rgb(255 255 255 / .62)" : "rgb(255 255 255 / .42)");
const numSize = (kg: Kg) => (kg === 2.5 ? 25 : 32);
const numY = (kg: Kg) => (kg === 2.5 ? 58.8 : 61.4);

/** Swap the weight without a render: this happens in the middle of a move. */
export function paint(svg: SVGSVGElement, kg: Kg) {
  const q = (s: string) => svg.querySelector(`[data-${s}]`)!;
  q("disc").setAttribute("fill", PLATE[kg].color);
  q("edge").setAttribute("stroke", edge(kg));
  q("ring").setAttribute("stroke", cast(kg));
  const n = q("num");
  n.textContent = String(kg);
  n.setAttribute("font-size", String(numSize(kg)));
  n.setAttribute("y", String(numY(kg)));
}
