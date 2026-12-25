import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { FiBookOpen, FiVolume2, FiVolumeX, FiX } from "react-icons/fi";
import { gsap } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { OverlayProps } from "../StoryShell";
import { iconBtn } from "../StoryChrome";
import { layout, type Lay } from "./frame";
import { PARTS, PULL, SHOTS, shotLen, srcOf, type PartId } from "./script";
import { armSound, duck, endSound, freeze, hit, isMuted, part as playPart, setMuted, warm } from "./sound";
import { Shot, type ShotHandle } from "./Shot";
import EndCard from "./EndCard";

const END = SHOTS.length - 1;
const LEN = SHOTS.map((s) => shotLen(s) + (s.hold ? PULL[s.hold] : 0));
/* where each shot starts inside its part, and how long the parts are */
const PART_LEN = PARTS.map((_, p) => LEN.reduce((n, l, i) => n + (SHOTS[i].part === p ? l : 0), 0));
const START = SHOTS.map((s, i) => LEN.slice(0, i).reduce((n, l, k) => n + (SHOTS[k].part === s.part ? l : 0), 0));

/* the piece under each shot: its own, or the part's, or whatever was already playing */
const MUSIC = SHOTS.reduce<{ id: PartId; cue?: string; fade?: number }[]>((all, s, i) => {
  const first = !i || SHOTS[i - 1].part !== s.part;
  all.push(s.music ?? (first && s.music !== null ? { id: PARTS[s.part].id } : all[i - 1]));
  return all;
}, []);

/* a photo is asked for once and kept */
const pics = new Map<string, Promise<unknown>>();
const fetchPic = (src: string) => {
  let p = pics.get(src);
  if (!p) {
    const im = new Image();
    im.src = src;
    p = im.decode().catch(() => { pics.delete(src); });
    pics.set(src, p);
  }
  return p;
};
const ready = (i: number) => Promise.all((SHOTS[i]?.cuts ?? []).map((q) => fetchPic(srcOf(q.pic))));

