const COLORS = ['#8a63e8']; // colour is now set by the breed; kept so old saves and friends' data still load
const LEGACY = Sprites.LEGACY, nm = k => Sprites.name(LEGACY[k] || k);
const SCALE = { baby: .6, child: .8, teen: .9, adult: 1 };
const KEY = 'pixelpet.v1', $ = document.getElementById('app');
let st = null, draft = { species: 'corgi', color: COLORS[0] }, msg = '', taps = 0, confirmReset = false, tab = 'pet', visit = null, friends = [], net = '', busy = false, timer = 0;
// A save must be a real pet object. If the main copy is broken, fall back to the rolling backup instead of starting over.
const readSave = k => { try { const v = JSON.parse(localStorage.getItem(k)); return v && typeof v === 'object' && !Array.isArray(v) && v.species ? v : null; } catch (e) { return null; } };
st = readSave(KEY) || readSave(KEY + '.bak');
let lastSaved = '', bakAt = 0;
const save = () => { try { const j = JSON.stringify(st); if (j === lastSaved) return; localStorage.setItem(KEY, j); if (lastSaved && Date.now() - bakAt > 3e5) { localStorage.setItem(KEY + '.bak', lastSaved); bakAt = Date.now(); } lastSaved = j; } catch (e) {} };
const sprite = (sp, col, mood, size, wear, form) => Sprites.render(LEGACY[sp] || sp, mood, size, wear, form);
// Birds start as a round baby (Mochi) and grow into the adult (Chubby) unless keepBaby is on.
const look = (p, stage) => { const sp = LEGACY[p.species] || p.species, form = Sprites.forms(sp) ? (p.keepBaby || stage === 'baby' || stage === 'child' ? 'baby' : 'adult') : undefined; const fm = Pet.form(p, Date.now()); return { sp, form, k: (form === 'baby' && (stage === 'teen' || stage === 'adult') ? 1 : SCALE[stage] || 1) * (FORMK[fm] || 1), fm }; };
const FORMK = { play: .95, feed: 1.1, sleep: 1.06, wash: 1 };
const allPets = () => [st].concat(st.others || []);
const firstHatch = () => Math.min(...allPets().map(p => p.hatchedAt).filter(Boolean)); // Infinity while nothing has hatched
// A pet that is not the one being looked after: always drawn content, small, with its own outfit and dye.
const miniPet = p => { const l = look(p, Pet.stage(p, Date.now())), draw = wear => Sprites.inner(l.sp, p.asleep ? 'sleep' : 'happy', l.k, wear, l.form); return `<svg viewBox="0 0 34 34" shape-rendering="crispEdges" aria-hidden="true">${tint(draw(p.wear), p, () => draw({}))}</svg>`; };
// Friends are named by their owner name where they have one, so switching pets does not look like a new person.
const who = f => !f.pet.owner ? f.nick : friends.some(x => x.id !== f.id && x.pet.owner === f.pet.owner) ? f.pet.owner + ' (' + f.pet.name + ')' : f.pet.owner;
// The script and old swaps know people by whichever pet they had at the time, so match any of their pets.
const friendByName = n => friends.find(x => x.nick === n) || friends.find(x => (x.pet.pals || []).some(p => p.name === n));
const whoFrom = n => { const f = friendByName(n); return f ? who(f) : n; };
// Coat finishes are colour filters unlocked one per level from level 2.
const FIN = ['', 'Frosty', 'Midnight', 'Golden', 'Ghostly', 'Neon', 'Sepia'], FINCSS = ['', 'saturate(.45) brightness(1.15)', 'brightness(.62) saturate(1.2)', 'sepia(.8) saturate(1.6)', 'grayscale(1) opacity(.8) brightness(1.2)', 'saturate(2.4) contrast(1.1)', 'sepia(1)'];
const cleanMk = m => /^m[1-3]$/.test(m || '') ? m : '', MKS = ['', 'Spots', 'Stripes', 'Speckles'];
const MKP = { m1: [[15, 17], [22, 15], [29, 18], [18, 24], [26, 23], [32, 27], [14, 29], [22, 29]].map(([x, y]) => `<rect x="${x}" y="${y}" width="3" height="2"/>`).join(''), m2: Array.from({ length: 8 }, (_, i) => `<rect x="8" y="${10 + i * 3.5}" width="32" height="1.5"/>`).join(''), m3: Array.from({ length: 34 }, (_, i) => `<rect x="${10 + (i * 7) % 28}" y="${11 + (i * 11) % 24}" width="1" height="1"/>`).join('') };
let mkN = 0;
const markOver = (p, body) => { const m = cleanMk(p.mark); if (!m) return ''; const id = 'mk' + (++mkN); return `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="48" height="44"><filter id="${id}f" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0"/></filter><g filter="url(#${id}f)">${body()}</g></mask><g mask="url(#${id})" fill="#3a2a4a" fill-opacity=".3">${MKP[m]}</g>`; };
const cleanFin = f => /^f[1-6]$/.test(f || '') ? f : '';
const filt = (d, f) => [Sprites.cleanDye(d) ? `hue-rotate(${(d.slice(1) * 37) % 360}deg)` : '', cleanFin(f) ? FINCSS[+f.slice(1)] : ''].filter(Boolean).join(' ');
const tint = (markup, p, body) => (markup += body ? markOver(p, body) : '', filt(p.dye, p.finish)) ? `<g style="filter:${filt(p.dye, p.finish)}">${markup}</g>` : markup;
// A pet that is out on a trip is left out of the room (friends' rooms look empty); `show` keeps it in, for our own Wardrobe and room photo.
const win = (title, html, room) => `<section class="win${room ? ' room' : ''}"><div class="bar" aria-hidden="true"><span>${title}</span><i></i></div>${html}</section>`;
const roomView = (p, mood, stage, own, show) => {
  const l = look(p, stage), me = own === true || own === 'snap', b = (Micro.has(p.buddy) ? `<g class="mb">${Micro.svg(p.buddy, 36, 34, 1)}</g>` : '') + (me ? visitMarkup() + wildMarkup() : '') + formMarkup(l.fm);
  return Sprites.scene(roomFor(p), p.trip && !show ? '' : tint(Sprites.inner(l.sp, mood, l.k, p.wear, l.form), p, () => Sprites.inner(l.sp, mood, l.k, {}, l.form)), b).replace(/<\/svg>$/, skyMarkup(own === 'snap') + (Life.bday(p, Date.now()) ? confetti() : '') + '</svg>');
};
const confetti = () => ['#ff6fa5,6,3', '#ffe14d,14,9', '#6fbf6a,22,4', '#4a9bd9,31,8', '#a77be0,40,3', '#ff9a4d,9,15', '#ffe14d,36,14', '#ff6fa5,26,12'].map(c => { const [f, x, y] = c.split(','); return `<rect x="${x}" y="${y}" width="2" height="1" fill="${f}"/>`; }).join('');
// Little marks that show a pet's growth form around it.
const formMarkup = f => ({ wash: '<rect x="11" y="17" width="1" height="1" fill="#fff6a0"/><rect x="37" y="20" width="1" height="1" fill="#fff6a0"/><rect x="34" y="14" width="2" height="1" fill="#fff"/>', play: '<rect x="3" y="27" width="4" height="1" fill="#fff" fill-opacity=".8"/><rect x="5" y="30" width="3" height="1" fill="#fff" fill-opacity=".8"/>', sleep: '<rect x="35" y="15" width="1" height="1" fill="#f59ab8"/><rect x="37" y="15" width="1" height="1" fill="#f59ab8"/><rect x="35" y="16" width="3" height="1" fill="#f59ab8"/><rect x="36" y="17" width="1" height="1" fill="#f59ab8"/>', feed: '<rect x="9" y="41" width="1" height="1" fill="#e9b872"/><rect x="38" y="40" width="1" height="1" fill="#e9b872"/>' })[f] || '';
// The room follows the clock (night, dusk) and the season (snow, leaves, petals). Drawn on top, never saved.
function skyMarkup(still) {
  const d = new Date(), h = d.getHours(), m = d.getMonth() + 1; let o = '';
  if (h >= 20 || h < 6) o += '<rect width="48" height="44" fill="#141c4a" fill-opacity=".36"/>'; else if (h >= 17 && h < 20) o += '<rect width="48" height="44" fill="#ff9a3c" fill-opacity=".12"/>'; else if (h < 8) o += '<rect width="48" height="44" fill="#ff9fb5" fill-opacity=".08"/>';
  const fall = m === 12 || m <= 2 ? '#ffffff' : m === 10 || m === 11 ? '#e8833a' : m === 3 || m === 4 ? '#ffb3c8' : (m >= 6 && m <= 8 && (h >= 20 || h < 5)) ? '#fff08a' : '';
  if (fall && !still) for (let i = 0; i < 7; i++) o += `<rect class="fl" x="${4 + i * 6.5}" y="0" width="1" height="1" fill="${fall}" style="animation-delay:${-i * 1.1}s;animation-duration:${5 + i % 3}s"/>`;
  return o;
}
const egg = c => `<svg viewBox="0 0 120 140" shape-rendering="crispEdges" role="img" aria-label="Egg"><path d="M60 6C28 6 10 56 10 90c0 30 22 46 50 46s50-16 50-46C110 56 92 6 60 6Z" fill="#fff" stroke="#10302a" stroke-width="5"/><g fill="${c}"><rect x="34" y="52" width="14" height="14"/><rect x="70" y="40" width="14" height="14"/><rect x="58" y="86" width="14" height="14"/><rect x="30" y="100" width="10" height="10"/><rect x="84" y="92" width="10" height="10"/></g></svg>`;

