import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { goTo } from "@/lib/motion";
import { useStore } from "@/lib/store";
import { storyUI } from "./storyUI";

const load = () => import("./StoryShell");
const Shell = lazy(load);
/** Fetch the overlay's code early, e.g. when a finger lands on the button. */
export const preloadStory = () => void load();

/** A place to jump to. `id` changes with every request so the same chapter can be asked for twice. */
export interface Jump { i: number; id: number }

export function StoryOverlays() {
  const ui = useStore(storyUI);
  const [jump, setJump] = useState<Jump | null>(null);
  const after = useRef<(() => void) | null>(null);
  const open = ui !== null;

  useEffect(() => {
    const f = (e: Event) => {
      const i = Number((e as CustomEvent).detail);
      if (Number.isInteger(i) && i >= 0 && i < 13) setJump({ i, id: Date.now() });
    };
    addEventListener("sl:chapter", f);
    return () => removeEventListener("sl:chapter", f);
  }, []);

  /* Back closes the overlay: it owns one history entry while it is open. */
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const restore = history.scrollRestoration;
    let ours = true;
    history.scrollRestoration = "manual"; // closing must not move the page
    history.pushState({ ...history.state, slStory: 1 }, "");
    html.classList.add("rd-lock");
    const pop = () => { ours = false; storyUI.set(null); };
    addEventListener("popstate", pop);
    return () => {
      removeEventListener("popstate", pop);
      html.classList.remove("rd-lock");
      setJump(null);
      const done = () => {
        history.scrollRestoration = restore;
        const f = after.current;
        after.current = null;
        if (f) requestAnimationFrame(() => requestAnimationFrame(f));
      };
      if (ours && history.state?.slStory) {
        addEventListener("popstate", done, { once: true });
        history.back();
      } else done();
    };
  }, [open]);

  return (
    <>
      <style>{`html.rd-lock, html.rd-lock body { overflow: hidden; overscroll-behavior: none; }`}</style>
      {ui && (
        <Suspense fallback={<div className={`fixed inset-0 z-[120] ${ui === "film" ? "bg-black" : "bg-chalk"}`} />}>
          <Shell
            ui={ui}
            jump={jump}
            onSwitch={(to, i) => { setJump({ i, id: Date.now() }); storyUI.set(to); }}
            onClose={() => storyUI.set(null)}
            onApply={() => { after.current = () => goTo("apply"); storyUI.set(null); }}
          />
        </Suspense>
      )}
    </>
  );
}
