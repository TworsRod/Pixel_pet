// Canvas mini-games: Bubble pop, Treat catch and Fishing (fishing.js). 120x160 pixel canvas scaled up crisp. Score pays out through Pet.gameDone like every other game.
const AW = 120, AH = 160;
let arc = null;
const arcStop = () => { if (arc) { cancelAnimationFrame(arc.raf); arc = null; } };
const px = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
function disc(c, cx, cy, r, fill, line, shine) {
  for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); px(c, cx - w, cy + y, w * 2 + 1, 1, line); }
  r -= 1; for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); px(c, cx - w, cy + y, w * 2 + 1, 1, fill); }
  if (shine) { px(c, cx - r + 2, cy - r + 2, 2, 2, '#fff'); px(c, cx - r + 4, cy - r + 2, 1, 1, '#fff'); }
}
function sky(c, t, a, b) { // banded pixel sky with drifting clouds
  const bands = 8; for (let i = 0; i < bands; i++) px(c, 0, i * AH / bands, AW, AH / bands + 1, i % 2 ? a : b);
  [[10, 30, 0.7], [70, 60, 0.5], [40, 100, 0.4]].forEach(([x, y, s], i) => { const cx = (x + t * 4 * s) % (AW + 40) - 20; px(c, cx, y, 18, 4, '#ffffff22'); px(c, cx + 4, y - 3, 10, 3, '#ffffff22'); });
}
// 3x5 pixel font drawn with fillRect, so digits and letters are always whole pixels (a scaled web font lost pixels and cut numbers off).
const GL = { A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', Q: '010101101111011', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010', Z: '111001010100111', 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001001001001', 8: '111101111101111', 9: '111101111001111', '+': '000010111010000', '-': '000000111000000', '!': '010010010000010', '.': '000000000000010', ',': '000000000010100', '?': '110001010000010', ':': '000010000010000', '/': '001001010100100', ' ': '000000000000000' };
const tw = (s, sc) => String(s).length * 4 * sc - sc;
function txt(c, s, x, y, col, al, sc) { // y is the bottom of the letters; a 1px ink outline keeps it readable on any background
  sc = sc || 1; s = String(s).toUpperCase(); let x0 = al === 'center' ? x - tw(s, sc) / 2 : al === 'right' ? x - tw(s, sc) : x; x0 = Math.round(x0); y = Math.round(y) - 5 * sc;
  const put = (ox, oy, cl) => { for (let n = 0; n < s.length; n++) { const g = GL[s[n]] || GL['?']; for (let i = 0; i < 15; i++) if (g[i] === '1') px(c, x0 + n * 4 * sc + (i % 3) * sc + ox, y + Math.floor(i / 3) * sc + oy, sc, sc, cl); } };
  [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]].forEach(([a, b]) => put(a, b, '#231d33')); put(0, 0, col || '#fff');
}
function hud(c, G, left, extra) {
  px(c, 0, 0, AW, 17, '#231d33'); txt(c, 'SCORE', 4, 11, '#c9c2dc'); txt(c, G.score, 32, 14, '#ffd13f', 'left', 2); if (extra) txt(c, extra, 4, 29, '#ffd13f');
  px(c, 80, 5, 36, 7, '#5d5370'); px(c, 81, 6, Math.max(0, 34 * left), 5, left < .25 ? '#ff6f6f' : '#7fe08a');
}
function spark(G, x, y, cols, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 20 + Math.random() * 40; G.pt.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 10, life: .45, col: cols[i % cols.length] }); } }
function parts(c, G, dt) { G.pt = G.pt.filter(p => (p.life -= dt) > 0); G.pt.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 80 * dt; px(c, p.x, p.y, 2, 2, p.col); }); }
function floaty(c, G, dt) { G.fl = G.fl.filter(f => (f.life -= dt) > 0); G.fl.forEach(f => { f.y -= 18 * dt; txt(c, f.s, f.x, f.y, f.col, 'center'); }); }
const BUB = { n: ['#bfe9ff', '#4aa3df'], g: ['#ffe27a', '#d9a21b'], b: ['#6a5a8a', '#231d33'], i: ['#f2fbff', '#7fb8e8'], s: ['#ffc2e6', '#d45aa5'] };
const TREATS = [['..g.....', '.gg.....', 'rrrrrr..', 'rrwrrrr.', 'rrrrrrr.', 'rrrrrrr.', '.rrrrr..', '..r.r...'], ['...pp...', '..pwpp..', '.pppppp.', 'pppppppp', '.oyoyoy.', '.oyoyoy.', '..oyoyo.', '........'], ['..oooo..', '.oyooyo.', 'oooyooyo', 'oyooooyo', 'ooyooyoo', 'oooyoooo', '.oooooo.', '..oooo..']];
const TPAL = { r: '#e8505b', g: '#4fbf6a', w: '#ffd6d9', p: '#ff8fb1', o: '#e0a25e', y: '#7a4a28' };
// sprites get a 1px outline so they never melt into the sky: good food has an ink outline, bombs a red one
const sprite8 = (c, m, x, y, pal, line) => { if (line) m.forEach((r, j) => [...r].forEach((ch, i) => { if (pal[ch]) [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([a, b]) => px(c, x + i + a, y + j + b, 1, 1, line)); })); m.forEach((r, j) => [...r].forEach((ch, i) => { if (pal[ch]) px(c, x + i, y + j, 1, 1, pal[ch]); })); };
const ROCK = ['......y.', '.....k..', '..kkkk..', '.kkgkkk.', 'kkgkkkkk', 'kkkkkkkk', '.kkkkkk.', '..kkkk..'], RPAL = { k: '#3a2f55', g: '#9a8fc0', y: '#ffd13f' };
let petImg = null;
function loadPet() {
  petImg = null; const l = look(st, Pet.stage(st, Date.now())), svg = Sprites.render(l.sp, 'happy', 1, st.wear, l.form).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="136" height="136" ');
  const im = new Image(); im.onload = () => { petImg = im; }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
function arcStart(kind) {
  arcStop(); game = { kind, cv: true, score: 0, bubbles: [], items: [], pt: [], fl: [], t: 0, spawn: 0, combo: 0, lastPop: -9, shake: 0, lives: 3, px: AW / 2, tx: AW / 2, hit: 0, slow: 0, rg: [], dur: kind === 'pop' ? 20 : 30 };
  if (kind === 'catch') loadPet(); if (kind === 'fish') fishInit(game);
  draw(); // arcMount runs from draw
  const gc = document.getElementById('gc'); if (gc) gc.scrollIntoView({ block: 'center' }); // keep the whole game clear of the tab bar
}
function arcMount() {
  const cv = document.getElementById('gc'); if (!cv || !game || !game.cv) return; arcStop(); const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; const G = game;
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * AW, (e.clientY - r.top) / r.height * AH]; };
  cv.style.touchAction = 'none';
  cv.addEventListener('pointerdown', e => { const [x, y] = pos(e); if (G.kind === 'pop') popTap(G, x, y); else if (G.kind === 'fish') fishTap(G); else G.tx = x; });
  cv.addEventListener('pointermove', e => { if (G.kind === 'catch' && (e.buttons || e.pointerType === 'touch')) G.tx = pos(e)[0]; });
  let last = performance.now(); arc = { raf: 0 };
  const step = ts => {
    if (game !== G) return; const dt = Math.min(.05, (ts - last) / 1000); last = ts; G.t += dt;
    if (G.kind === 'pop') popStep(c, G, dt); else if (G.kind === 'fish') fishStep(c, G, dt); else catchStep(c, G, dt);
    if (G.over || G.t >= G.dur || (G.kind === 'catch' && G.lives <= 0)) { arc = null; Sfx.play('fanfare'); endGame(); return; }
    arc.raf = requestAnimationFrame(step);
  };
  arc.raf = requestAnimationFrame(step);
}
// ---- Bubble pop
function popTap(G, x, y) {
  for (let i = G.bubbles.length - 1; i >= 0; i--) {
    const b = G.bubbles[i]; if (Math.hypot(b.x - x, b.y - y) > b.r + 6) continue; G.bubbles.splice(i, 1); G.rg.push({ x: b.x, y: b.y, r: b.r, life: .25 });
    if (b.k === 'b') { G.score = Math.max(0, G.score - 3); G.shake = .25; G.combo = 0; G.fl.push({ x: b.x, y: b.y, s: '-3', col: '#ff6f6f', life: .7 }); spark(G, b.x, b.y, ['#6a5a8a', '#231d33'], 8); Sfx.play('err'); return; }
    G.combo = G.t - G.lastPop < .9 ? G.combo + 1 : 1; G.lastPop = G.t; const m = 1 + Math.min(2, Math.floor((G.combo - 1) / 4)); let pts = ({ g: 5, i: 2, s: 2 }[b.k] || 1) * m;
    if (b.k === 'g') G.dur = Math.min(34, G.dur + 2);
    if (b.k === 'i') { G.dur = Math.min(34, G.dur + 3); G.slow = 2.5; G.fl.push({ x: b.x, y: b.y + 8, s: '+3S', col: '#bfe9ff', life: .8 }); }
    if (b.k === 's') { const near = G.bubbles.filter(o => o.k !== 'b' && Math.hypot(o.x - b.x, o.y - b.y) < 32); near.forEach(o => { pts += m; spark(G, o.x, o.y, [BUB[o.k][0], '#fff'], 5); G.rg.push({ x: o.x, y: o.y, r: o.r, life: .25 }); }); G.bubbles = G.bubbles.filter(o => near.indexOf(o) < 0); G.rg.push({ x: b.x, y: b.y, r: 30, life: .35 }); }
    G.score += pts; G.fl.push({ x: b.x, y: b.y - 4, s: '+' + pts, col: b.k === 'g' ? '#ffd13f' : '#fff', life: .7 }); spark(G, b.x, b.y, [BUB[b.k][0], '#fff', BUB[b.k][1]], 9); Sfx.play('pop'); return;
  }
}
function popStep(c, G, dt) {
  G.spawn -= dt; if (G.spawn <= 0) { G.spawn = Math.max(.25, .6 - G.t * .015); const r = Math.random(), sp = Math.min(.22, .12 + G.t * .004), k = r < .07 ? 'g' : r < .11 ? 'i' : r < .15 ? 's' : r < .15 + sp ? 'b' : 'n'; G.bubbles.push({ k, x: 12 + Math.random() * (AW - 24), y: AH + 14, r: k === 'g' ? 7 : 7 + Math.floor(Math.random() * 5), vy: 22 + Math.random() * 26 + G.t, ph: Math.random() * 6 }); }
  G.slow = Math.max(0, G.slow - dt); const mv = G.slow > 0 ? .4 : 1;
  G.bubbles.forEach(b => { b.y -= b.vy * dt * mv; b.x += Math.sin(G.t * 2 + b.ph) * 8 * dt * mv; }); G.bubbles = G.bubbles.filter(b => b.y > -16);
  G.shake = Math.max(0, G.shake - dt); const sx = G.shake ? (Math.random() - .5) * 4 : 0;
  c.save(); c.translate(sx, 0); sky(c, G.t, G.slow > 0 ? '#3a6a9a' : '#2b4a7a', G.slow > 0 ? '#4a7aaa' : '#34588c');
  px(c, 0, AH - 6, AW, 6, '#4aa3df55');
  G.bubbles.forEach(b => { const [f, l] = BUB[b.k]; disc(c, b.x, b.y, b.r, f, l, b.k !== 'b'); if (b.k === 'b') { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; px(c, b.x + Math.cos(a) * (b.r + 2) - 1, b.y + Math.sin(a) * (b.r + 2) - 1, 2, 2, '#231d33'); } px(c, b.x - 3, b.y - 2, 2, 2, '#ff6f6f'); px(c, b.x + 1, b.y - 2, 2, 2, '#ff6f6f'); px(c, b.x - 2, b.y + 2, 4, 1, '#231d33'); }
    if (b.k === 'i') { px(c, b.x - 3, b.y, 7, 1, l); px(c, b.x, b.y - 3, 1, 7, l); }
    if (b.k === 's') { px(c, b.x - 1, b.y - 3, 3, 7, '#ffd13f'); px(c, b.x - 3, b.y - 1, 7, 3, '#ffd13f'); } });
  G.rg = G.rg.filter(o => (o.life -= dt) > 0); G.rg.forEach(o => { const rr = o.r + (.35 - o.life) * 40; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; px(c, o.x + Math.cos(a) * rr, o.y + Math.sin(a) * rr, 1, 1, '#ffffffcc'); } });
  parts(c, G, dt); floaty(c, G, dt); c.restore();
  const live = G.t - G.lastPop < .9 && G.combo > 1;
  hud(c, G, Math.max(0, 1 - G.t / G.dur), live ? 'combo x' + (1 + Math.min(2, Math.floor((G.combo - 1) / 4))) : '');
  if (live) { px(c, 4, 31, 36, 3, '#5d5370'); px(c, 4, 31, 36 * (1 - (G.t - G.lastPop) / .9), 3, '#ffd13f'); }
  if (G.t < 4) { px(c, 0, AH - 38, AW, 32, '#231d33cc'); txt(c, 'Tap the bubbles', AW / 2, AH - 30, '#fff', 'center'); txt(c, 'Gold +5 and time', AW / 2, AH - 22, '#ffd13f', 'center'); txt(c, 'Ice slows, star pops friends', AW / 2, AH - 14, '#bfe9ff', 'center'); txt(c, 'Dodge the spiky ones', AW / 2, AH - 8, '#ff9f9f', 'center'); }
}
// ---- Treat catch
function catchStep(c, G, dt) {
  G.spawn -= dt; if (G.spawn <= 0) { G.spawn = Math.max(.38, .85 - G.t * .015); const r = Math.random(), k = r < .08 ? 'g' : r < .28 ? 'r' : 't'; G.items.push({ k, x: 10 + Math.random() * (AW - 20), y: -8, vy: 38 + G.t * 1.6 + Math.random() * 14, v: Math.floor(Math.random() * 3) }); }
  G.px += (G.tx - G.px) * Math.min(1, dt * 14); G.px = Math.max(14, Math.min(AW - 14, G.px)); const py = AH - 38; G.hit = Math.max(0, G.hit - dt);
  G.items.forEach(i => { i.y += i.vy * dt; }); const keep = [];
  G.items.forEach(i => {
    if (i.y + 8 >= py + 2 && i.y <= py + 22 && Math.abs(i.x - G.px) < 15) {
      if (i.k === 'r') { G.lives--; G.hit = .5; G.fl.push({ x: i.x, y: py - 4, s: 'OUCH', col: '#ff6f6f', life: .7 }); spark(G, i.x, py, ['#8a8aa0', '#231d33'], 8); Sfx.play('err'); }
      else { const p = i.k === 'g' ? 3 : 1; G.score += p; G.fl.push({ x: i.x, y: py - 4, s: '+' + p, col: i.k === 'g' ? '#ffd13f' : '#fff', life: .7 }); spark(G, i.x, py, ['#ffd13f', '#fff', '#ff8fb1'], 7); Sfx.play('pop'); }
    } else if (i.y < AH) keep.push(i);
  }); G.items = keep;
  sky(c, G.t, '#7ec8e8', '#9ad7f0'); px(c, 0, AH - 16, AW, 16, '#6fcf6a'); px(c, 0, AH - 16, AW, 2, '#4fbf6a'); for (let x = 3; x < AW; x += 11) px(c, x, AH - 12 + (x % 3) * 2, 2, 2, '#4fbf6a');
  G.items.forEach(i => { if (i.k === 'r') { const f = Math.floor(G.t * 8) % 2; sprite8(c, ROCK, i.x - 4, i.y, RPAL, f ? '#ff6f6f' : '#ffffff'); } else { sprite8(c, TREATS[i.v], i.x - 4, i.y, TPAL, '#231d33'); if (i.k === 'g') { px(c, i.x - 6, i.y + 3, 2, 2, '#ffd13f'); px(c, i.x + 5, i.y + 1, 2, 2, '#ffd13f'); px(c, i.x, i.y - 3, 2, 2, '#fff'); } } });
  const bob = Math.abs(Math.sin(G.t * 10)) * (Math.abs(G.tx - G.px) > 2 ? 2 : 0);
  if (petImg) { c.save(); try { c.filter = filt(st.dye, st.finish) || 'none'; } catch (e) {} if (G.hit && Math.floor(G.t * 20) % 2) c.globalAlpha = .4; c.drawImage(petImg, Math.round(G.px - 17), Math.round(py - 2 - bob), 34, 34); c.restore(); }
  px(c, G.px - 9, AH - 14, 18, 3, '#00000022');
  parts(c, G, dt); floaty(c, G, dt);
  hud(c, G, Math.max(0, 1 - G.t / G.dur)); for (let i = 0; i < 3; i++) sprite8(c, ['.rr..rr.', 'rrrrrrrr', 'rrrrrrrr', '.rrrrrr.', '..rrrr..', '...rr...', '........', '........'], 4 + i * 10, 19, i < G.lives ? { r: '#ff6f8f' } : { r: '#5d5370' }, '#231d33');
  if (G.t < 3) { px(c, 0, 20, AW, 20, '#231d33cc'); txt(c, 'Drag to move', AW / 2, 28, '#fff', 'center'); txt(c, 'Catch food, dodge bombs', AW / 2, 37, '#ff9f9f', 'center'); }
}
