// Extra rooms, free decor, the neighbourhood map and item swaps.
const PLACES = [['home', 'Home', 1], ['yard', 'Yard', 5], ['bedroom', 'Bedroom', 10], ['roof', 'Rooftop', 15]];
const PDEF = { yard: { wall: 'sky', floor: 'grass', deco: 'none', rug: 'none', left: 'plant', right: 'none' }, bedroom: { wall: 'blush', floor: 'plank', deco: 'window', rug: 'heart', left: 'bed', right: 'lamp' }, roof: { wall: 'dusk', floor: 'slate', deco: 'stars', rug: 'none', left: 'none', right: 'cactus' } };
const curPlace = () => { const x = PLACES.find(q => q[0] === st.place); return x && Pet.LVL(st.xp) >= x[2] ? x[0] : 'home'; };
const defOf = k => (PDEF[curPlace()] || Sprites.DEF)[k] || Sprites.DEF[k];
const getRoom = () => curPlace() === 'home' ? st.room || {} : (st.rooms || {})[curPlace()] || {};
const setRoom = o => { if (curPlace() === 'home') st.room = o; else st.rooms = Object.assign({}, st.rooms, { [curPlace()]: o }); };
const roomFor = p => p === st && curPlace() !== 'home' ? Object.assign({}, PDEF[curPlace()], (st.rooms || {})[curPlace()]) : p.room;
const placeBox = () => `<div class="chips pl">${PLACES.map(([id, n, lv]) => Pet.LVL(st.xp) >= lv ? `<button class="chip${curPlace() === id ? ' sel' : ''}" data-place="${id}">${n}</button>` : `<button class="chip lock" disabled>${n} · Lv ${lv}</button>`).join('')}</div>`;

// Free decor: up to 6 floor pieces per room, dragged anywhere in the Wardrobe preview.
let selPc = -1, drag = null;
const decorBox = () => {
  const pcs = getRoom().pcs || [], items = Object.keys(Sprites.RK.left).filter(id => id !== 'none' && isOwned('room', 'left', id));
  return `<h2 class="grp">Free decor · ${pcs.length} of 6</h2><p class="say">Tap a piece to add it, then drag it around the room above. Tap a piece in the room to pick it again.</p><div class="chips">${items.map(id => `<button class="chip" data-pc="${id}"${pcs.length >= 6 ? ' disabled' : ''}>${esc(optName('room', 'left', id))}</button>`).join('')}</div>`
    + (pcs.length ? `<button class="link" data-a="pcdel">Remove ${selPc >= 0 && pcs[selPc] ? esc(optName('room', 'left', pcs[selPc].id)).toLowerCase() : 'last piece'}</button><button class="link" data-a="pcclear">Clear all pieces</button>` : '');
};
const setPcs = pcs => { const o = Object.assign({}, getRoom()); if (pcs.length) o.pcs = pcs; else delete o.pcs; setRoom(Sprites.cleanRoom(o)); };
const roomXY = (e, box) => { const r = box.querySelector('svg').getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 48, (e.clientY - r.top) / r.height * 44]; };
$.addEventListener('pointerdown', e => {
  const box = e.target.closest('.lcd.room.edit'); if (!box || tab !== 'wardrobe') return; const pcs = getRoom().pcs || [], [x, y] = roomXY(e, box); let best = -1, bd = 11;
  pcs.forEach((p, i) => { const dd = Math.hypot(p.x - x, p.y - 7 - y); if (dd <= bd) { bd = dd; best = i; } });
  if (best < 0) return; selPc = best; drag = { box, pcs: pcs.map(p => Object.assign({}, p)) }; e.preventDefault();
});
window.addEventListener('pointermove', e => {
  if (!drag) return; const [x, y] = roomXY(e, drag.box), p = drag.pcs[selPc]; p.x = Math.max(4, Math.min(44, Math.round(x))); p.y = Math.max(30, Math.min(42, Math.round(y + 7)));
  const m = Pet.mood(st), sg = Pet.stage(st, Date.now()), keep = getRoom(); const tmp = Object.assign({}, st); setPcsOn(tmp, drag.pcs); drag.box.querySelector('.pet').innerHTML = roomView(tmp, m, sg, true, true);
});
const setPcsOn = (tmp, pcs) => { if (curPlace() === 'home') tmp.room = Object.assign({}, st.room, { pcs }); else tmp.rooms = Object.assign({}, st.rooms, { [curPlace()]: Object.assign({}, (st.rooms || {})[curPlace()], { pcs }) }); };
window.addEventListener('pointerup', () => { if (!drag) return; setPcs(drag.pcs); drag = null; save(); queueSync(); draw(); });

