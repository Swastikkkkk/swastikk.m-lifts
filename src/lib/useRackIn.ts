import { useEffect, useRef, type RefObject } from "react";
import { reduced } from "@/lib/motion";

/**
 * Hides a list while it is off screen and plays it in when it scrolls into view.
 * A new `rackKey` arms it again.
 */
export function useRackIn(ref: RefObject<HTMLElement | null>, rackKey: string, hide: () => void, play: () => void) {
  const fns = useRef({ hide, play });
  fns.current = { hide, play };
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    let armed = false;
    let first = true;
    const io = new IntersectionObserver(
      ([e]) => {
        if (first) {
          first = false;
          const r = e.boundingClientRect;
          if (!e.isIntersecting && (r.top >= innerHeight || r.bottom <= 0)) {
            armed = true;
            fns.current.hide();
          }
          return;
        }
        if (armed && e.isIntersecting) {
          armed = false;
          fns.current.play();
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -22% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rackKey]);
}
