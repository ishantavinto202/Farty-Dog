const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const viewportShell = document.getElementById("viewportShell");
const gameViewport = document.getElementById("gameViewport");
const startOverlay = document.getElementById("startOverlay");
const overOverlay = document.getElementById("overOverlay");

const GAME_W = 390;
const GAME_H = 844;
let W = GAME_W, H = GAME_H, DPR = 1;

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 3);
  W = GAME_W;
  H = GAME_H;
  canvas.width = Math.round(W * DPR);
  canvas.height = Math.round(H * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  viewportShell.style.width = (W * scale) + "px";
  viewportShell.style.height = (H * scale) + "px";
  gameViewport.style.width = W + "px";
  gameViewport.style.height = H + "px";
  gameViewport.style.transform = "scale(" + scale + ")";
  gameViewport.style.setProperty("--gw", W + "px");
  gameViewport.style.setProperty("--gh", H + "px");
}
window.addEventListener("resize", resize);
resize();

