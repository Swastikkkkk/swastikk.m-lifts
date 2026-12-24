/// <reference types="vite/client" />
interface Window {
  SL_CFG: Record<string, string>;
  gsap: unknown;
  ScrollTrigger: unknown;
  THREE: unknown;
  CANNON: unknown;
  __drive?: { enter: () => void; active: () => boolean };
  __slHero?: boolean;
  __load?: number;
}
