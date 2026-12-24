/* The lego Swastik in the corner. public/engines/legacy.js draws him and writes his lines. */
export default function Guide() {
  return (
    <div id="guide">
      <button id="gbtn" type="button" aria-label="Ask Swastik">
        <canvas id="gc" aria-hidden="true" />
      </button>
      <div id="bubble" />
    </div>
  );
}