const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
// Friends' pets come from other people's phones, so never trust their fields.
const cleanBd = b => { if (!b || typeof b !== 'object') return undefined; const n = k => Math.max(0, Math.min(99999999, Math.floor(+b[k]) || 0)); return { x: n('x'), l: n('l'), ld: typeof b.ld === 'string' ? b.ld.slice(0, 12) : '', b: n('b'), c: n('c'), p: n('p'), k: n('k'), m: n('m'), f: n('f') }; };
const safe = p => JSON.parse(JSON.stringify(p), (k, v) => k === 'toString' || k === 'valueOf' || (typeof v === 'string' && v in Object.prototype) ? undefined : v);
const clean = raw => (p => ({ pals: Array.isArray(p.pals) ? p.pals.slice(0, 2).filter(Boolean).map(x => clean(Object.assign({}, x, { pals: null }))) : [],  species: Sprites.has(p.species) ? p.species : (LEGACY[p.species] || 'corgi'), color: /^#[0-9a-f]{6}$/i.test(p.color) ? p.color : COLORS[0], name: String(p.name || '?').slice(0, 12), owner: String(p.owner || '').slice(0, 12), hatchedAt: +p.hatchedAt || 0, t: +p.t || Date.now(), hunger: +p.hunger || 10, fun: +p.fun || 10, energy: +p.energy || 10, clean: +p.clean || 10, asleep: !!p.asleep, keepBaby: !!p.keepBaby, dye: Sprites.cleanDye(p.dye), buddy: Micro.has(p.buddy) ? p.buddy : '', trip: p.trip && Pet.ADV[p.trip.id] ? { id: p.trip.id, end: +p.trip.end || 0 } : undefined, wear: Sprites.cleanWear(p.wear), room: Sprites.cleanRoom(p.room), hugAsk: +p.hugAsk || 0, quirk: Pet.QUIRKS.indexOf(p.quirk) >= 0 ? p.quirk : '', finish: cleanFin(p.finish), mark: cleanMk(p.mark), care: ['feed', 'play', 'wash', 'sleep'].reduce((o, k) => (o[k] = Math.min(9999, +((p.care || {})[k]) || 0), o), {}), createdAt: +p.createdAt || 0, lv: Math.max(1, Math.min(999, +p.lv || 1)), tricks: Array.isArray(p.tricks) ? p.tricks.filter(t => Life.TRICKS[t]).slice(0, 5) : [], bd: cleanBd(p.bd), md: cleanMd(p.md), qa: p.qa && typeof p.qa.d === 'string' && p.qa.a >= 0 && p.qa.a < 4 ? { d: p.qa.d.slice(0, 12), a: +p.qa.a } : undefined }))(safe(raw));
const IP = { a: '#9a9ab0', k: '#6b4a3a', r: '#f0645a', g: '#6fbf73', w: '#fff', b: '#5aa9e6', d: '#3f7fb8', c: '#a8def5', y: '#ffc94d', p: '#f59ab8', n: '#c98a5a', o: '#ffb27a' };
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
  mountain: ['....w...', '...www..', '...aaa..', '..aaaaa.', '.aaaaaaa', 'aaaaaaaa', 'aaaaaaaa', 'gggggggg'],
  tent: ['...r....', '..rrr...', '.rrrrr..', 'rrrwrrr.', 'rrrwrrrr', 'rrwwwrrr', 'rrw.wrrr', 'nnnnnnnn'],
  town: ['..r..rr.', '.rrr.rrr', 'rrrrrrrr', 'wwwwwwww', 'wywwwyww', 'wywwwyww', 'wwwwwnww', 'wwwwwnww'],
  tree: ['...gg...', '..gggg..', '.gggggg.', 'gggggggg', '.gggggg.', '...nn...', '...nn...', '...nn...'],
  heart: ['.rr..rr.', 'rrrrrrrr', 'rrrrrrrr', 'rrrrrrrr', '.rrrrrr.', '..rrrr..', '...rr...', '........']
};
const icCache = {};
const ic = k => icCache[k] || (icCache[k] = `<svg class="ic" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true">${(() => { const by = {}; IC[k].forEach((r, y) => [...r].forEach((c, x) => { if (IP[c]) (by[IP[c]] || (by[IP[c]] = [])).push(`M${x} ${y}h1v1h-1z`); })); return Object.keys(by).map(c => `<path fill="${c}" d="${by[c].join('')}"/>`).join(''); })()}</svg>`);
const ui = { f: 'street', x: 'out', p: 'games', w: 'wear', wc: 'hat', rc: 'wall' };
const seg = (g, opts) => `<div class="seg" role="tablist">${opts.map(([v, l]) => `<button role="tab" aria-selected="${ui[g] === v}" class="${ui[g] === v ? 'on' : ''}" data-seg="${g}:${v}">${l}</button>`).join('')}</div>`;
const badge = k => { const now = Date.now(); if (k === 'pet') return st.box !== Pet.dayKey(now) || !!st.unread; if (k === 'garden') return (st.garden || []).some(p => p && Life.ready(p, now)) || !!(st.story && Life.storyNow(st, now)); if (k === 'friends') return friends.some(f => (f.pet.hugAsk && now - f.pet.hugAsk < 864e5) || Life.bday(f.pet, now)) || (st.inbox || []).length > 0; return false; };
const tabs = () => `<nav class="tabs" aria-label="Main">${[['pet', 'Home', 'home'], ['garden', 'Explore', 'sprout'], ['play', 'Play', 'star'], ['wardrobe', 'Wardrobe', 'hat'], ['friends', 'Friends', 'heart']].map(([k, l, i]) => `<button data-tab="${k}"${tab === k ? ' class="on" aria-current="page"' : ''}>${ic(i)}<span>${l}</span>${badge(k) && tab !== k ? '<i class="bd" aria-label="Something new"></i>' : ''}</button>`).join('')}</nav>`;
const dyeSvg = (svg, p) => filt(p.dye, p.finish) ? svg.replace('<svg ', `<svg style="filter:${filt(p.dye, p.finish)}" `) : svg;
const poseCache = new Map();
function pose(p) {
  const now = Date.now(), s = Pet.decay(p, now), m = Pet.mood(s), g = Pet.stage(s, now), key = JSON.stringify([p.species, p.wear, p.room, p.dye, p.finish, p.mark, p.buddy, p.keepBaby, m, g, p.trip && 1, p.care, Math.floor(now / 6e5)]), hit = poseCache.get(key);
  if (hit) return Object.assign({ s }, hit);
  const l = look(s, g), v = { m, svg: dyeSvg(sprite(s.species, s.color, m, l.k, s.wear, l.form), s), room: roomView(s, m, g) }; if (poseCache.size > 40) poseCache.clear(); poseCache.set(key, v); return Object.assign({ s }, v);
}
const PRICE = { hat: 90, neck: 60, face: 75, back: 150, wall: 45, floor: 45, deco: 60, rug: 60, left: 75, right: 75 }, PRICE_ID = { crown: 180, tophat: 120, shades: 105, wizard: 180, chef: 90, flower: 75, bell: 60, medal: 105, rosy: 90, starry: 135, wings: 195, fairy: 135, sofa: 150, vase: 75, globe: 105, snowman: 90, moon: 75, santa: 120, antlers: 105, pumpkin: 105, xmastree: 120, armchair: 135, bookcase: 120, toybox: 105, fishbowl: 90, teddy: 90, tree: 120, shelf: 90, clock: 75, stars: 75, meadow: 75, heart: 90, catears: 90, bunnyears: 105, halo: 135, cowboy: 120, sprout: 75, pirate: 150, heartg: 105, nerd: 90, goggles: 120, lei: 75, pearls: 135, bandana: 75, scarf3: 60, pendant: 150, backpack: 120, batwings: 195, butterfly: 210, cape2: 150, beanbag: 105, tv: 150, piano: 240, fireplace: 225, palm: 105, telescope: 165, easel: 135, trophy: 180, rainbow: 90, mirror: 120, fairylights: 105, landscape: 135, flag: 75, sun: 120, starrug: 105, leaf: 75, checker: 90, marble: 90, carpet: 75, sand: 60 };
Object.assign(PRICE_ID, Sprites.PRICES);
const keyOf = (g, k, id) => g + '.' + k + '.' + id;
const priceOf = (g, k, id) => !id || id === 'none' || (g === 'room' && ((Sprites.DEF[k] === id && (!st.blank || k === 'wall' || k === 'floor')) || (curPlace() !== 'home' && defOf(k) === id))) ? 0 : PRICE_ID[id] || PRICE[k];
const isOwned = (g, k, id) => priceOf(g, k, id) === 0 || (st.owned || []).indexOf(keyOf(g, k, id)) >= 0;
// Old saves: everything already worn counts as owned, and a one-time starter purse lets you try the shop.
function migrate() {
  if (!st || st.coins !== undefined) return;
  st.coins = 0; st.owned = [];
  ['wear', 'room'].forEach(g => Object.keys(st[g] || {}).forEach(k => { if (!isOwned(g, k, st[g][k])) st.owned.push(keyOf(g, k, st[g][k])); }));
  save();
}
migrate();
const boardStats = s => { const L = Pet.loginState(s, Date.now()), h = s.hi || {}; return { x: Math.max(0, Math.round(s.xp || 0)), l: L.claimed ? L.n : L.total, ld: s.login ? s.login.day : '', b: L.best, c: (s.owned || []).length + (s.micro || []).length + (s.album || []).length + Object.keys(s.museum || {}).length + (s.recipes || []).length, p: h.pop || 0, k: h.catch || 0, m: h.memory || 0, f: h.fish || 0 }; };
const pub = () => { const stand = st.hatchedAt ? null : (st.others || []).filter(p => p.hatchedAt).pop(), base = stand ? Object.assign({}, st, stand, { t: Date.now() }) : st; const o = Object.assign({}, base, { lv: Pet.LVL(st.xp), bd: boardStats(st), md: todayMoodPub() }); const pals = (st.others || []).filter(p => p.hatchedAt && p !== stand).map(p => Object.fromEntries(['species', 'name', 'hatchedAt', 'keepBaby', 'wear', 'dye', 'finish', 'mark', 'asleep', 'form'].filter(k => p[k]).map(k => [k, p[k]]))); delete o.pals; ['others', 'coins', 'breath', 'owned', 'streak', 'quests', 'micro', 'focus', 'games', 'box', 'moods', 'journal', 'visitDay', 'xp', 'tickets', 'levelUp', 'pity', 'cards', 'monthly', 'vis', 'visAt', 'login', 'hi', 'freeTrick', 'album', 'ev', 'best', 'play', 'recap', 'seeds', 'pantry', 'garden', 'recipes', 'museum', 'trick', 'prac', 'story', 'stories', 'letters', 'letterWeek', 'unread', 'qaPaid', 'bday', 'rooms', 'place', 'inbox', 'esc', 'storyAt', 'advDay'].forEach(k => delete o[k]); if (pals.length && JSON.stringify(o).length + JSON.stringify(pals).length < 3900) o.pals = pals; return o; };
const PK = 'pixelpet.prefs';
let prefs = { buzz: true, sound: true, big: false, calm: false, a2hs: false, amb: '' }; try { prefs = Object.assign(prefs, JSON.parse(localStorage.getItem(PK))); } catch (e) {}
const applyPrefs = () => { Sfx.set(prefs.sound); document.documentElement.classList.toggle('bigtext', prefs.big); document.documentElement.classList.toggle('calm', !!(prefs.calm || prefs.low)); try { localStorage.setItem(PK, JSON.stringify(prefs)); } catch (e) {} };
applyPrefs();
