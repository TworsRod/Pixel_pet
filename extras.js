// Round 2 extras: wild visitors, sticker book, monthly event, mood history, weekly card, friend postcards.
const placedIds = () => Object.values(Object.assign({}, Sprites.DEF, st.room || {}));
const wildMarkup = () => st && st.vis && st.vis.id && st.vis.day === Pet.dayKey(Date.now()) ? `<g class="mb">${Micro.svg(st.vis.id, 1, 35, 1)}</g>` : '';
function rollWild() {
  const r = Pet.wild(st, Date.now(), Math.random, Micro.likes, placedIds()); if (!r.ok) return; st = r.s;
  if (r.id) { msg = Micro.vname(r.id) + ' dropped by! ' + (r.first ? 'New in your sticker book, +8 coins' : '+3 coins'); jot(Micro.vname(r.id) + ' visited the room'); }
  save();
}
const vis = () => st.vis && st.vis.day === Pet.dayKey(Date.now()) && st.vis.id ? `<p class="say">${esc(Micro.vname(st.vis.id))} is visiting today.</p>` : '';

// Monthly event: 20 care actions this month, then claim a free item.
const eventRow = () => {
  const now = Date.now(), e = Pet.eventNow(now), cur = st.ev && st.ev.m === Pet.monthKey(now) ? st.ev : { n: 0 }, [g, k, id] = e[1].split('.');
  if (cur.done) return '';
  if (cur.n >= Pet.EVGOAL) return row('hat', 'Event done: ' + esc(e[0]), 'Claim your ' + esc(optName(g, k, id)), 'data-a="evclaim"', 1);
  return `<div class="rw">${ic('home')}<span><b>${esc(e[0])}</b><small>Prize: ${esc(optName(g, k, id))} · ${cur.n} of ${Pet.EVGOAL} care actions</small><div class="xp" role="img" aria-label="${cur.n} of ${Pet.EVGOAL}"><i style="width:${Math.round(cur.n / Pet.EVGOAL * 100)}%"></i></div></span><span></span></div>`;
};

// Sticker book: every collectible and milestone, no timers.
const IMG = (svg) => `<svg class="stk" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true">${svg}</svg>`;
const stickers = () => {
  const lv = Pet.LVL(st.xp), has = id => (st.micro || []).indexOf(id) >= 0, cards = st.cards || [];
  const o = Micro.ids.map(id => [Micro.name(id), IMG(Micro.svg(id, 0, 0, 1)), has(id)]);
  Micro.visitors.forEach(id => o.push([Micro.vname(id), IMG(Micro.svg(id, 0, 0, 1)), (st.album || []).indexOf(id) >= 0]));
  [['Garden trip', 'flower', 'garden'], ['Beach trip', 'shell', 'beach'], ['Forest trip', 'tree', 'forest']].forEach(([n, i, id]) => o.push([n, ic(i), cards.some(c => c.id === id)]));
  [['3-day streak', 3], ['Week streak', 7], ['Month streak', 30]].forEach(([n, d]) => o.push([n, ic('star'), (st.best || 0) >= d]));
  [['Level 5', 5], ['Level 10', 10], ['Level 25', 25]].forEach(([n, l]) => o.push([n, ic('heart'), lv >= l]));
  o.push(['Fully dressed', ic('hat'), allPets().some(p => ['hat', 'neck', 'face', 'back'].every(k => (p.wear || {})[k]))], ['Event finished', ic('home'), !!(st.ev && st.ev.done)], ['Journal keeper', ic('home'), (st.journal || []).length >= 20]);
  return o;
};
const stickerBox = () => { const l = stickers(), n = l.filter(x => x[2]).length; return `<h2 class="grp">Sticker book · ${n} of ${l.length}</h2><div class="stks">${l.map(([nm, svg, on]) => `<div class="sk${on ? ' on' : ''}" title="${esc(nm)}">${svg}<span>${esc(nm)}</span></div>`).join('')}</div>`; };

