import { useRef } from "react";
import { Compare, type CompareHandle } from "@/components/aceternity/Compare";
import { StopTag, Tile } from "@/components/system/Tile";
import { gsap, useGSAP } from "@/lib/motion";

/* One value from 0 (then) to 1 (now) drives the two words and the photo. Scrolling the pinned
   stage sets it, and so does dragging the photo. */
export default function Transformation() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const then = useRef<HTMLSpanElement>(null);
  const now = useRef<HTMLSpanElement>(null);
  const cmp = useRef<CompareHandle>(null);
  const state = useRef({ p: 1 });

  const render = () => {
    const { p } = state.current;
    then.current!.style.opacity = String(1 - 0.86 * p);
    now.current!.style.opacity = String(0.14 + 0.86 * p);
    cmp.current!.set(p);
  };
  const input = (p: number) => {
    gsap.killTweensOf(state.current);
    state.current.p = p;
    render();
  };

  useGSAP(() => {
    render();
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      state.current.p = 0;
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
            // a little rest at both ends so each photo is seen standing still
            const p = gsap.utils.clamp(0, 1, (self.progress - 0.08) / 0.78);
            gsap.to(state.current, { p, duration: 0.45, ease: "power3.out", overwrite: true, onUpdate: render });
          },
        },
      });
      return () => {
        gsap.killTweensOf(state.current);
        state.current.p = 1;
      };
    });
  }, { scope: root });

  return (
    <section id="trans" ref={root} className="mb-[calc(var(--edge)*-1)]" aria-labelledby="trans-h">
      <div ref={stage} className="h-svh px-[var(--edge)] pt-[72px] pb-[var(--edge)] lg:pt-[80px]">
        <div className="grid h-full grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] gap-[var(--gap)] landscape:grid-cols-[minmax(0,1fr)_min(52vw,96svh)] landscape:grid-rows-1">
          <Tile className="flex flex-col justify-between gap-4 py-4 landscape:py-[min(var(--pad),4svh)]">
            <div className="flex items-center justify-between">
              <StopTag id="trans" />
              <p className="text-[15px] font-medium tracking-[-0.015em] text-mute">Drag the photo</p>
            </div>
            <h2 id="trans-h" className="sr-only">Then and now</h2>
            <div>
              <p aria-hidden="true" className="display flex gap-[.22em] text-[18.4vw] leading-[.84] landscape:block landscape:text-[min(17vw,34svh)]">
                <span ref={then} className="block">Then</span>
                <span ref={now} className="block">Now</span>
              </p>
              <p className="lead mt-3 text-mute landscape:mt-[4svh]">Same arms. Look at them now.</p>
            </div>
          </Tile>
          <Compare
            ref={cmp}
            before={{ name: "bImg", x: 0.48, top: () => 0 }}
            after={{ name: "aImg", x: 0.5, top: (shown) => 0.45 - shown * 0.42 }}
            slats={34}
            label="Drag to compare then with now"
            valueText={(p) => (p < 0.5 ? "Then" : "Now")}
            onInput={input}
            sizes="(min-width: 1024px) 52vw, 100vw"
          />
        </div>
      </div>
    </section>
  );
}
