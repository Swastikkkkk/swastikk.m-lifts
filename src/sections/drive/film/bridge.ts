/* The driving game tells the same film: same words, same pictures, same framing, same score.
   It runs outside React, so it finds all of it on the window. */
import { layout, melt, place } from "./frame";
import { BEAT, PARTS, PIC, SHOTS, sayLen, shotLen, srcOf } from "./script";
import * as sound from "./sound";
import { CHAPTERS } from "../story";

const film = { layout, melt, place, BEAT, PARTS, PIC, SHOTS, sayLen, shotLen, srcOf, sound, CHAPTERS };
declare global {
  interface Window { __film?: typeof film }
}
window.__film = film;
export default film;
