import { useEffect, useRef, useState } from "react";
import { FiAlertCircle, FiArrowLeft, FiEdit2 } from "react-icons/fi";
import Counter from "@/components/reactbits/Counter";
import { Button } from "@/components/system/Button";
import { Heading, StopTag, Tile } from "@/components/system/Tile";
import { gsap, reduced, ScrollTrigger, useGSAP } from "@/lib/motion";
import { BAR_KG } from "@/lib/plates";
import { GOALS, goalStore, planStore, type Goal } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Barbell, type Mood } from "./apply/Barbell";
import { Done } from "./apply/Done";
import { Field } from "./apply/Fields";
import {
  LAST, SECTION_KG, SECTIONS, STEPS, buildPayload, clearProgress, defState, flushQueue, leadWhatsApp, loadSaved, minutesLeft,
  nextLabel, postLead, queueLead, saveProgress, sectionDone, shown, unqueueLead, validate, valsOf, type Answers, type Vals,
} from "./apply/logic";

interface Model {
  ST: Answers;
  cur: number;
  phase: "ask" | "review" | "done";
  /** opened from the review screen: Save goes straight back there */
  edit: boolean;
}
const START: Model = { ST: {}, cur: 0, phase: "ask", edit: false };
const PLAN = STEPS.find((s) => s.label === "Plan")!;
const canHover = () => window.matchMedia("(hover:hover)").matches;

