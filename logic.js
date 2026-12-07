// Pet rules, no DOM. Stats are stored "as of" state.t and worked out lazily, so nothing needs to run while the app is closed.
(function (root) {
  const MIN = 10, MAX = 100, H = 3600000, DAY = 864e5; // shortcut: floor of 10 means no death; hardcore mode (stage 4) lifts it
  const lim = (v, hc) => Math.max(hc ? 0 : MIN, Math.min(MAX, v)); // hardcore lets stats reach 0, but the pet still never dies
  const clamp = v => lim(v);
  const fresh = (species, color, name, now) => ({ species, color, name, hatchedAt: 0, createdAt: now, t: now, hunger: 80, fun: 80, energy: 90, clean: 90, asleep: false });

  function decay(s, now) {
    const clamp = v => lim(v, s.hardcore), dt = Math.max(0, (now - s.t) / H), n = Object.assign({}, s, { t: now });
    n.hunger = clamp(s.hunger - 1.2 * dt); n.fun = clamp(s.fun - 1 * dt); n.clean = clamp(s.clean - .7 * dt);
    if (s.asleep) { n.energy = clamp(s.energy + 8 * dt); if (n.energy >= 100) n.asleep = false; }
    else n.energy = clamp(s.energy - .8 * dt);
    return n;
  }

  function act(s0, a, now) {
    const s = decay(s0, now), clamp = v => lim(v, s.hardcore);
    if (s.asleep && a !== 'sleep') return { s, msg: 'Shh, sleeping' };
    switch (a) {
      case 'feed': if (s.hunger >= 95) return { s, msg: 'Not hungry' }; s.hunger = clamp(s.hunger + 30); s.clean = clamp(s.clean - 3); return { s, ok: true, msg: 'Yum!' };
      case 'play': if (s.energy < 20) return { s, msg: 'Too tired to play' }; s.fun = clamp(s.fun + 25); s.energy = clamp(s.energy - 8); s.hunger = clamp(s.hunger - 5); return { s, ok: true, msg: 'Wheee!' };
      case 'wash': s.clean = clamp(s.clean + 40); return { s, ok: true, msg: 'Squeaky clean' };
      case 'sleep':
        if (s.asleep) { s.asleep = false; return { s, msg: 'Good morning' }; }
        if (s.energy >= 95) return { s, msg: 'Not sleepy' };
        s.asleep = true; return { s, ok: true, msg: 'Lights off. Zzz' };
    }
    return { s, msg: '' };
  }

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
  // Coins, daily quests and streaks (Finch-style, no punishment: a missed day just restarts the count at 1).
  const QUESTS = ['feed', 'play', 'wash'];
  // The day rolls over at 4 am, so late-night play counts for the day before.
  const dayKey = t => { const d = new Date(t - 4 * H); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  function earn(s, a, now) {
    const d = dayKey(now); // day rolls over at 4 am (dayKey)
    const n = Object.assign({}, s), st = Object.assign({ n: 0, day: '' }, n.streak); let gain = 2;
    if (st.day !== d) { st.n = st.day === dayKey(now - DAY) ? st.n + 1 : 1; st.day = d; gain += Math.min(st.n, 7); }
    n.streak = st;
    n.quests = n.quests && n.quests.day === d ? { day: d, done: Object.assign({}, n.quests.done) } : { day: d, done: {} };
    if (QUESTS.indexOf(a) >= 0 && !n.quests.done[a]) { n.quests.done[a] = 1; gain += 10; if (QUESTS.every(q => n.quests.done[q])) gain += 15; }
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
  const ADV = { garden: { name: 'Garden', mins: 15, coins: [8, 14], chance: .25 }, beach: { name: 'Beach', mins: 60, coins: [20, 32], chance: .4 }, forest: { name: 'Forest', mins: 240, coins: [50, 80], chance: .7 } };
  // Postcards: a short note from every trip (last 20 kept). {n} is the pet's name.
  const CARDS = {
    garden: ['{n} sniffed every flower and sneezed twice.', '{n} found a very good patch of sun.', '{n} watched a snail cross the path. It took ages.', '{n} chased a butterfly and lost, happily.', '{n} dug a tiny hole and forgot why.', '{n} napped under the big leaf.'],
    beach: ['{n} collected three shells and kept the shiny one.', '{n} met a crab. They agreed to disagree.', '{n} paddled in the waves and came back soggy.', '{n} built a lopsided sandcastle.', '{n} watched the boats go by.', '{n} found a smooth stone and carried it all day.'],
    forest: ['{n} followed a trail of mushrooms.', '{n} heard an owl and said hello back.', '{n} climbed a log and felt very tall.', '{n} found a quiet spot and just listened.', '{n} met a squirrel who talked too much.', '{n} came home with a leaf in their hair.']
  };
  function go(s, id, now) {
    if (!ADV[id]) return { s, ok: false, msg: '' };
    if (s.trip) return { s, ok: false, msg: s.name + ' is already out' };
    if (s.asleep) return { s, ok: false, msg: s.name + ' is asleep' };
    return { s: Object.assign({}, s, { trip: { id, end: now + ADV[id].mins * 60000 } }), ok: true, msg: s.name + ' set off to the ' + ADV[id].name.toLowerCase() };
  }
  // rnd is a 0..1 function so tests can fix the dice.
  function collect(s, now, micro, rnd) {
    if (!s.trip || s.trip.end > now) return { s, ok: false, msg: '' };
    const a = ADV[s.trip.id], n = Object.assign({}, s), have = n.micro || [], left = micro.filter(m => have.indexOf(m) < 0);
    const gain = a.coins[0] + Math.floor(rnd() * (a.coins[1] - a.coins[0] + 1)); let found = '';
    if (left.length && rnd() < a.chance) found = left[Math.floor(rnd() * left.length)];
    const card = { t: now, id: s.trip.id, x: CARDS[s.trip.id][Math.floor(rnd() * 6)].replace('{n}', n.name) };
    delete n.trip; Object.assign(n, grant(n, gain)); n.cards = (n.cards || []).concat(card).slice(-20); if (found) n.micro = have.concat(found);
    return { s: n, ok: true, gain, found, card, msg: n.name + ' is back! +' + gain + ' coins' };
  }

  // Focus timer: stay off the app for a while, earn 1 coin a minute. Cancelling costs nothing.
  const FOCUS = [10, 25, 45];
  const focusStart = (s, mins, now) => FOCUS.indexOf(mins) < 0 || s.focus ? { s, ok: false } : { s: Object.assign({}, s, { focus: { end: now + mins * 60000, mins } }), ok: true };
  function focusDone(s, now) {
    if (!s.focus || s.focus.end > now) return { s, ok: false };
    const n = decay(s, now), m = s.focus.mins; delete n.focus; Object.assign(n, grant(n, m)); n.fun = Math.min(MAX, n.fun + 10);
    return { s: n, ok: true, gain: m };
  }
  // Mini-games (pop, catch, memory): each pays up to 10 coins, 3 paid plays a day per game. score is popped/caught bubbles or memory moves.
  const PAY = { pop: x => Math.floor(x / 2), catch: x => Math.floor(x / 2), memory: x => Math.max(2, 14 - x) };
  function gameDone(s, score, now, kind) {
    kind = PAY[kind] ? kind : 'pop'; const d = dayKey(now), gm = s.games && s.games.day === d ? s.games : { day: d }, g = gm[kind] || 0;
    if (g >= 3) return { s, gain: 0 };
    const gain = Math.min(10, PAY[kind](score));
    return { s: Object.assign({}, s, grant(s, gain), { games: Object.assign({}, gm, { [kind]: g + 1 }) }), gain };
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
    const have = s.owned || [], left = pool.filter(k => have.indexOf(k) < 0), gain = 5 + Math.floor(rnd() * 11);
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
  const TIER = price => price >= 60 ? 'mythic' : price >= 45 ? 'epic' : price >= 30 ? 'rare' : 'common', TIERLV = { common: 1, rare: 2, epic: 4, mythic: 6 }, ROLL = 20;
  // pool: [{ key, tier }] of items the player does not own yet. A roll never gives a duplicate; an empty pool pays back coins.
  function roll(s, rnd, pool) {
    const t = (s.tickets || 0) > 0;
    if (!t && (s.coins || 0) < ROLL) return { s, ok: false, msg: 'Need ' + (ROLL - (s.coins || 0)) + ' more coins' };
    const n = Object.assign({}, s); if (t) n.tickets--; else n.coins -= ROLL;
    const r = rnd(), want = r < .015 ? 'mythic' : (n.pity || 0) >= 9 || r < .07 ? 'epic' : r < .3 ? 'rare' : 'common';
    const order = ['mythic', 'epic', 'rare', 'common'], from = order.indexOf(want);
    const tier = order.slice(from).concat(order.slice(0, from).reverse()).find(x => pool.some(p => p.tier === x));
    if (!tier) { n.coins += 15; return { s: n, ok: true, dust: true }; }
    const list = pool.filter(p => p.tier === tier), pick = list[Math.floor(rnd() * list.length)];
    n.owned = (n.owned || []).concat(pick.key); n.pity = tier === 'epic' || tier === 'mythic' ? 0 : (n.pity || 0) + 1;
    return { s: n, ok: true, key: pick.key, tier };
  }
  // Which friend drops by today: the same pick all day, a different one tomorrow.
  const visitor = (ids, now) => { if (!ids.length) return ''; const d = dayKey(now); let h = 0; for (const c of d) h = (h * 31 + c.charCodeAt(0)) >>> 0; return ids[h % ids.length]; };
  const note = (s, text, now) => Object.assign({}, s, { journal: (s.journal || []).concat({ t: now, x: String(text).slice(0, 80) }).slice(-40) });

  // A friend's wave or snack, applied when we next sync.
  const gift = (s, kind, now) => { const n = decay(s, now), clamp = v => lim(v, n.hardcore); if (kind === 'wave') n.fun = clamp(n.fun + 10); else if (kind === 'cheer') n.energy = clamp(n.energy + 10); else if (kind === 'hug') { n.fun = clamp(n.fun + 15); n.energy = clamp(n.energy + 5); delete n.hugAsk; } else if (kind === 'coins') n.coins = (n.coins || 0) + 10; else n.hunger = clamp(n.hunger + 20); return n; };

  const stage = (s, now) => !s.hatchedAt ? 'egg' : (d => d < 2 ? 'baby' : d < 7 ? 'child' : d < 14 ? 'teen' : 'adult')((now - s.hatchedAt) / DAY);
  const mood = s => s.asleep ? 'sleep' : Math.min(s.hunger, s.fun, s.energy, s.clean) < 25 ? 'sad' : 'happy';
  const NEED = { hunger: 'is hungry', fun: 'is bored', energy: 'is sleepy', clean: 'is a bit grubby' };
  const status = s => { if (s.asleep) return s.name + ' is asleep'; const k = Object.keys(NEED).reduce((a, b) => s[a] <= s[b] ? a : b); return s[k] < 40 ? s.name + ' ' + NEED[k] : s.name + ' is happy'; };

  const api = { PER, title, LVL, TIER, TIERLV, ROLL, roll, MOODS, openBox, checkin, visitor, note, FOCUS, focusStart, focusDone, gameDone, monthly, monthKey, askHug, CARDS, ADV, go, collect, earn, buy, QUESTS, dayKey, gift, decay, act, stage, mood, status, fresh };
  if (typeof module !== 'undefined') module.exports = api; else root.Pet = api;
})(this);
