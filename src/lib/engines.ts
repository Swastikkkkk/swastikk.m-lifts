import { gsap, ScrollTrigger, reduced } from "@/lib/motion";
import { SL_CFG } from "@/config";

/* Boot order of the vanilla engines in public/engines:
   three + intro-stage.js (only if the opening lift will play) -> legacy.js (intro, __bootDrive).
   The driving world stays on the server until someone starts the engine. */
const V = "?v=21";

type Stage = (n: number) => Promise<void> | void;
export interface DriveWorld {
  enter: () => void;
  active: () => boolean;
}
declare global {
  interface Window {
    __slSeen?: boolean;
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

/** Lift the curtain now, whatever state the opening is in. Safe to call twice. */
export function openCurtain() {
  document.getElementById("intro")?.classList.add("gone");
  document.documentElement.classList.remove("locked", "opening");
  document.body.classList.remove("locked");
  if (!window.__slHero) {
    window.__slHero = true;
    window.dispatchEvent(new CustomEvent("sl:intro-done"));
  }
}

let booted: Promise<boolean> | null = null;
/** Resolves true when the engines are running, false if they could not start. Never rejects. */
export function bootEngines(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  return (booted ??= (async () => {
    Object.assign(window, { SL_CFG, gsap, ScrollTrigger, __slScript: script });
    let seen = false;
    try {
      seen = sessionStorage.getItem("sl_open") === "1";
      sessionStorage.setItem("sl_open", "1");
    } catch {
      /* storage blocked: the opening simply plays every time */
    }
    window.__slSeen = seen;
    if (seen || reduced()) openCurtain();
    if (!document.querySelector('link[href^="/engines/legacy.css"]')) {
      const l = document.createElement("link");
      l.rel = "stylesheet";
      l.href = "/engines/legacy.css" + V;
      document.head.appendChild(l);
    }
    /* nobody is ever stuck on the loader */
    const failsafe = setTimeout(() => window.__slEngines || openCurtain(), 6000);
    try {
      /* either may fail: without three the photo opens on its own, without the stage there is no opening */
      if (!window.__slHero)
        await Promise.all(["/engines/vendor/three-r128.min.js", "/engines/intro-stage.js"].map((f) => script(f).catch(() => {})));
      /* a slow phone that already gave up on the opening should not get it late */
      if (window.__slHero) window.__slSeen = true;
      await script("/engines/legacy.js");
      return true;
    } catch {
      openCurtain();
      return false;
    } finally {
      if (window.__slEngines) clearTimeout(failsafe);
      else openCurtain();
    }
  })());
}
