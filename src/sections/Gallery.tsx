import { useCallback, useRef, useState } from "react";
import { ExpandableCard } from "@/components/aceternity/ExpandableCard";
import { FocusCards, type FocusCardsHandle, type Shot } from "@/components/aceternity/FocusCards";

const SHOTS: Shot[] = [
  { name: "gTri", caption: "Side triceps", at: [66, 5] },
  { name: "gCurl", caption: "Curls", at: [58, 8] },
  { name: "gDbb", caption: "Front double biceps", at: [50, 19] },
  { name: "gCrowd", caption: "Gym floor", at: [24, 41] },
];
const SIZES = "(min-width: 1024px) 60vw, 100vw";

/** Photos and nothing else. Tap one to open it, tap again to see it whole. */
export default function Gallery() {
  const [active, setActive] = useState(0);
  const [full, setFull] = useState<number | null>(null);
  const cards = useRef<FocusCardsHandle>(null);
  const cardOf = useCallback((i: number) => cards.current?.card(i), []);
  return (
    <section id="work" className="px-[var(--edge)]" aria-label="Photos">
      <FocusCards ref={cards} shots={SHOTS} active={active} onActive={setActive} onOpen={(i) => { setActive(i); setFull(i); }} sizes={SIZES} className="h-[min(92svh,860px)] min-h-[620px] lg:h-[min(92svh,1040px)]" />
      <ExpandableCard shots={SHOTS} index={full} onIndex={(i) => { setFull(i); setActive(i); }} onClosed={() => setFull(null)} cardOf={cardOf} sizes={SIZES} />
    </section>
  );
}
