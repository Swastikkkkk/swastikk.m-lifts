import { useEffect } from "react";
import { bootEngines, openCurtain } from "@/lib/engines";
import { HERO_SIZES, jpg, srcSet } from "@/lib/images";

/* The opening: his 230 is loaded pair by pair and pulled, and at lockout the studio bar becomes the
   bar in his photo, which then settles into the hero tile. public/engines/intro-stage.js draws it,
   legacy.js runs it and owns everything inside #intro from then on. Plays once per session. */
function Count() {
  return (
    <div className="itext" aria-hidden="true">
      <div className="intro-n">
        <b className="introNum">20</b>
        <i>kg</i>
      </div>
      <p className="introL">Loading the bar</p>
    </div>
  );
}

export default function Intro() {
  useEffect(() => {
    void bootEngines();
  }, []);
  return (
    <div id="intro">
      <div id="ishake">
        <Count />
        <div id="ishot">
          <div id="islit">
            {/* the same file and sizes as the hero photo, so it is only downloaded once */}
            <picture className="contents">
              <source type="image/webp" srcSet={srcSet("heroImg")} sizes={HERO_SIZES} />
              <img id="ipic" src={jpg("heroImg")} alt="" decoding="async" />
            </picture>
            <div id="iveil" />
            <div id="iscrim" />
            <Count />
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
