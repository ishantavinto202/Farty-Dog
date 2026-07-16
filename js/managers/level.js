let ballImg = null;
let cheeseBallImg = null;

let hoopImg = null;

// Parallax background layers
function loadArt(uri) {
  if (!uri) return null;
  const im = new Image();
  im.onerror = () => console.warn("[FARTY_DOG] art failed to decode:", uri.slice(0, 48) + "...");
  im.src = uri;
  return im;
}
let skyImg = null, midImg = null, foreImg = null, cheeseImg = null, pupImg = null;
function imgOk(im) { return im && im.complete && im.naturalWidth; }
let worldX = 0; // shared parallax scroll position

function applyLevel(name) {
  LEVEL = name;
  THEME = Object.assign({}, THEMES.graveyard, THEMES[name] || {});
  ballImg   = loadArt(THEME.ballImage);
  cheeseBallImg = loadArt(THEME.cheeseBallImage);
  hoopImg   = loadArt(THEME.hoopImage);
  skyImg    = loadArt(THEME.bgSkyImage);
  midImg    = loadArt(THEME.bgMidImage);
  foreImg   = loadArt(THEME.bgForeImage);
  cheeseImg = loadArt(THEME.cheeseImage);
  pupImg    = loadArt(THEME.pupImage);
}
applyLevel(LEVEL);
