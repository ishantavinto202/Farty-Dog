/* ---- input ---- */
function onTap(e) {
  if (e.cancelable) e.preventDefault();
  audio(); // iOS requires audio to unlock on a user gesture
  startMusic();
  if (paused) { setPaused(false); return; } // resume — no flap
  if (state === "ready") { startRun(); return; }
  if (state === "over")  { startRun(); return; }
  flap();
}
gameViewport.addEventListener("pointerdown", onTap, { passive: false });
window.addEventListener("keydown", (e) => { if (e.code === "Space") onTap(e); });
// iOS grants media playback on touch RELEASE, not touch-down — so the tap that
// starts the game may not be allowed to start music. Retry on the finger-lift.
window.addEventListener("pointerup", () => {
  startMusic();
  if (musicEl && musicOn && musicEl.paused && !musicDead && !paused && !musicStopped) musicEl.play().catch(() => {});
});
