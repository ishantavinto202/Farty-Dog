let sfxBufs = {};
let AC = null, fartBufs = {}, cheeseBuf = null, lastFartIdx = -1;
let sfxOn = true, masterGain = null;
function sfxOut() { return masterGain || (AC ? AC.destination : null); }
function fetchAudioBuf(url) {
  return fetch(url).then(r => r.arrayBuffer());
}
function audio() {
  if (!AC) {
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
    if (AC) {
      masterGain = AC.createGain();
      masterGain.gain.value = sfxOn ? 1 : 0;
      masterGain.connect(AC.destination);
      // decode all clips once
      for (const bn in TAP_FART_BUNDLES) { fartBufs[bn] = [];
        for (const src of TAP_FART_BUNDLES[bn]) fetchAudioBuf(src).then(buf => AC.decodeAudioData(buf)).then(b => fartBufs[bn].push(b)).catch(()=>{});
      }
      fetchAudioBuf(CHEESE_FART_SRC).then(buf => AC.decodeAudioData(buf)).then(b => cheeseBuf = b).catch(()=>{});
      for (const k in SFX_SRC) fetchAudioBuf(SFX_SRC[k]).then(buf => AC.decodeAudioData(buf)).then(b => sfxBufs[k] = b).catch(()=>{});
    }
  }
  if (AC && AC.state === "suspended") AC.resume();
  return AC;
}
function playBuf(buf, vol, rate) {
  const src = AC.createBufferSource();
  src.buffer = buf;
  src.playbackRate.value = rate || 1;
  const g = AC.createGain(); g.gain.value = vol;
  src.connect(g); g.connect(sfxOut());
  src.start();
}
function sfx(name, vol, rate) {
  const ac = audio(); if (!ac || !sfxBufs[name]) return;
  playBuf(sfxBufs[name], vol || 0.8, rate || 1);
}
function fart() {
  const ac = audio(); if (!ac) return;
  const list = fartBufs[TAP_BUNDLE] || [];
  if (list.length) {
    let i = Math.floor(Math.random() * list.length);           // never the same clip twice in a row
    if (list.length > 1 && i === lastFartIdx) i = (i + 1) % list.length;
    lastFartIdx = i;
    playBuf(list[i], 0.9, 0.92 + Math.random() * 0.2);         // slight pitch shuffle on top
    return;
  }
  synthFart(); // fallback while clips decode (or if decoding fails)
}
function synthFart(dur, base, vol) {
  const ac = AC; if (!ac) return;
  const squeak = Math.random() < 0.12;
  dur  = dur  || (squeak ? 0.12 + Math.random() * 0.1 : 0.16 + Math.random() * 0.22);
  base = base || (squeak ? 160 + Math.random() * 120 : 55 + Math.random() * 55);
  vol  = vol  || 0.4;
  const t0 = ac.currentTime;
  const osc = ac.createOscillator();
  osc.type = Math.random() < 0.5 ? "sawtooth" : "square";
  osc.frequency.setValueAtTime(base, t0);
  osc.frequency.exponentialRampToValueAtTime(base * (0.45 + Math.random() * 0.35), t0 + dur);
  const lfo = ac.createOscillator();
  lfo.frequency.value = (squeak ? 40 : 18) + Math.random() * 28;
  const lfoGain = ac.createGain();
  lfoGain.gain.value = base * (0.3 + Math.random() * 0.45);
  lfo.connect(lfoGain); lfoGain.connect(osc.frequency);
  const lp = ac.createBiquadFilter();
  lp.type = "lowpass"; lp.frequency.value = 280 + Math.random() * 520; lp.Q.value = 2.5;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(lp); lp.connect(g); g.connect(sfxOut());
  osc.start(t0); lfo.start(t0);
  osc.stop(t0 + dur + 0.05); lfo.stop(t0 + dur + 0.05);
}
function longFart() {
  const ac = audio(); if (!ac) return;
  if (cheeseBuf) { playBuf(cheeseBuf, 0.85, 1); return; }
  synthFart(4.8, 48, 0.34);
}
