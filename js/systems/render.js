function draw() {
  ctx.clearRect(0, 0, W, H);

  ctx.save();
  if (shake > 0) ctx.translate((Math.random()-0.5)*shake, (Math.random()-0.5)*shake);

  // background — gradient base always paints, then each parallax layer independently
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, THEME.bgTop); g.addColorStop(1, THEME.bgBottom);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (imgOk(skyImg))  drawLayer(skyImg,  0.05, 1.0,  false); // sky: near-static
  if (imgOk(midImg))  drawLayer(midImg,  0.22, THEME.midFrac  || 0.74, true); // midground skyline
  if (imgOk(foreImg)) drawLayer(foreImg, 0.50, THEME.foreFrac || 0.20, true); // foreground strip
  if (!imgOk(skyImg)) { // decorative fallback if the sky never arrives
    ctx.fillStyle = THEME.stars;
    for (const s of stars) { ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill(); }
    ctx.fillStyle = THEME.skyline;
    for (const b of buildings) ctx.fillRect(b.x, H - b.h, b.w, b.h);
  }

  // hoops — back arc, with streak flames when hot (hidden on title screen)
  if (state !== "ready") for (const h of hoops) {
    drawHoopBack(h);
    if (streak >= 1 && state === "playing") drawHoopFlames(h, false);
  }

  // treats (voxel bones, bobbing on the flight line)
  for (const tr of treats) drawTreat(tr);

  // cheese power-ups
  for (const c of cheeses) drawCheese(c);

  // pup cups
  for (const c of pups) drawPup(c);

  // fart clouds (behind the dog)
  for (const f of farts) {
    const t = f.age / f.ttl;
    const fg = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
    fg.addColorStop(0, THEME.fartCore);
    fg.addColorStop(1, THEME.fartEdge);
    ctx.globalAlpha = 1 - t;
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
  }

  // ball (hidden on the title screen — the logo owns that moment)
  if (state !== "ready") {
  ctx.save();
  ctx.translate(ball.x, ball.y);
  const dogImg = (cheeseTime > 0 && imgOk(cheeseBallImg)) ? cheeseBallImg : ballImg;
  if (dogImg && dogImg.complete && dogImg.naturalWidth) {
    ctx.rotate(ball.tilt);
    const ar = dogImg.naturalWidth / dogImg.naturalHeight;
    const dh = ball.r * 2.86, dw = dh * ar; // art drawn a touch bigger than the hitbox = forgiving feel
    ctx.drawImage(dogImg, -dw/2, -dh/2, dw, dh);
  } else {
    ctx.rotate(ball.ang);
    ctx.fillStyle = THEME.ballFill;
    ctx.beginPath(); ctx.arc(0, 0, ball.r, 0, 7); ctx.fill();
    ctx.strokeStyle = THEME.ballSeam; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-ball.r, 0); ctx.lineTo(ball.r, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -ball.r); ctx.lineTo(0, ball.r); ctx.stroke();
    ctx.beginPath(); ctx.arc(-ball.r*1.15, 0, ball.r*0.85, -1.1, 1.1); ctx.stroke();
    ctx.beginPath(); ctx.arc(ball.r*1.15, 0, ball.r*0.85, Math.PI-1.1, Math.PI+1.1); ctx.stroke();
  }
  ctx.restore();
  } // end title-screen ball hide

  // hoops — front arc (depth), with front flames when hot (hidden on title screen)
  if (state !== "ready") for (const h of hoops) {
    drawHoopFront(h);
    if (streak >= 1 && state === "playing") drawHoopFlames(h, true);
  }

  ctx.restore();

  // popups
  for (const p of popups) {
    const t = p.age / p.ttl;
    ctx.globalAlpha = 1 - t;
    ctx.fillStyle = p.color;
    ctx.font = "900 italic 26px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(p.text, p.x, p.y - t * 46);
    ctx.globalAlpha = 1;
  }

  // score
  if (state === "playing") {
    ctx.fillStyle = THEME.scoreText;
    ctx.font = "900 italic 60px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "center";
    ctx.shadowColor = THEME.rimGlow; ctx.shadowBlur = 18;
    ctx.fillText(score, W/2, H*0.14);
    ctx.shadowBlur = 0;
    if (streak >= 2) {
      ctx.fillStyle = THEME.popupSwish;
      ctx.font = "800 15px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText("🔥 STREAK x" + streak, W/2, H*0.14 + 26);
    }
    if (cheeseTime > 0) {
      const bw = 110 * (cheeseTime / 5);
      ctx.fillStyle = "rgba(255,210,63,.9)";
      ctx.fillRect(W/2 - bw/2, H*0.14 + 38, bw, 6);
    }
    if (hasPup && imgOk(pupImg)) {
      const dh = 34, dw = dh * pupImg.naturalWidth / pupImg.naturalHeight;
      ctx.drawImage(pupImg, W - dw - 18, H*0.06, dw, dh); // held shield, top-right
    }
  }
}

