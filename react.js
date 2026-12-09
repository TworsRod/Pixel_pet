// Pet reactions: egg hatching, care-button reactions, sleeping scene, mood check-in response (breathing), swipe trick lessons.
let hatching = 0, popIn = 0, fxK = '', train = null, breathing = null, btimer = 0;
// ---- floating pixel particles over the room (food, bubbles, hearts, stars)
const FX = { feed: ['feed', 'dn', [36, 50, 62, 44, 56]], play: ['star', 'up', [18, 34, 50, 66, 82]], wash: ['wash', 'up', [16, 30, 46, 60, 74, 86]], love: ['heart', 'up', [26, 42, 58, 74, 50]] };
const TFX = { dance: 'play', jump: 'play', flip: 'play', sing: 'play', spin: 'play', zoom: 'play', kiss: 'love', wiggle: 'play' };
const fxHtml = () => { const f = FX[fxK]; return f ? `<div class="fxl ${f[1]}">${f[2].map((x, i) => `<i style="--x:${x}%;--d:${(i * .13).toFixed(2)}s">${ic(f[0])}</i>`).join('')}</div>` : ''; };
function react(anim, fx) { showT = anim; fxK = fx || ''; const k = fxK; if (k) setTimeout(() => { if (fxK === k) fxK = ''; }, 2200); }
// What each care button does. Play shows off a trick the pet already knows.
function careReact(a) {
  if (a === 'feed') { react('eat', 'feed'); Sfx.play('munch'); return ''; }
  if (a === 'wash') { react('shake', 'wash'); Sfx.play('splash'); return ''; }
  if (a === 'play') { const t = st.tricks || []; Sfx.play('boing'); if (t.length) { const k = t[Math.floor(Math.random() * t.length)]; react(k, TFX[k] || 'play'); return ' ' + st.name + TMSG[k] + '!'; } react('jump', 'play'); return ''; }
  if (a === 'sleep') { if (st.asleep) { react('sink'); Sfx.play('yawn'); } else { react('stretch'); Sfx.play('wake'); } }
  return '';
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
  if (T.done) return `<h1>${Life.TRICKS[T.id]}</h1><div class="lcd room"><div class="pet happy t-${T.id}">${roomView(st, 'happy', sg, true)}${fxHtml()}</div></div><p class="say bub">${esc(T.msg)}</p><button class="big" data-a="trainquit">Done</button>`;
  return `<h1>${Life.TRICKS[T.id]}</h1><p class="say bub" aria-live="polite">Swipe the arrows in order. A wrong swipe starts over. Lesson ${got + 1} of ${Life.NEED}.</p>
  <div class="lcd room"><div class="pet happy${T.hop ? ' t-hop' : ''}">${roomView(st, 'happy', sg, true)}</div></div>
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
    if (r.ok) { st = r.s; T.msg = r.msg; if (r.learned) { jot('Learned ' + Life.TRICKS[T.id].toLowerCase()); Sfx.play('fanfare'); } else Sfx.play('fanfare'); save(); queueSync(); react(T.id, TFX[T.id] || 'play'); } else T.msg = r.msg;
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
  $.addEventListener('pointerup', e => { if (!on) return; on = false; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.hypot(dx, dy) < 30) return; trainDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); });
  $.addEventListener('pointercancel', () => { on = false; });
}
