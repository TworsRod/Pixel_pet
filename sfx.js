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
  const noise = c => { const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const n = c.createBufferSource(); n.buffer = b; n.loop = true; return n; };
  function ambStop() { if (!amb) return; try { amb.stop.forEach(f => f()); amb.master.disconnect(); } catch (e) {} clearInterval(amb.iv); amb = null; }
  function ambient(kind) {
    ambStop(); if (!on || !kind) return;
    try {
      ctx = ctx || new (root.AudioContext || root.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume();
      const m = ctx.createGain(); m.gain.value = .5; m.connect(ctx.destination); amb = { master: m, stop: [], iv: 0 };
      const src = (type, f, q, g) => { const n = noise(ctx), fl = ctx.createBiquadFilter(), v = ctx.createGain(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; v.gain.value = g; n.connect(fl); fl.connect(v); v.connect(m); n.start(); amb.stop.push(() => n.stop()); return v; };
      if (kind === 'rain') { src('bandpass', 3000, .4, .09); src('lowpass', 500, .7, .05); }
      else if (kind === 'fire') { src('lowpass', 260, .7, .12); const cr = src('highpass', 2500, .7, 0); amb.iv = setInterval(() => { const t = ctx.currentTime; cr.gain.cancelScheduledValues(t); cr.gain.setValueAtTime(.1 + Math.random() * .12, t); cr.gain.exponentialRampToValueAtTime(.0005, t + .05 + Math.random() * .08); }, 160 + Math.random() * 300);
      } else { const o = ctx.createOscillator(), v = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(); o.frequency.value = 4300; l.type = 'square'; l.frequency.value = 5.5; lg.gain.value = .02; v.gain.value = .02; l.connect(lg); lg.connect(v.gain); o.connect(v); v.connect(m); o.start(); l.start(); amb.stop.push(() => o.stop(), () => l.stop()); src('lowpass', 700, .5, .012); }
    } catch (e) { amb = null; }
  }
  // Build the audio engine on the first touch so the first care tap doesn't stall while it starts up.
  if (root.addEventListener) root.addEventListener('pointerdown', () => { try { ctx = ctx || new (root.AudioContext || root.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) {} }, { once: true, passive: true });
  root.Sfx = { play, set: v => { on = !!v; if (!on) ambStop(); }, on: () => on, amb: ambient, ambOn: () => !!amb };
})(this);