function hoopArtReady() { return hoopImg && hoopImg.complete && hoopImg.naturalWidth; }
function drawLayer(img, speed, hFrac, anchorBottom) {
  const dh = H * hFrac;
  const dw = dh * img.naturalWidth / img.naturalHeight;
  const y = anchorBottom ? H - dh : 0;
  const off = worldX * speed;
  let i = Math.floor(off / dw);
  for (let x = i * dw - off; x < W; x += dw, i++) {
    if (i % 2 === 0) {
      ctx.drawImage(img, x, y, dw + 1, dh);
    } else { // every other tile flipped: left/right edges always match
      ctx.save();
      ctx.translate(x + dw, y);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0, dw + 1, dh);
      ctx.restore();
    }
  }
}

function drawHoopArt(h, back) {
  // scale so the ring's *inner opening* matches the gameplay opening h.w
  const dw = h.w * THEME.hoopRatio;
  const dh = dw * (hoopImg.naturalHeight / hoopImg.naturalWidth);
  const dx = h.x - dw/2, dy = h.y - dh/2;
  ctx.save();
  ctx.beginPath();
  if (back) ctx.rect(dx - 6, dy - 6, dw + 12, dh/2 + 6);      // top half = back of ring
  else      ctx.rect(dx - 6, h.y,    dw + 12, dh/2 + 6);      // bottom half = front of ring
  ctx.clip();
  ctx.drawImage(hoopImg, dx, dy, dw, dh);
  ctx.restore();
}
// Streak flames: constant-size fire licking off the ring while a swish streak is alive
function drawHoopFlames(h, front) {
  const t = performance.now() / 1000;
  const rx = (h.w * THEME.hoopRatio) / 2;
  const ry = rx * (hoopArtReady() ? hoopImg.naturalHeight / hoopImg.naturalWidth : 0.44) * 0.9;
  const K = front ? 8 : 9;
  for (let i = 0; i < K; i++) {
    const a = (front ? 0 : Math.PI) + Math.PI * i / (K - 1); // front = lower half, back = upper half
    const px = h.x + Math.cos(a) * rx;
    const py = h.y + Math.sin(a) * ry;
    const fl = 0.55 + 0.45 * Math.sin(t * 7 + i * 2.4 + h.x * 0.013 + (front ? 1.7 : 0));
    const fh = 15 * fl + 5;
    const g = ctx.createLinearGradient(px, py, px, py - fh);
    g.addColorStop(0,   "rgba(255,110,30,.9)");
    g.addColorStop(0.5, "rgba(255,190,60,.85)");
    g.addColorStop(1,   "rgba(255,240,150,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(px - 4, py + 2);
    ctx.quadraticCurveTo(px - 3.5, py - fh * 0.5, px, py - fh);
    ctx.quadraticCurveTo(px + 3.5, py - fh * 0.5, px + 4, py + 2);
    ctx.closePath();
    ctx.fill();
  }
}
function drawPup(c) {
  const y = c.y + Math.sin(c.phase) * 5;
  if (imgOk(pupImg)) {
    const dh = c.r * 2.4, dw = dh * pupImg.naturalWidth / pupImg.naturalHeight;
    ctx.drawImage(pupImg, c.x - dw/2, y - dh/2, dw, dh);
  } else {
    drawVoxel(c.x - 5, y + 5, 9, "#f3e3c3", "#fdf6e6", "#b98a4e");
    drawVoxel(c.x + 5, y + 5, 9, "#f3e3c3", "#fdf6e6", "#b98a4e");
    drawVoxel(c.x,     y - 4, 9, "#fdf6e6", "#ffffff", "#d8c49a");
  }
}
function drawCheese(c) {
  const y = c.y + Math.sin(c.phase) * 5;
  if (imgOk(cheeseImg)) {
    const dh = c.r * 2.4, dw = dh * cheeseImg.naturalWidth / cheeseImg.naturalHeight;
    ctx.drawImage(cheeseImg, c.x - dw/2, y - dh/2, dw, dh);
  } else {
    drawVoxel(c.x - 6, y + 4, 10, "#ffd23f", "#ffe98a", "#c99a12");
    drawVoxel(c.x + 5, y + 4, 10, "#ffd23f", "#ffe98a", "#c99a12");
    drawVoxel(c.x,     y - 5, 10, "#ffd23f", "#ffe98a", "#c99a12");
  }
}
function drawTreat(tr) {
  const s = 7;
  const y = tr.y + Math.sin(tr.phase) * 4;
  // bar of the bone
  drawVoxel(tr.x - s, y, s, THEME.treatBase, THEME.treatLight, THEME.treatDark);
  drawVoxel(tr.x,     y, s, THEME.treatBase, THEME.treatLight, THEME.treatDark);
  drawVoxel(tr.x + s, y, s, THEME.treatBase, THEME.treatLight, THEME.treatDark);
  // knobs at each end
  drawVoxel(tr.x - s*1.7, y - s*0.6, s, THEME.treatBase, THEME.treatLight, THEME.treatDark);
  drawVoxel(tr.x - s*1.7, y + s*0.6, s, THEME.treatBase, THEME.treatLight, THEME.treatDark);
  drawVoxel(tr.x + s*1.7, y - s*0.6, s, THEME.treatBase, THEME.treatLight, THEME.treatDark);
  drawVoxel(tr.x + s*1.7, y + s*0.6, s, THEME.treatBase, THEME.treatLight, THEME.treatDark);
}
function drawVoxel(x, y, s, base, light, dark) {
  ctx.fillStyle = base;  ctx.fillRect(x - s/2, y - s/2, s, s);
  ctx.fillStyle = light; ctx.fillRect(x - s/2, y - s/2, s, s*0.3);       // top face catches light
  ctx.fillStyle = dark;  ctx.fillRect(x + s*0.2, y - s/2, s*0.3, s);     // side face in shadow
}
function drawHoopBack(h) {
  if (hoopArtReady()) { drawHoopArt(h, true); return; }
  // fallback: procedural voxel ring, back half
  const halfW = h.w/2, ry = 8, s = 8;
  const steps = Math.max(7, Math.round(h.w / s));
  for (let i = 0; i <= steps; i++) {
    const a = Math.PI + Math.PI * i / steps;
    drawVoxel(h.x + Math.cos(a) * halfW, h.y + Math.sin(a) * ry, s * 0.85,
              THEME.rimDark, THEME.rim, THEME.rimDark);
  }
}
function drawHoopFront(h) {
  if (hoopArtReady()) { drawHoopArt(h, false); return; }
  // fallback: procedural voxel ring, front half
  const halfW = h.w/2, ry = 8, s = 9;
  const steps = Math.max(7, Math.round(h.w / s));
  ctx.shadowColor = THEME.rimGlow; ctx.shadowBlur = 10;
  for (let i = 0; i <= steps; i++) {
    const a = Math.PI * i / steps;
    drawVoxel(h.x + Math.cos(a) * halfW, h.y + Math.sin(a) * ry, s,
              THEME.rim, THEME.rimLight, THEME.rimDark);
  }
  ctx.shadowBlur = 0;
}

