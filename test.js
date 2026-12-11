// Run: node test.js
const P = require('./logic.js'), assert = require('assert'), H = 3600000, t0 = 1e12;
const s = P.fresh('cat', '#8a63e8', 'Mochi', t0);
let d = P.decay(s, t0 + 5 * H);
assert.strictEqual(d.hunger, 74); assert.strictEqual(d.energy, 86);
assert.strictEqual(P.decay(s, t0 + 1000 * H).hunger, 10, 'never below the floor');
assert.strictEqual(P.act(s, 'feed', t0).msg, 'Yum!');
assert.strictEqual(P.act(Object.assign({}, s, { hunger: 100 }), 'feed', t0).msg, 'Not hungry yet');
let r = P.act(Object.assign({}, s, { energy: 30 }), 'sleep', t0); assert.ok(r.s.asleep);
assert.strictEqual(P.act(r.s, 'play', t0).msg, 'Shh, sleeping');
assert.strictEqual(P.decay(r.s, t0 + 10 * H).asleep, false, 'wakes when rested');
assert.strictEqual(P.stage(Object.assign({}, s, { hatchedAt: t0 }), t0 + 3 * 864e5), 'child');
assert.strictEqual(P.mood(Object.assign({}, s, { clean: 12 })), 'sad');
assert.strictEqual(P.gift(s, 'wave', t0).fun, 90); assert.strictEqual(P.gift(s, 'snack', t0).hunger, 100);
// Coins, quests, streak, shop
const D = 864e5, n0 = new Date(2026, 5, 10, 12).getTime();
let e = P.earn(s, 'feed', n0); assert.strictEqual(e.gain, 2 + 1 + 6, 'first action: base + streak + quest'); assert.strictEqual(e.s.streak.n, 1);
e = P.earn(e.s, 'feed', n0 + 1000); assert.strictEqual(e.gain, 2, 'same quest twice earns only the base');
e = P.earn(e.s, 'play', n0 + 2000); e = P.earn(e.s, 'wash', n0 + 3000); assert.strictEqual(e.gain, 2 + 6 + 10, 'all three quests bonus');
e = P.earn(e.s, 'feed', n0 + D); assert.strictEqual(e.s.streak.n, 2, 'next day extends streak'); assert.strictEqual(e.gain, 2 + 2 + 6);
e = P.earn(e.s, 'feed', n0 + 5 * D); assert.strictEqual(e.s.streak.n, 1, 'missed days restart, no penalty');
assert.ok(e.s.coins > 0);
let b = P.buy(Object.assign({}, s, { coins: 10 }), 'wear.hat.party', 30); assert.ok(!b.ok); assert.strictEqual(b.msg, 'Need 20 more coins');
b = P.buy(Object.assign({}, s, { coins: 50 }), 'wear.hat.party', 30); assert.ok(b.ok); assert.strictEqual(b.s.coins, 20); assert.deepStrictEqual(b.s.owned, ['wear.hat.party']);
assert.strictEqual(P.buy(b.s, 'wear.hat.party', 30).s.coins, 20, 'owning twice is free');
assert.ok(P.act(s, 'feed', t0 + 5 * H).ok && !P.act(Object.assign({}, s, { hunger: 100 }), 'feed', t0).ok);
console.log('all good');
// Wardrobe and room (sprites.js)
const S = require('./sprites.js');
assert.deepStrictEqual(S.cleanWear({ hat: 'party', neck: '<b>', x: 1 }), { hat: 'party' });
assert.deepStrictEqual(S.cleanRoom({ wall: 'mint', rug: 'none', left: 'nope', wall2: 1 }), { wall: 'mint', rug: 'none' });
// Speed: sprites are merged path runs, so a pet picture stays small and has few separate shapes.
{ const svg = S.render('corgi', 'happy', 1, {}, undefined); assert.ok((svg.match(/<path /g) || []).length >= 5, 'pet is drawn as paths'); assert.ok((svg.match(/<rect /g) || []).length < 40, 'pet has no per-pixel rects'); assert.ok(svg.length < 30000, 'pet svg stays small: ' + svg.length); }
// Catalogue: 50+ of everything, unique lowercase ids (the server checks ids), every item priced, everything draws.
const cats = { hat: S.ITEMS.hat, neck: S.ITEMS.neck, face: S.ITEMS.face, back: S.ITEMS.back, wall: S.WALLS, floor: S.FLOORS, deco: S.ROOM.wall, rug: S.ROOM.rug, furniture: S.ROOM.floor }, seen = {};
Object.keys(cats).forEach(k => { const ids = Object.keys(cats[k]); assert.ok(ids.length >= 50, k + ' has ' + ids.length); ids.forEach(i => { assert.ok(/^[a-z0-9]+$/.test(i), 'id ' + i); if (i !== 'pumpkin') assert.ok(!seen[i], 'duplicate id ' + i); seen[i] = 1; assert.ok(S.nameOf(k === 'furniture' ? 'left' : k, i), 'name ' + i); }); });
const priced = new Set(Object.keys(S.PRICES)); ['wall', 'floor'].forEach(k => Object.keys(cats[k]).forEach(i => { if (S.DEF[k] !== i && !['ocean', 'sunset', 'forest', 'cocoa', 'mint', 'lilac', 'night', 'sky', 'dusk', 'blush', 'marble', 'carpet', 'sand', 'plank', 'tile', 'grass', 'slate'].includes(i)) assert.ok(priced.has(i), 'unpriced ' + i); }));
assert.deepStrictEqual(S.blocked().slice(0, 10), [], 'no hat, neckwear or glasses covers a face');
assert.ok(S.ITEMS.hat.unihorn && S.ITEMS.back.uniwings && S.ITEMS.neck.unirainbow && S.ITEMS.face.uniglass && S.ROOM.floor.unicornstat && S.ROOM.rug.unicloudrug && S.WALLS.unicloud && S.FLOORS.unifloor && S.ROOM.wall.unibanner, 'unicorn set');
assert.deepStrictEqual(S.cleanRoom({ rug: 'r7', deco: 'p12', wall: 'g20', floor: 'h3', left: 'unicornstat' }), { rug: 'r7', deco: 'p12', wall: 'g20', floor: 'h3', left: 'unicornstat' }, 'level unlocks and new furniture pass cleanRoom');
assert.deepStrictEqual(S.cleanRoom({ rug: 'r99999', deco: 'p-1' }), {}, 'bad generated ids are dropped');
assert.ok(S.scene({ rug: 'r5', deco: 'p4', wall: 'unicloud', floor: 'unifloor', left: 'popcorn' }, '', '').length > 500, 'scene draws');
S.ids.forEach(id => { const w = { hat: 'crown', neck: 'bow', face: 'shades', back: 'cape' }; assert.ok(S.scene({ rug: 'none', left: 'none' }, S.inner(id, 'happy', 1, w)).includes('<svg'), id); });
console.log('wardrobe ok');
{ // adventures
  const A = require('./logic.js'), M = require('./micro.js'), n = Date.now();
  let s = A.fresh('corgi', '#8a63e8', 'T', n); s.hatchedAt = n;
  const r = A.go(s, 'garden', n); if (!r.ok || A.go(r.s, 'beach', n).ok) throw new Error('go');
  if (A.collect(r.s, n + 60000, M.ids, () => 0).ok) throw new Error('early');
  { const x = A.cancel(r.s); if (x.trip || A.act(r.s, 'sleep', n).s.asleep || A.act(r.s, 'feed', n).s.hunger > r.s.hunger ||  !A.act(r.s, 'sleep', n).msg || A.tripsLeft(x, 'garden', n) !== A.tripsLeft(s, 'garden', n) || !A.go(x, 'garden', n).ok) throw new Error('cancel / no sleep on a trip'); }
  const c = A.collect(r.s, n + 16 * 60000, M.ids, () => 0); if (!c.ok || c.s.trip || c.found !== M.ids[0] || c.gain !== 2 || c.s.micro.length !== 1) throw new Error('collect');
  console.log('adventures ok');
}
{ // focus, game, hardcore
  const A = require('./logic.js'), n = Date.now();
  let s = A.fresh('corgi', '#8a63e8', 'T', n); s.hatchedAt = n;
  const f = A.focusStart(s, 25, n); if (!f.ok || A.focusStart(f.s, 10, n).ok || A.focusDone(f.s, n + 1000).ok) throw new Error('focus start');
  { const nb = new Date(n).setHours(6, 0, 0, 0); /* 6 am: all three sessions stay inside one game day (it rolls over at 4 am) */ let q = Object.assign({}, s); for (let i = 0; i < 3; i++) { const g = A.focusStart(q, 120, nb + i * 9e6); q = A.focusDone(g.s, nb + i * 9e6 + 121 * 60000).s; } if (q.coins !== A.FCAP || q.forest !== 3) throw new Error('focus daily coin cap ' + q.coins); }
  const d = A.focusDone(f.s, n + 26 * 60000); if (!d.ok || d.gain !== 4 || d.s.focus || d.s.coins !== 4 || d.s.forest !== 1) throw new Error('focus done');
  let g = s; for (let i = 0; i < 4; i++) g = A.gameDone(g, 30, n).s; if (g.coins !== 12) throw new Error('game cap');
  const h = A.decay(Object.assign({}, s, { hardcore: true }), n + 100 * 3600000); if (h.hunger !== 0) throw new Error('hardcore');
  if (A.decay(s, n + 100 * 3600000).hunger !== 10) throw new Error('floor');
  console.log('stage6 ok');
}
{ // box, mood, visitor, journal
  const A = require('./logic.js'), n = Date.now();
  let s = A.fresh('corgi', '#8a63e8', 'T', n); s.coins = 0;
  const b = A.openBox(s, n, () => 0, ['a.b.c']); if (!b.ok || b.gain !== 3 || b.item !== 'a.b.c' || b.s.owned[0] !== 'a.b.c' || A.openBox(b.s, n, () => 0, []).ok) throw new Error('box');
  const c = A.checkin(s, 'good', n), c2 = A.checkin(c.s, 'low', n); if (c.s.coins !== 3 || c2.s.coins !== 3 || c2.s.moods[A.dayKey(n)] !== 'low' || A.checkin(s, 'x', n).ok) throw new Error('mood');
  if (A.visitor([], n) !== '' || A.visitor(['a', 'b', 'c'], n) !== A.visitor(['a', 'b', 'c'], n + 1000)) throw new Error('visitor');
  let j = s; for (let i = 0; i < 45; i++) j = A.note(j, 'x' + i, n); if (j.journal.length !== 40 || j.journal[39].x !== 'x44') throw new Error('journal');
  console.log('daily ok');
}
{ // levels and rolls
  const A = require('./logic.js'), n = Date.now();
  let s = A.fresh('corgi', '#8a63e8', 'T', n); s.coins = 200;
  const c = A.openBox(Object.assign({}, s, { xp: 599 }), n, () => 0.99, []); if (c.s.xp < 600 || c.s.tickets !== 1 || c.s.levelUp !== 2) throw new Error('level up');
  const pool = [{ key: 'a', tier: 'common' }, { key: 'b', tier: 'epic' }];
  const r = A.roll(s, () => 0, pool); if (r.tier !== 'epic' || r.key !== 'b' || r.s.coins !== 140 || r.s.owned[0] !== 'b' || r.s.pity !== 0) throw new Error('roll epic');
  const r2 = A.roll(r.s, () => 0, [{ key: 'a', tier: 'common' }]); if (r2.tier !== 'common' || r2.key !== 'a') throw new Error('fallback tier');
  const r3 = A.roll(Object.assign({}, s, { tickets: 1 }), () => .5, []); if (!r3.dust || r3.s.tickets !== 0 || r3.s.coins !== 245) throw new Error('dust');
  if (A.roll(Object.assign({}, s, { coins: 5 }), () => 0, pool).ok) throw new Error('broke');
  if (A.roll(Object.assign({}, s, { pity: 9 }), () => .9, pool).tier !== 'epic') throw new Error('pity');
  if (A.TIER(75) !== 'common' || A.TIER(105) !== 'rare' || A.TIER(180) !== 'mythic' || A.TIER(150) !== 'epic') throw new Error('tier');
  console.log('progression ok');
}
{ const A = require('./logic.js'); if (A.LVL(599) !== 1 || A.LVL(600) !== 2 || A.LVL(6000) !== 11) throw new Error('flat levels'); if (A.title(1) !== 'Newcomer' || A.title(13) !== 'Newcomer II') throw new Error('titles');
  const s = A.openBox({ xp: 2395, coins: 0, owned: [], tickets: 0 }, Date.now(), () => 0.99, []); if (s.s.levelUp !== 5 || s.s.tickets !== 2) throw new Error('milestone ticket ' + s.s.tickets); console.log('flat ok'); }
{ // 4 am day, postcards, mini-games, monthly micropet, hugs
  const A = require('./logic.js'), M = require('./micro.js'), n = new Date(2026, 5, 10, 3, 30).getTime();
  if (A.dayKey(n) !== A.dayKey(n - 3 * 36e5) || A.dayKey(n) === A.dayKey(n + 36e5)) throw new Error('4am rollover');
  let s = A.fresh('corgi', '#8a63e8', 'Pip', n); s.hatchedAt = n;
  const t = A.go(s, 'beach', n).s, c = A.collect(t, n + 61 * 6e4, M.ids, () => 0); if (!c.card || c.card.id !== 'beach' || !/^Pip /.test(c.card.x) || c.s.cards.length !== 1) throw new Error('postcard');
  let q = c.s; for (let i = 0; i < 25; i++) q.cards = (q.cards || []).concat({ t: i, id: 'garden', x: 'x' }); q = A.collect(A.go(Object.assign({}, q), 'garden', n).s, n + 16 * 6e4, M.ids, () => 0).s; if (q.cards.length !== 20) throw new Error('postcard cap');
  let g = s; for (let i = 0; i < 4; i++) g = A.gameDone(g, 30, n, 'catch').s; const gm = A.gameDone(g, 5, n, 'memory'); if (g.coins !== 12 || gm.gain !== 6 || gm.s.games.memory !== 1 || gm.s.games.catch !== 2) throw new Error('games per kind');
  if (A.gameDone(s, 40, n, 'memory').gain !== 2 || A.gameDone(s, 4, n, 'memory').gain !== 6) throw new Error('memory pay');
  const m = A.monthly(s, n, M.monthly); if (!m.ok || m.id !== 'ladybird' && m.id !== M.monthly[5] || m.s.micro[0] !== M.monthly[5] || A.monthly(m.s, n, M.monthly).ok) throw new Error('monthly');
  if (A.monthly(Object.assign({}, s, { micro: [M.monthly[5]] }), n, M.monthly).had !== true) throw new Error('monthly dup');
  const h = A.askHug(s, n); if (!h.ok || A.askHug(h.s, n + 36e5).ok || !A.askHug(h.s, n + 7 * 36e5).ok) throw new Error('hug ask');
  const hg = A.gift(Object.assign({}, s, { fun: 20, hugAsk: n }), 'hug', n); if (hg.fun !== 35 || hg.hugAsk) throw new Error('hug gift');
  console.log('stage8 ok');
}
{ // round 2: wild visitors, event, forms, quirks
  const A = require('./logic.js'), M = require('./micro.js'), n = new Date(2026, 11, 10, 12).getTime();
  let s = A.fresh('corgi', '#8a63e8', 'Pip', n); s.hatchedAt = n - 20 * 864e5;
  const w = A.wild(s, n, () => 0, M.likes, ['plant']); if (!w.ok || w.id !== 'deer' && w.id !== 'butterfly' && w.id !== M.visitors.find(v => M.likes[v].indexOf('plant') >= 0) || w.s.album.length !== 1 || !w.first || w.s.coins !== 5) throw new Error('wild ' + w.id);
  if (A.wild(w.s, n, () => 0, M.likes, ['plant']).ok) throw new Error('one visitor a day');
  const none = A.wild(s, n, () => 0, M.likes, ['nothing']); if (none.s.vis.id !== '' || (none.s.album || []).length) throw new Error('no match');
  const w2 = A.wild(Object.assign({}, w.s, { vis: { day: 'old', id: 'x' }, visAt: 0 }), n, () => 0, M.likes, ['plant']); if (w2.first || w2.s.coins !== 6) throw new Error('repeat visitor pays 3');
  let e = s; for (let i = 0; i < 19; i++) e = A.earn(e, 'feed', n).s; if (A.claimEvent(e, n).ok) throw new Error('event early');
  e = A.earn(e, 'play', n).s; const c = A.claimEvent(e, n); if (!c.ok || c.key !== 'room.left.snowman' || c.s.owned.indexOf('room.left.snowman') < 0 || A.claimEvent(c.s, n).ok) throw new Error('event claim');
  if (A.earn(e, 'feed', n + 40 * 864e5).s.ev.n !== 1) throw new Error('event resets in a new month');
  let f = Object.assign({}, s, { care: { play: 25, feed: 3 } }); if (A.form(f, n) !== 'play') throw new Error('form'); if (A.form(Object.assign({}, f, { care: { play: 25, feed: 25 } }), n) !== '') throw new Error('tie');
  if (A.form(Object.assign({}, f, { hatchedAt: n }), n) !== '') throw new Error('babies have no form');
  const a = A.act(s, 'feed', n + 5 * 36e5); if (a.s.care.feed !== 1) throw new Error('care count');
  if (A.QUIRKS.indexOf(A.quirkOf({ createdAt: 5 })) < 0 || !/peeking|snacks|yawning|play/.test(A.status(Object.assign({}, s, { quirk: 'greedy' })) + A.status(Object.assign({}, s, { quirk: 'shy' })))) throw new Error('quirk');
  if (A.gift(Object.assign({}, s, { fun: 20 }), 'play', n).fun !== 32) throw new Error('playdate gift');
  console.log('round2 ok');
}
{ // life.js: garden, cooking, tricks, fishing, stories, letters, birthday, question
  const L = require('./life.js'), A = require('./logic.js'), n = new Date(2026, 5, 10, 12).getTime(), H = 36e5;
  let s = L.init(A.fresh('corgi', '#8a63e8', 'Pip', n)); s.hatchedAt = n - 40 * 864e5; if (Object.keys(s.seeds).length) throw new Error('starts with no seeds'); s.seeds = { daisy: 2, carrot: 1 };
  let p = L.plant(s, 0, 'daisy', n, 1); if (!p.ok || p.s.seeds.daisy !== 1 || L.plant(p.s, 0, 'daisy', n, 1).ok || L.plant(p.s, 3, 'daisy', n, 1).ok || L.plant(p.s, 1, 'tulip', n, 1).ok) throw new Error('plant');
  if (L.harvest(p.s, 0, n + 5 * H, () => 0).ok) throw new Error('too early'); const h = L.harvest(p.s, 0, n + 7 * H, () => 0); if (!h.ok || h.s.pantry.daisy !== 3 || h.s.garden[0] !== null) throw new Error('harvest');
  const lt = L.loot(s, 'forest', () => 0); if (lt.s.seeds.daisy !== 4 || lt.s.pantry.mushroom !== 1) throw new Error('loot');
  let c = Object.assign({}, s, { pantry: { berry: 1, honey: 1, fish: 1 }, hunger: 40 }); const k = L.cook(c, 'honey', 'berry', n); if (!k.ok || !k.first || k.s.hunger !== 75 || k.s.pantry.berry !== 0 || k.s.recipes[0] !== 'berry+honey') throw new Error('cook');
  const bad = L.cook(c, 'fish', 'honey', n); if (bad.ok || bad.s !== c) throw new Error('bad mix uses nothing'); if (L.cook({ pantry: { berry: 1 } }, 'berry', 'berry', n).ok) throw new Error('needs two');
  let t = s; t = L.practice(t, 'spin', n).s; if (L.practice(t, 'spin', n).ok) throw new Error('daily practice cap');
  for (let d = 1; d < L.NEED; d++) t = L.practice(t, 'spin', n + d * 864e5).s; if (t.tricks[0] !== 'spin' || t.trick.spin !== L.NEED || Object.keys(L.TRICKS).length < 12 || new Set(Object.values(L.SEQ)).size !== Object.keys(L.TRICKS).length || L.practice(t, 'spin', n + 9 * 864e5).ok) throw new Error('learn trick ' + JSON.stringify(t.trick));
  { const f = L.freeTrick(L.init(s), 'wave'); if (!f.ok || f.s.tricks[0] !== 'wave' || L.freeTrick(f.s, 'bow').ok) throw new Error('free trick once'); }
  { const w = P.wild(Object.assign({}, s, { visAt: n - 864e5 }), n, () => 0, { owl: ['lamp'] }, ['lamp']); if (w.id) throw new Error('visitor needs a 3 day gap'); const w2 = P.wild(Object.assign({}, s, { visAt: n - 4 * 864e5 }), n, () => 0, { owl: ['lamp'] }, ['lamp']); if (w2.id !== 'owl' || w2.s.visAt !== n) throw new Error('visitor after gap'); const w3 = P.wild(Object.assign({}, s, { visAt: 0 }), n, () => .5, { owl: ['lamp'] }, ['lamp']); if (w3.id) throw new Error('visitor chance is 20%'); }
  if (L.reel(() => 0) !== 'minnow' || L.reel(() => .999) !== 'gem') throw new Error('reel'); const f = L.shelve(s, 'gem'); if (!f.first || f.s.coins !== 5 || L.shelve(f.s, 'gem').first) throw new Error('museum');
  let st = L.startStory(s, 'lantern', n).s; if (L.startStory(st, 'market', n).ok || !L.storyNow(st, n)) throw new Error('story start');
  let r = L.choose(st, 'a', n); if (L.storyNow(r.s, n + H) || !L.storyNow(r.s, n + 9 * H)) throw new Error('8h gap'); r = L.choose(r.s, 'a', n + 9 * H); r = L.choose(r.s, 'b', n + 20 * H); if (!r.done || r.s.story || r.s.coins !== 40 || r.s.pantry.honey !== 2 || r.s.stories[0] !== 'lantern') throw new Error('story end A');
  let q = L.choose(L.choose(L.choose(L.startStory(s, 'lantern', n).s, 'b', n).s, 'b', n + 9 * H).s, 'a', n + 20 * H); if (q.s.coins !== 30 || q.s.seeds.tulip !== 2) throw new Error('story end B');
  const j = Object.assign({}, s, { journal: [{ t: n - H, x: 'Back from an adventure' }, { t: n - 2 * H, x: 'Finished 10 minutes of focus time' }], best: 5 }); if (!L.letterDue(j, n)) throw new Error('letter due'); const lt2 = L.letter(j, n); if (!/1 adventure/.test(lt2.text) || /undefined/.test(lt2.text) || L.letterDue(lt2.s, n + 864e5) || !L.letterDue(lt2.s, n + 8 * 864e5)) throw new Error('letter');
  const hb = Object.assign({}, s, { hatchedAt: new Date(2026, 4, 10, 12).getTime() }); if (!L.bday(hb, n) || L.bday(hb, n + 864e5) || L.bday(Object.assign({}, hb, { hatchedAt: n - 864e5 * 3 }), n)) throw new Error('bday'); const cb = L.claimBday(hb, n); if (!cb.ok || cb.s.coins !== 30 || cb.s.tickets !== 1 || L.claimBday(cb.s, n).ok) throw new Error('claim bday');
  const qq = L.qToday(n); if (qq !== L.qToday(n + 1000) || qq[1].length !== 4) throw new Error('question'); const an = L.answer(s, 2, n); if (an.s.qa.a !== 2 || an.s.coins !== 3 || L.answer(an.s, 1, n).s.coins !== 3) throw new Error('answer');
  if (L.plots(1) !== 2 || L.plots(5) !== 4 || L.plots(16) !== 8 || L.plots(99) !== 8) throw new Error('beds by level');
  console.log('life ok');
}
{ // no mashing: every care button needs a reason
  const P = require('./logic.js'), t = Date.now(), b = Object.assign(P.fresh('corgi', '#fff', 'Pip', t), { hatchedAt: t, hunger: 50, fun: 50, clean: 50, energy: 50 });
  ['feed', 'play', 'wash'].forEach((a, i) => { const k = ['hunger', 'fun', 'clean'][i]; if (!P.act(b, a, t).ok || P.act(Object.assign({}, b, { [k]: 95 }), a, t).ok) throw new Error('limit ' + a); });
  if (P.act(Object.assign({}, b, { energy: 85 }), 'sleep', t).ok) throw new Error('sleeps when not sleepy');
  const z = P.act(b, 'sleep', t); if (!z.ok || P.act(z.s, 'sleep', t).s.asleep !== true) throw new Error('woke too early');
  if (P.act(Object.assign({}, z.s, { energy: 92 }), 'sleep', t).s.asleep) throw new Error('cannot wake when rested');
  console.log('limits ok');
}
{ // audit: adventures, cooking, stories can't be farmed
  const P = require('./logic.js'), L = require('./life.js'), n = new Date(2026, 5, 10, 12).getTime(), H = 36e5;
  let s = Object.assign(P.fresh('corgi', '#fff', 'Pip', n), { hatchedAt: n - 9e8 });
  const run = (s, id, t) => { const g = P.go(s, id, t); return g.ok ? P.collect(g.s, t + 5 * H, ['bee'], () => 0).s : null; };
  let a = run(s, 'forest', n); if (!a || P.go(a, 'forest', n + 6 * H).ok) throw new Error('forest cap');
  if (P.go(Object.assign({}, s, { hunger: 20 }), 'garden', n).ok || P.go(Object.assign({}, s, { energy: 20 }), 'garden', n).ok) throw new Error('needs fed and rested');
  let g = s; for (let i = 0; i < 2; i++) g = run(g, 'garden', n + i * H); if (!g || P.go(g, 'garden', n + 3 * H).ok) throw new Error('garden cap'); if (!P.go(g, 'garden', n + 24 * H).ok) throw new Error('new day resets cap');
  const f = Object.assign(L.init(s), { hunger: 100, fun: 100, clean: 100, energy: 100, pantry: { honey: 2, berry: 2 } }); if (L.cook(f, 'berry', 'honey', n).ok || L.cook(f, 'berry', 'honey', n).s.pantry.honey !== 2) throw new Error('cooks when not needed');
  let t = L.startStory(L.init(s), 'lantern', n).s; for (let i = 0; i < 3; i++) t = L.choose(t, 'a', n + (i + 1) * 9 * H * 1).s || t;
  const d = L.startStory(L.init(s), 'lantern', n).s; let q = d; for (let i = 0; i < 3; i++) q = L.choose(q, 'a', n + i * 9 * H).s; if (q.story) throw new Error('story did not finish'); if (L.startStory(q, 'lantern', n + 30 * H).ok || !L.startStory(q, 'lantern', n + 8 * 24 * H).ok) throw new Error('story repeat limit');
  { const A = require('./logic.js'), n = Date.now(), D = 864e5; let s = A.fresh('corgi', '#8a63e8', 'T', n);
    const a = A.claimLogin(s, n); if (!a.ok || a.n !== 1 || a.s.coins !== 8 || A.claimLogin(a.s, n).ok) throw new Error('login day 1 once a day');
    let t = a.s; for (let d = 1; d < 7; d++) t = A.claimLogin(t, n + d * D).s; if (t.login.n !== 7 || t.tickets !== 1) throw new Error('day 7 gives a ticket ' + JSON.stringify(t.login));
    const w = A.claimLogin(t, n + 7 * D); if (w.n !== 8 || A.loginState(w.s, n + 7 * D).cur !== 0) throw new Error('cycle restarts');
    const b = A.claimLogin(w.s, n + 10 * D); if (b.n !== 1 || b.s.login.best !== 8) throw new Error('missed day resets, best kept'); }
  { const A = require('./logic.js'), D = 864e5, n = new Date(2026, 5, 10, 12).getTime(); let s = A.claimLogin(A.fresh('corgi', '#8a63e8', 'Pip', n - 9 * D), n - 3 * D).s;
    const r = A.claimLogin(s, n - D); if (!r.ok || r.n !== 2 || !r.rest || r.s.login.rt !== n - D) throw new Error('rest day keeps the streak ' + JSON.stringify(r.s.login));
    const r2 = A.claimLogin(r.s, n + D); if (r2.n !== 1) throw new Error('a second gap within 7 days resets: ' + r2.n);
    const r3 = A.claimLogin(r.s, n - D + 8 * D - 2 * D + 2 * D); if (r3.n !== 1) throw new Error('gap after a long wait resets (no streak left)');
    const e1 = A.earn(A.earn(A.fresh('corgi', '#8a63e8', 'Pip', n), 'feed', n - 3 * D).s, 'feed', n - D); if (e1.s.streak.n !== 2 || !e1.s.streak.rt) throw new Error('care streak rest day'); }
  console.log('audit logic ok');
}
