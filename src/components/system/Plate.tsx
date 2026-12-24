import { forwardRef, type CSSProperties, type SVGProps } from "react";
import { PLATE, type Kg } from "@/lib/plates";
import { cn } from "@/lib/utils";

/** A plate face-on: rubber, raised rim, steel hub, weight stamped above it. */
export const PlateFace = forwardRef<SVGSVGElement, { kg: Kg; size?: number | string } & SVGProps<SVGSVGElement>>(
  function PlateFace({ kg, size = 40, className, ...rest }, ref) {
    const p = PLATE[kg];
    const light = kg === 5;
    return (
      <svg ref={ref} viewBox="0 0 100 100" width={size} height={size} className={cn("block shrink-0", className)} aria-hidden="true" {...rest}>
        <circle cx="50" cy="50" r="49" fill={p.color} stroke={light ? "rgb(15 16 19 / .22)" : "rgb(0 0 0 / .18)"} strokeWidth="1" />
        <circle cx="50" cy="50" r="43" fill="none" stroke={light ? "rgb(15 16 19 / .14)" : "rgb(255 255 255 / .28)"} strokeWidth="1.4" />
        <circle cx="50" cy="50" r="17" fill="#c9ccd2" stroke="rgb(0 0 0 / .25)" strokeWidth="1" />
        <circle cx="50" cy="50" r="12" fill="#a9adb5" />
        <circle cx="50" cy="50" r="6.2" fill="#0f1013" />
        <text x="50" y="27.5" textAnchor="middle" fill={p.on} fontSize={kg === 2.5 ? 17 : 20} fontWeight="700" letterSpacing="-1">{kg}</text>
      </svg>
    );
  }
);

/** A plate edge-on, the way it looks on a loaded bar. `size` is the height of a 25 in px. */
export function PlateEdge({ kg, size = 40, thick = 0.24, className, style, ...rest }: { kg: Kg; size?: number; thick?: number } & React.HTMLAttributes<HTMLSpanElement>) {
  const p = PLATE[kg];
  const css: CSSProperties = {
    height: Math.round(size * p.h),
    width: Math.max(3, Math.round(size * thick * p.w)),
    background: p.color,
    borderRadius: Math.max(1.5, size * 0.035),
    boxShadow: kg === 5 ? "inset 0 0 0 1px rgb(15 16 19 / .2)" : "inset -1px 0 0 rgb(0 0 0 / .22), inset 1px 0 0 rgb(255 255 255 / .18)",
    ...style,
  };
  return <span className={cn("inline-block shrink-0", className)} style={css} {...rest} />;
}
