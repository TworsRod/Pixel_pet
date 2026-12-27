// Tiny sound effects made with the browser's own synth (no audio files). Off switch lives in Play tab.
(function (root) {
  let ctx = null, on = true;
  const T = { ok: [[660, .07], [880, .09]], buy: [[523, .06], [659, .06], [784, .1]], pop: [[900, .04]], fanfare: [[523, .1], [659, .1], [784, .1], [1047, .18]], err: [[200, .12]], ping: [[784, .06], [1047, .1]], tab: [[440, .03]], munch: [[300, .05], [240, .05], [300, .05], [240, .05]], bubble: [[700, .03], [950, .04]], sparkle: [[1047, .05], [1319, .05], [1568, .09]], boing: [[300, .05], [500, .05], [760, .08]], splash: [[900, .03], [650, .03], [820, .03], [560, .06]], yawn: [[500, .12], [420, .12], [340, .2]], wake: [[340, .08], [440, .08], [580, .12]], crack: [[180, .04], [120, .05]], hatch: [[523, .08], [659, .08], [784, .08], [1047, .08], [1319, .22]] };
  function play(k) {
    if (!on || !T[k]) return;
    try {
      ctx = ctx || new (root.AudioContext || root.webkitAudioContext)(); let t = ctx.currentTime;
      T[k].forEach(([f, d]) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + d); t += d; });
    } catch (e) {}
  }
  // Ambience: rain, fireside crackle or night crickets, all synthesised from noise. Starts only after a tap (browsers insist) and follows the sound switch.
  let amb = null;
  // Brown noise (deep and soft). Plain white noise is what sounded like static on phone speakers. 8s long so the loop point isn't noticeable.
  const noise = c => { const b = c.createBuffer(1, c.sampleRate * 8, c.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = (l + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 3.5; } const n = c.createBufferSource(); n.buffer = b; n.loop = true; return n; };
  function ambStop() { if (!amb) return; try { amb.stop.forEach(f => f()); amb.master.disconnect(); } catch (e) {} clearInterval(amb.iv); amb = null; }
  function ambient(kind) {
    ambStop(); if (!on || !kind) return;
    try {
      ctx = ctx || new (root.AudioContext || root.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume();
      const m = ctx.createGain(); m.gain.value = .5; m.connect(ctx.destination); amb = { master: m, stop: [], iv: 0 };
      const src = (type, f, q, g) => { const n = noise(ctx), fl = ctx.createBiquadFilter(), v = ctx.createGain(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; v.gain.value = g; n.connect(fl); fl.connect(v); v.connect(m); n.start(); amb.stop.push(() => n.stop()); return v; };
      const pulse = (g, peak, len) => { const t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(peak, t); g.gain.exponentialRampToValueAtTime(.0005, t + len); };
      if (kind === 'rain') { // faint soft bed plus little random drops, so it reads as rain and not as steady hiss
        src('lowpass', 450, .5, .35);
        amb.iv = setInterval(() => { if (Math.random() < .45) return; const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = 1200 + Math.random() * 2200; g.gain.setValueAtTime(.02 + Math.random() * .04, t); g.gain.exponentialRampToValueAtTime(.0005, t + .025 + Math.random() * .03); o.connect(g); g.connect(m); o.start(t); o.stop(t + .07); }, 55); }
      else if (kind === 'fire') { src('lowpass', 220, .7, 1); const cr = src('bandpass', 1800, 1, 0); amb.iv = setInterval(() => pulse(cr, .25 + Math.random() * .3, .03 + Math.random() * .05), 200 + Math.random() * 300);
      } else if (kind === 'tune') { // soft music-box notes from a calm pentatonic scale
        const sc = [392, 440, 523, 587, 659, 784]; let i = 2;
        amb.iv = setInterval(() => { i = Math.max(0, Math.min(5, i + Math.floor(Math.random() * 3) - 1)); const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = sc[i]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .03); g.gain.exponentialRampToValueAtTime(.0005, t + 1.6); o.connect(g); g.connect(m); o.start(t); o.stop(t + 1.7); }, 900);
      } else { const o = ctx.createOscillator(), v = ctx.createGain(); o.frequency.value = 3800; v.gain.value = 0; o.connect(v); v.connect(m); o.start(); amb.stop.push(() => o.stop()); src('lowpass', 500, .5, .3);
        amb.iv = setInterval(() => { const t = ctx.currentTime; for (let k = 0; k < 3; k++) { v.gain.setValueAtTime(.03, t + k * .12); v.gain.linearRampToValueAtTime(0, t + k * .12 + .08); } }, 1300); }
    } catch (e) { amb = null; }
  }
  // Build the audio engine on the first touch so the first care tap doesn't stall while it starts up.
  if (root.addEventListener) root.addEventListener('pointerdown', () => { try { ctx = ctx || new (root.AudioContext || root.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) {} }, { once: true, passive: true });
  root.Sfx = { play, set: v => { on = !!v; if (!on) ambStop(); }, on: () => on, amb: ambient, ambOn: () => !!amb };
})(this);