/** The story as a film: seven parts, plays by itself, goes at the visitor's thumb when asked. */
export default function Film({ jump, onClose, onApply, onOther }: OverlayProps) {
  const root = useRef<HTMLDivElement>(null);
  const [lay, setLay] = useState<Lay | null>(null);
  const [at, setAt] = useState<{ i: number; hard: boolean; run: number } | null>(null);
  const [paused, setPaused] = useState(false);
  const [away, setAway] = useState(false);
  const [mute, setMute] = useState(isMuted);
  const [fine, setFine] = useState(false);
  const now = useRef<ShotHandle>(null);
  const fills = useRef<(HTMLSpanElement | null)[]>([]);
  const going = useRef(0);
  const i = at?.i ?? 0, shot = SHOTS[i], end = i === END;
  const frozen = paused || away;

  useLayoutEffect(() => {
    const el = root.current!;
    const read = () => setLay((l) => (l && l.W === el.clientWidth && l.H === el.clientHeight ? l : layout(el.clientWidth, el.clientHeight)));
    read();
    setFine(!matchMedia("(pointer: coarse)").matches);
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* never cut to a picture that is not in yet */
  const go = useCallback((n: number, hard = false) => {
    const to = Math.max(0, Math.min(END, n)), id = ++going.current;
    void Promise.race([ready(to), new Promise((r) => setTimeout(r, 2500))]).then(() => {
      if (id === going.current) setAt((a) => ({ i: to, hard, run: (a?.run ?? 0) + 1 }));
    });
  }, []);
  useEffect(() => {
    armSound(); setMute(isMuted());
    go(jump && jump.i ? Math.max(0, SHOTS.findIndex((s) => s.ch >= jump.i)) : 0, !!jump?.i);
    return () => { going.current++; };
  }, [jump, go]);
  useEffect(() => { for (let k = 1; k < 7; k++) void ready(i + k); }, [i]);

  /* music: each shot knows which piece belongs under it, also when the visitor lands there by hand */
  const track = useRef(""), level = useRef(1);
  useEffect(() => {
    if (!at) return;
    const s = SHOTS[at.i], l = s.level ?? 1, m = MUSIC[at.i], id = m.id + (m.cue ?? "");
    if (id !== track.current) { track.current = id; playPart(m.id, m.fade ?? 1.6, l, m.cue); }
    else duck(l, l > level.current ? 1.8 : 0.3);
    level.current = l;
    if (s.hit) hit(s.hit);
    if (s.swell !== undefined) hit("swell", 1, s.swell);
    const next = MUSIC.slice(at.i).find((q) => q.id !== m.id);
    if (next) warm(next.id);
  }, [at]);
  useEffect(() => { freeze(frozen); }, [frozen]);
  useEffect(() => () => endSound(), []);
  useEffect(() => {
    const f = () => setAway(document.hidden);
    document.addEventListener("visibilitychange", f);
    return () => document.removeEventListener("visibilitychange", f);
  }, []);

  /* the seven marks, and the heartbeat before the biggest lift */
  useEffect(() => {
    if (!at) return;
    let beat = 0.4;
    const tick = (_: number, ms: number) => {
      const t = Math.min(LEN[i], now.current?.time() ?? 0);
      fills.current.forEach((el, p) => { if (el) el.style.transform = `scaleX(${p < shot.part || end ? 1 : p > shot.part ? 0 : Math.min(1, (START[i] + t) / PART_LEN[p])})`; });
      const tense = PARTS[shot.part].id === "platform" && (shot.hold ? now.current?.pulling() : shot.kind === "title" || !!shot.dark);
      if (tense && !frozen && (beat -= ms / 1000) <= 0) { beat = 1.05; hit("heart"); }
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [at, i, shot, frozen, end]);

  /* A tap moves one shot, a swipe too, a press holds the picture. While a bar is waiting the press is the pull. */
  const tap = useRef<{ x: number; t: number; pull: boolean; timer: number; taps: number } | null>(null);
  const taps = useRef(0);
  useEffect(() => { taps.current = 0; }, [i]);
  const down = (e: React.PointerEvent) => {
    if (end || e.button > 0 || (e.target as HTMLElement).closest("button,a")) return;
    const pull = !!now.current?.pulling();
    if (pull) now.current!.press(true);
    tap.current = { x: e.clientX, t: performance.now(), pull, taps: 0, timer: pull ? 0 : window.setTimeout(() => setPaused(true), 230) };
  };
  useEffect(() => {
    const up = (e: PointerEvent) => {
      const d = tap.current;
      if (!d) return;
      tap.current = null;
      clearTimeout(d.timer);
      now.current?.press(false);
      const dx = e.clientX - d.x, quick = performance.now() - d.t < 230;
      if (!d.pull) setPaused(false);
      if (e.type !== "pointerup") return;
      if (Math.abs(dx) > 44) return go(i + (dx < 0 ? 1 : -1), true);
      if (!quick) return;
      const back = d.x < innerWidth * 0.32;
      /* someone who taps the bar is told to hold it first */
      if (d.pull && !back && ++taps.current < 2) return;
      go(i + (back ? -1 : 1), true);
    };
    addEventListener("pointerup", up); addEventListener("pointercancel", up);
    return () => { removeEventListener("pointerup", up); removeEventListener("pointercancel", up); };
  }, [go, i]);
  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      if (e.code === "ArrowRight" || e.code === "ArrowLeft") { e.preventDefault(); if (!e.repeat) { setPaused(false); go(i + (e.code === "ArrowRight" ? 1 : -1), true); } return; }
      if (end || (e.code !== "Space" && e.code !== "Enter") || (e.target as HTMLElement).closest?.("button,a")) return;
      e.preventDefault();
      if (e.repeat) return;
      if (now.current?.pulling()) now.current.press(true); else setPaused((p) => !p);
    };
    const ku = (e: KeyboardEvent) => { if (e.code === "Space" || e.code === "Enter") now.current?.press(false); };
    const off = () => now.current?.press(false);
    addEventListener("keydown", kd); addEventListener("keyup", ku); addEventListener("blur", off);
    return () => { removeEventListener("keydown", kd); removeEventListener("keyup", ku); removeEventListener("blur", off); };
  }, [go, i, end]);

  const around = useMemo(() => [i - 1, i, i + 1].filter((n) => n >= 0 && n < END), [i]);
  const grain = useMemo(noise, []);
  const spoken = shot.kind === "title" ? PARTS[shot.part].name : shot.say?.map((s) => s.t).join(" ") ?? (shot.hold === "record" ? "230 kg" : "");
  return (
    <div ref={root} data-film={i} data-part={shot.part + 1} onPointerDown={down} onContextMenu={(e) => e.preventDefault()} onDragStart={(e) => e.preventDefault()}
      className={cn("absolute inset-0 select-none overflow-hidden bg-black text-white [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none]", !end && "touch-none")}>
      <p className="sr-only" aria-live="polite">{at ? spoken : ""}</p>
      {lay && at && !end && around.map((n) => (
        <Shot key={n} ref={n === i ? now : undefined} shot={SHOTS[n]} lay={lay} state={n === i ? "now" : n < i ? "past" : "next"} frozen={frozen} hard={at.hard} fine={fine} onDone={() => { if (n === i) go(i + 1); }} />
      ))}
      {!end && grain && <div aria-hidden="true" className="film-grain pointer-events-none absolute -inset-[60px] z-10 transition-opacity duration-700" style={{ backgroundImage: `url(${grain})`, opacity: PARTS[shot.part].grain }} />}
      {end && lay && <EndCard wide={lay.wide} onApply={onApply} onAgain={() => { track.current = ""; go(0); }} onRead={() => onOther(0)} />}

      <div className="absolute inset-x-0 top-0 z-30 bg-[linear-gradient(rgb(0_0_0/.55),transparent)] px-3 pb-6 pt-[max(10px,env(safe-area-inset-top))] md:px-6">
        <div className="flex gap-1" role="img" aria-label={`Part ${shot.part + 1} of 7, ${PARTS[shot.part].name}`}>
          {PARTS.map((p, k) => (
            <span key={p.id} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/28">
              <span ref={(el) => { fills.current[k] = el; }} className="block h-full origin-left bg-white" style={{ transform: "scaleX(0)" }} />
            </span>
          ))}
        </div>
        <div className="mt-1 flex items-center justify-end">
          {paused && fine && <p className="mr-auto pl-1 text-[15px] font-medium text-white/80">Paused</p>}
          <button type="button" onClick={() => { armSound(); setMuted(!mute); setMute(!mute); }} aria-pressed={!mute} aria-label="Sound" className={cn(iconBtn, "hover:bg-white/15")}>{mute ? <FiVolumeX /> : <FiVolume2 />}</button>
          <button type="button" onClick={() => onOther(shot.ch)} className="flex h-11 items-center gap-2 rounded-full px-3 text-[15px] font-semibold tracking-[-0.02em] hover:bg-white/15 [&_svg]:size-[19px]"><FiBookOpen aria-hidden="true" /> Read</button>
          <button type="button" onClick={onClose} aria-label="Close the story" className={cn(iconBtn, "hover:bg-white/15")}><FiX /></button>
        </div>
      </div>
    </div>
  );
}

function noise() {
  if (typeof document === "undefined") return "";
  const cv = document.createElement("canvas"), n = 180;
  cv.width = cv.height = n;
  const g = cv.getContext("2d");
  if (!g) return "";
  const d = g.createImageData(n, n);
  for (let k = 0; k < d.data.length; k += 4) { const v = Math.random() * 255; d.data[k] = d.data[k + 1] = d.data[k + 2] = v; d.data[k + 3] = 90; }
  g.putImageData(d, 0, 0);
  return cv.toDataURL();
}
