/* The film's sound: a score that lives in public/engines/score.js (optional, the film runs
   without it) and the few bar noises made on the spot. One AudioContext, started by the tap
   that opens the film, because phones allow it nowhere else. */
interface Score {
  init: (ctx: AudioContext, destination: AudioNode) => unknown;
  load: (ids: string[]) => unknown;
  part: (id: string, fade?: number, cue?: string) => void;
  hit: (name: string, gain?: number, when?: number) => void;
  duck: (level: number, seconds: number) => void;
  stop: (fade?: number) => void;
  mute: (on: boolean) => void;
}
declare global {
  interface Window { SLScore?: Score }
}
const KEY = "sl_mute";

let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let noise: AudioBuffer | null = null;
let score: Score | null = null;
let muted = false;
/* what the film last asked for, so a score that arrives late starts in the right place */
let want: { id: string; cue?: string; level: number } | null = null;

export const isMuted = () => muted;

/** Call straight from the tap that opens the film. Safe to call again. */
export function armSound() {
  if (typeof AudioContext === "undefined") return;
  try { muted = localStorage.getItem(KEY) === "1"; } catch { /* storage blocked */ }
  if (!ctx) {
    ctx = new AudioContext();
    out = ctx.createGain();
    out.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 0.4, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    void fetchScore();
  }
  out!.gain.value = muted ? 0 : 1;
  void ctx.resume();
}

async function fetchScore() {
  try {
    if (!window.SLScore)
      await new Promise<void>((ok, no) => {
        const s = document.createElement("script");
        s.src = "/engines/score.js?v=1";
        s.onload = () => ok();
        s.onerror = () => { s.remove(); no(new Error("no score")); };
        document.head.appendChild(s);
      });
    const sc = window.SLScore;
    if (!sc || !ctx || !out) return;
    await sc.init(ctx, out);
    score = sc;
    sc.mute(muted);
    if (want) play(want.id, 0.8, want.level, want.cue);
    sc.load(["cut", "hit", "heart", "lamp", "swell"]);
  } catch { /* no score: the film works silently */ }
}
const safe = (f: (s: Score) => void) => { if (score) try { f(score); } catch { /* never let sound stop the film */ } };

function play(id: string, fade: number, level: number, cue?: string) {
  safe((s) => { s.part(id, fade, cue); s.duck(level, Math.min(0.4, fade)); });
}
/** Change the music, at a named point of the piece if one is given. */
export const part = (id: string, fade = 1.4, level = 1, cue?: string) => { want = { id, cue, level }; play(id, fade, level, cue); };
/** Have a piece ready before it is needed. */
export const warm = (id: string) => safe((s) => s.load([id]));
export const duck = (level: number, seconds: number) => { if (want) want.level = level; safe((s) => s.duck(level, seconds)); };
export const hit = (name: string, gain = 1, inSeconds = 0) => safe((s) => s.hit(name, gain, inSeconds));

export function setMuted(v: boolean) {
  muted = v;
  try { localStorage.setItem(KEY, v ? "1" : "0"); } catch { /* storage blocked */ }
  if (ctx && out) { out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(v ? 0 : 1, ctx.currentTime, 0.06); void ctx.resume(); }
  safe((s) => s.mute(v));
}
/** Paused picture, paused sound. */
export const freeze = (v: boolean) => { if (ctx) void (v ? ctx.suspend() : ctx.resume()).catch(() => {}); };
export function endSound() {
  want = null;
  safe((s) => s.stop(0.5));
  if (ctx) void ctx.resume();
}

function burst(freq: number, q: number, gain: number, len: number, type: BiquadFilterType = "bandpass") {
  if (!ctx || !noise || !out) return;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
  s.buffer = noise; f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + len);
}
function tone(from: number, to: number, gain: number, len: number, type: OscillatorType = "sine") {
  if (!ctx || !out) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
  o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len);
}
export const clack = (heavy: number) => { burst(1500 - heavy * 500, 1.4, 0.2 + heavy * 0.16, 0.09); tone(420 - heavy * 200, 160, 0.1, 0.07, "triangle"); };
export const thud = (k: number) => { tone(95, 34, 0.6 * k, 0.34); burst(240, 0.7, 0.7 * k, 0.22, "lowpass"); burst(2300, 1, 0.1 * k, 0.12); };
/** a judge's lamp: the score's own if it is there, a relay clunk if not */
export const lamp = () => { if (score) hit("lamp"); else { burst(900, 1.2, 0.3, 0.06); tone(150, 60, 0.35, 0.16); } };

export const buzz = (p: number | number[]) => {
  try { navigator.vibrate?.(p); } catch { /* not allowed before the first touch */ }
};
