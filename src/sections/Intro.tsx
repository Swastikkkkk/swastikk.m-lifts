import { useEffect } from "react";
import { bootEngines, openCurtain } from "@/lib/engines";
import { HERO_SIZES, jpg, srcSet } from "@/lib/images";

/* The opening: the bar is loaded pair by pair and pulled, and at lockout the studio bar becomes the
   bar in his photo. The photo grows into the hero tile, the lights go out, and they come up on his
   arms (Hero.tsx). No weight is written anywhere. public/engines/intro-stage.js draws it, legacy.js
   runs it and owns everything inside #intro from then on. Plays once per visit. */
export default function Intro() {
  useEffect(() => {
    void bootEngines();
  }, []);
  return (
    <div id="intro">
      <div id="ishake">
        <div id="ishot">
          <div id="islit">
            {/* lazy, so a page load without the opening never fetches it */}
            <picture className="contents">
              <source type="image/webp" srcSet={srcSet("heroImg")} sizes={HERO_SIZES} />
              <img id="ipic" src={jpg("heroImg")} alt="" loading="lazy" decoding="async" />
            </picture>
            <div id="idark" />
          </div>
        </div>
        <canvas id="iavatar" aria-hidden="true" />
      </div>
      {/* legacy.js replaces this handler with its own exit; until then a tap must still work */}
      <button id="skip" type="button" onClick={() => window.__slEngines || openCurtain()}>
        Skip
      </button>
    </div>
  );
}
