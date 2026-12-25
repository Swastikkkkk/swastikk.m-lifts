import { forwardRef, useImperativeHandle, useRef } from "react";
import { gsap, reduced, SplitText, useGSAP } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { melt, place, type Lay } from "./frame";
import { BEAT, PARTS, sayLen, shotLen, srcOf, SWELL, type Cam, type Cut, type Shot as ShotData } from "./script";
import { duck, hit, lamp } from "./sound";

export interface ShotHandle {
  /** seconds into the shot */
  time: () => number;
}
interface Props {
  shot: ShotData;
  lay: Lay;
  /** next: loaded and waiting under the cut. past: frozen below the one that dissolves in */
  state: "past" | "now" | "next";
  frozen: boolean;
  /** jumped to by hand: no dissolve */
  hard: boolean;
  onDone: () => void;
}
const LAMPS = [0.55, 1.1, 1.65];
const WIDE_PICS = ["heroImg", "gp5", "gp11w"];

export const Shot = forwardRef<ShotHandle, Props>(function Shot({ shot, lay, state, frozen, hard, onDone }, ref) {
  const root = useRef<HTMLDivElement>(null), dark = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const live = state === "now";
  const done = useRef(onDone);
  done.current = onDone;
  const part = PARTS[shot.part], grade = shot.grade ?? part.grade;
  const mont = shot.kind === "montage", record = shot.kind === "record";
  const cuts: Cut[] = shot.cuts ?? [];
  const len = shotLen(shot);

  useImperativeHandle(ref, () => ({ time: () => tl.current?.time() ?? 0 }), []);

  /* everything with a time lives on one clock, so a pause stops all of it */
  useGSAP(() => {
    const was = tl.current?.time() ?? 0, calm = reduced();
    const t = gsap.timeline({ paused: true, onComplete: () => done.current() });
    tl.current = t;
    t.set({}, {}, len);

    const fade = shot.fade ?? 0.4;
    if (fade && !calm) t.fromTo(root.current, { opacity: 0 }, { opacity: 1, duration: fade, ease: "none" }, 0);

    root.current!.querySelectorAll<HTMLElement>("[data-cut]").forEach((el, k) => {
      const cut = cuts[k], at = mont ? k * BEAT : cut.at ?? 0;
      const end = mont ? at + BEAT : cuts[k + 1]?.at ?? len;
      if (k) t.set(el, { autoAlpha: 1 }, at);
      const to: Cam = cut.to ?? cut.from, from: Cam = mont ? { ...cut.from, z: cut.from.z * 1.07 } : cut.from;
      const a = place(cut.pic, from, lay), b = place(cut.pic, to, lay), w = Math.max(a.w, b.w);
      gsap.set(el, { width: w, height: Math.max(a.h, b.h), transformOrigin: "0 0" });
      if (calm) { gsap.set(el, { x: b.x, y: b.y, scale: b.w / w }); return; }
      t.fromTo(el, { x: a.x, y: a.y, scale: a.w / w }, { x: b.x, y: b.y, scale: b.w / w, duration: mont ? 0.42 : end - at, ease: mont ? "power3.out" : "none" }, at);
    });

    if (shot.dark && dark.current) t.fromTo(dark.current, { opacity: shot.dark[0] }, { opacity: shot.dark[1], duration: shot.dark[2] ?? 1, ease: "sine.inOut" }, 0);

    /* words */
    let at = 0.12;
    root.current!.querySelectorAll<HTMLElement>("[data-say]").forEach((el, k) => {
      const d = sayLen(shot.say![k]);
      t.set(el, { autoAlpha: 1 }, at);
      if (!calm) {
        const s = SplitText.create(el, { type: "lines", mask: "lines" });
        s.masks.forEach((m) => gsap.set(m, { paddingBottom: "0.2em", marginBottom: "-0.2em" })); // room for g and y
        t.fromTo(s.lines, { yPercent: 122 }, { yPercent: 0, duration: 0.6, ease: "expo.out", stagger: 0.07 }, at);
      }
      const last = k === (shot.say?.length ?? 1) - 1;
      t.to(el, { autoAlpha: 0, duration: calm ? 0.01 : 0.2, ease: "none" }, at + d - (last ? 0.08 : 0.2));
      at += d;
    });

    /* out of the dark one lamp at a time, and the number lands on the top of the swell */
    if (record) {
      t.set(dark.current, { opacity: 0.72 }, 0);
      t.call(() => { duck(0.25, 0.5); hit("swell"); }, undefined, 0.01);
      LAMPS.forEach((s, n) => {
        t.set(`[data-lamp="${n}"]`, { opacity: 1 }, s);
        t.call(lamp, undefined, s);
        t.to(dark.current, { opacity: [0.5, 0.3, 0][n], duration: 0.12, ease: "power2.out" }, s);
      });
      t.set("[data-230]", { autoAlpha: 1 }, SWELL);
      if (!calm) t.fromTo("[data-230]", { scale: 1.35 }, { scale: 1, duration: 0.5, ease: "expo.out" }, SWELL);
      t.call(() => { hit("hit"); duck(1, 0.4); }, undefined, SWELL);
      t.to("[data-230],[data-lamps]", { autoAlpha: 0, duration: 0.25 }, len - 0.25);
    }
    if (was && was < len) t.time(was, true);
    if (live && !frozen) t.play();
  }, { dependencies: [lay], scope: root, revertOnUpdate: true });

  /* start over whenever this shot comes on screen */
  useGSAP(() => {
    if (!live) { tl.current?.pause(); return; }
    tl.current!.pause().time(hard && shot.fade !== 0 ? Math.min(0.4, len) : 0, true);
    if (hard) gsap.set(root.current, { opacity: 1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, { dependencies: [live], scope: root });

  useGSAP(() => { if (live) tl.current?.paused(frozen); }, { dependencies: [live, frozen] });

  const text = "absolute left-[22px] right-[22px] bottom-[calc(env(safe-area-inset-bottom)+clamp(56px,9svh,84px))]";
  const at = lay.wide ? ({ left: "6vw", right: "auto", bottom: "17vh", width: Math.max(260, lay.box.x - lay.W * 0.1) } as React.CSSProperties) : undefined;
  const boxed = lay.wide && cuts.length > 0 && !WIDE_PICS.includes(cuts[0].pic);
  const words = !!shot.say?.length || record;
  return (
    <div ref={root} data-shot data-state={state} aria-hidden={!live} className="absolute inset-0 overflow-hidden bg-black" style={{ visibility: state === "next" ? "hidden" : undefined, zIndex: live ? 2 : 1 }}>
      <div className="absolute inset-y-0" style={boxed ? { left: lay.box.x, width: lay.box.w, overflow: "hidden", maskImage: "linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent)", WebkitMaskImage: "linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent)" } : { left: 0, width: lay.W }}>
        <div className="absolute inset-y-0" style={{ left: boxed ? -lay.box.x : 0, width: lay.W }}>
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

      {(shot.dark || record) && <div ref={dark} className="absolute inset-0 bg-black" style={{ opacity: shot.dark?.[0] ?? 0.72 }} />}
      {/* the shade the words stand on, only where there are words */}
      {words && cuts.length > 0 && (
        <div className="absolute inset-0" style={{ background: lay.wide ? "linear-gradient(90deg, rgb(0 0 0 / .86), rgb(0 0 0 / .5) 34%, transparent 58%)" : "linear-gradient(transparent 46%, rgb(0 0 0 / .5) 66%, rgb(0 0 0 / .86) 88%)" }} />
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
              <span key={n} className="relative size-9 rounded-full bg-white/10 shadow-[inset_0_0_0_1.5px_rgb(255_255_255/.28)]">
                <span data-lamp={n} className="absolute inset-0 rounded-full bg-white opacity-0 shadow-[0_0_44px_14px_rgb(255_255_255/.4)]" />
              </span>
            ))}
          </div>
          <p data-230 className={cn("display invisible absolute whitespace-nowrap text-white", lay.wide ? "origin-bottom-left" : "inset-x-0 text-center")} style={lay.wide ? { left: "5.6vw", bottom: "20vh", fontSize: "min(15vw, 38vh)" } : { bottom: "calc(env(safe-area-inset-bottom) + 15.5svh)", fontSize: "min(28vw, 18svh)" }}>230 kg</p>
        </>
      )}
    </div>
  );
});