// Neighbourhood map: everyone's home as a little house. Tap one to visit.
const ROOFS = ['#e8473f', '#4a9bd9', '#6fbf6a', '#e8a13a', '#a77be0', '#e86fa5'];
const house = (i, x, y, label, p, attr, flags) => { const w = (Sprites.WALLS[(p.room || {}).wall] || Sprites.WALLS.cream)[0];
  return `<g ${attr} class="hs" transform="translate(${x} ${y})"><rect x="3" y="14" width="30" height="22" fill="${w}" stroke="#6b4a3a" stroke-width="1.5"/><path d="M0 14 L18 2 L36 14Z" fill="${ROOFS[i % 6]}" stroke="#6b4a3a" stroke-width="1.5"/><rect x="14" y="23" width="8" height="13" fill="#a8683a"/><rect x="6" y="18" width="6" height="6" fill="#bfe6ff" stroke="#6b4a3a"/><rect x="24" y="18" width="6" height="6" fill="#bfe6ff" stroke="#6b4a3a"/>${flags}<text x="18" y="47" text-anchor="middle" font-size="8">${esc(label.length > 9 ? label.slice(0, 8) + '…' : label)}</text></g>`; };
const mapView = () => {
  const now = Date.now(), all = [{ me: 1, nick: 'You', pet: st }].concat(friends), rows = Math.ceil(all.length / 3);
  const g = all.map((f, i) => { const flags = (f.pet.hugAsk && now - f.pet.hugAsk < 864e5 ? '<rect x="15" y="-4" width="3" height="3" fill="#e8473f"/><rect x="19" y="-4" width="3" height="3" fill="#e8473f"/><rect x="16" y="-1" width="5" height="2" fill="#e8473f"/>' : '') + (Life.bday(f.pet, now) ? '<rect x="30" y="0" width="2" height="10" fill="#6b4a3a"/><rect x="32" y="0" width="7" height="5" fill="#ffc94d"/>' : '');
    return house(i, 6 + (i % 3) * 52, 12 + Math.floor(i / 3) * 56, f.me ? f.nick : who(f), f.pet, f.me ? 'data-tab="pet"' : `data-visit="${esc(f.id)}"`, flags); }).join('');
  return `<svg class="map" viewBox="0 0 164 ${rows * 56 + 12}" shape-rendering="crispEdges" role="img" aria-label="Neighbourhood map, tap a house to visit"><rect width="164" height="${rows * 56 + 12}" rx="10" fill="#cfe9d2"/>${g}</svg>`;
};

// Swaps: offer one of your spare items for something a friend is using. They accept or ignore; nothing is lost either way.
const roomKeys = ['wall', 'floor', 'deco', 'rug', 'left', 'right'];
const inUse = () => { const u = {}, rs = [st.room || {}].concat(Object.values(st.rooms || {})); allPets().forEach(p => Object.keys(p.wear || {}).forEach(k => { u['wear.' + k + '.' + p.wear[k]] = 1; })); rs.forEach(r => { roomKeys.forEach(k => { if (r[k]) u['room.' + k + '.' + r[k]] = 1; }); (r.pcs || []).forEach(p => { u['room.left.' + p.id] = 1; u['room.right.' + p.id] = 1; }); }); return u; };
const validKey = key => { const [g, k, id] = String(key).split('.'); return ((g === 'wear' && Sprites.ITEMS[k] && Sprites.ITEMS[k][id]) || (g === 'room' && Sprites.RK[k] && Sprites.RK[k][id])) && priceOf(g, k, id) > 0; };
const spare = () => { const u = inUse(); return (st.owned || []).filter(k => validKey(k) && !u[k]); };
const wanted = f => { const o = [], add = key => { if (validKey(key) && !(st.owned || []).includes(key) && o.indexOf(key) < 0) o.push(key); }, r = f.pet.room || {};
  Object.keys(f.pet.wear || {}).forEach(k => add('wear.' + k + '.' + f.pet.wear[k])); ['deco', 'rug', 'left', 'right'].forEach(k => r[k] && add('room.' + k + '.' + r[k])); (r.pcs || []).forEach(p => add('room.left.' + p.id)); return o; };
const swapBox = f => { const a = spare(), b = wanted(f); if (!a.length || !b.length) return `<h2 class="grp">Swap items</h2><p class="say">${!a.length ? 'You need a spare item (owned but not in use) to offer a swap.' : esc(who(f)) + ' is not using anything you could swap for.'}</p>`;
  return `<h2 class="grp">Swap items</h2><div class="giftrow"><select id="sw-give" aria-label="Item you give">${a.map(k => `<option value="${k}">Give: ${esc(itemName(k))}</option>`).join('')}</select><select id="sw-want" aria-label="Item you want">${b.map(k => `<option value="${k}">Want: ${esc(itemName(k))}</option>`).join('')}</select></div><button class="link" data-a="swap">Offer this swap</button>`; };
