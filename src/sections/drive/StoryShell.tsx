import { lazy, Suspense, useRef } from "react";
import { Dialog } from "radix-ui";
import { gsap, useGSAP, reduced } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { Jump } from "./StoryOverlays";

const Film = lazy(() => import("./film/Film"));
const Reader = lazy(() => import("./Reader"));

export interface OverlayProps {
  jump: Jump | null;
  /** the other way of telling it, at this chapter */
  onOther: (i: number) => void;
  onClose: () => void;
  onApply: () => void;
}

/** The dialog both ways of telling the story live in. */
export default function StoryShell({ ui, jump, onSwitch, onClose, onApply }: {
  ui: "film" | "read"; jump: Jump | null;
  onSwitch: (to: "film" | "read", i: number) => void; onClose: () => void; onApply: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const before = useRef(document.activeElement as HTMLElement | null); // this chunk only ever renders in the browser
  const View = ui === "film" ? Film : Reader;
  return (
    <Dialog.Root open onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Content
          ref={box}
          aria-describedby={undefined}
          tabIndex={-1}
          onOpenAutoFocus={(e) => { e.preventDefault(); box.current?.focus(); }}
          onCloseAutoFocus={(e) => { e.preventDefault(); before.current?.focus?.({ preventScroll: true }); }}
          onInteractOutside={(e) => e.preventDefault()}
          className={cn("fixed inset-0 z-[120] h-dvh overflow-hidden outline-none", ui === "film" ? "bg-black text-white" : "bg-chalk text-ink")}
        >
          <Dialog.Title className="sr-only">{ui === "film" ? "The story, as a film" : "Read the story"}</Dialog.Title>
          {ui === "read" && <RackIn />}
          <Suspense>
            <View key={ui} jump={jump} onClose={onClose} onApply={onApply} onOther={(i) => { onSwitch(ui === "film" ? "read" : "film", i); box.current?.focus(); }} />
          </Suspense>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/* The overlay racks up from below like any other module. */
function RackIn() {
  const r = useRef<HTMLSpanElement>(null);
  useGSAP(() => {
    if (reduced()) return;
    gsap.from(r.current!.parentElement, { yPercent: 100, duration: 0.6, ease: "expo.out", clearProps: "transform" });
  });
  return <span ref={r} hidden />;
}
