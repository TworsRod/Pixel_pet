{
const COLORS = ['#8a63e8']; // colour is now set by the breed; kept so old saves and friends' data still load
const LEGACY = Sprites.LEGACY, nm = k => Sprites.name(LEGACY[k] || k);
const SCALE = { baby: .6, child: .8, teen: .9, adult: 1 };
const KEY = 'pixelpet.v1', $ = document.getElementById('app');
let st = null, draft = { species: 'corgi', color: COLORS[0] }, msg = '', taps = 0, confirmReset = false, tab = 'pet', visit = null, friends = [], net = '', busy = false, timer = 0;
try { st = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
const sprite = (sp, col, mood, size, wear, form) => Sprites.render(LEGACY[sp] || sp, mood, size, wear, form);
// Birds start as a round baby (Mochi) and grow into the adult (Chubby) unless keepBaby is on.
const look = (p, stage) => { const sp = LEGACY[p.species] || p.species, form = Sprites.forms(sp) ? (p.keepBaby || stage === 'baby' || stage === 'child' ? 'baby' : 'adult') : undefined; return { sp, form, k: form === 'baby' && (stage === 'teen' || stage === 'adult') ? 1 : SCALE[stage] || 1 }; };
const roomView = (p, mood, stage, own) => { const l = look(p, stage), b = (Micro.has(p.buddy) ? `<g class="mb">${Micro.svg(p.buddy, 36, 34, 1)}</g>` : '') + (own === true ? visitMarkup() : ''); return Sprites.scene(p.room, p.trip ? '' : Sprites.dye(Sprites.inner(l.sp, mood, l.k, p.wear, l.form), p.dye), b); };
const egg = c => `<svg viewBox="0 0 120 140" shape-rendering="crispEdges" role="img" aria-label="Egg"><path d="M60 6C28 6 10 56 10 90c0 30 22 46 50 46s50-16 50-46C110 56 92 6 60 6Z" fill="#fff" stroke="#10302a" stroke-width="5"/><g fill="${c}"><rect x="34" y="52" width="14" height="14"/><rect x="70" y="40" width="14" height="14"/><rect x="58" y="86" width="14" height="14"/><rect x="30" y="100" width="10" height="10"/><rect x="84" y="92" width="10" height="10"/></g></svg>`;

const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
// Friends' pets come from other people's phones, so never trust their fields.
const clean = p => ({ species: Sprites.has(p.species) ? p.species : (LEGACY[p.species] || 'corgi'), color: /^#[0-9a-f]{6}$/i.test(p.color) ? p.color : COLORS[0], name: String(p.name || '?').slice(0, 12), hatchedAt: +p.hatchedAt || 0, t: +p.t || Date.now(), hunger: +p.hunger || 10, fun: +p.fun || 10, energy: +p.energy || 10, clean: +p.clean || 10, asleep: !!p.asleep, keepBaby: !!p.keepBaby, dye: Sprites.cleanDye(p.dye), buddy: Micro.has(p.buddy) ? p.buddy : '', trip: p.trip && Pet.ADV[p.trip.id] ? { id: p.trip.id, end: +p.trip.end || 0 } : undefined, wear: Sprites.cleanWear(p.wear), room: Sprites.cleanRoom(p.room), hugAsk: +p.hugAsk || 0 });
const IP = { k: '#6b4a3a', r: '#f0645a', g: '#6fbf73', w: '#fff', b: '#5aa9e6', d: '#3f7fb8', c: '#a8def5', y: '#ffc94d', p: '#f59ab8', n: '#c98a5a', o: '#ffb27a' };
const IC = {
  feed: ['....g...', '...gg...', '.rrrrrr.', 'rrrwrrrr', 'rrwrrrrr', 'rrrrrrrr', '.rrrrrr.', '..rr.rr.'],
  play: ['..bbbb..', '.bwbbbb.', 'bwbbbbbb', 'bbbbbbbb', 'bbbbbbbb', 'bbbbbbdb', '.bbbbdb.', '..bbbb..'],
  wash: ['..cccc..', '.cwcccc.', 'cwcccbcc', 'cccccccc', 'cccccccc', 'cbcccccc', '.cbbcccc'.slice(0, 8), '..cccc..'],
  sleep: ['..yyyy..', '.yyy....', 'yyy.....', 'yyy.....', 'yyy.....', 'yyyy...y', '.yyyyyy.', '..yyyy..'],
  home: ['...rr...', '..rrrr..', '.rrrrrr.', 'rrrrrrrr', '.wwwwww.', '.wwnnww.', '.wwnnww.', '.wwnnww.'],
  star: ['...yy...', '...yy...', 'yyyyyyyy', '.yyyyyy.', '..yyyy..', '.yyyyyy.', '.yy..yy.', 'yy....yy'],
  hat: ['..pppp..', '..pppp..', '..pwwp..', '..pppp..', '.pppppp.', 'pppppppp', 'oooooooo', '........'],
  flower: ['..pp....', '.pyyp...', '..pp....', '...g....', '.g.g....', '..gg....', '...g....', '...g....'],
  shell: ['........', '..oooo..', '.oyoyoo.', 'oyoyoyoo', 'oyoyoyoo', '.oyoyoo.', '..oooo..', '...nn...'],
  tree: ['...gg...', '..gggg..', '.gggggg.', 'gggggggg', '.gggggg.', '...nn...', '...nn...', '...nn...'],
  heart: ['.rr..rr.', 'rrrrrrrr', 'rrrrrrrr', 'rrrrrrrr', '.rrrrrr.', '..rrrr..', '...rr...', '........']
};
const ic = k => `<svg class="ic" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true">${IC[k].map((r, y) => [...r].map((c, x) => IP[c] ? `<rect x="${x}" y="${y}" width="1" height="1" fill="${IP[c]}"/>` : '').join('')).join('')}</svg>`;
const tabs = () => `<nav class="tabs">${[['pet', 'Home', 'home'], ['play', 'Play', 'star'], ['wardrobe', 'Wardrobe', 'hat'], ['friends', 'Friends', 'heart']].map(([k, l, i]) => `<button data-tab="${k}"${tab === k ? ' class="on"' : ''}>${ic(i)}<span>${l}</span></button>`).join('')}</nav>`;
const dyeSvg = (svg, d) => Sprites.cleanDye(d) ? svg.replace('<svg ', `<svg style="filter:hue-rotate(${(d.slice(1) * 37) % 360}deg)" `) : svg;
function pose(p) {
  const now = Date.now(), s = Pet.decay(p, now), m = Pet.mood(s);
  const g = Pet.stage(s, now), l = look(s, g); return { s, m, svg: dyeSvg(sprite(s.species, s.color, m, l.k, s.wear, l.form), s.dye), room: roomView(s, m, g) };
}
const PRICE = { hat: 30, neck: 20, face: 25, back: 50, wall: 15, floor: 15, deco: 20, rug: 20, left: 25, right: 25 }, PRICE_ID = { crown: 60, tophat: 40, shades: 35, wizard: 60, chef: 30, flower: 25, bell: 20, medal: 35, rosy: 30, starry: 45, wings: 65, fairy: 45, sofa: 50, vase: 25, globe: 35, snowman: 30, moon: 25, santa: 40, antlers: 35, pumpkin: 35, xmastree: 40, armchair: 45, bookcase: 40, toybox: 35, fishbowl: 30, teddy: 30, tree: 40, shelf: 30, clock: 25, stars: 25, meadow: 25, heart: 30 };
const keyOf = (g, k, id) => g + '.' + k + '.' + id;
const priceOf = (g, k, id) => !id || id === 'none' || (g === 'room' && Sprites.DEF[k] === id) ? 0 : PRICE_ID[id] || PRICE[k];
const isOwned = (g, k, id) => priceOf(g, k, id) === 0 || (st.owned || []).indexOf(keyOf(g, k, id)) >= 0;
// Old saves: everything already worn counts as owned, and a one-time starter purse lets you try the shop.
function migrate() {
  if (!st || st.coins !== undefined) return;
  st.coins = 30; st.owned = [];
  ['wear', 'room'].forEach(g => Object.keys(st[g] || {}).forEach(k => { if (!isOwned(g, k, st[g][k])) st.owned.push(keyOf(g, k, st[g][k])); }));
  save();
}
migrate();
const pub = () => { const o = Object.assign({}, st); ['coins', 'owned', 'streak', 'quests', 'micro', 'focus', 'games', 'box', 'moods', 'journal', 'visitDay', 'xp', 'tickets', 'levelUp', 'pity', 'cards', 'monthly'].forEach(k => delete o[k]); return o; };
const PK = 'pixelpet.prefs';
let prefs = { sound: true, big: false, calm: false, a2hs: false }; try { prefs = Object.assign(prefs, JSON.parse(localStorage.getItem(PK))); } catch (e) {}
const applyPrefs = () => { Sfx.set(prefs.sound); document.documentElement.classList.toggle('big', prefs.big); document.documentElement.classList.toggle('calm', prefs.calm); try { localStorage.setItem(PK, JSON.stringify(prefs)); } catch (e) {} };
applyPrefs();
let game = null, gtick = 0;
const gameLeft = k => st.games && st.games.day === Pet.dayKey(Date.now()) ? 3 - (st.games[k] || 0) : 3;
const GNAME = { pop: 'Pop the bubbles', catch: 'Catch the treats', memory: 'Memory match' }, MEM = ['feed', 'play', 'wash', 'sleep', 'star', 'heart'];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function endGame() {
  clearInterval(gtick); const k = game.kind, r = Pet.gameDone(st, game.score, Date.now(), k); st = r.s;
  msg = (k === 'memory' ? 'Matched all pairs in ' + game.score + ' moves. ' : (k === 'catch' ? 'Caught ' : 'Popped ') + game.score + '. ') + (r.gain ? '+' + r.gain + ' coins' : gameLeft(k) > 0 ? 'No coins this time, try again!' : 'No paid plays left today, still fun!'); game = null; save(); draw();
}
function startGame(k) {
  if (game || !GNAME[k]) return; clearInterval(gtick);
  const tick = (ms, f) => { gtick = setInterval(() => { if (Date.now() >= game.end) endGame(); else { f(); draw(); } }, ms); };
  if (k === 'pop') { game = { kind: k, end: Date.now() + 15000, score: 0, cell: 4 }; tick(800, () => { game.cell = Math.floor(Math.random() * 9); }); }
  else if (k === 'catch') { game = { kind: k, end: Date.now() + 20000, score: 0, f: Array(15).fill(0) }; tick(600, () => { game.f = [0, 0, 0].concat(game.f.slice(0, 12)); if (Math.random() < .6) game.f[Math.floor(Math.random() * 3)] = 1; }); }
  else game = { kind: k, score: 0, cards: shuffle(MEM.concat(MEM)), open: [], done: [] };
  draw();
}
const gameView = () => {
  const secs = Math.max(0, Math.ceil((game.end - Date.now()) / 1000));
  if (game.kind === 'pop') return `<p class="say">${secs}s · ${game.score} popped</p><div class="pop">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<button class="cell${game.cell === i ? ' on' : ''}" data-hit="${i}" aria-label="${game.cell === i ? 'Bubble' : 'Empty'}"></button>`).join('')}</div>`;
  if (game.kind === 'catch') return `<p class="say">${secs}s · ${game.score} caught. Tap the treats before they land.</p><div class="pop catch">${game.f.map((v, i) => `<button class="cell${v ? ' on' : ''}" data-ct="${i}" aria-label="${v ? 'Treat' : 'Empty'}">${v ? ic('feed') : ''}</button>`).join('')}</div>`;
  return `<p class="say">${game.score} move${game.score === 1 ? "" : "s"}. Find the matching pairs.</p><div class="pop mem">${game.cards.map((c, i) => { const up = game.open.indexOf(i) >= 0 || game.done.indexOf(i) >= 0; return `<button class="cell${up ? ' on' : ''}" data-mc="${i}" aria-label="${up ? c : 'Card'}">${up ? ic(c) : ''}</button>`; }).join('')}</div>`;
};
const playView = () => {
  const m = Pet.mood(st), left = st.focus ? Math.max(0, Math.ceil((st.focus.end - Date.now()) / 60000)) : 0;
  let h = `<h1>Play</h1><p class="say" aria-live="polite">${msg || 'Games and focus time earn coins.'}</p>${questBar()}<h2 class="grp">Focus time</h2>`;
  h += st.focus ? `<p class="say">Focusing: ${left} min to go. Put the phone down, ${esc(st.name)} will wait.</p><button class="link" data-a="fstop">Stop (no penalty)</button>`
    : `<div class="chips">${Pet.FOCUS.map(k => `<button class="chip" data-focus="${k}">${k} min · ${k} coins</button>`).join('')}</div>`;
  h += `<h2 class="grp">${game ? GNAME[game.kind] : 'Mini-games'}</h2>` + (game ? gameView() : `<div class="chips">${Object.keys(GNAME).map(k => `<button class="chip" data-g="${k}">${GNAME[k]} · ${gameLeft(k)} paid left</button>`).join('')}</div>`);
  h += `<h2 class="grp">Settings</h2><div class="chips"><button class="chip${prefs.sound ? ' sel' : ''}" data-pref="sound">Sound ${prefs.sound ? 'on' : 'off'}</button><button class="chip${prefs.big ? ' sel' : ''}" data-pref="big">${prefs.big ? 'Bigger text on' : 'Bigger text off'}</button><button class="chip${prefs.calm ? ' sel' : ''}" data-pref="calm">${prefs.calm ? 'Calm motion on' : 'Calm motion off'}</button></div>`;
  h += journalBox();
  return h + `<h2 class="grp">Hardcore mode</h2><div class="chips"><button class="chip${st.hardcore ? ' sel' : ''}" data-hc="${st.hardcore ? 0 : 1}">${st.hardcore ? 'On, tap to turn off' : 'Off, tap to turn on'}</button></div><p class="say">Stats can fall all the way to 0 instead of stopping at 10. ${esc(st.name)} still never dies.</p>`;
};
// Seasonal items only appear in the shop in their window (month, day to month, day); once owned they stay.
const SEASON = { santa: [12, 1, 1, 5], antlers: [12, 1, 1, 5], xmastree: [12, 1, 1, 5], snowman: [12, 1, 1, 5], pumpkin: [10, 15, 11, 2] };
const inSeason = id => { const s = SEASON[id]; if (!s) return true; const d = new Date(), v = (d.getMonth() + 1) * 100 + d.getDate(), a = s[0] * 100 + s[1], b = s[2] * 100 + s[3]; return a <= b ? v >= a && v <= b : v >= a || v <= b; };
const jot = text => { st = Pet.note(st, text, Date.now()); };
const MOODMSG = { great: 'So glad! Let\'s have a lovely day.', good: 'Nice. Small good days add up.', okay: 'Okay is fine. I\'m right here.', low: 'Thanks for telling me. Go gently today.', rough: 'That sounds hard. I\'m staying close. Be kind to yourself.' };
let moodMsg = '';
const shopPool = () => { const o = []; WARD.forEach(([, g, k]) => (g === 'wear' ? Object.keys(Sprites.ITEMS[k]) : Object.keys(Sprites.RK[k])).forEach(id => { if (priceOf(g, k, id) > 0 && inSeason(id) && !isOwned(g, k, id)) o.push(keyOf(g, k, id)); })); return o; };
const todayMood = () => (st.moods || {})[Pet.dayKey(Date.now())];
const dailyBox = () => {
  const d = Pet.dayKey(Date.now()), mood = todayMood();
  return `<div class="daily"><h2 class="grp">Today</h2>${st.box === d ? '<p class="say">Gift box opened. Come back tomorrow.</p>' : '<button class="big small" data-box="1">Open today\'s gift box</button>'}
  ${monthlyBox()}<p class="say">${mood ? esc(moodMsg || MOODMSG[mood]) : 'How are you feeling?'}</p>
  <div class="chips mood">${Pet.MOODS.map(k => `<button class="chip${mood === k ? ' sel' : ''}" data-mood="${k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div>${hugBox()}</div>`;
};
const journalBox = () => { const j = (st.journal || []).slice(-8).reverse(); return `<h2 class="grp">${esc(st.name)}'s journal</h2>` + (j.length ? `<ul class="jr">${j.map(e => `<li><b>${new Date(e.t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</b> ${esc(e.x)}</li>`).join('')}</ul>` : '<p class="say">Nothing yet. It fills in as you play.</p>'); };
const visitMarkup = () => {
  if (!friends.length) return ''; const f = friends.find(x => x.id === Pet.visitor(friends.map(y => y.id), Date.now())); if (!f) return '';
  const l = look(f.pet, Pet.stage(f.pet, Date.now())); return `<svg x="0" y="27" width="13" height="13" viewBox="0 0 34 34" overflow="visible">${Sprites.inner(l.sp, 'happy', l.k, f.pet.wear, l.form)}</svg>`;
};
function snapshot() {
  const m = Pet.mood(st), sg = Pet.stage(st, Date.now()), svg = roomView(st, m, sg, true).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="880" '), img = new Image();
  img.onload = () => { const c = document.createElement('canvas'); c.width = 960; c.height = 880; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(img, 0, 0, 960, 880);
    c.toBlob(b => { const f = new File([b], 'my-pixel-pet.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(() => {}); else { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'my-pixel-pet.png'; a.click(); } }); };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
const tierOf = (g, k, id) => Pet.TIER(priceOf(g, k, id));
const lvOk = (g, k, id) => isOwned(g, k, id) || Pet.LVL(st.xp) >= Pet.TIERLV[tierOf(g, k, id)];
const rollPool = () => shopPool().map(key => { const [g, k, id] = key.split('.'); return { key, tier: tierOf(g, k, id) }; });
const itemName = key => { const [g, k, id] = key.split('.'); return optName(g, k, id); };
const rollBox = () => `<div class="daily"><h2 class="grp">Lucky roll</h2><button class="big small" data-roll="1">${st.tickets ? 'Free roll (' + st.tickets + ')' : 'Roll for ' + Pet.ROLL + ' coins'}</button><p class="say">Any item, even ones above your level. Never a duplicate. Level-ups give free rolls.</p></div>`;
function receiveItem(from, kind) {
  const key = kind.slice(5), [g, k, id] = key.split('.');
  const ok = (g === 'wear' && Sprites.ITEMS[k] && Sprites.ITEMS[k][id]) || (g === 'room' && Sprites.RK[k] && Sprites.RK[k][id]); if (!ok) return '';
  if (isOwned(g, k, id)) { const back = Math.floor(priceOf(g, k, id) / 2); st.coins = (st.coins || 0) + back; return esc(from) + ' sent you a ' + optName(g, k, id).toLowerCase() + ' (you had it, +' + back + ' coins)'; }
  st.owned = (st.owned || []).concat(key); jot(from + ' gave me a ' + optName(g, k, id).toLowerCase()); return esc(from) + ' sent you a ' + optName(g, k, id).toLowerCase() + '!';
}
const giftPicker = () => { const o = shopPool().map(key => [key, itemName(key), priceOf(...key.split('.'))]).sort((a, b) => a[2] - b[2]); return `<h2 class="grp">Gift an item</h2><div class="giftrow"><select id="gi" aria-label="Item to gift">${o.map(([key, n, p]) => `<option value="${key}">${n} · ${p} coins</option>`).join('')}</select><button class="chip" data-giftitem="1">Send</button></div><p class="say">You pay the price, they get the item (or half back if they already have it).</p>`; };
const lvUnlock = () => { const L = Pet.LVL(st.xp) - 1, opts = (p, label, cur, none) => `<option value="${p}0"${!cur ? ' selected' : ''}>${none}</option>` + Array.from({ length: L }, (_, i) => `<option value="${p}${i + 1}"${cur === p + (i + 1) ? ' selected' : ''}>${label} ${i + 1}</option>`).join('');
  return `<h2 class="grp">Level unlocks</h2><p class="say">Every level adds a new wallpaper, floor and pet dye. They never run out.</p><div class="giftrow"><select data-gen="wall" aria-label="Wallpaper">${opts('g', 'Wallpaper', (st.room || {}).wall, 'Wallpaper: shop ones')}</select><select data-gen="floor" aria-label="Floor">${opts('h', 'Floor', (st.room || {}).floor, 'Floor: shop ones')}</select><select data-gen="dye" aria-label="Pet dye">${opts('d', 'Dye', st.dye, 'Dye: natural')}</select></div>`; };
const buddyBox = () => { const have = st.micro || []; return `<h2 class="grp">Micropet in the room</h2>` + (have.length ? `<div class="chips">${['', ...have].map(id => `<button class="chip${(st.buddy || '') === id ? ' sel' : ''}" data-buddy="${id}">${id ? Micro.name(id) : 'None'}</button>`).join('')}</div>` : '<p class="say">Find micropets on adventures.</p>'); };
const advBox = () => {
  if (st.trip) { const left = Math.max(0, Math.ceil((st.trip.end - Date.now()) / 60000)); return `<h2 class="grp">Adventure</h2><p class="say">${esc(st.name)} is out exploring. Back in ${left >= 60 ? Math.floor(left / 60) + ' h ' + (left % 60) + ' min' : left + ' min'}.</p>`; }
  return `<h2 class="grp">Adventure</h2><div class="chips">${Object.keys(Pet.ADV).map(k => { const a = Pet.ADV[k]; return `<button class="chip" data-adv="${k}">${a.name} · ${a.mins >= 60 ? a.mins / 60 + ' h' : a.mins + ' min'}</button>`; }).join('')}</div><p class="say">${(st.micro || []).length}/${Micro.ids.length} micropets found</p>`;
};
const dealPrice = key => Math.round(priceOf(...key.split('.')) * .7);
const shopAll = () => { const o = []; WARD.forEach(([, g, k]) => (g === 'wear' ? Object.keys(Sprites.ITEMS[k]) : Object.keys(Sprites.RK[k])).forEach(id => { if (priceOf(g, k, id) > 0 && inSeason(id) && lvOk(g, k, id)) o.push(keyOf(g, k, id)); })); return o.sort(); };
// Four deals a day, 30% off, picked from the day's date so every friend sees the same ones.
const deals = () => { let h = 7; for (const c of Pet.dayKey(Date.now())) h = (h * 33 + c.charCodeAt(0)) >>> 0; const pool = shopAll(), o = []; while (pool.length && o.length < 4) { h = (h * 1103515245 + 12345) >>> 0; o.push(pool.splice(h % pool.length, 1)[0]); } return o; };
const dealBox = () => { const l = deals(); return l.length ? `<h2 class="grp">Today's deals</h2><div class="chips">${l.map(k => { const [g, kk, id] = k.split('.'), own = isOwned(g, kk, id); return `<button class="chip${tierOf(g, kk, id) !== 'common' ? ' ' + tierOf(g, kk, id) : ''}"${own ? ' disabled' : ` data-deal="${k}"`}>${esc(optName(g, kk, id))} · ${own ? 'got it' : dealPrice(k) + ' coins'}</button>`; }).join('')}</div><p class="say">30% off, new ones tomorrow.</p>` : ''; };
const ADVIC = { garden: 'flower', beach: 'shell', forest: 'tree' };
const cardBox = () => { const c = (st.cards || []).slice(-3).reverse(); return c.length ? `<h2 class="grp">Postcards</h2><ul class="jr cards">${c.map(e => `<li>${ic(ADVIC[e.id] || 'star')}<span><b>${new Date(e.t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</b> ${esc(e.x)}</span></li>`).join('')}</ul>` : ''; };
const monthlyBox = () => { const id = Micro.monthly[new Date().getMonth()]; return st.monthly === Pet.monthKey(Date.now()) ? '' : `<button class="big small" data-a="monthly">Claim this month's micropet: ${Micro.name(id)}</button>`; };
const hugBox = () => Net.joined() ? (st.hugAsk && Date.now() - st.hugAsk < 6 * 36e5 ? '<p class="say">You asked for a hug. Friends can see it.</p>' : '<button class="link" data-a="hugask">Ask friends for a hug</button>') : '';
const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const a2hsBox = () => standalone() || prefs.a2hs ? '' : '<p class="say">Tip: add this app to your Home Screen (Share menu in Safari, or the browser menu). Phones are less likely to wipe its saved data. <button class="link" data-a="a2hs">Got it</button></p>';
let showCode = false;
const backupBox = () => `<h2 class="grp">Backup</h2><p class="say">Your coins, items, level and journal are saved to the group's Sheet every few minutes (mood check-ins stay on this phone). On a new phone, choose "Restore" on the first screen and enter your recovery code.</p>` + (showCode ? `<p class="say code">${esc(Net.code())}</p><p class="say">Keep it private, anyone with it can sign in as you.</p>` : '') + `<button class="link" data-a="showcode">${showCode ? 'Hide recovery code' : 'Show recovery code'}</button>`;
const QL = { feed: 'Feed', play: 'Play', wash: 'Wash' };
const questBar = () => { const q = st.quests && st.quests.day === Pet.dayKey(Date.now()) ? st.quests.done : {}; const lv = Pet.LVL(st.xp), lo = Pet.PER * (lv - 1), hi = Pet.PER * lv, pc = Math.round(((st.xp || 0) - lo) / (hi - lo) * 100); return `<p class="coins"><b>${st.coins || 0}</b> coins · Lv ${lv} ${Pet.title(lv)}${st.tickets ? ' · ' + st.tickets + ' free roll' + (st.tickets > 1 ? 's' : '') : ''}${st.streak && st.streak.n > 1 ? ' · ' + st.streak.n + ' day streak' : ''}</p><p class="quests">Today: ${Pet.QUESTS.map(k => `<span class="${q[k] ? 'done' : ''}">${q[k] ? '✓ ' : ''}${QL[k]}</span>`).join(' ')}</p><div class="xp" role="img" aria-label="Level progress ${pc} percent"><i style="width:${pc}%"></i></div>`; };
const WARD = [['Hat', 'wear', 'hat'], ['Neck', 'wear', 'neck'], ['Glasses', 'wear', 'face'], ['Cape', 'wear', 'back'], ['Wall', 'room', 'wall'], ['Floor', 'room', 'floor'], ['Window or picture', 'room', 'deco'], ['Rug', 'room', 'rug'], ['Left', 'room', 'left'], ['Right', 'room', 'right']];
const optName = (g, k, id) => g === 'wear' ? Sprites.ITEMS[k][id].name : ({ wall: id, floor: id, deco: Sprites.ROOM.wall, rug: Sprites.ROOM.rug, left: Sprites.ROOM.floor, right: Sprites.ROOM.floor }[k][id] || {}).name || id;
function wardrobeView() {
  const m = Pet.mood(st), sg = Pet.stage(st, Date.now());
  return `<h1>Wardrobe</h1><div class="lcd room"><div class="pet ${m}">${roomView(st, m, sg)}</div></div><p class="say">${msg || 'Earn coins by caring for your pet, then spend them here.'}</p>${questBar()}${rollBox()}${dealBox()}` + (Sprites.forms(look(st, sg).sp) ? `<h2 class="grp">Look when grown up</h2><div class="chips">${[['0', 'Grown-up'], ['1', 'Stay a baby']].map(([v, l]) => `<button class="chip${(st.keepBaby ? '1' : '0') === v ? ' sel' : ''}" data-keep="${v}">${l}</button>`).join('')}</div>` : '') + WARD.map(([label, g, k]) => {
    const ids = (g === 'wear' ? Object.keys(Sprites.ITEMS[k]) : Object.keys(Sprites.RK[k])).filter(i => inSeason(i) || isOwned(g, k, i)), cur = (st[g] || {})[k] || (g === 'room' ? Sprites.DEF[k] : ''), none = g === 'wear' ? '' : (k === 'wall' || k === 'floor' ? null : 'none');
    return `<h2 class="grp">${label}</h2><div class="chips">${(none === null ? ids : [none, ...ids]).map(id => `<button class="chip${cur === id ? ' sel' : ''}${isOwned(g, k, id) ? '' : ' lock'}${id && id !== 'none' && tierOf(g, k, id) !== 'common' ? ' ' + tierOf(g, k, id) : ''}" data-set="${g}.${k}.${id}">${id && id !== 'none' ? optName(g, k, id) : 'None'}${isOwned(g, k, id) ? '' : lvOk(g, k, id) ? ' · ' + priceOf(g, k, id) : ' · Lv ' + Pet.TIERLV[tierOf(g, k, id)]}</button>`).join('')}</div>`;
  }).join('') + lvUnlock() + buddyBox();
}
function pushBox() {
  if (!Push.enabled()) return '';
  const s = Push.state(), t = { on: 'Notifications are on. You will hear when your pet needs you or a friend waves. Quiet hours are 10 pm to 8 am.', blocked: 'Notifications are blocked. Allow them for this app in your phone settings.', needsinstall: 'On iPhone, first add the app to your Home Screen (Safari > Share > Add to Home Screen), open it from there, then come back here.', unsupported: 'This browser cannot do notifications.', off: 'Get a nudge when your pet is hungry or a friend waves. Quiet hours 10 pm to 8 am.' }[s];
  return `<h2 class="grp">Notifications</h2><p class="say">${t}</p>${s === 'off' ? '<button class="big" data-a="push">Turn on notifications</button>' : ''}`;
}
function friendsView() {
  if (!Net.enabled()) return '<h1>Friends</h1><p class="say">Friends are not switched on yet.</p>';
  if (!Net.joined()) return `<h1>Friends</h1><p>Enter the group code. ${esc(st.name)} will join as "${esc(st.name)}".</p><label class="nm">Group code<input id="gc" maxlength="8" autocapitalize="characters" autocomplete="off"></label><button class="big" data-a="join">Join</button><p class="say">${esc(net)}</p>`;
  const f = visit && friends.find(x => x.id === visit);
  if (f) { const { s, m, room } = pose(f.pet);
    return `<div class="top"><h1>${esc(f.nick)}</h1><span>${nm(s.species)}</span></div><div class="lcd room"><div class="pet ${m}">${room}</div></div><p class="say" aria-live="polite">${msg || esc(Pet.status(s))}</p>
    <div class="btns"><button data-a="wave">Wave</button><button data-a="snack">Snack</button><button data-a="cheer">Cheer</button><button data-a="coins">10 coins</button><button data-a="hug"${f.pet.hugAsk && Date.now() - f.pet.hugAsk < 864e5 ? ' class="ask"' : ''}>Hug</button></div>${giftPicker()}<button class="link" data-a="back">Back to friends</button>`; }
  return `<h1>Friends</h1>${msg ? `<p class="say">${msg}</p>` : ''}<div class="flist">${friends.length ? friends.map(f => { const { s, svg } = pose(f.pet); return `<button class="fr" data-visit="${esc(f.id)}"><div class="mini">${svg}</div><div><b>${esc(f.nick)}</b><br>${esc(Pet.status(s))}${f.pet.hugAsk && Date.now() - f.pet.hugAsk < 864e5 ? ' · could use a hug' : ''}</div></button>`; }).join('') : '<p class="say">No friends yet. Ask them to hatch a pet and join with the group code.</p>'}</div><p class="say">${esc(net)}</p>${pushBox()}${backupBox()}`;
}
const BK = ['coins', 'owned', 'streak', 'quests', 'micro', 'games', 'box', 'xp', 'tickets', 'pity', 'journal', 'visitDay', 'cards', 'monthly'];
let lastProg = '', lastProgAt = 0;
const typing = () => { const a = document.activeElement; return a && (a.tagName === 'INPUT' || a.tagName === 'SELECT'); };
async function sync() {
  if (!Net.joined() || !st || !st.hatchedAt || busy) return; busy = true;
  try {
    const pj = JSON.stringify(Object.fromEntries(BK.filter(k => st[k] !== undefined).map(k => [k, st[k]]))), sendP = pj !== lastProg && Date.now() - lastProgAt > 6e5, j = await Net.sync(pub(), sendP ? pj : undefined); if (sendP) { lastProg = pj; lastProgAt = Date.now(); }
    friends = j.friends.map(f => ({ id: String(f.id), nick: String(f.nick), pet: clean(f.pet) })).filter(f => f.pet.hatchedAt);
    j.gifts.forEach(g => { if (/^item:/.test(g.kind)) { msg = receiveItem(g.from, g.kind) || msg; return; } st = Pet.gift(st, g.kind, Date.now()); msg = esc(g.from) + ({ wave: ' waved at you', snack: ' left you a snack', coins: ' sent you 10 coins', cheer: ' cheered your pet on', hug: ' sent you a hug' }[g.kind] || ' said hi'); });
    net = ''; save(); Push.resume(Net.id());
  } catch (e) { net = 'Offline for now, will retry'; }
  busy = false; if (!typing()) draw();
}
const queueSync = () => { clearTimeout(timer); timer = setTimeout(sync, 2500); };

function bars(s) {
  return [['Hunger', 'hunger'], ['Fun', 'fun'], ['Energy', 'energy'], ['Clean', 'clean']].map(([l, k]) =>
    `<div class="row"><span>${l}</span><div class="trk ${k}" role="img" aria-label="${l} ${Math.round(s[k])} out of 100"><i style="width:${Math.round(s[k])}%"></i></div></div>`).join('');
}
function view() { const v = view0(); return st && st.hatchedAt ? v + tabs() : v; }
function view0() {
  if (!st) return `<h1>Pick your pet</h1>${Object.entries(Sprites.groups()).map(([g, ids]) => `<h2 class="grp">${g}</h2><div class="pick">${ids.map(k => `<button class="sp${draft.species === k ? ' sel' : ''}" data-sp="${k}" aria-label="${Sprites.name(k)}"><div class="mini">${sprite(k, '', 'happy')}</div>${Sprites.name(k)}</button>`).join('')}</div>`).join('')}
  <label class="nm">Name <input id="nm" maxlength="12" value="${esc(draft.name || '')}" placeholder="Mochi" autocomplete="off"></label>
  <button class="big" data-a="start">Get my egg</button>${Net.enabled() ? `<h2 class="grp">Restore</h2><p class="say">Already have a pet? Paste your recovery code (Friends tab, Backup).</p><label class="nm">Recovery code<input id="rc" autocomplete="off" autocapitalize="off"></label><button class="link" data-a="recover">Restore my pet</button><p class="say">${esc(net)}</p>` : ''}`;
  const now = Date.now();
  if (!st.hatchedAt) return `<h1>${esc(st.name)}'s egg</h1><div class="lcd"><div class="egg ${taps ? 'wob' : ''}" data-a="tap" role="button" tabindex="0" aria-label="Tap the egg">${egg(Sprites.main(LEGACY[st.species] || st.species))}</div></div><p class="say">${taps ? 'Something is moving... ' + taps + '/5' : 'Tap the egg to help it hatch'}</p>`;
  st = Pet.decay(st, now);
  if (st.levelUp) { msg = 'Level ' + st.levelUp + ', ' + Pet.title(st.levelUp) + '! New colours unlocked and a free lucky roll (Wardrobe tab)'; jot('Reached level ' + st.levelUp); delete st.levelUp; Sfx.play('fanfare'); save(); }
  if (friends.length && st.visitDay !== Pet.dayKey(now)) { const v = friends.find(x => x.id === Pet.visitor(friends.map(y => y.id), now)); if (v) { st.visitDay = Pet.dayKey(now); st.coins = (st.coins || 0) + 3; jot(v.nick + '\'s pet dropped by and left 3 coins'); msg = esc(v.nick) + '\'s pet dropped by! +3 coins'; save(); } }
  { const f = Pet.focusDone(st, now); if (f.ok) { st = f.s; msg = 'Focus done! +' + f.gain + ' coins'; jot('Finished ' + f.gain + ' minutes of focus time'); Sfx.play('fanfare'); save(); queueSync(); } }
  { const r = Pet.collect(st, now, Micro.ids, Math.random); if (r.ok) { st = r.s; Sfx.play('fanfare'); msg = r.msg + (r.found ? ' and found a ' + Micro.name(r.found) + '!' : ''); if (r.found && !st.buddy) st.buddy = r.found; jot('Back from an adventure' + (r.found ? ' with a ' + Micro.name(r.found).toLowerCase() : '')); save(); queueSync(); } }
  if (tab === 'friends') return friendsView();
  if (tab === 'play') return playView();
  if (tab === 'wardrobe') return wardrobeView();
  const m = Pet.mood(st), sg = Pet.stage(st, now);
  return `<div class="top"><h1>${esc(st.name)}</h1><span>${nm(st.species)} · ${sg}</span></div>
  <div class="lcd room"><div class="pet ${m}">${roomView(st, m, sg, true)}${m === 'sleep' ? '<b class="z">z z</b>' : ''}</div></div>
  <p class="say" aria-live="polite">${msg || esc(Pet.status(st))}</p>
  <div class="btns">${[['feed', 'Feed'], ['play', 'Play'], ['wash', 'Wash'], ['sleep', st.asleep ? 'Wake' : 'Sleep']].map(([a, l]) => `<button data-a="${a}">${ic(a)}<span>${l}</span></button>`).join('')}</div>
  ${questBar()}<div class="bars">${bars(st)}</div>${advBox()}
  ${dailyBox()}${cardBox()}${a2hsBox()}
  <button class="link" data-snap="1">Save a photo of the room</button>
  <button class="link" data-a="reset">${confirmReset ? 'Tap again to start over' : 'Start over'}</button>`;
}
function draw() { $.innerHTML = view(); }
$.addEventListener('change', e => { const g = e.target.dataset && e.target.dataset.gen; if (!g) return; const v = e.target.value;
  if (g === 'dye') st.dye = v === 'd0' ? '' : v; else { st.room = Object.assign({}, st.room); const k = g; if (/0$/.test(v)) delete st.room[k]; else st.room[k] = v; }
  save(); queueSync(); draw(); });
$.addEventListener('input', e => { if (e.target.id === 'nm') draft.name = e.target.value; });
$.addEventListener('click', e => {
  const b = e.target.closest('[data-a],[data-sp],[data-col],[data-tab],[data-visit],[data-set],[data-keep],[data-adv],[data-buddy],[data-focus],[data-hit],[data-hc],[data-pref],[data-g],[data-ct],[data-mc],[data-deal],[data-box],[data-mood],[data-snap],[data-roll],[data-giftitem]'); if (!b) return;
  const d = b.dataset; msg = '';
  if (d.tab) { tab = d.tab; visit = null; draw(); if (tab === 'friends') sync(); return; }
  if (d.roll) { const r = Pet.roll(st, Math.random, rollPool()); st = r.s; if (!r.ok) { msg = r.msg; Sfx.play('err'); } else if (r.dust) { msg = 'You own everything! +15 coins instead'; Sfx.play('ok'); } else { const n = itemName(r.key); msg = (r.tier === 'epic' ? 'Epic! ' : r.tier === 'rare' ? 'Rare! ' : '') + 'You got a ' + n.toLowerCase(); jot('Lucky roll gave me a ' + n.toLowerCase() + ' (' + r.tier + ')'); Sfx.play(r.tier === 'common' ? 'buy' : 'fanfare'); } save(); draw(); return; }
  if (d.giftitem) { const key = (document.getElementById('gi') || {}).value, [g, k, id] = (key || '').split('.'), p = key ? priceOf(g, k, id) : 0; if (!key) return; if ((st.coins || 0) < p) { msg = 'Need ' + (p - (st.coins || 0)) + ' more coins'; draw(); return; } Net.gift(visit, 'item:' + key).then(() => { st.coins -= p; jot('Gave a ' + itemName(key).toLowerCase() + ' to a friend'); save(); msg = 'Sent a ' + esc(itemName(key).toLowerCase()) + '!'; draw(); }).catch(x => { msg = esc(x.message); draw(); }); return; }
  if (d.snap) { snapshot(); return; }
  if (d.box) { const r = Pet.openBox(st, Date.now(), Math.random, shopPool()); if (r.ok) { st = r.s; Sfx.play('fanfare'); msg = 'Gift box: +' + r.gain + ' coins' + (r.item ? ' and a new ' + optName(...r.item.split('.')).toLowerCase() + '!' : ''); jot('Opened the gift box' + (r.item ? ' and found a ' + optName(...r.item.split('.')).toLowerCase() : '')); save(); } draw(); return; }
  if (d.mood) { const r = Pet.checkin(st, d.mood, Date.now()); if (r.ok) { st = r.s; moodMsg = MOODMSG[d.mood]; Sfx.play('ok'); if (r.first) msg = '+3 coins'; save(); } draw(); return; }
  if (d.pref) { prefs[d.pref] = !prefs[d.pref]; applyPrefs(); Sfx.play('ok'); draw(); return; }
  if (d.focus) { const r = Pet.focusStart(st, +d.focus, Date.now()); if (r.ok) st = r.s; save(); draw(); return; }
  if (d.hc !== undefined) { st.hardcore = d.hc === '1'; st = Pet.decay(st, Date.now()); save(); queueSync(); draw(); return; }
  if (d.hit !== undefined) { if (game && +d.hit === game.cell) { game.score++; Sfx.play('pop'); game.cell = Math.floor(Math.random() * 9); draw(); } return; }
  if (d.a === 'fstop') { delete st.focus; save(); draw(); return; }
  if (d.g) { startGame(d.g); return; }
  if (d.ct !== undefined) { if (game && game.f && game.f[+d.ct]) { game.f[+d.ct] = 0; game.score++; Sfx.play('pop'); draw(); } return; }
  if (d.mc !== undefined) { const i = +d.mc; if (!game || !game.cards || game.lock || game.open.indexOf(i) >= 0 || game.done.indexOf(i) >= 0) return; game.open.push(i); Sfx.play('pop');
    if (game.open.length === 2) { game.score++; const [x, y] = game.open; if (game.cards[x] === game.cards[y]) { game.done.push(x, y); game.open = []; if (game.done.length === 12) { endGame(); return; } } else { game.lock = 1; setTimeout(() => { if (game) { game.open = []; game.lock = 0; draw(); } }, 700); } }
    draw(); return; }
  if (d.adv) { const r = Pet.go(Pet.decay(st, Date.now()), d.adv, Date.now()); st = r.s; msg = r.msg; save(); queueSync(); draw(); return; }
  if (d.buddy !== undefined) { st.buddy = d.buddy; save(); queueSync(); draw(); return; }
  if (d.keep !== undefined) { st.keepBaby = d.keep === '1'; save(); queueSync(); draw(); return; }
  if (d.set) { const [g, k, id] = d.set.split('.'); if (!lvOk(g, k, id)) { msg = 'Reach level ' + Pet.TIERLV[tierOf(g, k, id)] + ' to buy this, or try a lucky roll'; Sfx.play('err'); draw(); return; } if (!isOwned(g, k, id)) { const r = Pet.buy(st, keyOf(g, k, id), priceOf(g, k, id)); st = r.s; msg = r.msg; Sfx.play(r.ok ? 'buy' : 'err'); if (!r.ok) { draw(); return; } jot('Got new ' + optName(g, k, id).toLowerCase()); } st[g] = Object.assign({}, st[g]); if (id) st[g][k] = id; else delete st[g][k]; st[g] = g === 'wear' ? Sprites.cleanWear(st[g]) : Sprites.cleanRoom(st[g]); save(); queueSync(); draw(); return; }
  if (d.visit) { visit = d.visit; draw(); return; }
  if (d.a === 'push') { Push.enable(Net.id()).then(draw, draw); return; }
  if (d.a === 'back') { visit = null; draw(); return; }
  if (d.a === 'join') { const code = document.getElementById('gc').value; net = 'Joining...'; draw(); Net.join(code, st.name).then(sync).catch(x => { net = x.message; draw(); document.getElementById('gc').value = code; }); return; }
  if (['wave', 'snack', 'cheer', 'coins', 'hug'].indexOf(d.a) >= 0) { if (d.a === 'coins' && (st.coins || 0) < 10) { msg = 'Need 10 coins to send'; draw(); return; } Net.gift(visit, d.a).then(() => { if (d.a === 'coins') { st.coins -= 10; save(); } msg = { wave: 'Waved!', snack: 'Snack sent!', cheer: 'Cheered!', coins: 'Sent 10 coins!', hug: 'Hug sent!' }[d.a]; draw(); }).catch(x => { msg = esc(x.message); draw(); }); return; }
  if (d.a === 'hugask') { const r = Pet.askHug(st, Date.now()); if (r.ok) { st = r.s; save(); queueSync(); msg = 'Asked. Friends can see it and send a hug.'; } else msg = 'Already asked a little while ago'; draw(); return; }
  if (d.a === 'monthly') { const r = Pet.monthly(st, Date.now(), Micro.monthly); if (r.ok) { st = r.s; if (!st.buddy) st.buddy = r.id; msg = r.had ? 'You already had the ' + Micro.name(r.id) + ' this month. See you next month!' : 'New micropet: ' + Micro.name(r.id) + '!'; if (!r.had) jot('Got this month\'s micropet, the ' + Micro.name(r.id).toLowerCase()); Sfx.play('fanfare'); save(); queueSync(); } draw(); return; }
  if (d.a === 'a2hs') { prefs.a2hs = true; applyPrefs(); draw(); return; }
  if (d.a === 'showcode') { showCode = !showCode; draw(); return; }
  if (d.a === 'recover') { const code = (document.getElementById('rc') || {}).value; net = 'Looking for your pet...'; draw(); Net.recover(code).then(j => { if (!j.pet) throw new Error('No pet saved under that code'); st = Object.assign({}, j.pet, j.prog ? JSON.parse(j.prog) : {}); net = ''; migrate(); save(); tab = 'pet'; msg = j.prog ? 'Welcome back! Your coins, items and journal are restored.' : 'Welcome back! (No progress backup found, only the pet.)'; draw(); sync(); }).catch(x => { net = esc(x.message); draw(); }); return; }
  if (d.deal) { const [g, k, id] = d.deal.split('.'); if (deals().indexOf(d.deal) < 0 || isOwned(g, k, id)) { draw(); return; } const r = Pet.buy(st, d.deal, dealPrice(d.deal)); st = r.s; msg = r.ok ? 'Bought the ' + optName(g, k, id).toLowerCase() + ' at 30% off. Wear it from the lists below.' : r.msg; Sfx.play(r.ok ? 'buy' : 'err'); if (r.ok) { jot('Got a ' + optName(g, k, id).toLowerCase() + ' from the daily deals'); save(); } draw(); return; }
  if (d.sp) { draft.species = d.sp; draft.name = (document.getElementById('nm') || {}).value; draw(); return; }
  if (d.col) { draft.color = d.col; draft.name = (document.getElementById('nm') || {}).value; draw(); return; }
  if (d.a === 'start') { st = Pet.fresh(draft.species, draft.color, (document.getElementById('nm').value.trim() || 'Mochi').slice(0, 12), Date.now()); migrate(); }
  else if (d.a === 'tap') { if (++taps >= 5) { st.hatchedAt = Date.now(); st.t = Date.now(); taps = 0; msg = 'It hatched!'; jot('Hatched today. Hello, ' + st.name + '!'); } }
  else if (d.a === 'reset') { if (!confirmReset) { confirmReset = true; draw(); return; } st = null; draft = { species: 'corgi', color: COLORS[0] }; try { localStorage.removeItem(KEY); } catch (e) {} confirmReset = false; draw(); return; }
  else { const r = Pet.act(st, d.a, Date.now()); st = r.s; msg = r.msg; Sfx.play(r.ok ? 'ok' : 'err'); if (r.ok) { const e = Pet.earn(st, d.a, Date.now()); st = e.s; msg += ' +' + e.gain + ' coins'; } }
  confirmReset = false; if (st) { save(); queueSync(); } draw();
});
setInterval(() => { if (st && st.hatchedAt && !document.hidden) { msg = ''; if (!typing()) { draw(); save(); } } }, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { msg = ''; draw(); sync(); } });
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
draw(); sync(); setInterval(() => { if (!document.hidden) sync(); }, 60000);
}
