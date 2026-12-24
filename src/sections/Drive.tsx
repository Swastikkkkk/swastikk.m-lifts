import { memo, useEffect } from "react";
import "./drive/drive.css";
import { GameWindow } from "./drive/GameWindow";
import { driveEnded } from "./drive/launch";
import { Loading } from "./drive/Loading";
import markup from "./drive/markup.html?raw";
import { RoadStrip } from "./drive/RoadStrip";
import { StoryOverlays } from "./drive/StoryOverlays";

/* The game's own DOM. drive.js owns everything in here, so React must never render it twice. */
const Stage = memo(function Stage() {
  return <div id="dstage" dangerouslySetInnerHTML={{ __html: markup }} />;
}, () => true);

export default function Drive() {
  useEffect(() => {
    const out = () => {
      driveEnded();
      document.getElementById("dstart")?.focus({ preventScroll: true });
    };
    addEventListener("sl:drive-exit", out);
    return () => removeEventListener("sl:drive-exit", out);
  }, []);
  return (
    <section id="drive" className="rack grid-cols-[minmax(0,1fr)]">
      <GameWindow />
      <RoadStrip />
      <Stage />
      <Loading />
      <StoryOverlays />
    </section>
  );
}
