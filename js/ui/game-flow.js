function startRun() {
  resetRun();
  state = "playing";
  setPaused(false);
  pauseBtn.style.display = "flex";
  if (musicEl && !musicDead && musicStopped) { // fresh start from home: playlist from the top
    musicStopped = false;
    if (musicOn) nextTrack();
  }
  startOverlay.classList.add("hidden");
  overOverlay.classList.add("hidden");
  if (!sessionStarted) { sessionStarted = true; trioEmit("session_start", 1); }
  trioEmit("run_start", 1);
  flap();
}

function endRun(reason) {
  state = "over";
  setPaused(false);
  pauseBtn.style.display = "none";
  sfx("lose", 0.8);
  best = Math.max(best, score);
  document.getElementById("finalScore").textContent = score;
  document.getElementById("statBest").textContent = best;
  document.getElementById("statSwish").textContent = swishes;
  document.getElementById("statStreak").textContent = topStreak;
  overOverlay.classList.remove("hidden");
  trioEmit("run_complete", score, { score: score, best: best, swishes: swishes, top_streak: topStreak, treats: treatsGot, cheeses: cheesesGot, pup_cups: pupsGot, end_reason: reason });
}

function addPopup(text, color, x, y) {
  popups.push({ text: text, color: color, x: x, y: y, ttl: 0.9, age: 0 });
}
