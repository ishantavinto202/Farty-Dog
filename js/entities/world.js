function resetRun() {
  ball = { x: W*0.32, homeX: W*0.32, y: H*0.45, vy: 0, vx: 0, r: Math.max(15, Math.min(19, W*0.045)), ang: 0, tilt: 0, pulse: 0 };
  hoops = []; popups = []; farts = []; treats = []; cheeses = []; pups = []; shake = 0; spawnTimer = 0;
  score = 0; swishes = 0; streak = 0; topStreak = 0; treatsGot = 0;
  cheesesGot = 0; cheeseTime = 0; fartAcc = 0; cheesePhase = 0;
  hasPup = false; pupsGot = 0;
  spawnHoop(W + 60);
}

function rimWidth() { return 104; } // fixed — no shrink with score
function scrollSpeed() { return W * 0.378; } // fixed — no ramp with score

function spawnHoop(x) {
  const prevY = hoops.length ? hoops[hoops.length-1].y : H*0.45;
  const dy = (Math.random()*2 - 1) * H * 0.26;
  const y = Math.max(H*0.2, Math.min(H*0.72, prevY + dy));
  hoops.push({ x: x, y: y, w: rimWidth(), scored: false, rimTouched: false, missed: false });
  if (hoops.length >= 2) placeTreats(hoops[hoops.length-2], hoops[hoops.length-1]);
}

// Treats sit on the flight arc from one rim to the next: exit the last hoop,
// rise to an apex between them, descend into the next opening. Following
// the treats IS the correct line into the next dunk.
function placeTreats(a, b) {
  const roll = Math.random();
  // ~1 in 10 gaps carries cheese, ~1 in 12 carries a pup cup — never both
  if (roll < 0.10) {
    cheeses.push({ x: (a.x + b.x) / 2,
                   y: Math.min(a.y, b.y) - H * 0.17,
                   r: 15, phase: Math.random() * 6.28 });
    return;
  }
  if (roll < 0.18) {
    pups.push({ x: (a.x + b.x) / 2,
                y: Math.min(a.y, b.y) - H * 0.17,
                r: 15, phase: Math.random() * 6.28 });
    return;
  }
  if (Math.random() < 0.3) return; // some gaps stay empty so treats feel earned
  const p0 = { x: a.x, y: a.y - ball.r * 2 };            // rising out of the last hoop
  const p2 = { x: b.x, y: b.y - H * 0.09 };              // arriving above the next opening
  const p1 = { x: (p0.x + p2.x) / 2,
               y: Math.min(p0.y, p2.y) - H * 0.16 };     // apex between them
  const n = 1 + Math.floor(Math.random() * 3);
  const ts = n === 1 ? [0.55] : n === 2 ? [0.42, 0.68] : [0.35, 0.55, 0.78];
  for (const t of ts) {
    const u = 1 - t;
    treats.push({
      x: u*u*p0.x + 2*u*t*p1.x + t*t*p2.x,
      y: u*u*p0.y + 2*u*t*p1.y + t*t*p2.y,
      r: 13, phase: Math.random() * 6.28
    });
  }
}

function spawnFartPuff(n) {
  const d = ball.r * 2.0;
  const bx = ball.x - Math.cos(ball.tilt) * d;
  const by = ball.y - Math.sin(ball.tilt) * d + ball.r * 0.45;
  for (let i = 0; i < n; i++) {
    farts.push({
      x: bx + (Math.random()-0.5) * 8,
      y: by + (Math.random()-0.5) * 8,
      vx: -40 - Math.random() * 50,
      vy: 30 + Math.random() * 55,
      r: 4 + Math.random() * 4,
      ttl: 0.55 + Math.random() * 0.25,
      age: 0
    });
  }
}
function flap() {
  if (cheeseTime > 0) return; // autopilot — the fart is flying, not you
  fart();
  ball.vy = -H * 0.55;
  ball.pulse = 1; // squash & stretch impulse
  ball.ang += 0.6;
  spawnFartPuff(5);
}
