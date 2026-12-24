import { useEffect } from "react";
import { bootEngines, openCurtain } from "@/lib/engines";

/* The opening: his 230 is loaded pair by pair, then pulled. Drawn by public/engines/legacy.js,
   which owns everything inside #intro once it runs. Plays once per session. */
export default function Intro() {
  useEffect(() => {
    void bootEngines();
  }, []);
  return (
    <div id="intro">
      <canvas id="iavatar" aria-hidden="true" />
      <div className="intro-n" aria-hidden="true">
        <b id="introNum">20</b>
        <i>kg</i>
      </div>
      <p id="introL" aria-hidden="true">Loading the bar</p>
      {/* legacy.js replaces this handler with its own exit; until then a tap must still work */}
      <button id="skip" type="button" onClick={() => window.__slEngines || openCurtain()}>
        Skip
      </button>
    </div>
  );
}
