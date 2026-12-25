import { gsap, ScrollTrigger } from "@/lib/motion";
import { SL_CFG } from "@/config";

/* legacy.js is the bridge to the driving world. The world itself stays on the server until
   someone starts the engine. */
const V = "?v=20";

type Stage = (n: number) => Promise<void> | void;
export interface DriveWorld {
  enter: () => void;
  active: () => boolean;
}
declare global {
  interface Window {
    __slEngines?: boolean;
    __slScript?: (src: string) => Promise<void>;
    __bootDrive?: (onStage?: Stage) => Promise<DriveWorld>;
    __warmDrive?: () => void;
    __armAudio?: () => void;
  }
}

const loading = new Map<string, Promise<void>>();
function script(src: string) {
  let p = loading.get(src);
  if (!p) {
    p = new Promise<void>((res, rej) => {
      const s = document.createElement("script");
      s.src = src + V;
      s.onload = () => res();
      s.onerror = () => {
        loading.delete(src);
        s.remove();
        rej(new Error(`could not load ${src}`));
      };
      document.head.appendChild(s);
    });
    loading.set(src, p);
  }
  return p;
}

let booted: Promise<boolean> | null = null;
/** Resolves true when the bridge to the driving world is in, false if it could not load. Never rejects. */
export function bootEngines(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  return (booted ??= (async () => {
    Object.assign(window, { SL_CFG, gsap, ScrollTrigger, __slScript: script });
    if (!document.querySelector('link[href^="/engines/legacy.css"]')) {
      const l = document.createElement("link");
      l.rel = "stylesheet";
      l.href = "/engines/legacy.css" + V;
      document.head.appendChild(l);
    }
    try {
      await script("/engines/legacy.js");
      return true;
    } catch {
      return false;
    }
  })());
}