export default function Apply() {
  const [m, setM] = useState<Model>(START);
  const live = useRef(m);
  const [err, setErr] = useState("");
  const [mood, setMood] = useState<Mood>("rest");
  const [offline, setOffline] = useState(false);
  const [sent, setSent] = useState<{ vals: Vals; delivered: boolean } | null>(null);
  const [instant, setInstant] = useState(true);

  const card = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const pane = useRef<HTMLDivElement>(null);
  const errBox = useRef<HTMLDivElement>(null);
  const trap = useRef<HTMLInputElement>(null);
  const move = useRef({ busy: false, dir: 1, h: 0, seen: false });
  const timer = useRef<number>(undefined);
  const undo = useRef<unknown>(undefined);

  const patch = (p: Partial<Model>) => {
    live.current = { ...live.current, ...p };
    setM(live.current);
    if (live.current.phase !== "done") saveProgress(live.current.ST, live.current.cur);
  };
  const answer = (label: string, v: unknown) => patch({ ST: { ...live.current.ST, [label]: v } });

  /* ---------- picking up where they left off, and what the page already knows ---------- */
  useEffect(() => {
    const s = loadSaved();
    if (s) patch({ ST: s.ST, cur: s.cur });
    void flushQueue();
    const fromPage = () => {
      const { ST, phase } = live.current;
      if (phase === "done") return;
      const goal = goalStore.get();
      const plan = planStore.get();
      const opt = plan && "opts" in PLAN ? PLAN.opts.find((o) => o.startsWith(plan)) : undefined;
      return { goal: goal && ST["Main goal"] !== goal ? goal : null, plan: opt && ST["Plan"] !== opt ? opt : null };
    };
    const onGoal = () => { const g = fromPage()?.goal; if (g) answer("Main goal", g); };
    const onPlan = () => { const p = fromPage()?.plan; if (p) answer("Plan", p); };
    onGoal();
    onPlan();
    const offGoal = goalStore.subscribe(onGoal);
    const offPlan = planStore.subscribe(onPlan);
    const raf = requestAnimationFrame(() => setInstant(false));
    return () => { offGoal(); offPlan(); cancelAnimationFrame(raf); clearTimeout(timer.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- moving between screens ---------- */
  const go = (dir: 1 | -1, p: Partial<Model>) => {
    const mv = move.current;
    if (mv.busy) return;
    clearTimeout(timer.current);
    mv.busy = true;
    mv.dir = dir;
    mv.h = stage.current?.offsetHeight ?? 0;
    const swap = () => { setErr(""); setOffline(false); patch(p); };
    if (reduced()) return swap();
    gsap.to(pane.current, { x: -30 * dir, autoAlpha: 0, duration: 0.15, ease: "power2.in", onComplete: swap });
  };

  const view = `${m.phase}-${m.cur}-${m.edit}`;
  const shownView = useRef(view);
  useGSAP(
    () => {
      const mv = move.current, box = stage.current!, el = pane.current!;
      if (!mv.busy || shownView.current === view) { shownView.current = view; return; }
      shownView.current = view;
      mv.busy = false;
      gsap.killTweensOf(el);
      gsap.set(el, { clearProps: "all" });

      const land = el.querySelector<HTMLElement>("[data-focus]");
      const type = !!land && canHover() && live.current.phase === "ask";
      (type ? land : el.querySelector<HTMLElement>("#apply-q"))?.focus({ preventScroll: true });

      const to = box.offsetHeight, grew = Math.abs(to - mv.h) > 2;
      if (!reduced()) {
        const rows = el.querySelectorAll("[data-rack]");
        if (rows.length) gsap.fromTo(el.querySelectorAll("[data-head]"), { x: 36 * mv.dir, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.45, ease: "power3.out", clearProps: "all" });
        if (rows.length) gsap.fromTo(rows, { x: 90 * mv.dir, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.55, ease: "rack", stagger: 0.035, clearProps: "transform,opacity,visibility" });
        if (grew) gsap.fromTo(box, { height: mv.h }, { height: to, duration: 0.5, ease: "power3.out", clearProps: "height", onComplete: () => ScrollTrigger.refresh() });
      } else if (grew) ScrollTrigger.refresh();

      /* Only pull the card back when the new question starts off screen. */
      const top = card.current!.getBoundingClientRect().top, q = box.getBoundingClientRect().top;
      if (q < 70 || q > window.innerHeight * 0.75)
        window.scrollTo({ top: top + window.scrollY - 80, behavior: reduced() ? "auto" : "smooth" });
    },
    { scope: card, dependencies: [view] }
  );

  const fail = (text: string) => {
    setErr(text);
    if (!reduced()) gsap.fromTo(errBox.current, { x: -7 }, { x: 0, duration: 0.5, ease: "elastic.out(1.2,0.3)", overwrite: true });
    const land = pane.current?.querySelector<HTMLElement>("[data-type]");
    land?.focus({ preventScroll: true });
  };

  const next = () => {
    const { ST, cur, edit } = live.current;
    const st = STEPS[cur];
    if (move.current.busy || live.current.phase !== "ask") return;
    clearTimeout(timer.current);
    const bad = validate(ST, st);
    if (bad) return fail(bad);
    const saved = ST[st.label] === undefined && st.type === "slider" ? { ...ST, [st.label]: defState(st) } : ST;
    go(1, edit || cur === LAST ? { ST: saved, phase: "review", edit: false } : { ST: saved, cur: cur + 1 });
  };
  const back = () => {
    const { ST, cur, phase, edit } = live.current;
    if (phase === "review") return go(-1, { phase: "ask", cur: LAST });
    if (edit) {
      /* leaving an edit without saving puts the old answer back */
      const label = STEPS[cur].label;
      if (label === "Main goal") goalStore.set((undo.current as Goal) ?? null);
      return go(-1, { phase: "review", edit: false, ST: { ...ST, [label]: undo.current } });
    }
    if (cur > 0) go(-1, { cur: cur - 1 });
  };
  const open = (i: number) => {
    undo.current = live.current.ST[STEPS[i].label];
    go(-1, { phase: "ask", cur: i, edit: true });
  };
  const change = (v: unknown) => { setErr(""); answer(STEPS[live.current.cur].label, v); };
  const pick = (v: string) => {
    if (move.current.busy) return;
    const { label } = STEPS[live.current.cur];
    change(v);
    if (label === "Main goal" && GOALS.includes(v as Goal)) goalStore.set(v as Goal);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(next, 220);
  };

  /* ---------- sending ---------- */
  const finish = (vals: Vals, delivered: boolean) => {
    setSent({ vals, delivered });
    setMood("lock");
    go(1, { phase: "done" });
  };
  const submit = async () => {
    if (mood === "pull" || move.current.busy || live.current.phase !== "review") return;
    const { ST } = live.current;
    const hole = STEPS.findIndex((s) => validate(ST, s));
    if (hole >= 0) return open(hole);
    setErr("");
    setOffline(false);
    setMood("pull");
    const vals = valsOf(ST);
    /* No person can see or reach that field, so a filled one is a bot. It gets the success
       screen and nothing is sent: an error would only teach it to try again. */
    if (trap.current?.value) return finish(vals, true);
    const payload = buildPayload(vals, new Date().toISOString());
    const r = await postLead(payload);
    if (r.ok) {
      unqueueLead(payload);
      finish(vals, true);
      return clearProgress();
    }
    queueLead(payload);
    if (r.reason === "network") {
      setMood("rest");
      return setOffline(true);
    }
    finish(vals, false);
  };

  /* ---------- number keys pick options, Enter goes on ---------- */
  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    keys.current = (e) => {
      const at = document.activeElement;
      if (live.current.phase !== "ask" || e.metaKey || e.ctrlKey || e.altKey || e.repeat || (at && /INPUT|TEXTAREA|SELECT/.test(at.tagName))) return;
      const r = card.current!.getBoundingClientRect();
      if (r.bottom < window.innerHeight * 0.4 || r.top > window.innerHeight * 0.6) return;
      if (e.key === "Enter" && at?.id === "apply-q") { e.preventDefault(); return next(); }
      const o = pane.current!.querySelectorAll<HTMLButtonElement>("[data-opt]");
      const n = +e.key;
      if (n >= 1 && n <= o.length) { e.preventDefault(); o[n - 1].click(); }
    };
  });
  useEffect(() => {
    const on = (e: KeyboardEvent) => keys.current(e);
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);

  /* "Other" opens a text field; with a keyboard there, go straight into it. */
  const injuries = m.ST["Any injuries or pain?"] as { sel?: string[] } | undefined;
  const other = !!injuries?.sel?.includes("Other");
  const hadOther = useRef(other);
  useEffect(() => {
    if (other && !hadOther.current && canHover()) pane.current?.querySelector<HTMLInputElement>("[data-other]")?.focus({ preventScroll: true });
    hadOther.current = other;
  }, [other]);

  const st = STEPS[m.cur];
  const all = m.phase !== "ask" || m.edit;
  const on = SECTIONS.map((_, i) => sectionDone(i, m.cur, all));
  const kg = BAR_KG + SECTION_KG.reduce((n, k, i) => n + (on[i] ? k * 2 : 0), 0);
  const pulling = mood === "pull";

  return (
    <section id="apply" className="rack lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:grid-rows-[1fr_auto]">
      <Tile className="flex flex-col gap-8 lg:min-h-[380px]">
        <StopTag id="apply" />
        <div className="lg:mt-auto">
          <Heading>Load <em className="block">the bar.</em></Heading>
          <p className="lead mt-5 max-w-[30ch] text-mute">Two minutes. Mostly taps. Each section adds a plate.</p>
        </div>
      </Tile>

      <Tile ref={card} id="card" className="p-[18px] pt-5 sm:px-[var(--pad)] sm:pt-7 sm:pb-8 lg:col-start-2 lg:row-span-2 lg:row-start-1 [--ps:92px] sm:[--ps:118px]">
        <Barbell on={on} mood={mood} instant={instant}>
          <div className="pointer-events-none absolute inset-x-0 bottom-1/2 flex justify-center pb-3 sm:pb-3.5">
            <span className="sr-only">{kg} kg on the bar</span>
            <span aria-hidden="true" className="display flex items-baseline gap-1.5 text-[42px] leading-none sm:text-[56px]">
              <Counter value={kg} fontSize="1em" fontWeight={700} duration={0.7} />
              <span className="text-[.42em] tracking-[-0.03em] text-mute">kg</span>
            </span>
          </div>
          <p className="absolute inset-x-0 top-1/2 pt-3 text-center text-[13px] text-mute sm:text-[14px]">Coaching application</p>
        </Barbell>

        {/* The floor the bar sits on: one length per section, filling question by question. */}
        <ol className="flex gap-1.5 sm:gap-2" aria-label="Sections">
          {SECTIONS.map((name, i) => {
            const mine = STEPS.map((s, k) => (s.s === i ? k : -1)).filter((k) => k >= 0);
            const done = on[i] ? 1 : Math.max(0, m.cur - mine[0]) / mine.length;
            const act = m.phase === "ask" && st.s === i;
            return (
              <li key={name} aria-current={act ? "step" : undefined} className="grow">
                <span className="block h-1 overflow-clip rounded-full bg-tile-2">
                  <span className="block h-full origin-left rounded-full bg-ink transition-transform duration-500 ease-rack" style={{ transform: `scaleX(${done})` }} />
                </span>
                <span className={cn("mt-2 block text-[12.5px] leading-none tracking-[-0.02em] transition-colors sm:text-[15px]", act ? "font-semibold text-ink" : "font-medium text-mute")}>{name}</span>
              </li>
            );
          })}
        </ol>

        <div ref={stage} className="mt-6 overflow-clip [overflow-clip-margin:6px] sm:mt-7">
          <div ref={pane}>
            {m.phase === "ask" && (
              <div className="flex min-h-[380px] flex-col sm:min-h-[444px]">
                <div data-head>
                  <p className="small tnum flex justify-between text-mute">
                    <span>{m.edit ? "Changing your answer" : `Question ${m.cur + 1} of ${STEPS.length}`}</span>
                    {!m.edit && <span>~{minutesLeft(m.cur)} min left</span>}
                  </p>
                  <h3 id="apply-q" tabIndex={-1} className="mt-2 text-[31px] leading-[1.06] font-bold tracking-[-0.045em] outline-none sm:text-[clamp(38px,3.3vw,50px)]">{st.label}</h3>
                  {st.hint && <p id="apply-hint" className="mt-1.5 text-[15px] text-mute sm:text-[18px]">{st.hint}</p>}
                </div>
                <div className="mt-auto pt-4">
                  <Field key={m.cur} st={st} a={m.ST} bad={!!err} onChange={change} onPick={pick} onEnter={next} />
                </div>
              </div>
            )}

            {m.phase === "review" && (
              <div>
                <div data-head>
                  <p className="small tnum flex justify-between gap-4 text-mute"><span>All plates loaded, 230 kg</span><span>Last step</span></p>
                  <h3 id="apply-q" tabIndex={-1} className="mt-2 text-[31px] leading-[1.06] font-bold tracking-[-0.045em] outline-none sm:text-[clamp(38px,3.3vw,50px)]">Check your answers.</h3>
                  <p className="mt-1.5 text-[15px] text-mute sm:text-[18px]">Tap any row to change it.</p>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-1.5 sm:grid-cols-4 sm:gap-2">
                  {STEPS.map((s, i) => (
                    <button
                      key={s.label}
                      type="button"
                      data-rack
                      disabled={pulling}
                      onClick={() => open(i)}
                      className={cn(
                        "group/row relative min-h-[58px] touch-manipulation rounded-in bg-chalk px-4 py-2.5 pr-10 text-left transition-[background-color,scale] duration-150 hover:bg-tile-2 active:scale-[.98] sm:min-h-[66px] sm:py-2.5",
                        s.type !== "slider" && "col-span-2"
                      )}
                    >
                      <span className="block text-[13px] leading-tight text-mute">{s.type === "slider" ? s.label.replace("Current weight (kg)", "Weight") : s.label}</span>
                      <span className="tnum mt-1 block text-[17px] leading-tight font-semibold tracking-[-0.02em] break-words sm:text-[18px]">{shown(m.ST, s).replace(" \u00b7 ", ", ") || "Not answered"}</span>
                      <FiEdit2 aria-hidden="true" className="absolute top-3.5 right-4 size-[15px] text-mute transition-colors group-hover/row:text-ink" />
                      <span className="sr-only">Edit</span>
                    </button>
                  ))}
                </div>
                <input ref={trap} id="sl_hp" type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="pointer-events-none absolute top-auto -left-[9999px] size-px opacity-0" />
              </div>
            )}

            {m.phase === "done" && sent && <Done {...sent} />}
          </div>
        </div>

        {m.phase !== "done" && (
          <>
            <div ref={errBox} id="apply-err" role="alert" className="flex min-h-[44px] items-center gap-2 py-2 text-[15px] leading-snug font-semibold sm:text-[16px]">
              {err && <><FiAlertCircle aria-hidden="true" className="size-[18px] shrink-0" />{err}</>}
              {offline && (
                <p className="font-medium">
                  Couldn’t reach the server, so your answers are saved on this device and will send themselves next time you open the site. If you’d rather not wait,{" "}
                  <a href={leadWhatsApp(valsOf(m.ST))} target="_blank" rel="noopener" className="font-semibold underline decoration-2 underline-offset-4">send them on WhatsApp</a>.
                </p>
              )}
            </div>
            <div className="flex items-center gap-2 sm:justify-between">
              <button
                type="button"
                onClick={back}
                disabled={(m.phase === "ask" && m.cur === 0 && !m.edit) || pulling}
                className="inline-flex size-14 shrink-0 items-center justify-center gap-2 rounded-full bg-chalk font-semibold tracking-[-0.02em] transition-[background-color,opacity,scale] duration-200 hover:bg-tile-2 active:scale-[.95] disabled:pointer-events-none disabled:opacity-35 sm:w-auto sm:px-6"
              >
                <FiArrowLeft aria-hidden="true" className="size-5" />
                <span className="max-sm:sr-only">{m.edit ? "Cancel" : "Back"}</span>
              </button>
              <div className="flex grow items-center justify-end gap-5">
                <span aria-hidden="true" className={cn("small hidden text-mute", m.phase === "ask" && "[@media(hover:hover)_and_(pointer:fine)]:inline")}>or press Enter</span>
                <Button size="lg" onClick={m.phase === "review" ? submit : next} disabled={pulling} className={cn("max-sm:grow sm:min-w-[190px]", pulling && "disabled:opacity-100")}>
                  {m.phase === "review" ? (pulling ? "Lifting…" : offline ? "Try again" : "Submit the form") : nextLabel(m.ST, m.cur, m.edit)}
                </Button>
              </div>
            </div>
          </>
        )}
      </Tile>

      <Tile tone="well" className="lg:col-start-1 lg:row-start-2">
        <ol className="grid gap-4 sm:max-lg:grid-cols-3">
          {[["Apply", "two minutes, mostly taps"], ["Talk", "I read it, then WhatsApp you"], ["Lift", "you do the reps, I do the thinking"]].map(([a, b], i) => (
            <li key={a} className={cn("transition-opacity duration-500", sent && i !== 1 && "opacity-45")}>
              <span className="h-md block">{a}</span>
              <span className="mt-0.5 block text-mute">{b.charAt(0).toUpperCase() + b.slice(1)}</span>
            </li>
          ))}
        </ol>
        <p className={cn("mt-7 font-medium", sent && "hidden")}>Free to apply. Progress saves.</p>
      </Tile>
    </section>
  );
}
