import { useRef } from "react";
import { Compare, type CompareHandle } from "@/components/aceternity/Compare";
import { StopTag, Tile } from "@/components/system/Tile";
import { gsap, useGSAP } from "@/lib/motion";
import { HI, LO, Tape, type TapeHandle } from "./transformation/Tape";

const GAIN = HI - LO; // 34 kg, one slat of the photo per kilo
const toP = (kg: number) => (kg - LO) / GAIN;
const toKg = (p: number) => LO + p * GAIN;

/* One value, in kilograms, drives everything: number, tape and photo. Scrolling the pinned
   stage sets it, and so does dragging the tape or the photo. */
export default function Transformation() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLDivElement>(null);
  const int = useRef<HTMLSpanElement>(null);
  const dec = useRef<HTMLSpanElement>(null);
  const now = useRef<HTMLSpanElement>(null);
  const tape = useRef<TapeHandle>(null);
  const cmp = useRef<CompareHandle>(null);
  const state = useRef({ kg: HI });

  const render = () => {
    const kg = state.current.kg, [i, d] = kg.toFixed(1).split(".");
    int.current!.textContent = i;
    dec.current!.textContent = `.${d}`;
    now.current!.style.opacity = String(gsap.utils.clamp(0, 1, (toP(kg) - 0.2) * 10));
    tape.current!.set(kg);
    cmp.current!.set(toP(kg));
  };
  const input = (kg: number) => {
    gsap.killTweensOf(state.current);
    state.current.kg = kg;
    render();
  };

  // SF and Poppins digits differ by a fifth in width: size "102.0" to fill the module in whichever loads
  const fit = () => {
    const el = num.current;
    if (!el) return;
    const css = getComputedStyle(el), was = int.current!.textContent;
    int.current!.textContent = "102";
    const inner = el.clientWidth - 2 * parseFloat(css.paddingLeft);
    const text = dec.current!.getBoundingClientRect().right - int.current!.getBoundingClientRect().left;
    int.current!.textContent = was;
    el.style.setProperty("--n", `${((parseFloat(css.fontSize) / text) * (inner / el.clientWidth) * 100).toFixed(2)}cqw`);
  };

  useGSAP(() => {
    render();
    fit();
    document.fonts?.ready.then(fit);
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      state.current.kg = LO;
      render();
      gsap.to({}, {
        duration: 1,
        scrollTrigger: {
          trigger: stage.current,
          start: "top top",
          end: () => "+=" + window.innerHeight * 1.05,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            // a little rest at both ends so 68 and 102 are each seen standing still
            const p = gsap.utils.clamp(0, 1, (self.progress - 0.05) / 0.83);
            gsap.to(state.current, { kg: toKg(p), duration: 0.45, ease: "power3.out", overwrite: true, onUpdate: render });
          },
        },
      });
      return () => {
        gsap.killTweensOf(state.current);
        state.current.kg = HI;
      };
    });
  }, { scope: root });

  return (
    <section id="trans" ref={root} className="mb-[calc(var(--edge)*-1)]" aria-labelledby="trans-h">
      <div ref={stage} className="h-svh px-[var(--edge)] pt-[72px] pb-[var(--edge)] lg:pt-[80px]">
        <div className="grid h-full grid-rows-[auto_minmax(0,1fr)] gap-[var(--gap)] landscape:grid-cols-[minmax(0,1fr)_min(43vw,74svh)] landscape:grid-rows-1">
          <Tile className="@container flex flex-col justify-between gap-3 px-0 pt-4 pb-3 landscape:pt-[min(var(--pad),4svh)] landscape:pb-[min(calc(var(--pad)*.7),3svh)]">
            <div className="flex items-center justify-between px-[var(--pad)]">
              <StopTag id="trans" />
              <p className="text-[15px] font-medium tracking-[-0.015em] text-mute">Drag the scale</p>
            </div>
            <h2 id="trans-h" className="sr-only">68 to 102 kilograms</h2>
            <div>
              <div ref={num} aria-hidden="true" className="display tnum flex px-[var(--pad)] text-[min(var(--n,40cqw),22svh)] leading-[.8] landscape:text-[min(var(--n,40cqw),42svh)]">
                <span ref={int} className="-ml-[.04em]">102</span>
                <span className="flex flex-col justify-between py-[.035em] pl-[.03em]">
                  <span className="text-[.2em] leading-[.8] tracking-[-0.04em] text-mute">kg</span>
                  <span ref={dec} className="text-[.42em] leading-[.76] tracking-[-0.05em]">.0</span>
                </span>
              </div>
              <div className="mt-[clamp(14px,3.4svh,44px)]">
                <Tape ref={tape} onInput={input} />
              </div>
            </div>
          </Tile>
          <Compare
            ref={cmp}
            before={{ name: "bImg", x: 0.48, top: () => 0 }}
            after={{ name: "aImg", x: 0.5, top: (shown) => 0.305 - shown * 0.13 }}
            slats={GAIN}
            narrow={LO / HI}
            min={LO}
            max={HI}
            label="Bodyweight, drag to compare day one with now"
            valueText={(p) => `${toKg(p).toFixed(1)} kilograms`}
            handleText={(p) => `+${Math.round(p * GAIN)} kg`}
            onInput={(p) => input(toKg(p))}
            sizes="(min-width: 1024px) 44vw, 100vw"
            well={<p className="absolute top-4 left-4 text-[15px] leading-[1.25] font-medium lg:top-6 lg:left-6 lg:text-[17px]">Day one,<br />68 kg</p>}
          >
            <span ref={now} className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/60 to-transparent px-4 pt-14 pb-4 text-[15px] font-medium text-tile lg:px-6 lg:pb-6 lg:text-[17px]">
              Now, 102 kg
            </span>
          </Compare>
        </div>
      </div>
    </section>
  );
}
