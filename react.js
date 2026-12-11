// Pet reactions: egg hatching, care-button reactions, sleeping scene, mood check-in response (breathing), swipe trick lessons.
let hatching = 0, popIn = 0, fxK = '', train = null, breathing = null, btimer = 0;
// ---- floating pixel particles over the room (food, bubbles, hearts, stars)
const FX = { star: ['star', 'up', [18, 34, 50, 66, 82]], love: ['heart', 'up', [26, 42, 58, 74, 50]] };
const TFX = { dance: 'play', jump: 'play', flip: 'play', sing: 'play', spin: 'play', zoom: 'play', kiss: 'love', wiggle: 'play' };
const fxHtml = () => { const f = FX[fxK === 'play' ? 'star' : fxK]; return (f ? `<div class="fxl ${f[1]}">${f[2].map((x, i) => `<i style="--x:${x}%;--d:${(i * .13).toFixed(2)}s">${ic(f[0])}</i>`).join('')}</div>` : '') + cfxHtml(); };
// Tap the pet: a species noise, a hop, and one small surprise on the 20th tap of the day.
const BOOP = { Dogs: ['Woof!', 'Boof!', 'Wags happily'], Cats: ['Mrrp!', 'Purrrr...', 'Blinks slowly'], Birds: ['Tweet!', 'Chirp chirp!', 'Fluffs up'], Cows: ['Moo!', 'Mooooo...', 'Swishes tail'] };
function boop() {
  if (!st || !st.hatchedAt || st.trip || st.asleep || tab !== 'pet') return;
  const day = Pet.dayKey(Date.now()), g = Object.entries(Sprites.groups()).find(([, ids]) => ids.indexOf(LEGACY[st.species] || st.species) >= 0), set = BOOP[g ? g[0] : 'Dogs'];
  st.boop = st.boop && st.boop.day === day ? { day, n: st.boop.n + 1 } : { day, n: 1 };
  if (st.boop.n === 20) { st.coins = (st.coins || 0) + 5; msg = esc(st.name) + ' found a shiny coin! +5 coins'; react('hop', 'star'); Sfx.play('fanfare'); }
  else { msg = esc(st.name) + ': ' + set[st.boop.n % set.length]; react('hop', st.boop.n % 5 === 0 ? 'love' : ''); Sfx.play('pop'); }
  kick = 1; draw(); later(save);
}
function react(anim, fx) { showT = anim; fxK = fx || ''; const k = fxK; if (k) setTimeout(() => { if (fxK === k) fxK = ''; }, 2200); }

