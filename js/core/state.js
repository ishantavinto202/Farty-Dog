// State
let state = "ready";            // ready | playing | over
let ball, hoops, popups, farts, treats, cheeses, pups, shake, spawnTimer;
let score = 0, best = 0, swishes = 0, streak = 0, topStreak = 0, treatsGot = 0;
let cheesesGot = 0, cheeseTime = 0, fartAcc = 0, cheesePhase = 0;
let hasPup = false, pupsGot = 0;
let sessionStarted = false;

// Parallax decor (regenerated per screen size)
let stars = [], buildings = [];
function buildDecor() {
  stars = []; buildings = [];
  for (let i = 0; i < 40; i++) stars.push({ x: Math.random()*W, y: Math.random()*H*0.7, r: Math.random()*1.4 + .4 });
  let bx = 0;
  while (bx < W * 2) {
    const bw = 40 + Math.random()*70, bh = H*0.12 + Math.random()*H*0.22;
    buildings.push({ x: bx, w: bw, h: bh });
    bx += bw + 14;
  }
}
buildDecor();
