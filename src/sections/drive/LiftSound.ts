/* Three small sounds, made on the spot. Silent until the visitor turns them on. */
let ctx: AudioContext | null = null;
let on = false;
let noise: AudioBuffer | null = null;

export function setSound(v: boolean) {
  on = v;
  if (!v || typeof AudioContext === "undefined") return;
  ctx ??= new AudioContext();
  void ctx.resume();
  if (!noise) {
    noise = ctx.createBuffer(1, ctx.sampleRate * 0.4, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
}
function burst(freq: number, q: number, gain: number, len: number, type: BiquadFilterType = "bandpass") {
  if (!on || !ctx || !noise) return;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
  s.buffer = noise; f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(f).connect(g).connect(ctx.destination); s.start(t); s.stop(t + len);
}
function tone(from: number, to: number, gain: number, len: number, type: OscillatorType = "sine") {
  if (!on || !ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
  o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len);
}
export const clack = (heavy: number) => { burst(1500 - heavy * 500, 1.4, 0.25 + heavy * 0.2, 0.09); tone(420 - heavy * 200, 160, 0.12, 0.07, "triangle"); };
export const thud = (k: number) => { tone(95, 34, 0.75 * k, 0.34); burst(240, 0.7, 0.9 * k, 0.22, "lowpass"); burst(2300, 1, 0.12 * k, 0.12); };
export const lightOn = () => tone(880, 820, 0.1, 0.12, "triangle");

export const buzz = (p: number | number[]) => {
  try { navigator.vibrate?.(p); } catch { /* not allowed before the first touch */ }
};
