import { useId } from "react";

/** One pull of chalk, w px long and h px thick: ragged edges, grain running along the stroke. Drawn once, then only unmasked. */
export function Chalk({ w, h, seed }: { w: number; h: number; seed: number }) {
  const id = useId();
  const pad = h, mid = pad + h / 2, tilt = (seed % 2 ? 1 : -1) * h * 0.22;
  const d = `M${h * 0.6} ${mid + tilt} C${w * 0.3} ${mid - h * 0.3}, ${w * 0.62} ${mid + h * 0.28}, ${w - h * 0.6} ${mid - tilt}`;
  return (
    <svg width={w} height={h * 3} className="block" aria-hidden="true">
      <filter id={id} x="-2%" y="-20%" width="104%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="0.05 0.22" numOctaves="3" seed={seed} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={h * 0.5} xChannelSelector="R" yChannelSelector="G" result="rough" />
        <feColorMatrix in="n" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -9 6.4" result="grain" />
        <feComposite in="rough" in2="grain" operator="in" />
      </filter>
      <path d={d} fill="none" stroke="#fff" strokeWidth={h} strokeLinecap="round" filter={`url(#${id})`} />
    </svg>
  );
}
