/* Poster numerals drawn as monoline strokes, so a digit can be any width and height without
   distorting its weight. Only the figures the bar passes through on its way to 230 exist. */
export type Digit = "0" | "1" | "2" | "3" | "7";
export const digitWeight = (d: Digit | "") => (d === "" ? 0 : d === "1" ? 0.62 : 1);

const n = (v: number) => Math.round(v * 100) / 100;

/** `w` x `h` box, stroke `s`. Stroked with miter joins and butt caps, except the 1, which is a filled shape. */
export function glyph(d: Digit, w: number, h: number, s: number): string {
  const a = s / 2;
  const x0 = a;
  const x1 = w - a;
  const y1 = h - a;
  const rx = (w - s) / 2;
  const ry = Math.min(rx * 1.12, h * 0.24);
  switch (d) {
    case "0":
      return `M${n(x0)} ${n(a + ry)}A${n(rx)} ${n(ry)} 0 0 1 ${n(x1)} ${n(a + ry)}V${n(y1 - ry)}A${n(rx)} ${n(ry)} 0 0 1 ${n(x0)} ${n(y1 - ry)}Z`;
    case "1": {
      const f = h * 0.105;
      return `M${n(w)} 0H${n(w - s * 0.8)}C${n(w - s * 0.98)} ${n(f * 0.75)} ${n(w * 0.22)} ${n(f)} 0 ${n(f)}V${n(f + s * 0.74)}H${n(w - s)}V${n(h)}H${n(w)}Z`;
    }
    case "2":
      return `M${n(x0)} ${n(h * 0.33)}V${n(a + ry)}A${n(rx)} ${n(ry)} 0 0 1 ${n(x1)} ${n(a + ry)}V${n(h * 0.34)}C${n(x1)} ${n(h * 0.56)} ${n(x0)} ${n(h * 0.6)} ${n(x0)} ${n(h * 0.85)}V${n(y1)}H${n(w)}`;
    case "3": {
      const m = h * 0.485;
      const q = Math.min(rx * 1.05, h * 0.13);
      return `M${n(x0)} ${n(h * 0.31)}V${n(a + ry)}A${n(rx)} ${n(ry)} 0 0 1 ${n(x1)} ${n(a + ry)}V${n(m - q)}Q${n(x1)} ${n(m)} ${n(x1 - q)} ${n(m)}H${n(w * 0.36)}M${n(x1 - q)} ${n(m)}Q${n(x1)} ${n(m)} ${n(x1)} ${n(m + q)}V${n(y1 - ry)}A${n(rx)} ${n(ry)} 0 0 1 ${n(x0)} ${n(y1 - ry)}V${n(h * 0.68)}`;
    }
    case "7":
      return `M0 ${n(a)}H${n(x1)}V${n(h * 0.16)}C${n(x1)} ${n(h * 0.44)} ${n(w * 0.36)} ${n(h * 0.56)} ${n(w * 0.36)} ${n(h)}`;
  }
}

/** The stretch of the 0's right side where the bar goes behind it: redrawn over the bar,
    so the bar is threaded through the 0 like a plate. */
export const zeroFront = (w: number, h: number, s: number) => `M${n(w - s / 2)} ${n(h * 0.34)}V${n(h * 0.66)}`;
