import { PLATE, type Kg } from "@/lib/plates";
import { KNURL, type Attrs, type Frame, type Layout } from "./scene";

const STEEL = "#c3c7ce";
const DARK = "#7c818a";
const SHADE = "#a2a7b0";
const LIGHT = "#eff0f3";

/* Everything that moves carries data-k: the scroll handler writes frame()[k] onto it. */
const K = (f: Frame, k: string) => ({ "data-k": k, ...(f[k] as Attrs) });

export interface SleeveSize { t25: number; th: number; flange: number; Ls: number }

/** One sleeve in its own space: x grows outwards from the shoulder of the bar. */
export function Sleeve({ t25, th, flange, Ls }: SleeveSize) {
  const sh = th * 1.72;
  const cap = t25 * 0.3;
  return (
    <>
      <rect x={0} y={-sh / 2} width={Ls - cap} height={sh} fill={STEEL} />
      <rect x={0} y={-sh * 0.34} width={Ls - cap} height={sh * 0.15} fill={LIGHT} />
      <rect x={0} y={sh * 0.2} width={Ls - cap} height={sh * 0.3} fill={SHADE} />
      <rect x={0} y={sh * 0.42} width={Ls - cap} height={sh * 0.08} fill={DARK} />
      {/* snap ring, end cap and the bearing face behind it */}
      <rect x={Ls - cap * 1.12} y={-sh / 2} width={cap * 0.16} height={sh} fill="#4a4e56" />
      <rect x={Ls - cap} y={-sh * 0.46} width={cap * 0.62} height={sh * 0.92} rx={cap * 0.12} fill="#2a2c31" />
      <rect x={Ls - cap * 0.38} y={-sh * 0.33} width={cap * 0.38} height={sh * 0.66} rx={cap * 0.14} fill={SHADE} />
      <rect x={Ls - cap * 0.38} y={-sh * 0.25} width={cap * 0.38} height={sh * 0.12} fill={LIGHT} />
      {/* shoulder: the plates stop here */}
      <rect x={-flange} y={-th * 1.36} width={flange} height={th * 2.72} rx={flange * 0.2} fill={SHADE} />
      <rect x={-flange} y={-th} width={flange} height={th * 0.42} fill={LIGHT} />
      <rect x={-flange} y={th * 0.62} width={flange} height={th * 0.5} fill={DARK} />
      <rect x={-flange * 0.42} y={-th * 1.36} width={flange * 0.09} height={th * 2.72} fill="#4a4e56" opacity={0.55} />
      <rect x={-flange * 1.5} y={-th * 0.78} width={flange * 0.5} height={th * 1.56} rx={flange * 0.1} fill={DARK} />
    </>
  );
}

/** A plate edge-on, inner face at x = 0. `flip` un-mirrors the lettering on the left sleeve. */
export function EdgePlate({ kg, w, r, th, gap, flip }: { kg: Kg; w: number; r: number; th: number; gap: number; flip?: boolean }) {
  const c = PLATE[kg];
  const lip = { y: -r + w * 0.12, width: w * 0.045, height: r * 2 - w * 0.24 };
  return (
    <>
      <rect x={-gap * 1.6} y={-th * 1.5} width={gap * 1.8} height={th * 3} fill="#4a4e56" />
      <rect x={0} y={-r} width={w} height={r * 2} rx={w * 0.17} fill={c.color} />
      {/* the edge is a cylinder: two flat steps towards top and bottom are enough to say so */}
      {[0.8, 0.94].map((s, n) => (
        <g key={n} fill="#000" opacity={n ? 0.2 : 0.12}>
          <path d={band(w, r, s, -1)} />
          <path d={band(w, r, s, 1)} />
        </g>
      ))}
      <rect x={w * 0.13} {...lip} fill="#000" opacity={0.26} />
      <rect x={w * 0.175} {...lip} fill="#fff" opacity={0.3} />
      <rect x={w * 0.825} {...lip} fill="#000" opacity={0.26} />
      <g data-stamp>
        {[-0.5, 0.5].map((at) => (
          <text
            key={at}
            transform={`translate(${w / 2} ${r * at}) ${flip ? "scale(-1 1) " : ""}rotate(-90)`}
            textAnchor="middle" dominantBaseline="central" fill={c.on} fontSize={w * 0.6} fontWeight={700} letterSpacing="-.02em"
          >
            {kg} kg
          </text>
        ))}
      </g>
    </>
  );
}

