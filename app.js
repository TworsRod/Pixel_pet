{
const SPR = {
  // 16x16, fills only. '#' body, b belly/snout, d shade, a accent, c blush, n nose, m mouth, w/e eye shine/eye. Outline is drawn automatically.
  cat: ["................","..##........##..","..#a#......#a#..",".##############.",".##############.","################","###we######we###","###ee######ee###","###ee######ee###","##cc###nn###cc##",".#####m##m#####.","..############..","...#bbbbbbbb#...","...#bbbbbbbb#...","...####..####...","................"],
  dog: ["................","....########....","..############..",".##############.","dd############dd","dd############dd","dd##we####we##dd","dd##ee####ee##dd","dd##ee####ee##dd",".d#cbbbbbbbbc#d.",".d##bbbnnbbb##d.","..###bbmmbb###..","...#bbbbbbbb#...","...#bbbbbbbb#...","...####..####...","................"],
  bird: [".......##.......","....########....","..############..",".##############.",".##############.","################","###we######we###","###ee######ee###","###ee##aa##ee###","##cc###aa###cc##",".##############.",".d#bbbbbbbbbb#d.","..#bbbbbbbbbb#..","...##########...","....aa....aa....","................"],
  reptile: ["...d..d..d..d...","..############..",".##############.",".##############.","###we######we###","###ee######ee###","###ee######ee###","##cc########cc##","#####m####m#####",".#####mmmm#####.","..############..","...#bbbbbbbb#...","...#bbbbbbbb#...","...####..####...","................","................"],
  mammal: [".###........###.",".#a#........#a#.",".##############.","################","################","###we######we###","###ee######ee###","###ee######ee###","##cc##bbbb##cc##",".#####bnnb#####.","..####bbbb####..","...#bbbbbbbb#...","...#bbbbbbbb#...","...####..####...","................","................"]
};
const NOSE = { cat: '#ff7a90' }, ACC = { bird: '#ffb02e' };
const NAMES = { dog: 'Dog', cat: 'Cat', bird: 'Bird', reptile: 'Reptile', mammal: 'Other mammal' };
const COLORS = ['#8a63e8', '#ff9f43', '#4db6ff', '#5fcf9a', '#ff7a90'];
const SCALE = { baby: .6, child: .8, teen: .9, adult: 1 };
const KEY = 'pixelpet.v1', $ = document.getElementById('app');
let st = null, draft = { species: 'cat', color: COLORS[0] }, msg = '', taps = 0, confirmReset = false, tab = 'pet', visit = null, friends = [], net = '', busy = false, timer = 0;
try { st = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
const mix = (h, t, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.substr(i, 2), 16) * (1 - k) + parseInt(t.substr(i, 2), 16) * k).toString(16).padStart(2, '0')).join('');
function sprite(sp, col, mood, size) {
  const g = SPR[sp], ol = mix(col, '#000000', .6), P = { '#': col, b: mix(col, '#fff6e6', .8), d: mix(col, '#000000', .25), c: '#ff9fb5', e: '#2b2140', w: '#ffffff', m: ol, n: NOSE[sp] || ol, a: ACC[sp] || '#ffb0c0' };
  const at = (i, j) => (g[j] || '')[i] || '.', R = (i, j, f, h = 1, y = 0) => `<rect x="${i + 1}" y="${j + 1 + y}" width="1" height="${h}" fill="${f}"/>`;
  let line = '', fill = '', eyes = '', tear = false;
  for (let j = -1; j <= 16; j++) for (let i = -1; i <= 16; i++) {
    const ch = at(i, j);
    if (ch === '.') { if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([x, y]) => at(i + x, j + y) !== '.')) line += R(i, j, ol); continue; }
    if (ch === 'e' || ch === 'w') {
      fill += R(i, j, P['#']);
      const bottom = at(i, j + 1) !== 'e';
      if (mood === 'sleep') { if (bottom) eyes += R(i, j, P.e, .3, .5); }
      else { eyes += R(i, j, P[ch]); if (bottom && mood === 'sad' && !tear) { tear = true; eyes += R(i, j + 1, '#7fd4ff'); } }
    } else fill += R(i, j, P[ch]);
  }
  const k = size || 1;
  return `<svg viewBox="0 0 18 18" shape-rendering="crispEdges" role="img" aria-label="${NAMES[sp]}"><g transform="translate(${9 - 9 * k} ${18 - 18 * k}) scale(${k})">${line}${fill}<g class="eyes">${eyes}</g></g></svg>`;
}
const egg = c => `<svg viewBox="0 0 120 140" shape-rendering="crispEdges" role="img" aria-label="Egg"><path d="M60 6C28 6 10 56 10 90c0 30 22 46 50 46s50-16 50-46C110 56 92 6 60 6Z" fill="#fff" stroke="#10302a" stroke-width="5"/><g fill="${c}"><rect x="34" y="52" width="14" height="14"/><rect x="70" y="40" width="14" height="14"/><rect x="58" y="86" width="14" height="14"/><rect x="30" y="100" width="10" height="10"/><rect x="84" y="92" width="10" height="10"/></g></svg>`;

