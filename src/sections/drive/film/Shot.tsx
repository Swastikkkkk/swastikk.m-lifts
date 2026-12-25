import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { gsap, reduced, SplitText, useGSAP } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Bar, type BarHandle } from "./Bar";
import { melt, place, type Lay } from "./frame";
import { BEAT, PARTS, PULL, sayLen, shotLen, srcOf, SWELL, TITLE, type Cam, type Cut, type Shot as ShotData } from "./script";
import { duck, hit, lamp } from "./sound";

export interface ShotHandle {
  /** seconds into the shot, a pull counted at its expected length */
  time: () => number;
  /** true while the thumb belongs to the bar */
  pulling: () => boolean;
  press: (v: boolean) => void;
}
interface Props {
  shot: ShotData;
  lay: Lay;
  /** next: loaded and waiting under the cut. past: frozen below the one that dissolves in */
  state: "past" | "now" | "next";
  frozen: boolean;
  /** jumped to by hand: no dissolve */
  hard: boolean;
  fine: boolean;
  onDone: () => void;
}
const LAMPS = [0.55, 1.1, 1.65];
/* 230 lands on the top of the swell */
const SLAM = SWELL;

export const Shot = forwardRef<ShotHandle, Props>(function Shot({ shot, lay, state, frozen, hard, fine, onDone }, ref) {
  const root = useRef<HTMLDivElement>(null), dark = useRef<HTMLDivElement>(null), pool = useRef<HTMLDivElement>(null), cue = useRef<HTMLDivElement>(null);
  const bar = useRef<BarHandle>(null);
  const tl = useRef<gsap.core.Timeline | null>(null), cam = useRef<gsap.core.Timeline | null>(null);
  const [answered, setAnswered] = useState(false);
  const [word, setWord] = useState("Hold to pull");
  const live = state === "now";
  const st = useRef({ wait: 0, idle: 0, left: 3, rise: 0, asked: false, held: false }).current;
  const done = useRef(onDone);
  done.current = onDone;
  const part = PARTS[shot.part], grade = shot.grade ?? part.grade;
  const mont = shot.kind === "montage", record = shot.hold === "record";
  const cuts: Cut[] = shot.cuts ?? [];
  const len = shotLen(shot);

  useImperativeHandle(ref, () => ({
    time: () => (shot.hold ? (answered ? PULL[shot.hold] + (tl.current?.time() ?? 0) : Math.min(st.wait, PULL[shot.hold])) : tl.current?.time() ?? 0),
    pulling: () => !!shot.hold && !answered,
    press: (v) => { st.held = v; if (v) st.idle = 0; bar.current?.press(v); },
  }), [shot, answered, st]);

  /* everything with a time lives on one clock, so a pause stops all of it */
  useGSAP(() => {
    const was = tl.current?.time() ?? 0, calm = reduced();
    const t = gsap.timeline({ paused: true, onComplete: () => done.current() });
    const eye = shot.hold ? gsap.timeline({ paused: true }) : t;
    tl.current = t; cam.current = shot.hold ? eye : null;
    t.set({}, {}, len);

    const fade = shot.fade ?? (shot.kind === "title" ? 0.25 : 0.4);
    if (fade && !shot.hold && !calm) t.fromTo(root.current, { opacity: 0 }, { opacity: 1, duration: fade, ease: "none" }, 0);

    root.current!.querySelectorAll<HTMLElement>("[data-cut]").forEach((el, k) => {
      const cut = cuts[k], at = mont ? k * BEAT : cut.at ?? 0;
      const end = mont ? at + BEAT : cuts[k + 1]?.at ?? len;
      if (k) t.set(el, { autoAlpha: 1 }, at);
      const to: Cam = cut.to ?? cut.from, from: Cam = mont ? { ...cut.from, z: cut.from.z * 1.07 } : cut.from;
      const a = place(cut.pic, from, lay), b = place(cut.pic, to, lay), w = Math.max(a.w, b.w);
      gsap.set(el, { width: w, height: Math.max(a.h, b.h), transformOrigin: "0 0" });
      if (calm) { gsap.set(el, { x: b.x, y: b.y, scale: b.w / w }); return; }
      eye.fromTo(el, { x: a.x, y: a.y, scale: a.w / w }, { x: b.x, y: b.y, scale: b.w / w, duration: shot.hold ? 14 : mont ? 0.42 : end - at, ease: mont ? "power3.out" : "none" }, at);
    });

    if (shot.dark && dark.current) t.fromTo(dark.current, { opacity: shot.dark[0] }, { opacity: shot.dark[1], duration: shot.dark[2] ?? 1, ease: "sine.inOut" }, 0);
    if (shot.bar) t.fromTo(pool.current, { opacity: shot.bar.light[0] }, { opacity: shot.bar.light[1], duration: len, ease: "sine.inOut" }, 0);

    /* words */
    let at = 0.12;
    root.current!.querySelectorAll<HTMLElement>("[data-say]").forEach((el, k) => {
      const d = shot.kind === "title" ? TITLE - 0.12 : sayLen(shot.say![k]);
      t.set(el, { autoAlpha: 1 }, at);
      if (!calm) {
        const s = SplitText.create(el, { type: "lines", mask: "lines" });
        s.masks.forEach((m) => gsap.set(m, { paddingBottom: "0.2em", marginBottom: "-0.2em" })); // room for g and y
        t.fromTo(s.lines, { yPercent: 122 }, { yPercent: 0, duration: shot.kind === "title" ? 0.9 : 0.6, ease: "expo.out", stagger: 0.07 }, at);
      }
      const last = k === (shot.say?.length ?? 1) - 1;
      t.to(el, { autoAlpha: 0, duration: calm ? 0.01 : 0.2, ease: "none" }, at + d - (last ? 0.08 : 0.2));
      at += d;
    });

    if (record) {
      LAMPS.forEach((s, n) => {
        t.set(`[data-lamp="${n}"]`, { opacity: 1 }, s);
        t.call(lamp, undefined, s);
        t.to(dark.current, { opacity: [0.5, 0.3, 0][n], duration: 0.12, ease: "power2.out" }, s);
      });
      /* the drawn bar hands over to the real one in his hands */
      t.fromTo("[data-bar]", { opacity: 1 }, { opacity: 0, duration: 0.6, ease: "power1.inOut" }, 0.7);
      t.set("[data-230]", { autoAlpha: 1 }, SLAM);
      if (!calm) t.fromTo("[data-230]", { scale: 1.35 }, { scale: 1, duration: 0.5, ease: "expo.out" }, SLAM);
      t.call(() => { hit("hit"); duck(1, 0.4); }, undefined, SLAM);
      t.to("[data-230],[data-lamps]", { autoAlpha: 0, duration: 0.25 }, len - 0.25);
    }
    if (shot.hold === "strip") t.fromTo("[data-cut]", { opacity: 1 }, { opacity: 0, duration: 0.18, ease: "none" }, 0);
    if (shot.hold === "fail") t.fromTo("[data-cut]", { opacity: 1 }, { opacity: 0.55, duration: 0.6, ease: "power1.out" }, 0);
    if (was && was < len) t.time(was, true);
    if (live && !frozen) { if (shot.hold) eye.play(); if (!shot.hold || answered) t.play(); }
  }, { dependencies: [lay], scope: root, revertOnUpdate: true });

  /* start over whenever this shot comes on screen */
  useGSAP(() => {
    if (!live) { tl.current?.pause(); cam.current?.pause(); return; }
    Object.assign(st, { wait: 0, idle: 0, left: 3, rise: 0, asked: false, held: false });
    setAnswered(false); setWord("Hold to pull");
    cam.current?.time(0);
    const t = tl.current!;
    t.pause().time(hard && shot.fade !== 0 && !shot.hold ? Math.min(0.4, len) : 0, true);
    if (hard) gsap.set(root.current, { opacity: 1 });
    if (shot.hold) {
      gsap.set(dark.current, { opacity: record ? 0.87 : 0.72 });
      if (cue.current) gsap.fromTo(cue.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, delay: 0.25 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, { dependencies: [live], scope: root });

  useGSAP(() => {
    if (!live) return;
    cam.current?.paused(frozen);
    if (!shot.hold || answered) tl.current?.paused(frozen);
  }, { dependencies: [live, frozen, answered] });

  /* nobody is ever stuck: left alone, the bar goes up by itself */
  useGSAP(() => {
    if (!live || frozen || !shot.hold || answered) return;
    const tick = (_: number, ms: number) => {
      const dt = Math.min(0.1, ms / 1000);
      st.wait += dt;
      if (!st.held) st.idle += dt;
      if (!st.asked && (st.idle > st.left || (st.wait > 16 && !st.held))) { st.asked = true; bar.current?.auto(); if (cue.current) gsap.to(cue.current, { autoAlpha: 0, duration: 0.3, overwrite: true }); }
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, { dependencies: [live, frozen, answered] });

  const onRise = (p: number, held: boolean) => {
    if (answered) return;
    st.rise = p;
    if (dark.current) dark.current.style.opacity = String(record ? 0.87 - 0.2 * p : 0.72 * (1 - Math.pow(p, 1.2)));
    if (held && p > 0.05) setWord((w) => (w === "Keep holding" ? w : "Keep holding"));
  };
  const onAnswer = () => {
    setAnswered(true);
    if (cue.current) gsap.to(cue.current, { autoAlpha: 0, duration: 0.2, overwrite: true });
    if (shot.hold === "strip") { duck(0, 0.2); hit("cut"); }
    if (record) { duck(0.25, 0.5); hit("swell"); }
  };
  const onDrop = () => { st.idle = 0; st.left = 1.8; setWord("Again. Hold it."); };

  const text = "absolute left-[22px] right-[22px] bottom-[calc(env(safe-area-inset-bottom)+clamp(56px,9svh,84px))]";
  const wideText = { left: "6vw", right: "auto", bottom: shot.kind === "title" ? "14vh" : "17vh", width: shot.kind === "title" ? lay.W * 0.62 : Math.max(260, lay.box.x - lay.W * 0.1) } as React.CSSProperties;
  const at = lay.wide ? wideText : undefined;
  const hero = cuts[0]?.pic === "heroImg";
  return (
    <div ref={root} data-shot data-state={state} aria-hidden={!live} className="absolute inset-0 overflow-hidden bg-black" style={{ visibility: state === "next" ? "hidden" : undefined, zIndex: live ? 2 : 1 }}>
      <div className="absolute inset-y-0" style={lay.wide && !hero && !["gp5", "gp11w"].includes(cuts[0]?.pic) ? { left: lay.box.x, width: lay.box.w, overflow: "hidden", maskImage: "linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent)", WebkitMaskImage: "linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent)" } : { left: 0, width: lay.W }}>
        <div className="absolute inset-y-0" style={{ left: lay.wide && !hero && !["gp5", "gp11w"].includes(cuts[0]?.pic) ? -lay.box.x : 0, width: lay.W }}>
          {cuts.map((q, k) => {
            const m = melt(q.pic, lay);
            return (
              <div key={k} data-cut className="absolute left-0 top-0 will-change-transform" style={{ visibility: k ? "hidden" : undefined, maskImage: m, WebkitMaskImage: m, maskComposite: "intersect" }}>
                <img src={srcOf(q.pic)} alt="" draggable={false} decoding="sync" className="pointer-events-none size-full max-w-none" style={{ filter: grade }} />
              </div>
            );
          })}
        </div>
      </div>

      {shot.bar && <div ref={pool} className="absolute inset-0" style={{ background: `radial-gradient(${lay.wide ? "34vw 26vh" : "92vw 26vh"} at ${lay.wide ? "69%" : "50%"} ${lay.wide ? 88 : 73}%, rgb(255 255 255 / .5), rgb(255 255 255 / .16) 46%, transparent), linear-gradient(transparent 20%, rgb(255 255 255 / .07) ${lay.wide ? 80 : 66}%, transparent)` }} />}
      {(shot.dark || shot.hold) && <div ref={dark} className="absolute inset-0 bg-black" style={{ opacity: shot.dark?.[0] ?? 0.8 }} />}
      {(shot.hold || shot.bar) && (
        <Bar ref={bar} lay={lay} kind={shot.hold} still={shot.bar ? (shot.bar.plates ? "plates" : "empty") : undefined} live={live} frozen={frozen} onRise={onRise} onAnswer={onAnswer} onDrop={onDrop} />
      )}
      {/* the shade the words stand on */}
      {cuts.length > 0 && !mont && (
        <div className="absolute inset-0" style={{ background: lay.wide ? "linear-gradient(90deg, rgb(0 0 0 / .86), rgb(0 0 0 / .5) 34%, transparent 58%)" : "linear-gradient(transparent 46%, rgb(0 0 0 / .5) 66%, rgb(0 0 0 / .86) 88%)" }} />
      )}

      {shot.kind === "title" && (
        <h2 data-say className={cn("display invisible text-white", !lay.wide && text, lay.wide && "absolute")} style={{ ...at, fontSize: lay.wide ? "clamp(56px, min(8.4vw, 17vh), 168px)" : "clamp(50px, 15.6vw, 84px)" }}>{part.name}</h2>
      )}
      <div className={cn(!lay.wide && text, lay.wide && "absolute")} style={at}>
        {shot.say?.map((s, k) => (
          <p key={k} data-say className={cn("invisible absolute inset-x-0 bottom-0 text-white [text-wrap:balance]", s.k === "T" ? "display" : s.k === "Q" ? "font-bold leading-[1.04] tracking-[-0.045em]" : "font-medium leading-[1.12] tracking-[-0.035em]")}
            style={{ fontSize: s.k === "T" ? (lay.wide ? "clamp(56px, min(7vw, 15vh), 140px)" : "clamp(50px, 15.6vw, 84px)") : s.k === "Q" ? (lay.wide ? "clamp(34px, min(3.9vw, 8.4vh), 78px)" : "clamp(33px, 9.6vw, 46px)") : lay.wide ? "clamp(27px, min(3vw, 6.6vh), 58px)" : "clamp(28px, 8.1vw, 40px)" }}>
            {s.t}
          </p>
        ))}
      </div>

      {record && (
        <>
          <div data-lamps className="absolute flex gap-5" role="img" aria-label="Three white lights: good lift" style={lay.wide ? { left: "6vw", bottom: "11vh" } : { left: 0, right: 0, justifyContent: "center", bottom: "calc(env(safe-area-inset-bottom) + 8svh)" }}>
            {[0, 1, 2].map((n) => (
              <span key={n} className="relative size-9 rounded-full bg-white/10 shadow-[inset_0_0_0_1.5px_rgb(255_255_255/.28)]" style={{ opacity: answered ? 1 : 0, transition: "opacity .3s" }}>
                <span data-lamp={n} className="absolute inset-0 rounded-full bg-white opacity-0 shadow-[0_0_44px_14px_rgb(255_255_255/.4)]" />
              </span>
            ))}
          </div>
          <p data-230 className={cn("display invisible absolute whitespace-nowrap text-white", lay.wide ? "origin-bottom-left" : "inset-x-0 text-center")} style={lay.wide ? { left: "5.6vw", bottom: "20vh", fontSize: "min(15vw, 38vh)" } : { bottom: "calc(env(safe-area-inset-bottom) + 15.5svh)", fontSize: "min(28vw, 18svh)" }}>230 kg</p>
        </>
      )}
      {shot.hold && (
        <div ref={cue} className={cn("invisible absolute flex items-center text-white", lay.wide ? "gap-5" : "inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+clamp(40px,7svh,70px))] flex-col gap-3")} style={lay.wide ? { left: "6vw", bottom: "17vh" } : undefined}>
          <span aria-hidden="true" className="film-pulse relative block size-12 rounded-full border-2 border-white/90"><span className="absolute inset-[9px] rounded-full bg-white" /></span>
          <p className="text-[clamp(24px,min(7.2vw,5.4vh),44px)] font-semibold leading-none tracking-[-0.035em]" aria-live="polite">
            {word}
            {fine && word === "Hold to pull" && <span className="mt-2.5 block text-[17px] font-medium tracking-[-0.015em] text-white/65">Mouse or space bar</span>}
          </p>
        </div>
      )}
    </div>
  );
});
