// Pet rules, no DOM. Stats are stored "as of" state.t and worked out lazily, so nothing needs to run while the app is closed.
(function (root) {
  const MIN = 10, MAX = 100, H = 3600000, DAY = 864e5; // shortcut: floor of 10 means no death; hardcore mode (stage 4) lifts it
  const clamp = v => Math.max(MIN, Math.min(MAX, v));
  const fresh = (species, color, name, now) => ({ species, color, name, hatchedAt: 0, createdAt: now, t: now, hunger: 80, fun: 80, energy: 90, clean: 90, asleep: false });

  function decay(s, now) {
    const dt = Math.max(0, (now - s.t) / H), n = Object.assign({}, s, { t: now });
    n.hunger = clamp(s.hunger - 4 * dt); n.fun = clamp(s.fun - 3 * dt); n.clean = clamp(s.clean - 2 * dt);
    if (s.asleep) { n.energy = clamp(s.energy + 8 * dt); if (n.energy >= 100) n.asleep = false; }
    else n.energy = clamp(s.energy - 2 * dt);
    return n;
  }

  function act(s0, a, now) {
    const s = decay(s0, now);
    if (s.asleep && a !== 'sleep') return { s, msg: 'Shh, sleeping' };
    switch (a) {
      case 'feed': if (s.hunger >= 95) return { s, msg: 'Not hungry' }; s.hunger = clamp(s.hunger + 30); s.clean = clamp(s.clean - 3); return { s, msg: 'Yum!' };
      case 'play': if (s.energy < 20) return { s, msg: 'Too tired to play' }; s.fun = clamp(s.fun + 25); s.energy = clamp(s.energy - 8); s.hunger = clamp(s.hunger - 5); return { s, msg: 'Wheee!' };
      case 'wash': s.clean = clamp(s.clean + 40); return { s, msg: 'Squeaky clean' };
      case 'sleep':
        if (s.asleep) { s.asleep = false; return { s, msg: 'Good morning' }; }
        if (s.energy >= 95) return { s, msg: 'Not sleepy' };
        s.asleep = true; return { s, msg: 'Lights off. Zzz' };
    }
    return { s, msg: '' };
  }

  // A friend's wave or snack, applied when we next sync.
  const gift = (s, kind, now) => { const n = decay(s, now); if (kind === 'wave') n.fun = clamp(n.fun + 10); else n.hunger = clamp(n.hunger + 20); return n; };

  const stage = (s, now) => !s.hatchedAt ? 'egg' : (d => d < 2 ? 'baby' : d < 7 ? 'child' : d < 14 ? 'teen' : 'adult')((now - s.hatchedAt) / DAY);
  const mood = s => s.asleep ? 'sleep' : Math.min(s.hunger, s.fun, s.energy, s.clean) < 25 ? 'sad' : 'happy';
  const NEED = { hunger: 'is hungry', fun: 'is bored', energy: 'is sleepy', clean: 'is a bit grubby' };
  const status = s => { if (s.asleep) return s.name + ' is asleep'; const k = Object.keys(NEED).reduce((a, b) => s[a] <= s[b] ? a : b); return s[k] < 40 ? s.name + ' ' + NEED[k] : s.name + ' is happy'; };

  const api = { gift, decay, act, stage, mood, status, fresh };
  if (typeof module !== 'undefined') module.exports = api; else root.Pet = api;
})(this);
