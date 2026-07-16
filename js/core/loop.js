resetRun(); // initialize world so the ready screen has a valid scene behind it
let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.032);
  last = now;
  try {
    if (state !== "playing") worldX += 14 * dt; // ambient drift on menus
    if (!paused) update(dt);
    draw();
  } catch (err) {
    console.error("[TRIO_DUNK]", err);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
