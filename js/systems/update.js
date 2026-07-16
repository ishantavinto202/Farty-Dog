function update(dt) {
  if (state !== "playing") return;

  // physics
  if (cheeseTime > 0) {
    // cheese rush autopilot: the fart holds him aloft — no taps needed
    cheesePhase += dt;
    const cruiseY = H * 0.34 + Math.sin(cheesePhase * 3) * 12;
    ball.y += (cruiseY - ball.y) * Math.min(1, 3.5 * dt);
    ball.vy = 0;
    ball.tilt += (-0.10 - ball.tilt) * Math.min(1, 6 * dt); // levels out, slight nose-up
  } else {
    ball.vy = Math.min(ball.vy + H * 1.9 * dt, H * 1.15);
    ball.y += ball.vy * dt;
    const targetTilt = Math.max(-0.38, Math.min(0.6, ball.vy / (H * 0.85)));
    ball.tilt += (targetTilt - ball.tilt) * Math.min(1, 10 * dt);
    if (ball.y < -H * 0.25) { ball.y = -H * 0.25; ball.vy = Math.max(ball.vy, 0); }
  }
  ball.x += ball.vx * dt;
  ball.vx *= Math.max(0, 1 - 5 * dt);                       // knockback decays
  ball.x += (ball.homeX - ball.x) * Math.min(1, 3 * dt);    // ...and he drifts back to position
  ball.ang += 4.5 * dt;
  ball.pulse = Math.max(0, ball.pulse - 3.2 * dt);          // drives the hop-cycle animation frames

  // scroll hoops
  const sp = scrollSpeed();
  worldX += sp * dt;
  for (const h of hoops) h.x -= sp * dt;
  if (hoops[hoops.length-1].x < W - Math.max(230, W*0.6)) spawnHoop(W + 60);
  while (hoops.length && hoops[0].x < -120) hoops.shift();

  const prevY = ball.y - ball.vy * dt;

  // cheese rush: continuous toot, immune to rims and misses
  const wasCheesy = cheeseTime > 0;
  cheeseTime = Math.max(0, cheeseTime - dt);
  const cheesy = cheeseTime > 0;
  if (cheesy) {
    fartAcc += dt;
    while (fartAcc > 0.07) { spawnFartPuff(1); fartAcc -= 0.07; }
  } else if (wasCheesy) {
    // rush just ended: hoops already flown past count as flyovers, and any hoop
    // you're currently over is neutralized — no point, no penalty — so expiry
    // can never hand you an unavoidable miss
    for (const h of hoops) {
      if (h.scored || h.missed) continue;
      if (h.x < ball.x) { h.scored = true; score += 1; }
      else if (h.x - h.w / 2 < ball.x + ball.r * 1.5) { h.scored = true; }
    }
  }

  for (const h of hoops) {
    if (h.scored || h.missed) continue;

    const halfW = h.w / 2;
    const rimPts = [ {x: h.x - halfW, y: h.y}, {x: h.x + halfW, y: h.y} ];

    // rim hits assist you INTO the basket (still breaks the swish)
    if (!cheesy) for (let k = 0; k < 2; k++) {
      const p = rimPts[k];
      const dx = ball.x - p.x, dy = ball.y - p.y;
      const dist = Math.hypot(dx, dy), minD = ball.r + 5;
      if (dist < minD && dist > 0.001) {
        h.rimTouched = true; shake = 5;
        if (ball.y <= p.y + 3) {
          ball.y = p.y - minD;
          if (k === 0) {
            // front rim: gentle pop — just enough to clear the lip and drop in
            ball.vy = -H * 0.15;
          } else {
            // back rim: pop up + knock back toward the opening
            ball.vy = -H * 0.26;
            ball.vx = -scrollSpeed() * 1.15;
          }
        } else {
          // clipped the rim from underneath: deflect down, no assist
          const ny = dy / dist;
          ball.y = p.y + ny * minD;
          ball.vy = Math.abs(ball.vy) * 0.4 + H * 0.08;
        }
      }
    }

    // score: descend through rim plane while inside the opening
    const inside = Math.abs(ball.x - h.x) < halfW - ball.r * 0.25;
    if (inside && prevY <= h.y && ball.y > h.y && ball.vy > 0) {
      h.scored = true;
      const clean = !h.rimTouched && Math.abs(ball.x - h.x) < h.w * 0.24;
      if (clean) {
        streak += 1; swishes += 1; topStreak = Math.max(topStreak, streak);
        score += 1 + streak;
        shake = 14; // earthquake! every streak swish rattles the world
        sfx("swish", 0.75);
        addPopup("SWISH x" + streak + "  +" + (1 + streak), THEME.popupSwish, h.x, h.y - 40);
        trioEmit("swish", 1, { streak: streak });
      } else {
        streak = 0;
        score += 1;
        addPopup("+1", THEME.popupNice, h.x, h.y - 40);
      }
      trioEmit("hoop_cleared", 1, { score: score });
    }

    // miss: hoop fully passed the ball without a score
    if (h.x + halfW < ball.x - ball.r * 1.6) {
      if (cheesy) {
        h.scored = true;
        score += 1; // flyover keeps your streak alive — cheese is pure upside
        addPopup("FLYOVER +1", "#ffd23f", h.x, h.y - 40);
        trioEmit("hoop_cleared", 1, { score: score, flyover: true });
      } else if (hasPup) {
        hasPup = false;
        h.missed = true; streak = 0; shake = 7;
        sfx("pup", 0.85, 0.8);
        addPopup("PUP CUP SAVED YOU!", "#f3e3c3", ball.x, ball.y - 50);
        trioEmit("pup_cup_used", 1, { score: score });
      } else {
        h.missed = true;
        endRun("missed_hoop");
        return;
      }
    }
  }

  // fell off screen
  if (ball.y - ball.r > H) { endRun("fell"); return; }

  // treats: scroll, bob, collect
  for (let i = treats.length - 1; i >= 0; i--) {
    const tr = treats[i];
    tr.x -= sp * dt;
    tr.phase += 3 * dt;
    if (tr.x < -60) { treats.splice(i, 1); continue; }
    if (Math.hypot(ball.x - tr.x, ball.y - tr.y) < ball.r + tr.r * 0.9) {
      treats.splice(i, 1);
      treatsGot += 1; score += 2;
      sfx("munch", 0.8, 0.95 + Math.random() * 0.1);
      addPopup("+2", THEME.treatLight, tr.x, tr.y - 24);
      trioEmit("treat_collected", 1, { score: score });
    }
  }

  // cheese: scroll, bob, collect
  for (let i = cheeses.length - 1; i >= 0; i--) {
    const c = cheeses[i];
    c.x -= sp * dt;
    c.phase += 2.5 * dt;
    if (c.x < -80) { cheeses.splice(i, 1); continue; }
    if (Math.hypot(ball.x - c.x, ball.y - c.y) < ball.r + c.r) {
      cheeses.splice(i, 1);
      cheeseTime = 5; cheesesGot += 1; fartAcc = 0;
      sfx("boost", 0.85);
      longFart();
      addPopup("CHEESE RUSH!", "#ffd23f", c.x, c.y - 30);
      trioEmit("powerup_collected", 1, { type: "cheese" });
    }
  }

  // pup cups: scroll, bob, collect (hold one; extras convert to points)
  for (let i = pups.length - 1; i >= 0; i--) {
    const c = pups[i];
    c.x -= sp * dt;
    c.phase += 2.5 * dt;
    if (c.x < -80) { pups.splice(i, 1); continue; }
    if (Math.hypot(ball.x - c.x, ball.y - c.y) < ball.r + c.r) {
      pups.splice(i, 1);
      if (!hasPup) {
        hasPup = true; pupsGot += 1;
        sfx("pup", 0.85);
        addPopup("PUP CUP!", "#f3e3c3", c.x, c.y - 30);
        trioEmit("powerup_collected", 1, { type: "pup_cup" });
      } else {
        score += 2;
        addPopup("+2", "#f3e3c3", c.x, c.y - 30);
      }
    }
  }

  // popups & shake
  for (const p of popups) p.age += dt;
  popups = popups.filter(p => p.age < p.ttl);
  // fart clouds: expand, drift behind him with the world, fade
  for (const f of farts) {
    f.age += dt;
    f.x += (f.vx - sp * 0.55) * dt;
    f.y += f.vy * dt;
    f.vy *= (1 - 1.6 * dt);
    f.r += 26 * dt;
  }
  farts = farts.filter(f => f.age < f.ttl);
  shake = Math.max(0, shake - 30 * dt);
}

