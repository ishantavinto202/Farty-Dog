const sfxBtn = document.getElementById("sfxBtn");
// voxel icon builder — same lit-top/shadowed-side recipe as the game's rims & treats
function voxSvg(blocks) {
  const s = 5;
  let r = "";
  for (const [gx, gy, base, light, dark] of blocks) {
    const x = gx * s + 2, y = gy * s + 2;
    r += `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${base}"/>`
       + `<rect x="${x}" y="${y}" width="${s}" height="${s*0.32}" fill="${light}"/>`
       + `<rect x="${x+s*0.68}" y="${y}" width="${s*0.32}" height="${s}" fill="${dark}"/>`;
  }
  return `<svg width="26" height="26" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">${r}</svg>`;
}
const SPK = [["0",3],["0",4],["1",3],["1",4],["2",2],["2",3],["2",4],["2",5],["3",1],["3",2],["3",3],["3",4],["3",5],["3",6]];
function speakerBlocks(base, light, dark) { return SPK.map(([x,y]) => [Number(x), y, base, light, dark]); }
const SFX_ICON_ON = voxSvg(
  speakerBlocks("#e8d5ae", "#fdf3dc", "#b8934f")
  .concat([[5,2],[6,3],[6,4],[5,5]].map(([x,y]) => [x, y, "#ffd23f", "#ffe98a", "#c99a12"]))
);
const SFX_ICON_OFF = voxSvg(
  speakerBlocks("#7c7488", "#a29aae", "#57505f")
  .concat([[4.5,2],[5.5,3],[6.5,4],[6.5,2],[4.5,4]].map(([x,y]) => [x, y, "#e8452f", "#ff7a5e", "#a32615"]))
);
sfxBtn.innerHTML = SFX_ICON_ON;
sfxBtn.addEventListener("pointerdown", (e) => {
  e.stopPropagation(); // don't flap
  if (e.cancelable) e.preventDefault();
  sfxOn = !sfxOn;
  sfxBtn.innerHTML = sfxOn ? SFX_ICON_ON : SFX_ICON_OFF;
  if (masterGain) masterGain.gain.value = sfxOn ? 1 : 0;
});

const fartBtn = document.getElementById("fartBtn");
const bundleKeys = Object.keys(TAP_FART_BUNDLES);
if (bundleKeys.length > 1) {
  fartBtn.style.display = "";
  fartBtn.textContent = "FARTS: " + TAP_BUNDLE.toUpperCase();
  fartBtn.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    if (e.cancelable) e.preventDefault();
    TAP_BUNDLE = bundleKeys[(bundleKeys.indexOf(TAP_BUNDLE) + 1) % bundleKeys.length];
    fartBtn.textContent = "FARTS: " + TAP_BUNDLE.toUpperCase();
    fart(); // instant preview toot from the new bundle
  });
}

// voxel music note + pause bars (rebuilt, optically centered in 40×40 viewBox)
const NOTE_ON = [[2.5,1.3],[2.5,2.3],[2.5,3.3],[2.5,4.3],[3.5,1.3],[4.5,1.3],[4.5,2.3],[4.5,3.3],[4.5,4.3],[1.5,5.3],[2.1,5.7],[3.5,5.3],[4.1,5.7]];
const NOTE_OFF = [[3.5,1.25],[3.5,2.25],[3.5,3.25],[3.5,4.25],[4.5,1.25],[5.5,1.25],[5.5,2.25],[5.5,3.25],[5.5,4.25],[2.5,5.25],[3.1,5.65],[4.5,5.25],[5.1,5.65]];
const NOTE_X_OFF = [[0.5,1.25],[2.0,2.75],[3.5,4.25],[5.0,5.75],[5.0,1.25],[2.0,4.25],[0.5,5.75]];
const PAUSE = [[1.55,1.5],[1.55,2.5],[1.55,3.5],[1.55,4.5],[1.55,5.5],[4.55,1.5],[4.55,2.5],[4.55,3.5],[4.55,4.5],[4.55,5.5]];
const MUSIC_ICON_ON = voxSvg(NOTE_ON.map(([x,y]) => [x, y, "#e8d5ae", "#fdf3dc", "#b8934f"]));
const MUSIC_ICON_OFF = voxSvg(
  NOTE_OFF.map(([x,y]) => [x, y, "#7c7488", "#a29aae", "#57505f"])
  .concat(NOTE_X_OFF.map(([x,y]) => [x, y, "#e8452f", "#ff7a5e", "#a32615"]))
);
const musicBtn = document.getElementById("musicBtn");
musicBtn.innerHTML = MUSIC_ICON_ON;
musicBtn.addEventListener("pointerdown", (e) => {
  e.stopPropagation();
  if (e.cancelable) e.preventDefault();
  musicOn = !musicOn;
  musicBtn.innerHTML = musicOn ? MUSIC_ICON_ON : MUSIC_ICON_OFF;
  if (musicEl) { if (musicOn) musicEl.play().catch(() => {}); else musicEl.pause(); }
});

// ---- pause ----
let paused = false, musicStopped = false;
const pauseBtn = document.getElementById("pauseBtn");
const pauseOverlay = document.getElementById("pauseOverlay");
pauseBtn.innerHTML = voxSvg(
  PAUSE.map(([x,y]) => [x, y, "#e8d5ae", "#fdf3dc", "#b8934f"])
);
function setPaused(p) {
  paused = p;
  pauseOverlay.classList.toggle("hidden", !p);
  if (musicEl && !musicDead) { // music freezes with the world
    if (p) musicEl.pause();
    else if (musicOn && !musicStopped && state === "playing") musicEl.play().catch(() => {});
  }
}
function goHome() {
  setPaused(false);
  state = "ready";
  pauseBtn.style.display = "none";
  overOverlay.classList.add("hidden");
  startOverlay.classList.remove("hidden");
  if (musicEl && !musicDead) { // home = silence; next play starts the playlist fresh
    musicEl.pause();
    musicStopped = true;
    musicIdx = -1;
  }
}
pauseBtn.addEventListener("pointerdown", (e) => {
  e.stopPropagation();
  if (e.cancelable) e.preventDefault();
  if (state === "playing") setPaused(!paused);
});
document.getElementById("homeBtn").addEventListener("pointerdown", (e) => {
  e.stopPropagation();
  if (e.cancelable) e.preventDefault();
  goHome();
});
document.getElementById("skipBtn").addEventListener("pointerdown", (e) => {
  e.stopPropagation();
  if (e.cancelable) e.preventDefault();
  if (musicEl && !musicDead) {
    nextTrack();
    if (!musicOn) musicEl.pause(); // respect the music mute
  }
});

const lvlBtns = [document.getElementById("lvlBtn"), document.getElementById("lvlBtn2")];
function refreshLvlBtns() { for (const b of lvlBtns) b.textContent = "LEVEL: " + LEVEL.toUpperCase(); }
refreshLvlBtns();
for (const b of lvlBtns) b.addEventListener("pointerdown", (e) => {
  e.stopPropagation(); // don't start the game
  if (e.cancelable) e.preventDefault();
  const keys = Object.keys(THEMES);
  applyLevel(keys[(keys.indexOf(LEVEL) + 1) % keys.length]);
  refreshLvlBtns();
});