function Side({ g, f, side }: { g: Layout; f: Frame; side: "L" | "R" }) {
  const { th } = g;
  const wire = g.clipW * 0.24;
  const ch = th * 2.17;
  return (
    <g {...K(f, `side${side}`)}>
      <Sleeve {...g} />
      {g.plates.map((p, i) => (
        <g key={i} {...K(f, `${side}${i}`)}>
          <EdgePlate {...p} th={th} gap={g.gap} flip={side === "L"} />
        </g>
      ))}
      {/* spring clip */}
      <g {...K(f, `clip${side}`)}>
        {[0, 1].map((n) => (
          <g key={n} transform={`translate(${wire * (n ? 2.6 : 0.6)} ${-ch / 2 + wire * 0.4})`}>
            <g {...K(f, `h${side}${n}`)}>
              <rect x={-wire * 0.4} y={-th * 1.5} width={wire * 0.8} height={th * 1.5} fill={DARK} />
              <rect x={-wire * 0.8} y={-th * 1.95} width={wire * 1.6} height={th * 1.15} rx={wire * 0.8} fill="#0f1013" />
            </g>
          </g>
        ))}
        {[0, 1, 2].map((n) => (
          <rect key={n} x={n * wire * 1.1} y={-ch / 2} width={wire} height={ch} rx={wire / 2} fill={n % 2 ? "#5b6069" : "#383b42"} />
        ))}
      </g>
    </g>
  );
}

function band(w: number, r: number, from: number, s: 1 | -1) {
  const c = w * 0.17;
  const y = s * r;
  return `M0 ${s * r * from}V${y - s * c}Q0 ${y} ${c} ${y}H${w - c}Q${w} ${y} ${w} ${y - s * c}V${s * r * from}Z`;
}

export function Barbell({ g, f }: { g: Layout; f: Frame }) {
  const { th } = g;
  const line = { fill: "none" as const };
  return (
    <>
      <defs>
        <clipPath id="load-num"><rect {...K(f, "clip")} /></clipPath>
        <pattern id="load-knurl" width={th * 0.17} height={th * 0.17} patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
          <path d={`M0 0H${th * 0.17}M0 0V${th * 0.17}`} stroke="#3a3d44" strokeWidth={th * 0.055} fill="none" />
        </pattern>
      </defs>

      <rect x={0} y={g.floor} width={g.W} height={g.H - g.floor} fill="#e7e9ec" />
      <rect {...K(f, "shR")} y={g.floor} height={Math.max(4, g.t25 * 0.16)} rx={3} fill="#0f1013" />
      {!g.half && <rect {...K(f, "shL")} y={g.floor} height={Math.max(4, g.t25 * 0.16)} rx={3} fill="#0f1013" />}

      <g clipPath="url(#load-num)" fill="none" stroke="#0f1013" strokeMiterlimit={10}>
        {["h0", "h1", "t0", "t1"].map((k) => <path key={k} {...K(f, k)} />)}
        <path {...K(f, "z0")} />
      </g>

      <g {...line}>
        <path {...K(f, "bar0")} stroke="#5b6069" strokeWidth={th} />
        <path {...K(f, "bar1")} stroke={STEEL} strokeWidth={th - 3} />
        <path {...K(f, "bar2")} stroke={SHADE} strokeWidth={th * 0.3} transform={`translate(0 ${th * 0.29})`} />
        <path {...K(f, "bar3")} stroke={LIGHT} strokeWidth={th * 0.16} transform={`translate(0 ${-th * 0.24})`} />
        {KNURL.map((_, i) => <path key={i} {...K(f, `kn${i}`)} stroke="url(#load-knurl)" strokeWidth={th - 3} opacity={0.55} />)}
      </g>
      <path {...K(f, "z1")} fill="none" stroke="#0f1013" />

      {!g.half && <Side g={g} f={f} side="L" />}
      <Side g={g} f={f} side="R" />
    </>
  );
}
