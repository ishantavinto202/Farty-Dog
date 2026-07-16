/* ================= BACKGROUND MUSIC (Mosh Pit pattern) =================
   Tracks are NOT embedded — they stream from a music/ folder deployed
   next to this file. If the folder is missing (e.g. artifact testing),
   the game simply plays without music. */
const MUSIC_TRACKS = [
  "assets/music/track1.mp3", // Scene Police
  "assets/music/track2.mp3", // FTW
];
const MUSIC_VOLUME = 0.35; // sits under the SFX
let musicOn = true, musicIdx = -1, musicEl = null, musicDead = false, musicStarted = false;
function nextTrack() {
  if (musicDead || !MUSIC_TRACKS.length) return;
  musicIdx = (musicIdx + 1) % MUSIC_TRACKS.length;
  musicEl.src = MUSIC_TRACKS[musicIdx];
  musicEl.play().catch(() => {});
}
function startMusic() { // first user gesture
  if (musicStarted || !MUSIC_TRACKS.length) return;
  musicStarted = true;
  musicEl = new Audio();
  musicEl.volume = MUSIC_VOLUME;
  musicEl.addEventListener("ended", nextTrack);
  let fails = 0;
  musicEl.addEventListener("error", () => {
    fails += 1;
    if (fails >= MUSIC_TRACKS.length) { // no music folder deployed — go quietly
      musicDead = true;
      console.warn("[FARTY_DOG] music/ folder not found — playing without music");
      return;
    }
    nextTrack();
  });
  nextTrack();
  if (!musicOn) musicEl.pause();
}