// Mood history: the last 14 days as quiet coloured squares (stays on this phone). Also the weekly card.
const MCOL = { great: '#6fbf73', good: '#b5d98a', okay: '#ffd978', low: '#f5a96a', rough: '#e87a7a' };
const dayAgo = n => Pet.dayKey(Date.now() - n * 864e5);
const moodBox = () => `<h2 class="grp">Your last two weeks</h2><div class="mstrip" role="img" aria-label="Mood check-ins, oldest first">${Array.from({ length: 14 }, (_, i) => { const m = (st.moods || {})[dayAgo(13 - i)]; return `<i style="background:${MCOL[m] || '#f0e4d4'}" title="${m || 'no check-in'}"></i>`; }).join('')}</div><p class="say">Green is a good day, yellow okay, red rough. Empty means no check-in, which is fine.</p><button class="link" data-a="recap">Save my week as a picture</button><button class="link" data-a="year">Save my year as a picture</button>`;
const shareCanvas = (c, name) => c.toBlob(b => { const f = new File([b], name, { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(() => {}); else { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); } });
// Year in review: days together, level, streak, collection and the most common mood.
function yearCard() {
  const c = document.createElement('canvas'); c.width = 800; c.height = 520; const x = c.getContext('2d'), lv = Pet.LVL(st.xp), sk = stickers(), days = Math.max(1, Math.floor((Date.now() - (isFinite(firstHatch()) ? firstHatch() : st.createdAt || Date.now())) / 864e5));
  const cnt = {}; Object.keys(st.moods || {}).forEach(k => { const m = st.moods[k]; cnt[m] = (cnt[m] || 0) + 1; }); const top = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
  x.fillStyle = '#35466b'; x.fillRect(0, 0, 800, 520); x.fillStyle = '#f0b02e'; x.fillRect(0, 0, 800, 12);
  x.fillStyle = '#f7efd6'; x.font = '400 56px JerseyHead, monospace'; x.fillText(st.name + '\'s year', 48, 90);
  x.font = '400 32px Jersey, monospace'; x.fillStyle = '#c9c2dc'; x.fillText(nm(st.species) + ' · Level ' + lv + ' · ' + Pet.title(lv), 48, 140);
  [['Days together', String(days)], ['Best streak', (st.best || 0) + ' days'], ['Micropets', (st.micro || []).length + ' of ' + Micro.ids.length], ['Stickers', sk.filter(y => y[2]).length + ' of ' + sk.length], ['Tricks', String((st.tricks || []).length)], ['Common mood', top ? NMOOD[top] : 'no check-ins yet']].forEach(([a, b], i) => { x.font = '400 30px Jersey, monospace'; x.fillStyle = '#c9c2dc'; x.fillText(a, 48, 210 + i * 52); x.fillStyle = '#f7efd6'; x.font = '400 36px JerseyHead, monospace'; x.fillText(b, 330, 212 + i * 52); });
  shareCanvas(c, 'my-pixel-year.png');
}
function recap() {
  const c = document.createElement('canvas'); c.width = 800; c.height = 520; const x = c.getContext('2d'), lv = Pet.LVL(st.xp), sk = stickers();
  x.fillStyle = '#35466b'; x.fillRect(0, 0, 800, 520); x.fillStyle = '#f0b02e'; x.fillRect(0, 0, 800, 12);
  x.fillStyle = '#f7efd6'; x.font = '400 56px JerseyHead, monospace'; x.fillText(st.name + '\'s week', 48, 90);
  x.font = '400 32px Jersey, monospace'; x.fillStyle = '#c9c2dc'; x.fillText('Level ' + lv + ' · ' + Pet.title(lv), 48, 140);
  x.fillStyle = '#f7efd6'; [['Best streak', (st.best || 0) + ' days'], ['Micropets', (st.micro || []).length + ' of ' + Micro.ids.length], ['Stickers', sk.filter(y => y[2]).length + ' of ' + sk.length], ['Coins', String(st.coins || 0)]].forEach(([a, b], i) => { x.font = '400 30px Jersey, monospace'; x.fillStyle = '#c9c2dc'; x.fillText(a, 48, 220 + i * 56); x.fillStyle = '#f7efd6'; x.font = '400 40px JerseyHead, monospace'; x.fillText(b, 300, 222 + i * 56); });
  x.font = '400 30px Jersey, monospace'; x.fillStyle = '#c9c2dc'; x.fillText('Mood this week', 48, 470);
  for (let i = 0; i < 7; i++) { x.fillStyle = MCOL[(st.moods || {})[dayAgo(6 - i)]] || '#f0e4d4'; x.fillRect(300 + i * 60, 440, 48, 48); }
  c.toBlob(b => { const f = new File([b], 'my-pixel-week.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(() => {}); else { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'my-pixel-week.png'; a.click(); } });
}

// Friend postcards (fixed kind words, no free text) and playdates.
const NOTES = ['Thinking of you', 'Good luck, you can do it', 'Proud of you', 'Hope today is a kind one', 'Time for a snack break', 'Sending a cosy evening'];
const friendExtras = f => {
  const today = st.play && st.play.day === Pet.dayKey(Date.now()) ? st.play.ids : [], around = Date.now() - f.pet.t < 12 * 36e5;
  return `<div class="rows">` + (today.indexOf(f.id) >= 0 ? `<div class="rw">${ic('play')}<span><b>Played today</b><small>Come back tomorrow</small></span><span></span></div>` : around ? `<button class="rw hot" data-a="playdate">${ic('play')}<span><b>Play together</b><small>+5 coins for you</small></span><span class="go">&gt;</span></button>` : `<div class="rw off">${ic('play')}<span><b>Play together</b><small>${esc(who(f))}'s pet has not been around lately</small></span><span></span></div>`) + `</div>
  <div class="giftrow" style="margin-top:12px"><select id="note" aria-label="Postcard">${NOTES.map((n, i) => `<option value="${i}">${esc(n)}</option>`).join('')}</select><button class="chip" data-notesend="1">Send postcard</button></div>`;
};