// Gaining an item you already have pays half its price back instead.
const gainItem = key => { if ((st.owned || []).indexOf(key) < 0) st.owned = (st.owned || []).concat(key); else st.coins = (st.coins || 0) + Math.floor(priceOf(...key.split('.')) / 2); };
// Offers nobody answered in 4 days come back to you.
const escBack = () => { const now = Date.now(), old = (st.esc || []).filter(x => now - x.t >= 4 * 864e5); if (old.length) { old.forEach(x => gainItem(x.give)); st.esc = st.esc.filter(x => now - x.t < 4 * 864e5); save(); } };
const takeOut = key => { st.owned = (st.owned || []).filter(k => k !== key); const [g, k, id] = key.split('.'); if (g === 'wear' && (st.wear || {})[k] === id) { st.wear = Object.assign({}, st.wear); delete st.wear[k]; } };
const inboxBox = () => { const now = Date.now(), l = (st.inbox || []).filter(x => now - x.t < 2592e5); return l.length ? `<h2 class="grp">Swap offers</h2>${l.map((o, i) => `<div class="offer"><span>${esc(whoFrom(o.from))} offers <b>${esc(itemName(o.give))}</b> for your <b>${esc(itemName(o.want))}</b></span><button class="chip" data-acc="${i}">Accept</button><button class="chip" data-dec="${i}">No thanks</button></div>`).join('')}` : ''; };
function receiveSwap(from, kind, sent) {
  const [, a, b] = kind.split(':'); if (!validKey(a) || !validKey(b)) return '';
  if (/^swapok:/.test(kind)) { const f = friendByName(from), names = f ? [from, f.nick, ...(f.pet.pals || []).map(p => p.name)] : [from], e = (st.esc || []).findIndex(x => names.indexOf(x.to) >= 0 && x.give === a && x.want === b); if (e < 0) return ''; st.esc = st.esc.filter((_, i) => i !== e); gainItem(b); jot(whoFrom(from) + ' accepted the swap'); return esc(whoFrom(from)) + ' accepted your swap! You now have the ' + esc(itemName(b)).toLowerCase(); }
  st.inbox = (st.inbox || []).filter(x => Date.now() - x.t < 2592e5).concat({ from, give: a, want: b, t: +sent || Date.now() }).slice(-5); return esc(whoFrom(from)) + ' offered you a swap (see the Friends tab)';
}
function worldClick(d) {
  if (d.place) { st.place = d.place; save(); draw(); return true; }
  if (d.pc) { const o = (getRoom().pcs || []).concat({ id: d.pc, x: 24, y: 38 }); setPcs(o); selPc = Math.min(o.length, 6) - 1; save(); queueSync(); draw(); return true; }
  if (d.a === 'pcdel') { const o = (getRoom().pcs || []).slice(); o.splice(selPc >= 0 && o[selPc] ? selPc : o.length - 1, 1); selPc = -1; setPcs(o); save(); queueSync(); draw(); return true; }
  if (d.a === 'pcclear') { setPcs([]); selPc = -1; save(); queueSync(); draw(); return true; }
  if (d.a === 'swap') { const a = (document.getElementById('sw-give') || {}).value, b = (document.getElementById('sw-want') || {}).value; const f = friends.find(x => x.id === visit); if (!a || !b || !f) return true; if (spare().indexOf(a) < 0 || !validKey(b)) { msg = 'That item is not free to swap'; draw(); return true; } if ((st.esc || []).length >= 3) { msg = 'You already have 3 offers waiting. Give them a few days.'; draw(); return true; }
    Net.gift(visit, 'swap:' + a + ':' + b).then(() => { st.owned = (st.owned || []).filter(k => k !== a); st.esc = (st.esc || []).concat({ to: f.nick, give: a, want: b, t: Date.now() }); save(); msg = 'Swap offered. Your ' + itemName(a).toLowerCase() + ' is set aside until they answer (it comes back after 4 days).'; draw(); }).catch(x => { msg = esc(x.message); draw(); }); return true; }
  if (d.dec !== undefined) { const l = (st.inbox || []).filter(x => Date.now() - x.t < 2592e5); l.splice(+d.dec, 1); st.inbox = l; save(); draw(); return true; }
  if (d.acc !== undefined) {
    const l = (st.inbox || []).filter(x => Date.now() - x.t < 2592e5), o = l[+d.acc]; if (!o) return true; l.splice(+d.acc, 1); st.inbox = l; const f = friendByName(o.from);
    if (!f || spare().indexOf(o.want) < 0) { st.inbox = (st.inbox || []).concat(o); msg = !f ? 'That friend is not in your list right now' : 'You do not have that item free (it may be in use)'; draw(); return true; }
    Net.gift(f.id, 'swapok:' + o.give + ':' + o.want).then(() => { takeOut(o.want); gainItem(o.give); jot('Swapped with ' + o.from); save(); msg = 'Swapped! You now have the ' + itemName(o.give).toLowerCase(); draw(); }).catch(x => { st.inbox = (st.inbox || []).concat(o); msg = esc(x.message); draw(); }); draw(); return true;
  }
  return false;
}
