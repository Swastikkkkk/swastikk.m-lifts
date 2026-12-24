import { useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";
import { cn } from "@/lib/utils";

/* Aceternity UI's Floating Dock, rebuilt for things of different sizes that touch each other.
   Two changes from the original: magnification is measured from the resting layout, so the row
   never chases the pointer, and `shift` reports how far the row must slide to keep the item
   under the pointer where it is. The owner applies it to whatever the row is mounted on. */

export interface DockItem {
  key: string;
  label: ReactNode;
  ariaLabel: string;
  w: number;
  h: number;
  current?: boolean;
  onSelect: () => void;
}
interface Props {
  items: DockItem[];
  renderItem: (item: DockItem, i: number) => ReactNode;
  gap?: number;
  /** px either side of the pointer that react */
  reach?: number;
  /** width and height multipliers right under the pointer */
  growW?: number;
  growH?: number;
  shift?: MotionValue<number>;
  className?: string;
}
const SPRING = { mass: 0.1, stiffness: 210, damping: 17 };
const REST = 1e5;

export function FloatingDock({ items, renderItem, gap = 1, reach = 80, growW = 1.9, growH = 1.42, shift, className }: Props) {
  const box = useRef<HTMLUListElement>(null);
  const left = useRef(0);
  const still = useReducedMotion();
  const pointer = useMotionValue(REST);
  const [active, setActive] = useState<number | null>(null);

  const sizes = items.map((i) => i.w).join();
  const { mid, near, slide } = useMemo(() => {
    const w = sizes.split(",").map(Number);
    let x = 0;
    const from = w.map((v) => {
      const at = x;
      x += v + gap;
      return at;
    });
    const mid = w.map((v, i) => from[i] + (v + gap) / 2);
    const near = (d: number) => (Math.abs(d) >= reach ? 0 : Math.cos((d / reach) * (Math.PI / 2)) ** 2);
    const slide = (m: number) => {
      if (m === REST) return 0;
      let before = 0;
      w.forEach((v, i) => {
        const extra = v * (growW - 1) * near(m - mid[i]);
        before += extra * Math.min(1, Math.max(0, (m - from[i]) / (v + gap)));
      });
      return -before;
    };
    return { mid, near, slide };
  }, [sizes, gap, reach, growW]);

  const go = (m: number) => {
    if (still) return;
    pointer.set(m);
    shift?.set(slide(m));
  };
  const rest = () => {
    pointer.set(REST);
    shift?.set(0);
    setActive(null);
  };

  return (
    <ul
      ref={box}
      className={cn("relative m-0 flex h-full list-none items-center p-0", className)}
      onPointerEnter={(e) => {
        left.current = (box.current?.getBoundingClientRect().left ?? 0) - (shift?.get() ?? 0);
        if (e.pointerType === "mouse") go(e.clientX - left.current);
      }}
      onPointerMove={(e) => e.pointerType === "mouse" && go(e.clientX - left.current)}
      onPointerLeave={rest}
    >
      {items.map((item, i) => (
        <Slot
          key={item.key}
          item={item}
          gap={gap}
          grow={(m) => near(m - mid[i])}
          pointer={pointer}
          growW={growW}
          growH={growH}
          open={active === i}
          onOpen={() => setActive(i)}
          onFocus={() => {
            setActive(i);
            go(mid[i]);
          }}
          onBlur={rest}
        >
          {renderItem(item, i)}
        </Slot>
      ))}
    </ul>
  );
}

function Slot({ item, gap, grow, pointer, growW, growH, open, onOpen, onFocus, onBlur, children }: {
  item: DockItem; gap: number; grow: (m: number) => number; pointer: MotionValue<number>; growW: number; growH: number;
  open: boolean; onOpen: () => void; onFocus: () => void; onBlur: () => void; children: ReactNode;
}) {
  const width = useSpring(useTransform(pointer, (m) => item.w * (1 + (growW - 1) * grow(m)) + gap), SPRING);
  const height = useSpring(useTransform(pointer, (m) => item.h * (1 + (growH - 1) * grow(m))), SPRING);
  return (
    <li className="relative flex h-full shrink-0 items-center">
      <motion.button
        type="button"
        aria-label={item.ariaLabel}
        aria-current={item.current ? "location" : undefined}
        onClick={item.onSelect}
        onPointerEnter={onOpen}
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && onFocus()}
        onBlur={onBlur}
        style={{ width, paddingRight: gap }}
        className="flex h-full items-center border-0 bg-transparent p-0"
      >
        <motion.span className="relative block w-full" style={{ height }}>
          {children}
        </motion.span>
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.span
            initial={{ opacity: 0, y: -6, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: -3, x: "-50%" }}
            transition={{ duration: 0.16 }}
            aria-hidden="true"
            className="pointer-events-none absolute top-[calc(100%+14px)] left-1/2 z-10 flex h-9 items-center gap-2 rounded-full bg-ink px-4 text-[14px] font-medium tracking-[-0.01em] whitespace-nowrap text-tile shadow-[0_0_0_1px_rgb(255_255_255/.2)]"
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>
    </li>
  );
}
