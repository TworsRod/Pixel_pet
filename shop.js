const SEASON = { santa: [12, 1, 1, 5], antlers: [12, 1, 1, 5], xmastree: [12, 1, 1, 5], snowman: [12, 1, 1, 5], pumpkin: [10, 15, 11, 2] };
const inSeason = id => { const s = SEASON[id]; if (!s) return true; const d = new Date(), v = (d.getMonth() + 1) * 100 + d.getDate(), a = s[0] * 100 + s[1], b = s[2] * 100 + s[3]; return a <= b ? v >= a && v <= b : v >= a || v <= b; };
const jot = text => { st = Pet.note(st, text, Date.now()); };
const MOODMSG = { great: 'So glad! Let\'s have a lovely day.', good: 'Nice. Small good days add up.', okay: 'Okay is fine. I\'m right here.', low: 'Thanks for telling me. Go gently today.', rough: 'That sounds hard. I\'m staying close. Be kind to yourself.' };
let moodMsg = '';
const shopPool = () => { const o = []; WARD.forEach(([, g, k]) => (g === 'wear' ? Object.keys(Sprites.ITEMS[k]) : Object.keys(Sprites.RK[k])).forEach(id => { if (priceOf(g, k, id) > 0 && inSeason(id) && !isOwned(g, k, id)) o.push(keyOf(g, k, id)); })); return o; };
const todayMood = () => (st.moods || {})[Pet.dayKey(Date.now())];
const row = (icon, title, sub, attr, hot) => `<button class="rw${hot ? ' hot' : ''}" ${attr}>${ic(icon)}<span><b>${title}</b><small>${sub}</small></span><span class="go">&gt;</span></button>`;
// Home's "Today" list: only things that are actually waiting for you.
const loginBox = () => {
  const L = Pet.loginState(st, Date.now()), cells = Pet.LOGIN.map((r, i) => {
    const cls = L.claimed ? (i < L.cur ? 'done' : i === L.cur ? 'done now' : '') : (i < L.cur ? 'done' : i === L.cur ? 'now' : '');
    return `<div class="lc ${cls}"><small>Day ${i + 1}</small>${ic(r.t ? 'star' : 'coin')}<b>${r.t ? r.c + ' + roll' : r.c}</b></div>`;
  }).join('');
  return `<div class="panel login"><div class="lh"><b>Login streak: ${L.claimed ? L.n : L.total} ${(L.claimed ? L.n : L.total) === 1 ? 'day' : 'days'}</b><small>Best ${Math.max(L.best, L.claimed ? L.n : 0)}</small></div><div class="cal">${cells}</div>` +
    (L.claimed ? `<p class="say" style="margin:8px 0 0">Claimed. Come back tomorrow for day ${(L.cur + 1) % 7 + 1}.</p>` : `<button class="big small" data-login="1">Claim day ${L.cur + 1}: ${Pet.LOGIN[L.cur].c} coins${Pet.LOGIN[L.cur].t ? ' + a free lucky roll' : ''}</button><p class="say" style="margin:6px 0 0"><small>${L.total ? 'Skip a day and it starts again at day 1.' : 'Come back every day. Day 7 gives a free lucky roll.'}</small></p>`) + `</div>`;
};
const dailyBox = () => {
  const d = Pet.dayKey(Date.now()), mood = todayMood(), rows = [];
  if (Net.joined() && !(st.qa && st.qa.d === d)) rows.push(row('flower', 'Question of the day', 'Answer to see what friends said', 'data-tab="friends"'));
  const ev = eventRow(); if (ev) rows.push(ev);
  return `<h2 class="grp">Today</h2>${loginBox()}${rows.length ? `<div class="rows" style="margin-top:10px">${rows.join('')}</div>` : ''}${vis()}<div class="panel" style="margin:14px 3px 0;padding:10px 12px"><p class="say" style="margin:0 0 8px">${mood ? esc(moodMsg || MOODMSG[mood]) : esc(moodLine() || 'How are you feeling today?')}</p><div class="chips mood" style="margin:0">${Pet.MOODS.map(k => `<button class="chip${mood === k ? ' sel' : ''}" data-mood="${k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div>${moodExtra()}</div>`;
};
const journalBox = () => { const j = (st.journal || []).slice(-8).reverse(); return `<h2 class="grp">${esc(st.name)}'s journal</h2>` + (j.length ? `<ul class="jr">${j.map(e => `<li><b>${new Date(e.t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</b> ${esc(e.x)}</li>`).join('')}</ul>` : '<p class="say">Nothing yet. It fills in as you play.</p>'); };
const visitMarkup = () => {
  if (!friends.length) return ''; const f = friends.find(x => x.id === Pet.visitor(friends.map(y => y.id), Date.now())); if (!f) return '';
  const l = look(f.pet, Pet.stage(f.pet, Date.now())); return `<svg x="0" y="27" width="13" height="13" viewBox="0 0 34 34" overflow="visible">${Sprites.inner(l.sp, 'happy', l.k, f.pet.wear, l.form)}</svg>`;
};
function snapshot() {
  const m = Pet.mood(st), sg = Pet.stage(st, Date.now()), svg = roomView(st, m, sg, 'snap', true).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="880" '), img = new Image();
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
  if (isOwned(g, k, id)) { const back = Math.floor(priceOf(g, k, id) / 2); st.coins = (st.coins || 0) + back; return esc(whoFrom(from)) + ' sent you a ' + optName(g, k, id).toLowerCase() + ' (you had it, +' + back + ' coins)'; }
  st.owned = (st.owned || []).concat(key); jot(whoFrom(from) + ' gave me a ' + optName(g, k, id).toLowerCase()); return esc(whoFrom(from)) + ' sent you a ' + optName(g, k, id).toLowerCase() + '!';
}
const giftPicker = () => { const o = shopPool().map(key => [key, itemName(key), priceOf(...key.split('.'))]).sort((a, b) => a[2] - b[2]); return `<h2 class="grp">Gift an item</h2><div class="giftrow"><select id="gi" aria-label="Item to gift">${o.map(([key, n, p]) => `<option value="${key}">${n} · ${p} coins</option>`).join('')}</select><button class="chip" data-giftitem="1">Send</button></div><p class="say">You pay the price, they get the item (or half back if they already have it).</p>`; };
const lvUnlock = () => { const L = Pet.LVL(st.xp) - 1, opts = (p, label, cur, none) => `<option value="${p}0"${!cur ? ' selected' : ''}>${none}</option>` + Array.from({ length: L }, (_, i) => `<option value="${p}${i + 1}"${cur === p + (i + 1) ? ' selected' : ''}>${label} ${i + 1}</option>`).join('');
  return `<h2 class="grp">Level unlocks</h2><p class="say">Every level adds a new wallpaper, floor, rug, poster and pet dye. They never run out.</p><div class="giftrow"><select data-gen="wall" aria-label="Wallpaper">${opts('g', 'Wallpaper', getRoom().wall, 'Wallpaper: shop ones')}</select><select data-gen="floor" aria-label="Floor">${opts('h', 'Floor', getRoom().floor, 'Floor: shop ones')}</select><select data-gen="rug" aria-label="Rug">${opts('r', 'Rug', getRoom().rug, 'Rug: shop ones')}</select><select data-gen="deco" aria-label="Poster">${opts('p', 'Poster', getRoom().deco, 'Poster: shop ones')}</select><select data-gen="dye" aria-label="Pet dye">${opts('d', 'Dye', st.dye, 'Dye: natural')}</select><select data-gen="fin" aria-label="Coat finish"><option value="f0">Finish: none</option>${FIN.slice(1).map((n, i) => i + 2 <= Pet.LVL(st.xp) ? `<option value="f${i + 1}"${st.finish === 'f' + (i + 1) ? ' selected' : ''}>${n} finish</option>` : '').join('')}</select><select data-gen="mark" aria-label="Coat markings"><option value="m0">Markings: none</option>${MKS.slice(1).map((n, i) => 2 * i + 3 <= Pet.LVL(st.xp) ? `<option value="m${i + 1}"${st.mark === 'm' + (i + 1) ? ' selected' : ''}>${n}</option>` : '').join('')}</select></div>`; };
const buddyBox = () => { const have = st.micro || []; return `<h2 class="grp">Micropet in the room</h2>` + (have.length ? `<div class="chips">${['', ...have].map(id => `<button class="chip${(st.buddy || '') === id ? ' sel' : ''}" data-buddy="${id}">${id ? Micro.name(id) : 'None'}</button>`).join('')}</div>` : '<p class="say">Find micropets on adventures.</p>'); };
const advBox = () => {
  if (st.trip) { const left = Math.max(0, Math.ceil((st.trip.end - Date.now()) / 60000)), a = Pet.ADV[st.trip.id], pc = Math.max(0, Math.min(100, Math.round(100 - left / a.mins * 100))); return `<h2 class="grp">Out now</h2><div class="panel" style="margin:0 3px;padding:10px 12px"><b>${esc(st.name)} is at the ${a.name.toLowerCase()}</b><div class="xp" role="img" aria-label="${pc} percent of the trip"><i style="width:${pc}%"></i></div><small style="color:var(--soft)">Back in ${left >= 60 ? Math.floor(left / 60) + ' h ' + (left % 60) + ' min' : left + ' min'}</small></div>`; }
  return `<h2 class="grp">Go out</h2><div class="rows">${Object.keys(Pet.ADV).map(k => { const a = Pet.ADV[k], n = Pet.tripsLeft(st, k, Date.now()); return `<button class="rw${n ? '' : ' off'}" data-adv="${k}">${ic(ADVIC[k])}<span><b>${a.name}</b><small>${a.mins >= 60 ? a.mins / 60 + ' h' : a.mins + ' min'} · ${a.coins[0]} to ${a.coins[1]} coins · ${n} left today</small></span><span class="go">&gt;</span></button>`; }).join('')}</div><p class="say">${(st.micro || []).length} of ${Micro.ids.length} micropets found</p>`;
};
const dealPrice = key => Math.round(priceOf(...key.split('.')) * .7);
const shopAll = () => { const o = []; WARD.forEach(([, g, k]) => (g === 'wear' ? Object.keys(Sprites.ITEMS[k]) : Object.keys(Sprites.RK[k])).forEach(id => { if (priceOf(g, k, id) > 0 && inSeason(id) && lvOk(g, k, id)) o.push(keyOf(g, k, id)); })); return o.sort(); };
// Four deals a day, 30% off, picked from the day's date so every friend sees the same ones.
const deals = () => { let h = 7; for (const c of Pet.dayKey(Date.now())) h = (h * 33 + c.charCodeAt(0)) >>> 0; const pool = shopAll(), o = []; while (pool.length && o.length < 4) { h = (h * 1103515245 + 12345) >>> 0; o.push(pool.splice(h % pool.length, 1)[0]); } return o; };
const dealBox = () => { const l = deals(); return l.length ? `<h2 class="grp">Today's deals</h2><div class="chips">${l.map(k => { const [g, kk, id] = k.split('.'), own = isOwned(g, kk, id); return `<button class="chip${tierOf(g, kk, id) !== 'common' ? ' ' + tierOf(g, kk, id) : ''}"${own ? ' disabled' : ` data-deal="${k}"`}>${esc(optName(g, kk, id))} · ${own ? 'got it' : dealPrice(k) + ' coins'}</button>`; }).join('')}</div><p class="say">30% off, new ones tomorrow.</p>` : ''; };
const ADVIC = { garden: 'flower', beach: 'shell', town: 'town', forest: 'tree', mountain: 'mountain', camp: 'tent' };
const cardBox = () => { const c = (st.cards || []).slice(-3).reverse(); return c.length ? `<h2 class="grp">Postcards</h2><ul class="jr cards">${c.map(e => `<li>${ic(ADVIC[e.id] || 'star')}<span><b>${new Date(e.t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</b> ${esc(e.x)}</span></li>`).join('')}</ul>` : ''; };
const hugBox = () => Net.joined() ? (st.hugAsk && Date.now() - st.hugAsk < 6 * 36e5 ? '<p class="say">You asked for a hug. Friends can see it.</p>' : '<button class="link" data-a="hugask">Ask friends for a hug</button>') : '';
const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
// No online save and no recent backup file: a lost or wiped phone would lose the pet
const bkBox = () => Net.joined() || !st.hatchedAt || Date.now() - firstHatch() < 7 * 864e5 || Date.now() - (prefs.bkAt || 0) < 14 * 864e5 ? '' : '<p class="say">Your pet is only saved on this phone. Keep a copy in case it gets lost or reset. <button class="link" data-a="bkdl">Download backup file</button> <button class="link" data-a="bkno">Not now</button></p>';
const a2hsBox = () => standalone() || prefs.a2hs ? '' : '<p class="say">Tip: add this app to your Home Screen (Share menu in Safari, or the browser menu). Phones are less likely to wipe its saved data. <button class="link" data-a="a2hs">Got it</button></p>';
let showCode = false;
const bkFile = '<div class="chips"><button class="chip" data-a="bkdl">Download backup file</button><label class="chip">Restore from file<input id="bkf" type="file" accept=".json,application/json" hidden></label></div>';
const backupBox = () => `<h2 class="grp">Backup</h2><p class="say">Your coins, items, level and journal are saved online every few minutes (friends see today's mood; your mood history stays on this phone). On a new phone, choose "Restore" on the first screen and enter your recovery code.</p>` + (showCode ? `<p class="say code">${esc(Net.code())}</p><p class="say">Keep it private, anyone with it can sign in as you.</p>` : '') + `<button class="link" data-a="showcode">${showCode ? 'Hide recovery code' : 'Show recovery code'}</button><p class="say">No internet? Keep a copy as a file instead.</p>` + bkFile;
const QL = { feed: 'Feed', play: 'Play', wash: 'Wash' };
const questBar = () => { const q = st.quests && st.quests.day === Pet.dayKey(Date.now()) ? st.quests.done : {}, lv = Pet.LVL(st.xp), lo = Pet.PER * (lv - 1), pc = Math.round(((st.xp || 0) - lo) / Pet.PER * 100), n = st.streak && st.streak.n > 1 ? ' · ' + st.streak.n + ' day streak' : '';
  return win('status.exe', `<div class="hud"><span class="cn">${ic('coin')}${st.coins || 0}</span><div class="lv">Lv ${lv} ${Pet.title(lv)}<div class="xp" role="img" aria-label="Level progress ${pc} percent"><i style="width:${pc}%"></i></div><small>${st.tickets ? st.tickets + ' free roll' + (st.tickets > 1 ? 's' : '') + ' ready' : ''}${n}</small></div><div class="qs" role="img" aria-label="Daily care done: ${Pet.QUESTS.filter(k => q[k]).map(k => QL[k]).join(', ') || 'none yet'}"><span class="qb">${Pet.QUESTS.map(k => `<i class="${q[k] ? 'done' : ''}" title="${QL[k]}">${QL[k][0]}</i>`).join('')}</span><small>Today</small></div></div>`); };
const WARD = [['Hat', 'wear', 'hat'], ['Neck', 'wear', 'neck'], ['Glasses', 'wear', 'face'], ['Cape', 'wear', 'back'], ['Wall', 'room', 'wall'], ['Floor', 'room', 'floor'], ['Window or picture', 'room', 'deco'], ['Rug', 'room', 'rug'], ['Left', 'room', 'left'], ['Right', 'room', 'right']];
const optName = (g, k, id) => g === 'wear' ? Sprites.ITEMS[k][id].name : Sprites.nameOf(k, id);
const THUMB = {};
function thumb(g, k, id, sg) {
  if (!id || id === 'none') return '<i class="th"></i>';
  const L = look(st, sg), key = [g, k, id, L.sp, L.form].join('|');
  if (!THUMB[key]) THUMB[key] = g === 'wear' ? Sprites.render(L.sp, 'happy', 1, { [k]: id }, L.form) : Sprites.scene({ [k]: id }, '', null);
  return `<i class="th ${g}">${THUMB[key]}</i>`;
}
function wardrobeView() {
  const m = Pet.mood(st), sg = Pet.stage(st, Date.now()), wear = ui.w === 'wear', extras = ui.w === 'more', G = wear ? 'wear' : 'room', cats = WARD.filter(w => w[1] === G), ck = wear ? 'wc' : 'rc';
  if (!cats.some(c => c[2] === ui[ck])) ui[ck] = cats[0][2];
  let h = `<h1>Wardrobe</h1>${questBar()}${placeBox()}${win('decorate.exe', `<div class="lcd room edit"><div class="pet ${m}">${roomView(st, m, sg, false, true)}</div></div>`, true)}<p class="say bub">${msg || 'Earn coins by caring for your pet, then spend them here.'}</p>${seg('w', [['wear', 'Wear'], ['room', 'Room'], ['more', 'Extras']])}`;
  if (extras) return h + rollBox() + dealBox() + lvUnlock() + buddyBox();
  const [label, g, k] = cats.find(c => c[2] === ui[ck]);
  h += `<div class="chips">${cats.map(c => `<button class="chip${c[2] === k ? ' sel' : ''}" data-seg="${ck}:${c[2]}">${c[0]}</button>`).join('')}</div>`;
  if (wear && Sprites.forms(look(st, sg).sp)) h += `<h2 class="grp">Look when grown up</h2><div class="chips">${[['0', 'Grown-up'], ['1', 'Stay a baby']].map(([v, l]) => `<button class="chip${(st.keepBaby ? '1' : '0') === v ? ' sel' : ''}" data-keep="${v}">${l}</button>`).join('')}</div>`;
  const ids = (g === 'wear' ? Object.keys(Sprites.ITEMS[k]) : Object.keys(Sprites.RK[k])).filter(i => inSeason(i) || isOwned(g, k, i)).sort((a, b) => priceOf(g, k, a) - priceOf(g, k, b)), cur = g === 'room' ? getRoom()[k] || defOf(k) : (st.wear || {})[k] || '', none = g === 'wear' ? '' : (k === 'wall' || k === 'floor' ? null : 'none');
  // Things you own (and the one in use) always show; the shop shows the cheapest dozen not owned yet, then "show more".
  const all = none === null ? ids : [none, ...ids], mine = id => id === cur || isOwned(g, k, id), rest = all.filter(id => !mine(id)), nShow = ui.wn || 12, more = rest.length - nShow;
  h += `<h2 class="grp">${label} · ${all.filter(mine).length - (none === null ? 0 : 1)} of ${all.length - (none === null ? 0 : 1)}</h2><div class="chips">${all.filter(id => mine(id) || rest.indexOf(id) < nShow).map(id => `<button class="chip it${cur === id ? ' sel' : ''}${isOwned(g, k, id) ? '' : ' lock'}${id && id !== 'none' && tierOf(g, k, id) !== 'common' ? ' ' + tierOf(g, k, id) : ''}" data-set="${g}.${k}.${id}">${thumb(g, k, id, sg)}<span>${id && id !== 'none' ? optName(g, k, id) : 'None'}</span>${isOwned(g, k, id) ? '' : lvOk(g, k, id) ? ' · ' + priceOf(g, k, id) : ' · Lv ' + Pet.TIERLV[tierOf(g, k, id)]}</button>`).join('')}</div>` + (more > 0 ? `<button class="link" data-a="wmore">Show ${Math.min(12, more)} more (${more} left)</button>` : '');
  return h + (g === 'room' ? decorBox() : '');
}