// ---- care moments: little pixel-art foods, toys and soap bubbles (all original), drawn as merged paths like the sprites
const INK = '#231d33', APAL = { w: '#fff6e0', r: '#e8473f', D: '#a82a2a', p: '#ff8fb0', t: '#e0a85a', d: '#a8742f', b: '#5aa9e6', g: '#4fbf6a', y: '#ffd23f', v: '#8f6fe8', V: '#5f45b8', c: '#bfeaff', s: '#7fc4e8' };
const ART = {
  bone: ['.ww...ww.', 'wwwwwwwww', '.ww...ww.'], sausage: ['.rrrrrr.', 'rrpprrrr', 'rrrrrrrr', '.rrrrrr.'], biscuit: ['.tttt.', 'tttttt', 'ttdttt', 'tttttt', 'ttttdt', '.tttt.'],
  fish: ['...bbb....', '.bbbbbbb.b', 'bwbbbbbbbb', '.bbbbbbb.b', '...bbb....'], milk: ['.wwwwww.', '.wwwwww.', 'bbbbbbbb', '.bbbbbb.'], treat: ['.pp.pp.', 'ppppppp', 'ppppppp', '.ppppp.', '..ppp..', '...p...'],
  seed: ['..t..', '.ttt.', '.tdt.', '.ttt.', '..t..'], berry: ['..gg..', '.gg...', '.rrrr.', 'rrrrrr', 'rrwrrr', '.rrrr.'], cracker: ['tttttt', 'tdttdt', 'tttttt', 'tdttdt', 'tttttt'],
  ball: ['.rrrr.', 'rrwrrr', 'rwrrrr', 'rrrrrr', 'rrrrDr', '.rrrr.'], yarn: ['.vvvv.', 'vvwvvv', 'vwvvvv', 'vvvvvv', 'vvvvVv', '.vvvv.'], bell: ['.yyyy.', 'ywyyyy', 'yyyyyy', 'yyyydy', '.yyyy.', '..dd..'],
  bub: ['.cc.', 'cwcc', 'cccc', '.cc.'], spark: ['..y..', '..y..', 'yywyy', '..y..', '..y..'], crumb: ['tt', 'td']
};
const artCache = {};
function art(k, line) {
  const ck = k + (line || ''); if (artCache[ck]) return artCache[ck];
  const g = ART[k], H = g.length, W = g[0].length, at = (x, y) => { const c = (g[y] || '')[x]; return c && c !== '.' ? APAL[c] : null; }, by = {};
  const add = (c, x, y) => { const r = by[c] || (by[c] = []), l = r[r.length - 1]; if (l && l[1] === y && l[0] + l[2] === x) l[2]++; else r.push([x, y, 1]); };
  for (let y = -1; y <= H; y++) for (let x = -1; x <= W; x++) { const c = at(x, y); if (c) add(c, x + 1, y + 1); else if (line !== 0 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => at(x + a, y + b))) add(line || INK, x + 1, y + 1); }
  return artCache[ck] = `<svg viewBox="0 0 ${W + 2} ${H + 2}" shape-rendering="crispEdges" aria-hidden="true">${Object.keys(by).map(c => `<path fill="${c}" d="${by[c].map(r => `M${r[0]} ${r[1]}h${r[2]}v1h-${r[2]}z`).join('')}"/>`).join('')}</svg>`;
}
const FOODS = { Dogs: ['bone', 'sausage', 'biscuit'], Cats: ['fish', 'milk', 'treat'], Birds: ['seed', 'berry', 'cracker'], Cows: ['berry', 'biscuit', 'seed'] }, TOYS = { Dogs: 'ball', Cats: 'yarn', Birds: 'bell', Cows: 'bell' };
const PLAYMSG = { Dogs: ' chases the ball', Cats: ' pounces on the yarn', Birds: ' flutters round the bell', Cows: ' rings the cowbell' }, PLAYPOSE = { Dogs: 'zoom', Cats: 'jump', Birds: 'hop', Cows: 'jump' };
let kindCache = null;
const kindOf = sp => { if (!kindCache) kindCache = Sprites.groups(); const id = LEGACY[sp] || sp; return ['Dogs', 'Cats', 'Birds', 'Cows'].find(g => kindCache[g].indexOf(id) >= 0) || 'Dogs'; };
const favIdx = p => [...(p.name + p.species)].reduce((a, c) => a + c.charCodeAt(0), 0) % 3;
let cfx = null, popped = {}, barUp = null, combo = { day: '', t: 0, done: {} };
const SUDX = [34, 46, 58, 40, 52, 64, 30, 62], SUDY = [48, 42, 48, 58, 56, 58, 66, 66];
const sparkles = (n, d0) => Array.from({ length: n }, (_, i) => `<i class="spx" style="--x:${22 + (i * 53) % 58}%;--y:${26 + (i * 37) % 44}%;--d:${(d0 + i * .12).toFixed(2)}s">${art('spark', 0)}</i>`).join('');
function cfxHtml() {
  const c = cfx; if (!c) return '';
  const glow = c.glow ? `<div class="cfx glow">${sparkles(7, 0)}</div>` : '';
  if (c.a === 'feed') return `<div class="cfx feed"><i class="food">${art(c.k)}</i>${[0, 1, 2, 3].map(i => `<i class="cr" style="--dx:${[-22, -8, 10, 24][i]}px;--dy:${[10, 22, 18, 8][i]}px;--d:${(.5 + i * .04).toFixed(2)}s">${art('crumb', 0)}</i>`).join('')}${c.fav ? `<div class="cfx fav">${[28, 44, 58, 72].map((x, i) => `<i class="hv" style="--x:${x}%;--d:${(.7 + i * .12).toFixed(2)}s">${ic('heart')}</i>`).join('')}${sparkles(4, .6)}</div>` : ''}</div>${glow}`;
  if (c.a === 'play') return `<div class="cfx play"><i class="toy">${art(c.k)}</i>${sparkles(3, 1.1)}</div>${glow}`;
  if (c.a === 'wash') return `<div class="cfx suds">${SUDX.map((x, i) => `<i class="sd${popped[i] ? ' pp' : ''}" data-sd="${i}" style="--x:${x}%;--y:${SUDY[i]}%;--d:${(i * .08).toFixed(2)}s;--w:${i % 3 === 0 ? 15 : 11}%">${art('bub', '#7fc4e8')}</i>`).join('')}</div>${glow}`;
  return glow;
}
// pop the soap bubbles by tapping or dragging across them
function popAt(e) {
  if (!cfx || cfx.a !== 'wash') return; if (e.type === 'pointermove' && e.pointerType === 'mouse' && !e.buttons) return;
  const el = document.elementFromPoint(e.clientX, e.clientY), b = el && el.closest && el.closest('.sd'); if (!b || popped[b.dataset.sd]) return;
  popped[b.dataset.sd] = 1; b.classList.add('pp'); Sfx.play('bubble');
  if (Object.keys(popped).length >= SUDX.length && !cfx.done) { cfx.done = 1; msg = esc(st.name) + ' is squeaky clean. Every bubble popped!'; Sfx.play('sparkle'); draw(); }
}
$.addEventListener('pointerdown', popAt); $.addEventListener('pointermove', popAt);
$.addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('.btns button:not(.off)') && navigator.vibrate && prefs.buzz) { try { navigator.vibrate(8); } catch (x) {} } }, { passive: true });
const BARFOR = { feed: 'hunger', play: 'fun', wash: 'clean', sleep: 'energy' };
// What each care button does. Feed drops a food, Play rolls a toy, Wash covers the pet in bubbles you can pop.
function careReact(a, was) {
  const k = kindOf(st.species), baby = Pet.stage(st, Date.now()) === 'baby', out = [], now = Date.now(), c = cfx = { a, k: '' }; popped = {};
  const kk = BARFOR[a]; if (kk && was) { const g = Math.round(st[kk] - was[kk]); if (g > 0) barUp = { k: kk, g }; setTimeout(() => { if (barUp && barUp.k === kk) barUp = null; }, 1800); }
  setTimeout(() => { if (cfx === c) { cfx = null; if (tab === 'pet') draw(true); } }, a === 'wash' ? 4300 : 3000);
  if (a === 'feed') {
    const i = Math.floor(Math.random() * 3); c.k = FOODS[k][i]; c.fav = i === favIdx(st);
    if (was && was.hunger < 25) { react('eat', 'love'); out.push(esc(st.name) + ' gobbles it down'); } else react('eat', c.fav ? 'love' : '');
    Sfx.play('munch'); if (c.fav) { out.push(esc(st.name) + ' loves the ' + c.k + ', their favourite'); setTimeout(() => Sfx.play('sparkle'), 350); }
  } else if (a === 'wash') {
    react('shake', ''); Sfx.play('splash'); if (was && was.clean < 25) out.push(esc(st.name) + ' was so muddy');
    setTimeout(() => { if (cfx === c && tab === 'pet') { react('shake', 'love'); kick = 1; Sfx.play('splash'); draw(true); } }, 2600);
  } else if (a === 'play') {
    c.k = TOYS[k]; const t = st.tricks || []; Sfx.play('boing');
    if (was && was.energy < 35) { react('sit', ''); out.push(esc(st.name) + ' plays sleepily'); }
    else if (baby) { react('hop', 'star'); out.push(esc(st.name) + ' bats the ' + c.k + ' about'); }
    else if (t.length) { const x = t[Math.floor(Math.random() * t.length)]; react(x, TFX[x] || 'star'); out.push(esc(st.name) + TMSG[x]); }
    else { react(PLAYPOSE[k], 'star'); out.push(esc(st.name) + PLAYMSG[k]); }
  } else if (a === 'sleep') { if (st.asleep) { react('sink'); Sfx.play('yawn'); } else { react('stretch'); Sfx.play('wake'); } cfx = null; }
  // a little glow for looking after all three needs within 20 minutes (once a day, no coins)
  if (a === 'feed' || a === 'play' || a === 'wash') {
    const day = Pet.dayKey(now); if (now - combo.t > 12e5) combo.done = {}; combo.t = now; combo.done[a] = 1;
    if (combo.done.feed && combo.done.play && combo.done.wash && combo.day !== day) { combo.day = day; c.glow = 1; out.push('Perfect care! ' + esc(st.name) + ' is glowing'); jot('Fed, played and washed ' + st.name + ' in one go'); setTimeout(() => Sfx.play('fanfare'), 500); }
  }
  return out.length ? ' ' + out.map(x => x + '!').join(' ') : '';
}
// ---- sleeping: dim room, tucked-in blanket, rising z's and a snore bubble
const sleepFx = () => `<div class="nightdim"></div><svg class="blanket" viewBox="0 0 28 9" shape-rendering="crispEdges" aria-hidden="true"><path d="M0 2h28v5h-2v2h-4V7h-4v2h-4V7h-4v2H6V7H2v2H0Z" fill="#7456cf" stroke="#231d33" stroke-width="1"/><path d="M1 3h26" stroke="#a58df0"/><g fill="#d8cdfa"><rect x="5" y="4" width="2" height="2"/><rect x="13" y="4" width="2" height="2"/><rect x="21" y="4" width="2" height="2"/></g></svg><i class="snore"></i><b class="zz" style="--o:0;--s:18px;animation-delay:0s">z</b><b class="zz" style="--o:1;--s:24px;animation-delay:1s">z</b><b class="zz" style="--o:2;--s:30px;animation-delay:2s">Z</b>`;
// ---- egg: cracks grow with every tap, then the shell bursts
const CRK = ['M62 18L56 32L64 44', 'L56 56L66 66L58 78', 'M56 56L40 62L34 76M66 66L82 70', 'M58 78L70 92L62 106M40 62L30 54M82 70L94 80L90 96'];
const cracks = n => n ? `<svg class="cr" viewBox="0 0 120 140" shape-rendering="crispEdges" aria-hidden="true"><path d="${CRK.slice(0, n).join('')}" fill="none" stroke="#10302a" stroke-width="5"/>${n > 2 ? `<path d="${CRK.slice(0, n).join('')}" fill="none" stroke="#ffe27a" stroke-width="2"/>` : ''}</svg>` : '';
const EHINT = ['Tap the egg to help it hatch', 'Tap tap! Something is moving...', 'A tiny crack!', 'It is wiggling hard...', 'Almost there, one more!'];
const sparks = n => n ? `<div class="spk">${Array.from({ length: 7 }, (_, i) => `<i style="--a:${i * 51 + n * 13}deg"></i>`).join('')}</div>` : '';
const eggView = () => `<h1>${esc(st.name)}'s egg</h1><div class="lcd"><div class="egg w${taps}" data-a="tap" role="button" tabindex="0" aria-label="Tap the egg">${egg(Sprites.main(LEGACY[st.species] || st.species))}${cracks(Math.min(taps, 4))}${sparks(taps)}</div></div><p class="say">${EHINT[Math.min(taps, 4)]}${taps ? ' ' + taps + '/5' : ''}</p>`;
const hatchView = () => `<h1>${esc(st.name)}'s egg</h1><div class="lcd hatch"><div class="egg hx">${egg(Sprites.main(LEGACY[st.species] || st.species))}${cracks(4)}</div><div class="flash"></div>${Array.from({ length: 10 }, (_, i) => `<i class="sh" style="--dx:${Math.round(Math.cos(i * .63) * 120)}px;--dy:${Math.round(Math.sin(i * .63) * 80 - 40)}px"></i>`).join('')}<div class="baby"><div class="pet happy">${sprite(st.species, '', 'happy')}</div></div></div><p class="say">Here it comes!</p>`;
function eggTap() {
  if (hatching) return; taps++; Sfx.play(taps >= 5 ? 'hatch' : 'crack');
  if (taps < 5) { draw(); return; }
  hatching = 1; draw();
  setTimeout(() => { hatching = 0; taps = 0; st.hatchedAt = Date.now(); st.t = Date.now(); msg = 'It hatched!'; popIn = 1; jot('Hatched today. Hello, ' + st.name + '!'); save(); queueSync(); draw(); setTimeout(() => { popIn = 0; }, 1500); }, 1800);
}
// ---- mood check-in: the pet answers, and a rough day gets a breathing minute worth a few coins
const MOODANIM = { great: ['dance', 'play'], good: ['wave', 'love'], okay: ['sit', 'love'], low: ['hug', 'love'], rough: ['hug', 'love'] };
const hardDay = () => { const m = todayMood(); return m === 'low' || m === 'rough'; };
const moodLine = () => { const y = (st.moods || {})[Pet.dayKey(Date.now() - 864e5)], t = todayMood(); return t ? (hardDay() ? st.name + ' is staying close to you today.' : '') : (y === 'low' || y === 'rough' ? 'Yesterday sounded hard. How are you today?' : ''); };
function moodReact(m) { const a = MOODANIM[m]; if (a) react(a[0], a[1]); try { window.scrollTo(0, 0); } catch (e) {} }
const moodExtra = () => hardDay() ? `<p class="say" style="margin:8px 0 0">${(st.breath || '') === Pet.dayKey(Date.now()) ? 'You already took a breath with ' + esc(st.name) + ' today.' : 'Want a minute to breathe together? It earns 5 coins.'}</p>${(st.breath || '') === Pet.dayKey(Date.now()) ? '' : '<button class="big small" data-a="breathe">Breathe with ' + esc(st.name) + '</button>'}` : '';
const breatheView = () => { const n = Date.now(); return `<div class="breathe"><h1>Breathe</h1><div class="orb"><div class="pet happy">${sprite(st.species, '', 'happy')}</div></div><p class="say" id="bt">Breathe in...</p><div class="xp"><i id="bp" style="width:0%"></i></div><button class="link" data-a="breathequit">Stop</button></div>`; };
function breatheStart() { breathing = { t0: Date.now() }; draw(); clearInterval(btimer); btimer = setInterval(() => { if (!breathing) { clearInterval(btimer); return; } const s = (Date.now() - breathing.t0) / 1000, T = document.getElementById('bt'), P = document.getElementById('bp'); if (s >= 32) { breatheEnd(true); return; } if (T) T.textContent = s % 8 < 4 ? 'Breathe in...' : 'Breathe out...'; if (P) P.style.width = Math.round(s / 32 * 100) + '%'; }, 250); }
function breatheEnd(ok) { clearInterval(btimer); breathing = null; if (ok) { st = Object.assign({}, st, Pet.grantCoins(st, 5), { breath: Pet.dayKey(Date.now()) }); msg = 'Lovely. ' + st.name + ' feels calmer too. +5 coins'; jot('Took a minute to breathe with ' + st.name); react('hug', 'love'); Sfx.play('fanfare'); save(); queueSync(); } draw(); }
// ---- tricks: swipe the pattern to practise. One lesson a day, a wrong swipe starts the pattern again.
const ARW = ['...#...', '..###..', '.#####.', '#######', '..###..', '..###..', '..###..'];
const arrow = d => { const g = ARW.map(r => [...r]), rot = { U: 0, R: 1, D: 2, L: 3 }[d]; let m = g; for (let k = 0; k < rot; k++) m = m[0].map((_, x) => m.map(r => r[x]).reverse()); return `<svg class="aw" viewBox="0 0 7 7" shape-rendering="crispEdges" aria-label="${{ U: 'up', D: 'down', L: 'left', R: 'right' }[d]}">${m.map((r, y) => r.map((c, x) => c === '#' ? `<rect x="${x}" y="${y}" width="1" height="1"/>` : '').join('')).join('')}</svg>`; };
function trainView() {
  const T = train, L = Life.SEQ[T.id], sg = Pet.stage(st, Date.now()), got = (st.trick || {})[T.id] || 0;
  if (T.done) return `<h1>${Life.TRICKS[T.id]}</h1>${win('trick.exe', `<div class="lcd room"><div class="pet happy t-${T.id}">${roomView(st, 'happy', sg, true)}${fxHtml()}</div></div>`, true)}<p class="say bub">${esc(T.msg)}</p><button class="big" data-a="trainquit">Done</button>`;
  return `<h1>${Life.TRICKS[T.id]}</h1><p class="say bub" aria-live="polite">Swipe the arrows in order. A wrong swipe starts over. Lesson ${got + 1} of ${Life.NEED}.</p>
  ${win('trick.exe', `<div class="lcd room"><div class="pet happy${T.hop ? ' t-hop' : ''}">${roomView(st, 'happy', sg, true)}</div></div>`, true)}
  <div class="seq${T.bad ? ' bad' : ''}">${[...L].map((d, i) => `<span class="${i < T.i ? 'ok' : i === T.i ? 'now' : ''}">${arrow(d)}</span>`).join('')}</div>
  <div class="pad" id="pad" role="application" aria-label="Swipe pad">Swipe here</div>
  <div class="dpad">${['L', 'U', 'D', 'R'].map(d => `<button class="chip" data-a="sw" data-d="${d}" aria-label="${{ U: 'Up', D: 'Down', L: 'Left', R: 'Right' }[d]}">${arrow(d)}</button>`).join('')}</div>
  <button class="link" data-a="trainquit">Back</button>`;
}
function trainDir(d) {
  const T = train; if (!T || T.done) return; const L = Life.SEQ[T.id];
  if (d === L[T.i]) { T.i++; T.bad = 0; T.hop = 1; Sfx.play('ok'); }
  else { T.i = 0; T.bad = 1; T.hop = 0; Sfx.play('err'); }
  if (T.i >= L.length) {
    const r = Life.practice(st, T.id, Date.now()); T.done = 1;
    if (r.ok) { st = r.s; T.msg = r.msg; if (r.learned) { petDid('trick'); jot('Learned ' + Life.TRICKS[T.id].toLowerCase()); Sfx.play('fanfare'); } else Sfx.play('fanfare'); save(); queueSync(); react(T.id, TFX[T.id] || 'play'); } else T.msg = r.msg;
  }
  draw();
}
function reactClick(d) {
  if (d.a === 'trainstart') { const k = d.id; if (!Life.SEQ[k]) return true; const pr = st.prac && st.prac.day === Pet.dayKey(Date.now()) ? st.prac.n : 0; if (pr >= 1) { msg = 'One lesson a day. ' + st.name + ' needs a rest'; draw(); return true; } train = { id: k, i: 0 }; draw(); return true; }
  if (d.a === 'trainquit') { train = null; fxK = ''; draw(); return true; }
  if (d.a === 'sw') { trainDir(d.d); return true; }
  if (d.a === 'breathe') { breatheStart(); return true; }
  if (d.a === 'breathequit') { breatheEnd(false); return true; }
  return false;
}
{ // swipe pad: the dominant axis of the drag decides the direction
  let sx = 0, sy = 0, on = false;
  $.addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('#pad')) { on = true; sx = e.clientX; sy = e.clientY; } });
  $.addEventListener('pointerup', e => { if (!on) return; on = false; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.hypot(dx, dy) < 22) return; trainDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); });
  $.addEventListener('pointercancel', () => { on = false; });
}
