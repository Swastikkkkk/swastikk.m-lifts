import { useCallback, useRef, useState } from "react";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import { ExpandableCard } from "@/components/aceternity/ExpandableCard";
import { FocusCards, type FocusCardsHandle, type Shot } from "@/components/aceternity/FocusCards";
import { Heading, StopTag, Tile } from "@/components/system/Tile";

const SHOTS: Shot[] = [
  { name: "gLock", caption: "Deadlift, 230 kg class", at: [50, 27] },
  { name: "gDbb", caption: "Front double biceps", at: [50, 19] },
  { name: "gTri", caption: "Side triceps", at: [66, 5] },
  { name: "gCurl", caption: "Curls, 25 kg", at: [58, 8] },
  { name: "gCrowd", caption: "Gym floor", at: [24, 41] },
];
const SIZES = "(min-width: 1024px) 45vw, 100vw";

export default function Gallery() {
  const [active, setActive] = useState(0);
  const [full, setFull] = useState<number | null>(null);
  const cards = useRef<FocusCardsHandle>(null);
  const cardOf = useCallback((i: number) => cards.current?.card(i), []);
  const step = "grid size-12 place-items-center rounded-full shadow-[inset_0_0_0_1.5px_var(--color-line)] transition-[box-shadow,opacity] duration-200 hover:shadow-[inset_0_0_0_1.5px_var(--color-ink)] disabled:opacity-35 disabled:pointer-events-none";

  return (
    <section id="work" className="rack lg:grid-cols-[minmax(0,27fr)_minmax(0,73fr)]">
      <Tile className="flex flex-col justify-between gap-7">
        <StopTag id="work" />
        <div className="flex items-end justify-between gap-6 lg:flex-col lg:items-start lg:gap-10">
          <div className="flex gap-2 max-lg:order-2">
            <button type="button" className={step} aria-label="Previous photo" disabled={active === 0} onClick={() => setActive(active - 1)}><FiArrowLeft className="size-5" /></button>
            <button type="button" className={step} aria-label="Next photo" disabled={active === SHOTS.length - 1} onClick={() => setActive(active + 1)}><FiArrowRight className="size-5" /></button>
          </div>
          <Heading className="lg:text-[clamp(64px,7.4vw,140px)]">The work.</Heading>
        </div>
      </Tile>
      <FocusCards
        ref={cards}
        shots={SHOTS}
        active={active}
        onActive={setActive}
        onOpen={(i) => { setActive(i); setFull(i); }}
        sizes={SIZES}
        className="h-[min(86svh,780px)] min-h-[620px] lg:h-[min(86svh,980px)]"
      />
      <ExpandableCard
        shots={SHOTS}
        index={full}
        onIndex={(i) => { setFull(i); setActive(i); }}
        onClosed={() => setFull(null)}
        cardOf={cardOf}
        sizes={SIZES}
      />
    </section>
  );
}