const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
// Friends' pets come from other people's phones, so never trust their fields.
const clean = p => ({ species: SPR[p.species] ? p.species : 'cat', color: /^#[0-9a-f]{6}$/i.test(p.color) ? p.color : COLORS[0], name: String(p.name || '?').slice(0, 12), hatchedAt: +p.hatchedAt || 0, t: +p.t || Date.now(), hunger: +p.hunger || 10, fun: +p.fun || 10, energy: +p.energy || 10, clean: +p.clean || 10, asleep: !!p.asleep });
const tabs = () => `<nav class="tabs">${[['pet', 'My pet'], ['friends', 'Friends']].map(([k, l]) => `<button data-tab="${k}"${tab === k ? ' class="on"' : ''}>${l}</button>`).join('')}</nav>`;
function pose(p) {
  const now = Date.now(), s = Pet.decay(p, now), m = Pet.mood(s);
  return { s, m, svg: sprite(s.species, s.color, m, SCALE[Pet.stage(s, now)] || 1) };
}
function friendsView() {
  if (!Net.enabled()) return '<h1>Friends</h1><p class="say">Friends are not switched on yet.</p>';
  if (!Net.joined()) return `<h1>Friends</h1><p>Enter the group code. ${esc(st.name)} will join as "${esc(st.name)}".</p><label class="nm">Group code<input id="gc" maxlength="8" autocapitalize="characters" autocomplete="off"></label><button class="big" data-a="join">Join</button><p class="say">${esc(net)}</p>`;
  const f = visit && friends.find(x => x.id === visit);
  if (f) { const { s, m, svg } = pose(f.pet);
    return `<div class="top"><h1>${esc(f.nick)}</h1><span>${NAMES[s.species]}</span></div><div class="lcd"><div class="pet ${m}">${svg}</div></div><p class="say" aria-live="polite">${msg || esc(Pet.status(s))}</p>
    <div class="btns two"><button data-a="wave" style="background:#ff8f7a">Wave</button><button data-a="snack" style="background:#ffd23f">Send snack</button></div><button class="link" data-a="back">Back to friends</button>`; }
  return `<h1>Friends</h1>${msg ? `<p class="say">${msg}</p>` : ''}<div class="flist">${friends.length ? friends.map(f => { const { s, svg } = pose(f.pet); return `<button class="fr" data-visit="${esc(f.id)}"><div class="mini">${svg}</div><div><b>${esc(f.nick)}</b><br>${esc(Pet.status(s))}</div></button>`; }).join('') : '<p class="say">No friends yet. Ask them to hatch a pet and join with the group code.</p>'}</div><p class="say">${esc(net)}</p>`;
}
async function sync() {
  if (!Net.joined() || !st || !st.hatchedAt || busy) return; busy = true;
  try {
    const j = await Net.sync(st);
    friends = j.friends.map(f => ({ id: String(f.id), nick: String(f.nick), pet: clean(f.pet) })).filter(f => f.pet.hatchedAt);
    j.gifts.forEach(g => { st = Pet.gift(st, g.kind, Date.now()); msg = esc(g.from) + (g.kind === 'wave' ? ' waved at you' : ' left you a snack'); });
    net = ''; save();
  } catch (e) { net = 'Offline for now, will retry'; }
  busy = false; if (!document.activeElement || document.activeElement.tagName !== 'INPUT') draw();
}
const queueSync = () => { clearTimeout(timer); timer = setTimeout(sync, 2500); };

function bars(s) {
  return [['Hunger', 'hunger'], ['Fun', 'fun'], ['Energy', 'energy'], ['Clean', 'clean']].map(([l, k]) =>
    `<div class="row"><span>${l}</span><div class="pips" role="img" aria-label="${l} ${Math.round(s[k])} out of 100">${Array.from({ length: 10 }, (_, i) => `<i${i < Math.round(s[k] / 10) ? ' class="on"' : ''}></i>`).join('')}</div></div>`).join('');
}
function view() { const v = view0(); return st && st.hatchedAt ? v + tabs() : v; }
function view0() {
  if (!st) return `<h1>Pick your pet</h1><div class="pick">${Object.keys(SPR).map(k => `<button class="sp${draft.species === k ? ' sel' : ''}" data-sp="${k}" aria-label="${NAMES[k]}"><div class="mini">${sprite(k, draft.color, 'happy')}</div>${NAMES[k]}</button>`).join('')}</div>
  <div class="cols">${COLORS.map(c => `<button class="sw${draft.color === c ? ' sel' : ''}" data-col="${c}" style="background:${c}" aria-label="Colour ${c}"></button>`).join('')}</div>
  <label class="nm">Name <input id="nm" maxlength="12" value="${esc(draft.name || '')}" placeholder="Mochi" autocomplete="off"></label>
  <button class="big" data-a="start">Get my egg</button>`;
  const now = Date.now();
  if (!st.hatchedAt) return `<h1>${esc(st.name)}'s egg</h1><div class="lcd"><div class="egg ${taps ? 'wob' : ''}" data-a="tap" role="button" tabindex="0" aria-label="Tap the egg">${egg(st.color)}</div></div><p class="say">${taps ? 'Something is moving... ' + taps + '/5' : 'Tap the egg to help it hatch'}</p>`;
  st = Pet.decay(st, now);
  if (tab === 'friends') return friendsView();
  const m = Pet.mood(st), sg = Pet.stage(st, now);
  return `<div class="top"><h1>${esc(st.name)}</h1><span>${NAMES[st.species]} · ${sg}</span></div>
  <div class="lcd"><div class="pet ${m}">${sprite(st.species, st.color, m, SCALE[sg])}${m === 'sleep' ? '<b class="z">z z</b>' : ''}</div></div>
  <p class="say" aria-live="polite">${msg || esc(Pet.status(st))}</p><div class="bars">${bars(st)}</div>
  <div class="btns">${[['feed', 'Feed', '#ffd23f'], ['play', 'Play', '#4db6ff'], ['wash', 'Wash', '#9be8c5'], ['sleep', st.asleep ? 'Wake' : 'Sleep', '#c4a8ff']].map(([a, l, c]) => `<button data-a="${a}" style="background:${c}">${l}</button>`).join('')}</div>
  <button class="link" data-a="reset">${confirmReset ? 'Tap again to start over' : 'Start over'}</button>`;
}
function draw() { $.innerHTML = view(); }
$.addEventListener('input', e => { if (e.target.id === 'nm') draft.name = e.target.value; });
$.addEventListener('click', e => {
  const b = e.target.closest('[data-a],[data-sp],[data-col],[data-tab],[data-visit]'); if (!b) return;
  const d = b.dataset; msg = '';
  if (d.tab) { tab = d.tab; visit = null; draw(); if (tab === 'friends') sync(); return; }
  if (d.visit) { visit = d.visit; draw(); return; }
  if (d.a === 'back') { visit = null; draw(); return; }
  if (d.a === 'join') { const code = document.getElementById('gc').value; net = 'Joining...'; draw(); Net.join(code, st.name).then(sync).catch(x => { net = x.message; draw(); document.getElementById('gc').value = code; }); return; }
  if (d.a === 'wave' || d.a === 'snack') { Net.gift(visit, d.a).then(() => { msg = d.a === 'wave' ? 'Waved!' : 'Snack sent!'; draw(); }).catch(x => { msg = esc(x.message); draw(); }); return; }
  if (d.sp) { draft.species = d.sp; draft.name = (document.getElementById('nm') || {}).value; draw(); return; }
  if (d.col) { draft.color = d.col; draft.name = (document.getElementById('nm') || {}).value; draw(); return; }
  if (d.a === 'start') { st = Pet.fresh(draft.species, draft.color, (document.getElementById('nm').value.trim() || 'Mochi').slice(0, 12), Date.now()); }
  else if (d.a === 'tap') { if (++taps >= 5) { st.hatchedAt = Date.now(); st.t = Date.now(); taps = 0; msg = 'It hatched!'; } }
  else if (d.a === 'reset') { if (!confirmReset) { confirmReset = true; draw(); return; } st = null; draft = { species: 'cat', color: COLORS[0] }; try { localStorage.removeItem(KEY); } catch (e) {} confirmReset = false; draw(); return; }
  else { const r = Pet.act(st, d.a, Date.now()); st = r.s; msg = r.msg; }
  confirmReset = false; if (st) { save(); queueSync(); } draw();
});
setInterval(() => { if (st && st.hatchedAt && !document.hidden) { msg = ''; if (!document.activeElement || document.activeElement.tagName !== 'INPUT') { draw(); save(); } } }, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { msg = ''; draw(); } });
draw(); sync(); setInterval(sync, 60000);
}
