import { useEffect } from "react";
import { STOPS } from "@/lib/plates";
import { loadedStore } from "@/lib/store";

/** How far down the viewport a stop's top edge has to climb before its plate goes on. */
const LINE = 0.55;

/** Loads and unloads the bar from the scroll position. Call once, in Nav. */
export function useBarLoading() {
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const line = window.innerHeight * LINE;
      let n = 0;
      /* The last stop passed wins, so a missing section never leaves a hole in the stack. */
      STOPS.forEach((s, i) => {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= line) n = i + 1;
      });
      loadedStore.set(n);
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    /* late images and pin spacers move sections without a scroll event */
    const ro = new ResizeObserver(queue);
    ro.observe(document.body);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      ro.disconnect();
    };
  }, []);
}
