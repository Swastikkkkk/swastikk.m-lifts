import { useRef } from "react";
import { Dialog } from "radix-ui";
import { FiX } from "react-icons/fi";
import { gsap, useGSAP, reduced } from "@/lib/motion";
import type { StoryPhoto } from "./story";
import { iconBtn } from "./StoryChrome";

/** A photo, whole and as big as the screen allows. Grows out of the tile that was tapped. */
export default function ReaderZoom({ photo, from, onClose }: { photo: StoryPhoto; from: DOMRect; onClose: () => void }) {
  return (
    <Dialog.Root open onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Content aria-describedby={undefined} onClick={onClose} className="fixed inset-0 z-[130] grid h-dvh place-items-center bg-black text-white outline-none">
          <Print photo={photo} from={from} />
          <Dialog.Close aria-label="Close photo" className={`${iconBtn} absolute right-2 top-2 bg-black/50 hover:bg-white/15 md:right-4`}><FiX /></Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
function Print({ photo, from }: { photo: StoryPhoto; from: DOMRect }) {
  const img = useRef<HTMLImageElement>(null);
  useGSAP(() => {
    if (reduced() || !img.current) return;
    const t = img.current.getBoundingClientRect();
    gsap.from(img.current, { x: from.left + from.width / 2 - t.left - t.width / 2, y: from.top + from.height / 2 - t.top - t.height / 2, scale: Math.max(0.3, from.width / t.width), duration: 0.5, ease: "expo.out" });
  });
  return (
    <figure>
      <img ref={img} src={photo.src} alt={photo.alt} style={{ aspectRatio: photo.w / photo.h, width: `min(100vw, 100dvh * ${photo.w / photo.h}, ${Math.round(photo.w * 1.8)}px)` }} />
      <Dialog.Title className="sr-only">{photo.alt}</Dialog.Title>
    </figure>
  );
}
