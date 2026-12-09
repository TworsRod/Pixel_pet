// Fishing, canvas version. Each cast: lock the side, lock the distance, wait for a shadow to bite, tap the bite, then keep the hook inside the green zone to reel it in.
// Bigger shadows are rarer fish and fight harder. Five casts a play; points pay out through Pet.gameDone like the other games.
const FPTS = id => { const w = Life.CATCH[id][1]; return w >= 15 ? 1 : w >= 8 ? 2 : w >= 4 ? 3 : 5; };
const FZONE = { 1: 20, 2: 16, 3: 13, 5: 10 }, FLEN = { 1: 8, 2: 10, 3: 12, 5: 14 }, WTOP = 48, RTOP = 56, RBOT = 148, ORX = 60, ORY = AH - 8;
const fwave = u => { u = ((u % 2) + 2) % 2; return u < 1 ? u : 2 - u; };
function fishSpawn(G, awayX) {
  const id = Life.reel(Math.random), x = Math.random() * AW; if (awayX !== undefined && Math.abs(x - awayX) < 30) return fishSpawn(G, awayX);
  G.fish.push({ id, pts: FPTS(id), x, y: WTOP + 10 + Math.random() * (AH - WTOP - 34), d: Math.random() < .5 ? 1 : -1, sp: 7 + Math.random() * 12, ph: Math.random() * 6, tgt: 0 });
}
function fishInit(G) { G.dur = 1e9; G.cast = 0; G.score = 0; G.n = 0; G.got = []; G.fish = []; G.ring = []; for (let i = 0; i < 7; i++) fishSpawn(G); fishNew(G); }
function fishNew(G) { G.cast++; G.ph = 'aim'; G.sub = 'x'; G.k = 0; G.res = null; G.tg = null; G.slow = 0; }
const fishRing = (G, x, y) => G.ring.push({ x, y, life: .9 });
function fishLose(G, text) { G.ph = 'res'; G.k = 0; G.res = { bad: text }; if (G.tg) { G.fish = G.fish.filter(f => f !== G.tg); fishSpawn(G, G.bx); } G.tg = null; Sfx.play('err'); }
function fishTap(G) {
  if (G.ph === 'aim') {
    if (G.sub === 'x') { G.ax = 12 + (AW - 24) * fwave(G.k * .7); G.sub = 'y'; G.k = 0; Sfx.play('tab'); }
    else { G.ay = ORY - 22 - (ORY - 22 - WTOP - 6) * fwave(G.k * .9); G.bx = ORX; G.by = ORY; G.ph = 'cast'; G.k = 0; Sfx.play('ok'); }
  } else if (G.ph === 'wait') { if (G.k > .6) fishLose(G, G.tg ? 'Too early, it swam off' : 'Nothing there, try a new spot'); }
  else if (G.ph === 'bite') { const f = G.tg; G.ph = 'reel'; G.k = 0; G.r = { m: (RTOP + RBOT) / 2, vy: 0, zc: (RTOP + RBOT) / 2, zt: 100, zh: FZONE[f.pts], p: .3, t: 0, nt: 0, sp: 1.6 + f.pts * .35 }; Sfx.play('pop'); }
  else if (G.ph === 'reel') G.r.vy = -78;
}
function fishStep(c, G, dt) {
  G.k += dt; const t = G.t;
  // pond fish drift about; the one that bites swims to the bobber
  G.fish.forEach(f => {
    if (f === G.tg && G.ph !== 'aim') { const dx = G.bx - f.x, dy = G.by - f.y, d = Math.hypot(dx, dy) || 1, v = G.ph === 'wait' ? 32 : 0; f.d = dx >= 0 ? 1 : -1; if (d > 2) { f.x += dx / d * v * dt; f.y += dy / d * v * dt; } return; }
    f.x += f.d * f.sp * dt; f.y += Math.sin(t * 1.6 + f.ph) * 5 * dt; if (f.x < 6) f.d = 1; if (f.x > AW - 6) f.d = -1; f.y = Math.max(WTOP + 8, Math.min(AH - 22, f.y));
  });
  if (G.ph === 'aim') { /* the sweep is drawn from G.k */ }
  else if (G.ph === 'cast') {
    const u = Math.min(1, G.k / .4); G.bx = ORX + (G.ax - ORX) * u; G.by = ORY + (G.ay - ORY) * u - Math.sin(u * Math.PI) * 18;
    if (u >= 1) { G.ph = 'wait'; G.k = 0; fishRing(G, G.bx, G.by); spark(G, G.bx, G.by, ['#c9ecff', '#fff'], 7); Sfx.play('splash'); }
  } else if (G.ph === 'wait') {
    if (!G.tg) { let best = 17, bf = null; G.fish.forEach(f => { const d = Math.hypot(f.x - G.bx, f.y - G.by); if (d < best) { best = d; bf = f; } }); if (bf) G.tg = bf; }
    if (G.tg && Math.hypot(G.tg.x - G.bx, G.tg.y - G.by) < 3) { G.ph = 'bite'; G.k = 0; Sfx.play('ping'); fishRing(G, G.bx, G.by); }
    else if (!G.tg && G.k > 3) fishLose(G, 'Nothing here, try a new spot');
  } else if (G.ph === 'bite') { if (G.k > 1) fishLose(G, 'It got away'); }
  else if (G.ph === 'reel') {
    const r = G.r; r.t += dt; r.nt -= dt; if (r.nt <= 0) { r.nt = .7 + Math.random() * .8; r.zt = RTOP + r.zh + Math.random() * (RBOT - RTOP - r.zh * 2); }
    r.zc += (r.zt - r.zc) * Math.min(1, dt * r.sp); r.vy += 170 * dt; r.m += r.vy * dt; if (r.m < RTOP) { r.m = RTOP; r.vy = 0; } if (r.m > RBOT) { r.m = RBOT; r.vy = 0; }
    const inz = Math.abs(r.m - r.zc) < r.zh; r.p += (inz ? .3 : -.2) * dt; G.tg.x = G.bx + Math.sin(t * 14) * 2; G.tg.y = G.by + Math.cos(t * 11) * 2;
    if (r.p >= 1) {
      const f = G.tg, rs = Life.shelve(st, f.id, false); st = rs.s; G.score += f.pts; G.n++; G.got.push(f.id); G.res = { id: f.id, pts: f.pts, first: rs.first }; G.ph = 'res'; G.k = 0; G.fish = G.fish.filter(x => x !== f); fishSpawn(G, G.bx); G.tg = null; Sfx.play('fanfare'); spark(G, G.bx, G.by, ['#ffd13f', '#fff', '#c9ecff'], 14); save();
    } else if (r.p <= 0 || r.t > 12) fishLose(G, 'It broke free');
  } else if (G.ph === 'res') { if (G.k > (G.res.bad ? 1.3 : 1.8)) { if (G.cast >= 5) G.over = true; else fishNew(G); } }
  fishDraw(c, G, dt);
}
function ringsAt(c, x, y, r, col) { for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7; px(c, x + Math.cos(a) * r, y + Math.sin(a) * r * .6, 1, 1, col); } }
function shadow(c, f, col) {
  const L = FLEN[f.pts], h = Math.round(L / 4); for (let dy = -h; dy <= h; dy++) { const w = Math.floor(L / 2 * Math.sqrt(1 - (dy / (h + .6)) ** 2)); px(c, f.x - w, f.y + dy, w * 2, 1, col); }
  const tx = f.x - f.d * (L / 2); px(c, f.d > 0 ? tx - 3 : tx, f.y - 2, 3, 1, col); px(c, f.d > 0 ? tx - 3 : tx, f.y + 2, 3, 1, col);
}
function fishDraw(c, G, dt) {
  // bank
  px(c, 0, 17, AW, WTOP - 17, '#6fcf6a'); px(c, 0, WTOP - 4, AW, 4, '#4fbf6a'); for (let x = 4; x < AW; x += 13) { px(c, x, 22 + (x % 5), 2, 5, '#4fbf6a'); px(c, x + 1, 20 + (x % 5), 1, 3, '#7fe08a'); } [[18, 30], [86, 26]].forEach(([x, y]) => { px(c, x, y, 3, 3, '#fff'); px(c, x + 1, y + 1, 1, 1, '#ffd13f'); });
  // water
  for (let i = 0, y = WTOP; y < AH; i++, y += 14) px(c, 0, y, AW, 14, i % 2 ? '#3a7fba' : '#3274ae'); for (let x = 8; x < AW; x += 23) px(c, x + Math.round(Math.sin(G.t + x) * 2), WTOP + 8 + (x * 7) % 90, 5, 1, '#ffffff33');
  [[22, 70], [92, 120], [50, 134]].forEach(([x, y]) => { disc(c, x, y, 4, '#4fbf6a', '#2f8f4a'); px(c, x + 1, y - 1, 3, 2, '#3274ae'); });
  G.fish.forEach(f => shadow(c, f, f === G.tg && G.ph === 'reel' ? '#0f2f52' : '#1f4e7a'));
  // dock and line
  px(c, 44, AH - 8, 32, 8, '#231d33'); px(c, 45, AH - 7, 30, 6, '#9a6a3c'); for (let x = 50; x < 75; x += 8) px(c, x, AH - 7, 1, 6, '#6b4a3a');
  const showB = G.ph === 'cast' || G.ph === 'wait' || G.ph === 'bite' || G.ph === 'reel';
  if (showB) {
    const dip = G.ph === 'bite' && Math.floor(G.t * 14) % 2 ? 2 : G.ph === 'reel' ? Math.floor(G.t * 20) % 2 : 0, bx = G.bx, by = G.by + dip, n = Math.hypot(bx - ORX, by - ORY);
    for (let s = 0; s < n; s += 3) px(c, ORX + (bx - ORX) * s / n, ORY + (by - ORY) * s / n, 1, 1, G.ph === 'reel' ? '#fff' : '#ffffffaa');
    disc(c, bx, by, 3, '#ff6f6f', '#231d33'); px(c, bx - 1, by - 3, 2, 2, '#fff');
    if (G.ph === 'bite') { txt(c, '!', bx, by - 8, '#ffd13f', 'center', 3); txt(c, 'Tap now', AW / 2, AH - 12, '#ffd13f', 'center'); }
  }
  G.ring = G.ring.filter(r => (r.life -= dt) > 0); G.ring.forEach(r => ringsAt(c, r.x, r.y, (.9 - r.life) * 14, '#ffffffbb'));
  if (G.ph === 'wait' && G.tg) ringsAt(c, G.bx, G.by, 5 + Math.floor(G.t * 6) % 4, '#ffffff88');
  // aiming
  if (G.ph === 'aim') {
    if (G.sub === 'x') { G.ax = 12 + (AW - 24) * fwave(G.k * .7); for (let y = WTOP; y < AH - 10; y += 4) px(c, G.ax, y, 1, 2, '#fff'); txt(c, 'Tap to pick the side', AW / 2, AH - 12, '#fff', 'center'); }
    else { G.ay = ORY - 22 - (ORY - 22 - WTOP - 6) * fwave(G.k * .9); for (let y = WTOP; y < AH - 10; y += 4) px(c, G.ax, y, 1, 2, '#ffffff66'); for (let x = G.ax - 14; x <= G.ax + 14; x += 4) px(c, x, G.ay, 2, 1, '#ffd13f'); px(c, G.ax - 1, G.ay - 1, 3, 3, '#ffd13f'); txt(c, 'Tap to pick the distance', AW / 2, AH - 12, '#fff', 'center'); }
  }
  if (G.ph === 'wait' && G.k < 3 && !G.tg) txt(c, 'Waiting for a bite', AW / 2, AH - 12, '#fff', 'center');
  // reel meter
  if (G.ph === 'reel') {
    const r = G.r; px(c, 94, RTOP - 3, 16, RBOT - RTOP + 8, '#231d33'); px(c, 96, RTOP - 1, 12, RBOT - RTOP + 4, '#2a5a8a'); px(c, 96, r.zc - r.zh, 12, r.zh * 2, '#7fe08a'); px(c, 96, r.zc - r.zh, 12, 1, '#fff'); px(c, 96, r.zc + r.zh - 1, 12, 1, '#fff');
    const hk = Math.abs(r.m - r.zc) < r.zh ? '#ffd13f' : '#ff6f6f'; px(c, 93, r.m - 2, 18, 5, '#231d33'); px(c, 94, r.m - 1, 16, 3, hk);
    px(c, 113, RTOP - 3, 6, RBOT - RTOP + 8, '#231d33'); px(c, 114, RBOT + 3 - (RBOT - RTOP + 6) * Math.max(0, Math.min(1, r.p)), 4, (RBOT - RTOP + 6) * Math.max(0, Math.min(1, r.p)), r.p > .6 ? '#7fe08a' : '#ffd13f');
    if (r.t < 2.5) { px(c, 0, WTOP + 2, 90, 14, '#231d33cc'); txt(c, 'Tap to lift the hook', 45, WTOP + 11, '#fff', 'center'); }
  }
  parts(c, G, dt);
  // result card
  if (G.ph === 'res') {
    px(c, 14, 62, 92, 50, '#231d33'); px(c, 16, 64, 88, 46, '#35466b');
    if (G.res.bad) txt(c, G.res.bad, AW / 2, 92, '#ff9f9f', 'center');
    else { const g = IC[G.res.id]; g.forEach((row, j) => [...row].forEach((ch, i) => { if (IP[ch]) px(c, 22 + i * 4, 68 + j * 4, 4, 4, IP[ch]); })); txt(c, Life.CATCH[G.res.id][0], 58, 80, '#fff', 'left'); txt(c, '+' + G.res.pts, 58, 94, '#ffd13f', 'left', 2); if (G.res.first) txt(c, 'New for the museum', AW / 2, 107, '#ff8fb1', 'center'); }
  }
  // top bar
  px(c, 0, 0, AW, 17, '#231d33'); txt(c, 'SCORE', 4, 11, '#c9c2dc'); txt(c, G.score, 32, 14, '#ffd13f', 'left', 2); txt(c, 'CAST', 70, 11, '#c9c2dc'); for (let i = 0; i < 5; i++) px(c, 90 + i * 5, 5, 4, 7, i < G.cast - (G.ph === 'aim' || G.ph === 'cast' || G.ph === 'wait' || G.ph === 'bite' || G.ph === 'reel' ? 1 : 0) ? '#5d5370' : i === G.cast - 1 ? '#ffd13f' : '#9fb7d8');
}
