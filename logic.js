// Pet rules, no DOM. Stats are stored "as of" state.t and worked out lazily, so nothing needs to run while the app is closed.
(function (root) {
  const MIN = 10, MAX = 100, H = 3600000, DAY = 864e5; // shortcut: floor of 10 means no death; hardcore mode (stage 4) lifts it
  const lim = (v, hc) => Math.max(hc ? 0 : MIN, Math.min(MAX, v)); // hardcore lets stats reach 0, but the pet still never dies
  const clamp = v => lim(v);
  const QUIRKS = ['greedy', 'sleepy', 'playful', 'shy'];
  const quirkOf = s => QUIRKS.indexOf(s.quirk) >= 0 ? s.quirk : QUIRKS[Math.abs(+s.createdAt || 0) % 4]; // old pets get one from their birth time
  const fresh = (species, color, name, now) => ({ quirk: QUIRKS[Math.floor(Math.random() * 4)], species, color, name, hatchedAt: 0, createdAt: now, t: now, hunger: 80, fun: 80, energy: 90, clean: 90, asleep: false });

  function decay(s, now) {
    const clamp = v => lim(v, s.hardcore), dt = Math.max(0, (now - s.t) / H), n = Object.assign({}, s, { t: now });
    n.hunger = clamp(s.hunger - 1.2 * dt); n.fun = clamp(s.fun - 1 * dt); n.clean = clamp(s.clean - .7 * dt);
    if (s.asleep) { n.energy = clamp(s.energy + 8 * dt); if (n.energy >= 100) n.asleep = false; }
    else n.energy = clamp(s.energy - .8 * dt);
    return n;
  }

  // Why a care action is refused right now ('' = fine). Each button only works when it actually helps, so it can't be mashed for coins:
  // feed/play/wash need the stat below 90, sleep needs energy below 80 and lasts until energy is back to 90 (it auto-wakes at 100).
  const why = (s, a) => s.trip ? 'Out on an outing, back soon' : a === 'feed' ? (s.hunger >= 90 ? 'Not hungry yet' : '') : a === 'play' ? (s.energy < 20 ? 'Too tired to play' : s.fun >= 90 ? 'Already had loads of fun, try later' : '')
    : a === 'wash' ? (s.clean >= 90 ? 'Already squeaky clean' : '') : a === 'sleep' ? (s.asleep ? (s.energy < 90 ? 'Still sleepy, let them rest a bit more' : '') : s.energy >= 80 ? 'Not sleepy yet' : '') : '';
  function act1(s0, a, now) {
    const s = decay(s0, now), clamp = v => lim(v, s.hardcore);
    if (s.asleep && a !== 'sleep') return { s, msg: 'Shh, sleeping' };
    const w = why(s, a); if (w) return { s, msg: w };
    switch (a) {
      case 'feed': s.hunger = clamp(s.hunger + 30); s.clean = clamp(s.clean - 3); return { s, ok: true, msg: 'Yum!' };
      case 'play': s.fun = clamp(s.fun + 25); s.energy = clamp(s.energy - 8); s.hunger = clamp(s.hunger - 5); return { s, ok: true, msg: 'Wheee!' };
      case 'wash': s.clean = clamp(s.clean + 40); return { s, ok: true, msg: 'Squeaky clean' };
      case 'sleep':
        if (s.asleep) { s.asleep = false; return { s, msg: 'Good morning' }; }
        s.asleep = true; return { s, ok: true, msg: 'Lights off. Zzz' };
    }
    return { s, msg: '' };
  }

  // Every successful care action is counted; later it shapes the pet's growth form.
  function act(s0, a, now) { const r = act1(s0, a, now); if (r.ok) r.s.care = Object.assign({}, r.s.care, { [a]: ((r.s.care || {})[a] || 0) + 1 }); return r; }
  const FORMS = { play: 'Sporty', feed: 'Foodie', sleep: 'Fluffy', wash: 'Tidy' };
  // Teens and adults grow into the form they were cared for the most in (needs 20 actions and a clear winner).
  const form = (s, now) => { if (['teen', 'adult'].indexOf(stage(s, now)) < 0) return ''; const c = s.care || {}, k = Object.keys(FORMS).sort((a, b) => (c[b] || 0) - (c[a] || 0)); return (c[k[0]] || 0) >= 20 && (c[k[0]] || 0) > (c[k[1]] || 0) ? k[0] : ''; };

  // Progression: XP equals coins earned by caring (spending never lowers it). Each new level gives one free lucky roll ticket.
  const PER = 600; // flat: every level needs the same XP, forever
  const LVL = xp => 1 + Math.floor((xp || 0) / PER);
  const TITLES = ['Newcomer', 'Cosy Pal', 'Snack Keeper', 'Nap Guardian', 'Garden Friend', 'Room Maker', 'Star Collector', 'Moon Gazer', 'Happy Helper', 'Best Buddy', 'Dream Weaver', 'Legend of the Burrow'];
  const ROMAN = ['', ' II', ' III', ' IV', ' V', ' VI', ' VII', ' VIII', ' IX', ' X'];
  const title = n => TITLES[(n - 1) % TITLES.length] + (k => k < ROMAN.length ? ROMAN[k] : ' ' + (k + 1))(Math.floor((n - 1) / TITLES.length));
  function grant(s, c) {
    const xp = (s.xp || 0) + c, a = LVL(s.xp), b = LVL(xp), n = { coins: (s.coins || 0) + c, xp };
    if (b > a) { let t = b - a; for (let l = a + 1; l <= b; l++) if (l % 5 === 0) t++; n.tickets = (s.tickets || 0) + t; n.levelUp = b; }
    return n;
  }
  const grantCoins = (s, c) => grant(s, c);
  // Coins, daily quests and streaks (Finch-style, no punishment: a missed day just restarts the count at 1).
  const QUESTS = ['feed', 'play', 'wash'];
  // The day rolls over at 4 am, so late-night play counts for the day before.
  const dayKey = t => { const d = new Date(t - 4 * H); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  function earn(s, a, now) {
    const d = dayKey(now); // day rolls over at 4 am (dayKey)
    const n = Object.assign({}, s), st = Object.assign({ n: 0, day: '' }, n.streak); let gain = 2;
    if (st.day !== d) { const rest = st.day === dayKey(now - 2 * DAY) && restOk(st, now); st.n = st.day === dayKey(now - DAY) || rest ? st.n + 1 : 1; if (rest) st.rt = now; st.day = d; gain += Math.min(st.n, 7); }
    n.streak = st; n.best = Math.max(n.best || 0, st.n);
    const ek = monthKey(now); n.ev = n.ev && n.ev.m === ek ? Object.assign({}, n.ev) : { m: ek, n: 0 }; n.ev.n = Math.min(EVGOAL, n.ev.n + 1);
    n.quests = n.quests && n.quests.day === d ? { day: d, done: Object.assign({}, n.quests.done) } : { day: d, done: {} };
    if (QUESTS.indexOf(a) >= 0 && !n.quests.done[a]) { n.quests.done[a] = 1; gain += 6; if (QUESTS.every(q => n.quests.done[q])) gain += 10; }
    Object.assign(n, grant(n, gain));
    return { s: n, gain };
  }
  // Buying: key looks like "wear.hat.party". Returns { s, msg, ok }.
  function buy(s, key, price) {
    const owned = s.owned || [];
    if (owned.indexOf(key) >= 0) return { s, ok: true, msg: '' };
    if ((s.coins || 0) < price) return { s, ok: false, msg: 'Need ' + (price - (s.coins || 0)) + ' more coins' };
    return { s: Object.assign({}, s, { coins: s.coins - price, owned: owned.concat(key) }), ok: true, msg: 'Bought!' };
  }

  // Adventures: send the pet out for a while, collect coins and sometimes a micropet. Needs a happy-enough, awake pet.
  // Outings: longer trips pay more per trip but less per hour than they used to. Needs a fed, rested pet, and only one trip at a time.
  const ADV = { garden: { name: 'Garden', mins: 15, coins: [2, 3], chance: .25, cap: 2 }, beach: { name: 'Beach', mins: 60, coins: [4, 7], chance: .4, cap: 2 }, town: { name: 'Market town', mins: 120, coins: [6, 10], chance: .45, cap: 1 }, forest: { name: 'Forest', mins: 240, coins: [10, 16], chance: .7, cap: 1 }, mountain: { name: 'Mountain hike', mins: 480, coins: [18, 28], chance: .75, cap: 1 }, camp: { name: 'Camping trip', mins: 720, coins: [28, 40], chance: .85, cap: 1 } };
  // Trips per day: pets need rest between outings, so a place can only be visited a few times a day. Needs a fed, rested pet.
  const tripsLeft = (s, id, now) => ADV[id].cap - (s.advDay && s.advDay.day === dayKey(now) ? s.advDay[id] || 0 : 0);
  // Postcards: a short note from every trip (last 20 kept). {n} is the pet's name.
  const CARDS = {
    garden: ['{n} sniffed every flower and sneezed twice.', '{n} found a very good patch of sun.', '{n} watched a snail cross the path. It took ages.', '{n} chased a butterfly and lost, happily.', '{n} dug a tiny hole and forgot why.', '{n} napped under the big leaf.'],
    beach: ['{n} collected three shells and kept the shiny one.', '{n} met a crab. They agreed to disagree.', '{n} paddled in the waves and came back soggy.', '{n} built a lopsided sandcastle.', '{n} watched the boats go by.', '{n} found a smooth stone and carried it all day.'],
    town: ['{n} sniffed every stall at the market.', '{n} was given a free biscuit by the baker.', '{n} watched a street band and tapped along.', '{n} counted forty-one pigeons.', '{n} got lost in the lanes and found the way back.', '{n} sat by the fountain and made a friend.'],
    mountain: ['{n} reached the top and felt enormous.', '{n} had a snowball fight with nobody.', '{n} met a goat who was not impressed.', '{n} shouted hello and the mountain answered.', '{n} found a rock shaped like a hat.', '{n} watched the clouds from above.'],
    camp: ['{n} toasted something over the fire.', '{n} counted stars until they lost track.', '{n} zipped the tent up all by themselves.', '{n} heard strange noises and decided they were friendly.', '{n} fell asleep to the crickets.', '{n} woke up early to watch the sunrise.'],
    forest: ['{n} followed a trail of mushrooms.', '{n} heard an owl and said hello back.', '{n} climbed a log and felt very tall.', '{n} found a quiet spot and just listened.', '{n} met a squirrel who talked too much.', '{n} came home with a leaf in their hair.']
  };
  function go(s, id, now) {
    if (!ADV[id]) return { s, ok: false, msg: '' };
    if (s.trip) return { s, ok: false, msg: s.name + ' is already out' };
    if (s.asleep) return { s, ok: false, msg: s.name + ' is asleep' };
    if (s.hunger < 30 || s.energy < 30) return { s, ok: false, msg: s.name + ' needs a snack or a rest before going out' };
    if (tripsLeft(s, id, now) < 1) return { s, ok: false, msg: s.name + ' has been to the ' + ADV[id].name.toLowerCase() + ' enough today, try tomorrow' };
    const d = dayKey(now), ad = Object.assign({ day: d }, s.advDay && s.advDay.day === d ? s.advDay : {}); ad[id] = (ad[id] || 0) + 1;
    return { s: Object.assign({}, s, { advDay: ad, trip: { id, end: now + ADV[id].mins * 60000 } }), ok: true, msg: s.name + ' set off to the ' + ADV[id].name.toLowerCase() };
  }
  // Calling the pet home early: no coins or finds, and the day's trip is not used up.
  function cancel(s) { if (!s.trip) return s; const n = Object.assign({}, s), id = s.trip.id; delete n.trip; if (s.advDay && s.advDay[id] > 0) n.advDay = Object.assign({}, s.advDay, { [id]: s.advDay[id] - 1 }); return n; }
  // rnd is a 0..1 function so tests can fix the dice.
  function collect(s, now, micro, rnd) {
    if (!s.trip || s.trip.end > now) return { s, ok: false, msg: '' };
    const a = ADV[s.trip.id], n = Object.assign({}, s), have = n.micro || [], left = micro.filter(m => have.indexOf(m) < 0);
    const gain = a.coins[0] + Math.floor(rnd() * (a.coins[1] - a.coins[0] + 1)); let found = '';
    if (left.length && rnd() < a.chance) found = left[Math.floor(rnd() * left.length)];
    const card = { t: now, id: s.trip.id, x: CARDS[s.trip.id][Math.floor(rnd() * 6)].replace('{n}', n.name) };
    delete n.trip; Object.assign(n, grant(n, gain)); n.cards = (n.cards || []).concat(card).slice(-20); if (found) n.micro = have.concat(found);
    return { s: n, ok: true, gain, found, card, place: s.trip.id, msg: n.name + ' is back! +' + gain + ' coins' };
  }

  // Focus timer: stay off the app for a while, earn 1 coin every 2 minutes. Cancelling costs nothing.
  const FOCUS = [10, 15, 25, 30, 45, 60, 90, 120], FRATE = 6, FCAP = 30; // 1 coin per 6 minutes, at most 30 focus coins a day
  const focusStart = (s, mins, now, what) => FOCUS.indexOf(mins) < 0 || s.focus ? { s, ok: false } : { s: Object.assign({}, s, { focus: { end: now + mins * 60000, mins, what: String(what || '').slice(0, 30) } }), ok: true };
  function focusDone(s, now) {
    if (!s.focus || s.focus.end > now) return { s, ok: false };
    const n = decay(s, now), m = s.focus.mins, d = dayKey(now), used = s.fday && s.fday.day === d ? s.fday.c : 0; delete n.focus;
    const gain = Math.max(0, Math.min(FCAP - used, Math.floor(m / FRATE))); Object.assign(n, grant(n, gain)); n.fun = Math.min(MAX, n.fun + 10); n.fday = { day: d, c: used + gain }; n.forest = (s.forest || 0) + 1;
    return { s: n, ok: true, gain, mins: m, what: s.focus.what || '' };
  }
  // Monthly event: do 20 care actions in the month, claim a free item. Same one for everyone.
  const EVGOAL = 20, EVENTS = [['Fresh start', 'wear.hat.beanie'], ['Warm hearts', 'room.rug.heart'], ['Spring tidy', 'room.rug.meadow'], ['Garden party', 'wear.hat.flower'], ['Picnic week', 'room.left.vase'], ['Beach days', 'wear.face.shades'], ['Starry nights', 'room.deco.stars'], ['Lazy summer', 'room.left.fishbowl'], ['Back to routine', 'room.deco.clock'], ['Pumpkin patch', 'room.left.pumpkin'], ['Cosy season', 'wear.neck.scarf'], ['Snowman build', 'room.left.snowman']];
  const eventNow = now => EVENTS[new Date(now).getMonth()];
  function claimEvent(s, now) {
    const e = s.ev; if (!e || e.m !== monthKey(now) || e.n < EVGOAL || e.done) return { s, ok: false };
    const key = eventNow(now)[1], have = s.owned || [], n = Object.assign({}, s, { ev: Object.assign({}, e, { done: true }) });
    if (have.indexOf(key) < 0) n.owned = have.concat(key); else Object.assign(n, grant(n, 20));
    return { s: n, ok: true, key, had: have.indexOf(key) >= 0 };
  }
  // Wild visitors: each day a creature that likes something in your room may drop by. placed = item ids in the room, likes = { id: [liked ids] }.
  function wild(s, now, rnd, likes, placed) {
    const d = dayKey(now); if (s.vis && s.vis.day === d) return { s, ok: false };
    const ids = Object.keys(likes).filter(id => likes[id].some(x => placed.indexOf(x) >= 0)), id = ids.length && now - (s.visAt || 0) >= 3 * DAY && rnd() < .2 ? ids[Math.floor(rnd() * ids.length)] : '';
    const n = Object.assign({}, s, { vis: { day: d, id } }), first = !!id && (s.album || []).indexOf(id) < 0;
    if (first) n.album = (s.album || []).concat(id);
    if (id) { n.visAt = now; Object.assign(n, grant(n, first ? 5 : 1)); }
    return { s: n, ok: true, id, first };
  }
  // Mini-games (pop, catch, memory): each pays up to 10 coins, 3 paid plays a day per game. score is popped/caught bubbles or memory moves.
  const PAY = { pop: x => Math.floor(x / 5), catch: x => Math.floor(x / 4), fish: x => Math.floor(x / 2), memory: x => Math.max(2, 14 - x) };
  function gameDone(s, score, now, kind) {
    kind = PAY[kind] ? kind : 'pop'; const d = dayKey(now), gm = s.games && s.games.day === d ? s.games : { day: d }, g = gm[kind] || 0;
    if (g >= 2) return { s, gain: 0 };
    const gain = Math.min(6, PAY[kind](score));
    return { s: Object.assign({}, s, grant(s, gain), { games: Object.assign({}, gm, { [kind]: g + 1 }) }), gain };
  }
  // Login streak: claim once a day. Miss a day and it starts again at day 1. A 7-day cycle; day 7 also gives a free lucky roll.
  const LOGIN = [{ c: 8 }, { c: 10 }, { c: 12 }, { c: 15 }, { c: 18 }, { c: 22 }, { c: 30, t: 1 }];
  // Rest day: one missed day in any 7 keeps a streak alive (L.rt = when it was last used).
  const restOk = (L, now) => L.n > 0 && (!L.rt || now - L.rt >= 7 * DAY);
  function loginState(s, now) {
    const d = dayKey(now), L = s.login || { n: 0, day: '' }, claimed = L.day === d, rest = !claimed && L.day === dayKey(now - 2 * DAY) && restOk(L, now), live = claimed || L.day === dayKey(now - DAY) || rest, n = claimed ? L.n : live ? L.n + 1 : 1;
    return { claimed, n, cur: (n - 1) % 7, total: live ? L.n : 0, best: L.best || 0, rest };
  }
  function claimLogin(s, now) {
    const q = loginState(s, now); if (q.claimed) return { s, ok: false };
    const r = LOGIN[q.cur], n = Object.assign({}, s, grant(s, r.c), { login: { n: q.n, day: dayKey(now), best: Math.max(q.best, q.n), rt: q.rest ? now : (s.login || {}).rt } });
    if (r.t) n.tickets = (n.tickets || 0) + 1;
    return { s: n, ok: true, reward: r, n: q.n, rest: q.rest };
  }
  // Monthly micropet: free for everyone, one per calendar month. ids is Micro's monthly order (January first).
  const monthKey = now => { const d = new Date(now); return d.getFullYear() + '-' + (d.getMonth() + 1); };
  function monthly(s, now, ids) {
    const id = ids[new Date(now).getMonth()], k = monthKey(now); if (s.monthly === k) return { s, ok: false };
    const have = s.micro || [], n = Object.assign({}, s, { monthly: k }); if (have.indexOf(id) < 0) n.micro = have.concat(id);
    return { s: n, ok: true, id, had: have.indexOf(id) >= 0 };
  }
  // Ask friends for a hug: at most once every 6 hours. Friends see hugAsk on your synced pet.
  const askHug = (s, now) => s.hugAsk && now - s.hugAsk < 6 * H ? { s, ok: false } : { s: Object.assign({}, s, { hugAsk: now }), ok: true };

  // Daily gift box and mood check-in. Everything here stays on the phone.
  const MOODS = ['great', 'good', 'okay', 'low', 'rough'];
  function openBox(s, now, rnd, pool) {
    const d = dayKey(now); if (s.box === d) return { s, ok: false };
    const have = s.owned || [], left = pool.filter(k => have.indexOf(k) < 0), gain = 3 + Math.floor(rnd() * 6);
    const item = left.length && rnd() < .25 ? left[Math.floor(rnd() * left.length)] : '';
    const n = Object.assign({}, s, grant(s, gain), { box: d }); if (item) n.owned = have.concat(item);
    return { s: n, ok: true, gain, item };
  }
  function checkin(s, mood, now) {
    const d = dayKey(now); if (MOODS.indexOf(mood) < 0) return { s, ok: false };
    const first = !(s.moods && s.moods[d]), moods = Object.assign({}, s.moods, { [d]: mood }), keys = Object.keys(moods);
    keys.slice(0, Math.max(0, keys.length - 30)).forEach(k => delete moods[k]);
    return { s: Object.assign({}, s, { moods }, first ? grant(s, 3) : {}), ok: true, first };
  }
  // Rarity comes from price. Higher tiers need a higher level to BUY, but a lucky roll can hand you any tier.
  const TIER = price => price >= 180 ? 'mythic' : price >= 135 ? 'epic' : price >= 90 ? 'rare' : 'common', TIERLV = { common: 1, rare: 2, epic: 4, mythic: 6 }, ROLL = 60;
  // pool: [{ key, tier }] of items the player does not own yet. A roll never gives a duplicate; an empty pool pays back coins.
  function roll(s, rnd, pool) {
    const t = (s.tickets || 0) > 0;
    if (!t && (s.coins || 0) < ROLL) return { s, ok: false, msg: 'Need ' + (ROLL - (s.coins || 0)) + ' more coins' };
    const n = Object.assign({}, s); if (t) n.tickets--; else n.coins -= ROLL;
    const r = rnd(), want = r < .015 ? 'mythic' : (n.pity || 0) >= 9 || r < .07 ? 'epic' : r < .3 ? 'rare' : 'common';
    const order = ['mythic', 'epic', 'rare', 'common'], from = order.indexOf(want);
    const tier = order.slice(from).concat(order.slice(0, from).reverse()).find(x => pool.some(p => p.tier === x));
    if (!tier) { n.coins += 45; return { s: n, ok: true, dust: true }; }
    const list = pool.filter(p => p.tier === tier), pick = list[Math.floor(rnd() * list.length)];
    n.owned = (n.owned || []).concat(pick.key); n.pity = tier === 'epic' || tier === 'mythic' ? 0 : (n.pity || 0) + 1;
    return { s: n, ok: true, key: pick.key, tier };
  }
  // Which friend drops by today: the same pick all day, a different one tomorrow.
  const visitor = (ids, now) => { if (!ids.length) return ''; const d = dayKey(now); let h = 0; for (const c of d) h = (h * 31 + c.charCodeAt(0)) >>> 0; return ids[h % ids.length]; };
  const note = (s, text, now) => Object.assign({}, s, { journal: (s.journal || []).concat({ t: now, x: String(text).slice(0, 80) }).slice(-40) });

  // A friend's wave or snack, applied when we next sync.
  const gift = (s, kind, now) => { const n = decay(s, now), clamp = v => lim(v, n.hardcore); if (kind === 'wave') n.fun = clamp(n.fun + 10); else if (kind === 'cheer') n.energy = clamp(n.energy + 10); else if (kind === 'cake') { n.fun = clamp(n.fun + 15); n.hunger = clamp(n.hunger + 10); } else if (kind === 'play') n.fun = clamp(n.fun + 12); else if (kind === 'hug') { n.fun = clamp(n.fun + 15); n.energy = clamp(n.energy + 5); delete n.hugAsk; } else if (kind === 'coins') n.coins = (n.coins || 0) + 10; else n.hunger = clamp(n.hunger + 20); return n; };

  const stage = (s, now) => !s.hatchedAt ? 'egg' : (d => d < 2 ? 'baby' : d < 7 ? 'child' : d < 14 ? 'teen' : 'adult')((now - s.hatchedAt) / DAY);
  const mood = s => s.asleep ? 'sleep' : Math.min(s.hunger, s.fun, s.energy, s.clean) < 25 ? 'sad' : 'happy';
  const NEED = { hunger: 'is hungry', fun: 'is bored', energy: 'is sleepy', clean: 'is a bit grubby' };
  const status = s => { if (s.asleep) return s.name + ' is asleep'; const k = Object.keys(NEED).reduce((a, b) => s[a] <= s[b] ? a : b); return s[k] < 40 ? s.name + ' ' + NEED[k] : s.name + ' ' + { greedy: 'is dreaming about snacks', sleepy: 'is yawning happily', playful: 'wants to play', shy: 'is peeking out from behind the plant' }[quirkOf(s)]; };

  const api = { tripsLeft, why, PER, title, LVL, TIER, TIERLV, ROLL, roll, MOODS, openBox, LOGIN, loginState, claimLogin, checkin, visitor, note, FOCUS, FRATE, FCAP, focusStart, focusDone, gameDone, grantCoins, monthly, monthKey, askHug, QUIRKS, quirkOf, FORMS, form, EVGOAL, EVENTS, eventNow, claimEvent, wild, CARDS, ADV, go, cancel, collect, earn, buy, QUESTS, dayKey, gift, decay, act, stage, mood, status, fresh };
  if (typeof module !== 'undefined') module.exports = api; else root.Pet = api;
})(this);
