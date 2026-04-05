// ─── Sound Engine — Web Audio API (no files needed) ──────────────────────────
// All sounds are synthesized procedurally.
// Call SFX.init() once after a user gesture (first keypress / click).
const SFX = (() => {
  let ctx = null;
  let masterGain = null;
  let muted = false;

  // Background music nodes
  let _musicNodes = [], _musicMuteGain = null, _musicPlaying = false;

  function init() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.4;
    masterGain.connect(ctx.destination);
  }

  function resume() {
    if (ctx && ctx.state === 'suspended') ctx.resume();
  }

  // ── Low-level helpers ───────────────────────────────────────────────────────
  function osc(type, freq, startT, endT, gainStart, gainEnd, dest) {
    let o = ctx.createOscillator();
    let g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, startT);
    g.gain.setValueAtTime(gainStart, startT);
    g.gain.exponentialRampToValueAtTime(Math.max(gainEnd, 0.001), endT);
    o.connect(g); g.connect(dest);
    o.start(startT); o.stop(endT);
  }

  function noise(startT, duration, gainStart, gainEnd, dest) {
    let bufSize = ctx.sampleRate * duration;
    let buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    let data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
    let src = ctx.createBufferSource();
    src.buffer = buf;
    let g = ctx.createGain();
    g.gain.setValueAtTime(gainStart, startT);
    g.gain.exponentialRampToValueAtTime(Math.max(gainEnd, 0.001), startT + duration);
    src.connect(g); g.connect(dest);
    src.start(startT); src.stop(startT + duration);
  }

  function filter(type, freq, dest) {
    let f = ctx.createBiquadFilter();
    f.type = type; f.frequency.value = freq;
    f.connect(dest);
    return f;
  }

  // ── Public sounds ───────────────────────────────────────────────────────────
  function playerShoot() {
    if (!ctx || muted) return;
    resume();
    let t = ctx.currentTime;
    let g = ctx.createGain(); g.gain.value = 0.5; g.connect(masterGain);
    // Crack
    osc('sawtooth', 280, t, t + 0.04, 0.6, 0.01, g);
    osc('square',   140, t, t + 0.06, 0.3, 0.01, g);
    // Noise tail
    let lp = filter('lowpass', 1800, g);
    noise(t, 0.08, 0.4, 0.01, lp);
  }

  function enemyShoot() {
    if (!ctx || muted) return;
    resume();
    let t = ctx.currentTime;
    let g = ctx.createGain(); g.gain.value = 0.3; g.connect(masterGain);
    osc('sawtooth', 180, t, t + 0.05, 0.5, 0.01, g);
    let lp = filter('lowpass', 1200, g);
    noise(t, 0.07, 0.3, 0.01, lp);
  }

  function playerHit() {
    if (!ctx || muted) return;
    resume();
    let t = ctx.currentTime;
    let g = ctx.createGain(); g.gain.value = 0.5; g.connect(masterGain);
    osc('sine', 220, t,        t + 0.05, 0.7, 0.01, g);
    osc('sine', 180, t + 0.05, t + 0.25, 0.5, 0.01, g);
    let lp = filter('lowpass', 800, g);
    noise(t, 0.1, 0.3, 0.01, lp);
  }

  function enemyDie() {
    if (!ctx || muted) return;
    resume();
    let t = ctx.currentTime;
    let g = ctx.createGain(); g.gain.value = 0.4; g.connect(masterGain);
    let lp = filter('lowpass', 2000, g);
    noise(t, 0.18, 0.5, 0.01, lp);
    osc('sawtooth', 120, t, t + 0.18, 0.3, 0.01, g);
  }

  function monsterDie() {
    if (!ctx || muted) return;
    resume();
    let t = ctx.currentTime;
    let g = ctx.createGain(); g.gain.value = 0.45; g.connect(masterGain);
    osc('sawtooth', 80,  t,       t + 0.1,  0.5, 0.01, g);
    osc('sine',     55,  t + 0.1, t + 0.35, 0.4, 0.01, g);
    let lp = filter('lowpass', 600, g);
    noise(t, 0.25, 0.4, 0.01, lp);
  }

  function bossDie() {
    if (!ctx || muted) return;
    resume();
    let t = ctx.currentTime;
    let g = ctx.createGain(); g.gain.value = 0.6; g.connect(masterGain);
    // Big explosion
    let lp = filter('lowpass', 400, g);
    noise(t, 0.7, 0.8, 0.01, lp);
    osc('sawtooth', 60,  t,       t + 0.3, 0.5, 0.01, g);
    osc('sine',     40,  t + 0.1, t + 0.7, 0.4, 0.01, g);
    // Descending tone
    let o = ctx.createOscillator();
    let og = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(300, t);
    o.frequency.exponentialRampToValueAtTime(40, t + 0.6);
    og.gain.setValueAtTime(0.4, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
    o.connect(og); og.connect(masterGain);
    o.start(t); o.stop(t + 0.6);
  }

  function bossHit() {
    if (!ctx || muted) return;
    resume();
    let t = ctx.currentTime;
    let g = ctx.createGain(); g.gain.value = 0.35; g.connect(masterGain);
    osc('square', 200, t, t + 0.06, 0.4, 0.01, g);
    let lp = filter('lowpass', 1500, g);
    noise(t, 0.06, 0.3, 0.01, lp);
  }

  function pickupAmmo() {
    if (!ctx || muted) return;
    resume();
    let t = ctx.currentTime;
    let g = ctx.createGain(); g.gain.value = 0.4; g.connect(masterGain);
    osc('sine', 520, t,        t + 0.08, 0.4, 0.01, g);
    osc('sine', 780, t + 0.08, t + 0.16, 0.4, 0.01, g);
  }

  function pickupHealth() {
    if (!ctx || muted) return;
    resume();
    let t = ctx.currentTime;
    let g = ctx.createGain(); g.gain.value = 0.4; g.connect(masterGain);
    osc('sine', 440, t,        t + 0.1,  0.4, 0.01, g);
    osc('sine', 550, t + 0.1,  t + 0.2,  0.4, 0.01, g);
    osc('sine', 660, t + 0.2,  t + 0.32, 0.4, 0.01, g);
  }

  function reload() {
    if (!ctx || muted) return;
    resume();
    let t = ctx.currentTime;
    let g = ctx.createGain(); g.gain.value = 0.35; g.connect(masterGain);
    // Click-clack: two metallic taps
    let hp = filter('highpass', 2000, g);
    noise(t,        0.04, 0.5, 0.01, hp);
    noise(t + 0.12, 0.04, 0.4, 0.01, hp);
    osc('square', 900, t,        t + 0.03, 0.2, 0.01, g);
    osc('square', 700, t + 0.12, t + 0.15, 0.2, 0.01, g);
  }

  function doorOpen() {
    if (!ctx || muted) return;
    resume();
    let t = ctx.currentTime;
    let g = ctx.createGain(); g.gain.value = 0.5; g.connect(masterGain);
    // Rising magical hum
    let o = ctx.createOscillator();
    let og = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(220, t);
    o.frequency.exponentialRampToValueAtTime(660, t + 0.5);
    og.gain.setValueAtTime(0.0, t);
    og.gain.linearRampToValueAtTime(0.5, t + 0.15);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
    o.connect(og); og.connect(masterGain);
    o.start(t); o.stop(t + 0.55);
    // Sparkle
    osc('sine', 1320, t + 0.3, t + 0.55, 0.3, 0.01, g);
    osc('sine', 1760, t + 0.4, t + 0.6,  0.2, 0.01, g);
  }

  function trapHit() {
    if (!ctx || muted) return;
    resume();
    let t = ctx.currentTime;
    let g = ctx.createGain(); g.gain.value = 0.3; g.connect(masterGain);
    let hp = filter('highpass', 1000, g);
    noise(t, 0.07, 0.4, 0.01, hp);
    osc('square', 300, t, t + 0.07, 0.2, 0.01, g);
  }

  function levelComplete() {
    if (!ctx || muted) return;
    resume();
    let t = ctx.currentTime;
    // Ascending fanfare
    let notes = [330, 392, 494, 659];
    notes.forEach((freq, i) => {
      osc('sine',     freq,       t + i * 0.12, t + i * 0.12 + 0.18, 0.45, 0.01, masterGain);
      osc('triangle', freq * 1.5, t + i * 0.12, t + i * 0.12 + 0.14, 0.2,  0.01, masterGain);
    });
  }

  // ── Background music (ambient dark drone) ─────────────────────────────────
  function startMusic() {
    if (!ctx || _musicPlaying) return;
    resume();
    _musicPlaying = true;

    _musicMuteGain = ctx.createGain();
    _musicMuteGain.gain.value = muted ? 0 : 0.16;
    _musicMuteGain.connect(ctx.destination);

    // Bass drone (sawtooth + lowpass + LFO)
    let bass = ctx.createOscillator();
    let bassG = ctx.createGain();
    let bassLp = ctx.createBiquadFilter();
    bass.type = 'sawtooth'; bass.frequency.value = 55;
    bassG.gain.value = 0.30; bassLp.type = 'lowpass'; bassLp.frequency.value = 180;
    let bassLfo = ctx.createOscillator(), bassLfoG = ctx.createGain();
    bassLfo.frequency.value = 0.07; bassLfoG.gain.value = 40;
    bassLfo.connect(bassLfoG); bassLfoG.connect(bassLp.frequency);
    bass.connect(bassG); bassG.connect(bassLp); bassLp.connect(_musicMuteGain);
    bass.start(); bassLfo.start();
    _musicNodes.push(bass, bassG, bassLp, bassLfo, bassLfoG);

    // Mid pad (sine, slow vibrato)
    let pad = ctx.createOscillator(), padG = ctx.createGain();
    pad.type = 'sine'; pad.frequency.value = 110; padG.gain.value = 0.10;
    let padLfo = ctx.createOscillator(), padLfoG = ctx.createGain();
    padLfo.frequency.value = 0.13; padLfoG.gain.value = 0.06;
    padLfo.connect(padLfoG); padLfoG.connect(padG.gain);
    pad.connect(padG); padG.connect(_musicMuteGain);
    pad.start(); padLfo.start();
    _musicNodes.push(pad, padG, padLfo, padLfoG);

    // High shimmer (sine, tremolo)
    let shim = ctx.createOscillator(), shimG = ctx.createGain();
    shim.type = 'sine'; shim.frequency.value = 330; shimG.gain.value = 0.025;
    let shimLfo = ctx.createOscillator(), shimLfoG = ctx.createGain();
    shimLfo.frequency.value = 0.28; shimLfoG.gain.value = 0.02;
    shimLfo.connect(shimLfoG); shimLfoG.connect(shimG.gain);
    shim.connect(shimG); shimG.connect(_musicMuteGain);
    shim.start(); shimLfo.start();
    _musicNodes.push(shim, shimG, shimLfo, shimLfoG);
  }

  function stopMusic() {
    if (!_musicPlaying) return;
    for (let n of _musicNodes) try { n.stop?.(); } catch (_) {}
    if (_musicMuteGain) _musicMuteGain.disconnect();
    _musicNodes = []; _musicMuteGain = null; _musicPlaying = false;
  }

  function toggleMute() {
    muted = !muted;
    if (_musicMuteGain) _musicMuteGain.gain.value = muted ? 0 : 0.16;
    return muted;
  }

  return {
    init, resume, toggleMute,
    playerShoot, enemyShoot,
    playerHit, enemyDie, monsterDie,
    bossDie, bossHit,
    pickupAmmo, pickupHealth,
    reload, doorOpen, trapHit, levelComplete,
    startMusic, stopMusic,
    get muted() { return muted; },
  };
})();
