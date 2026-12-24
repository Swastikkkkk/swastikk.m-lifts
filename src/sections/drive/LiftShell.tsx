import { lazy, Suspense, useRef } from "react";
import { Dialog } from "radix-ui";
import { gsap, useGSAP, reduced } from "@/lib/motion";
import type { Jump } from "./StoryOverlays";

const Lift = lazy(() => import("./Lift"));
const Reader = lazy(() => import("./Reader"));

export interface OverlayProps {
  jump: Jump | null;
  /** the other way of telling it, at this chapter */
  onOther: (i: number) => void;
  onClose: () => void;
  onApply: () => void;
}

/** The dialog both ways of telling the story live in. */
export default function LiftShell({ ui, jump, onSwitch, onClose, onApply }: {
  ui: "lift" | "read"; jump: Jump | null;
  onSwitch: (to: "lift" | "read", i: number) => void; onClose: () => void; onApply: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const before = useRef(document.activeElement as HTMLElement | null); // this chunk only ever renders in the browser
  const View = ui === "lift" ? Lift : Reader;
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
          className="fixed inset-0 z-[120] h-dvh overflow-hidden bg-chalk text-ink outline-none"
        >
          <Dialog.Title className="sr-only">{ui === "lift" ? "Lift through the story" : "Read the story"}</Dialog.Title>
          <RackIn />
          <Suspense>
            <View key={ui} jump={jump} onClose={onClose} onApply={onApply} onOther={(i) => { onSwitch(ui === "lift" ? "read" : "lift", i); box.current?.focus(); }} />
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
