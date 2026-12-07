// Tiny sound effects made with the browser's own synth (no audio files). Off switch lives in Play tab.
(function (root) {
  let ctx = null, on = true;
  const T = { ok: [[660, .07], [880, .09]], buy: [[523, .06], [659, .06], [784, .1]], pop: [[900, .04]], fanfare: [[523, .1], [659, .1], [784, .1], [1047, .18]], err: [[200, .12]] };
  function play(k) {
    if (!on || !T[k]) return;
    try {
      ctx = ctx || new (root.AudioContext || root.webkitAudioContext)(); let t = ctx.currentTime;
      T[k].forEach(([f, d]) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + d); t += d; });
    } catch (e) {}
  }
  root.Sfx = { play, set: v => { on = !!v; }, on: () => on };
})(this);
