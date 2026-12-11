// Garden, cooking, tricks, fishing, stories, weekly letters, birthdays and the question of the day. No DOM, so node test.js can check it.
(function (root) {
  const P = root.Pet || require('./logic.js'), H = 36e5, DAY = 864e5, dk = P.dayKey;
  const cp = (s, o) => Object.assign({}, s, o);
  const give = (s, c) => cp(s, P.grantCoins(s, c));

  // ---- Garden: seeds from adventures grow in plots, ready hours later. Waiting never wilts anything.
  const ING = { daisy: 'Daisy', tulip: 'Tulip', berry: 'Berries', carrot: 'Carrot', herb: 'Herbs', mushroom: 'Mushroom', honey: 'Honey', nut: 'Acorn', fish: 'Fish', seaweed: 'Seaweed' };
  const SEEDS = { daisy: 6, tulip: 8, herb: 8, berry: 10, carrot: 12, mushroom: 16 }; // hours to grow
  const LOOT = { garden: ['honey', 'herb', 'daisy'], beach: ['fish', 'seaweed', 'fish'], forest: ['mushroom', 'nut', 'honey'], town: ['honey', 'nut', 'herb'], mountain: ['herb', 'mushroom', 'nut'], camp: ['mushroom', 'honey', 'berry'] };
  const PLOTLV = [1, 1, 3, 5, 7, 10, 13, 16], plots = lv => PLOTLV.filter(x => lv >= x).length; // 8 beds, each unlocked by level
  const init = s => s.seeds ? s : cp(s, { seeds: {}, pantry: {}, garden: [] });
  const add = (o, k, n) => cp(o, { [k]: Math.max(0, ((o || {})[k] || 0) + n) });
  function plant(s, i, seed, now, lv) {
    s = init(s); const g = (s.garden || []).slice(); while (g.length < plots(lv)) g.push(null);
    if (i < 0 || i >= plots(lv) || g[i] || !SEEDS[seed] || !((s.seeds || {})[seed] > 0)) return { s, ok: false };
    g[i] = { seed, t: now }; return { s: cp(s, { garden: g, seeds: add(s.seeds, seed, -1) }), ok: true };
  }
  const ready = (p, now) => !!p && now - p.t >= SEEDS[p.seed] * H;
  function harvest(s, i, now, rnd) {
    const p = (s.garden || [])[i]; if (!ready(p, now)) return { s, ok: false };
    const g = s.garden.slice(); g[i] = null; const n = rnd() < .5 ? 3 : 2;
    return { s: cp(s, { garden: g, pantry: add(s.pantry, p.seed, n) }), ok: true, seed: p.seed, n };
  }
  // Adventure loot: always a seed or two and one ingredient found on the way.
  function loot(s, place, rnd) {
    s = init(s); const ids = Object.keys(SEEDS), seed = ids[Math.floor(rnd() * ids.length)], l = LOOT[place] || LOOT.garden, ing = l[Math.floor(rnd() * l.length)], n = place === 'forest' || place === 'mountain' || place === 'camp' ? 2 : 1;
    return { s: cp(s, { seeds: add(s.seeds, seed, n), pantry: add(s.pantry, ing, 1) }), seed, n, ing };
  }

  // ---- Cooking: two ingredients make a dish. Unknown mixes use nothing.
  const R = {
    'berry+honey': ['Honey berry toast', { hunger: 35, fun: 10 }], 'carrot+herb': ['Garden soup', { hunger: 40, clean: 5 }], 'herb+mushroom': ['Forest stew', { hunger: 45 }], 'fish+seaweed': ['Seaside roll', { hunger: 40, fun: 10 }],
    'fish+herb': ['Herb fish', { hunger: 45, energy: 5 }], 'honey+nut': ['Nutty bar', { energy: 25, hunger: 20 }], 'berry+nut': ['Trail mix', { hunger: 25, energy: 15 }], 'daisy+honey': ['Flower tea', { fun: 20, energy: 10 }],
    'honey+tulip': ['Tulip jam', { fun: 25, hunger: 15 }], 'carrot+nut': ['Crunchy cake', { hunger: 30, fun: 15 }], 'mushroom+nut': ['Mushroom pie', { hunger: 40, fun: 10 }], 'carrot+seaweed': ['Veggie wrap', { hunger: 35, clean: 5 }],
    'daisy+tulip': ['Petal salad', { fun: 30, hunger: 10 }], 'berry+carrot': ['Fruity salad', { hunger: 30, fun: 10 }]
  };
  const rkey = (a, b) => [a, b].sort().join('+');
  function cook(s, a, b, now) {
    const k = rkey(a, b), pan = s.pantry || {};
    if (!ING[a] || !ING[b] || (pan[a] || 0) < 1 || (pan[b] || 0) < (a === b ? 2 : 1)) return { s, ok: false, msg: 'You need both ingredients first' };
    if (s.trip) return { s, ok: false, msg: s.name + ' is out. Cook when they are back.' };
    if (!R[k]) return { s, ok: false, msg: 'Hmm, that mix did not work. Nothing was used.' };
    const d0 = P.decay(s, now); if (!Object.keys(R[k][1]).some(x => d0[x] < 90)) return { s, ok: false, msg: s.name + ' is not hungry or bored enough for that right now. Nothing was used.' };
    let n = d0; n.pantry = add(add(pan, a, -1), b, -1); const clamp = v => Math.max(n.hardcore ? 0 : 10, Math.min(100, v));
    Object.keys(R[k][1]).forEach(x => { n[x] = clamp(n[x] + R[k][1][x]); });
    const first = (s.recipes || []).indexOf(k) < 0; n.recipes = first ? (s.recipes || []).concat(k) : s.recipes; n = give(n, first ? 12 : 4);
    return { s: n, ok: true, dish: R[k][0], first, msg: s.name + ' enjoyed the ' + R[k][0].toLowerCase() + (first ? '! New recipe, +12 coins' : '. +4 coins') };
  }

  // ---- Tricks: one swipe lesson a day, 7 lessons to learn a trick (about a week). The first trick is free: pick it with freeTrick. Learned tricks sync so friends can watch them.
  const TRICKS = { wave: 'Wave', spin: 'Spin', sing: 'Sing', roll: 'Roll over', bow: 'Bow', sit: 'Sit', beg: 'Beg', jump: 'Jump', flip: 'Backflip', dance: 'Dance', dead: 'Play dead', wiggle: 'Wiggle', zoom: 'Zoomies', peek: 'Peekaboo', kiss: 'Blow a kiss' };
  // The swipe pattern for each trick (L R U D = swipe left, right, up, down). Every trick has its own, so the lesson matches what the pet learns.
  const SEQ = { wave: 'LRLR', spin: 'RDLU', sing: 'UDU', roll: 'DRUL', bow: 'DDU', sit: 'UDD', beg: 'UUD', jump: 'UUU', flip: 'ULDR', dance: 'LLRR', dead: 'RDD', wiggle: 'RLRL', zoom: 'RRR', peek: 'DUDU', kiss: 'ULR' }, NEED = 7;
  function freeTrick(s, id) { if (!TRICKS[id] || s.freeTrick || (s.tricks || []).length) return { s, ok: false }; return { s: cp(s, { tricks: [id], freeTrick: 1 }), ok: true, msg: s.name + ' learned ' + TRICKS[id].toLowerCase() + '!' }; }
  function practice(s, id, now) {
    const d = dk(now), pr = s.prac && s.prac.day === d ? s.prac.n : 0; if (!TRICKS[id] || (s.tricks || []).indexOf(id) >= 0) return { s, ok: false, msg: 'Already learned' };
    if (pr >= 1) return { s, ok: false, msg: 'One lesson a day. ' + s.name + ' needs a rest' };
    const v = ((s.trick || {})[id] || 0) + 1, n = cp(s, { prac: { day: d, n: pr + 1 }, trick: cp(s.trick, { [id]: v }) });
    if (v >= NEED) { n.tricks = (s.tricks || []).concat(id); return { s: give(n, 10), ok: true, learned: true, msg: s.name + ' learned ' + TRICKS[id].toLowerCase() + '! +10 coins' }; }
    return { s: n, ok: true, msg: 'Practised ' + TRICKS[id].toLowerCase() + ' (' + v + '/' + NEED + ')' };
  }

  // ---- Fishing: five casts, tap when the bobber dips. Catches go on the museum shelf.
  const CATCH = { minnow: ['Minnow', 25], goldfish: ['Goldfish', 10], boot: ['Old boot', 20], shell: ['Shell', 15], starfish: ['Starfish', 8], crab: ['Crab', 8], coin: ['Lost coin', 6], bottle: ['Bottle', 4], anchor: ['Anchor', 2], fossil: ['Fossil', 1], gem: ['Blue gem', 1] };
  function reel(rnd) { const ids = Object.keys(CATCH), tot = ids.reduce((a, k) => a + CATCH[k][1], 0); let r = rnd() * tot; for (const k of ids) { r -= CATCH[k][1]; if (r < 0) return k; } return ids[0]; }
  function shelve(s, id, paid) { const first = !(s.museum || {})[id]; return { s: give(cp(s, { museum: add(s.museum, id, 1) }), first ? 5 : paid === false ? 0 : 1), first }; }

  // ---- Stories: three steps, one every 8 hours, a choice at each. Mostly-A and mostly-B end differently.
  const GAP = 8 * H;
  const STORIES = [
    { id: 'lantern', title: 'The Lost Lantern', steps: [
      { t: 'At dusk {n} finds a tiny lantern glowing under a bush. It flickers like it wants to go somewhere.', a: 'Follow the glow', b: 'Carry it home first', ra: 'The light leads down a mossy path.', rb: 'At home the lantern hums and points at the door.' },
      { t: 'The path ends at a pond. Something shiny rests on a lily pad.', a: 'Step across the lily pads', b: 'Wait for it to drift over', ra: '{n} hops across without getting wet. Almost.', rb: 'A friendly frog nudges it to the edge.' },
      { t: 'It is a key with a small tag: "for the old oak".', a: 'Visit the oak', b: 'Share the key with a friend', ra: 'Inside the oak is a cosy room full of acorns.', rb: 'Together you find a hidden door in the roots.' } ],
      ends: ['The oak keeper thanks {n} with honey and a handful of coins.', 'The hidden room holds a stash of seeds and a few coins.'], rewards: [{ c: 40, ing: { honey: 2 } }, { c: 30, seeds: { tulip: 2 } }] },
    { id: 'market', title: 'The Moonlit Market', steps: [
      { t: 'A little market appears at the edge of the garden, only open when the moon is up.', a: 'Browse the stalls', b: 'Ask the lantern seller', ra: 'There are tiny hats, jars of stars and warm bread.', rb: 'The seller says the best stall is at the very end.' },
      { t: 'One stall sells a glass bottle with a tiny storm inside.', a: 'Listen to the storm', b: 'Trade a smile for a sticker', ra: 'It rumbles softly. {n} falls a bit sleepy.', rb: 'The seller laughs and sticks a star on {n}.' },
      { t: 'As the market packs up, someone drops a bag of treats.', a: 'Return it', b: 'Share it around', ra: 'The grateful baker gives {n} a basket in return.', rb: 'Everyone nibbles together under the moon.' } ],
      ends: ['The baker presses a basket of goodies into {n}\'s paws.', 'The whole market sings goodbye, and someone slips {n} a seed pouch.'], rewards: [{ c: 35, ing: { nut: 1, berry: 2 } }, { c: 30, seeds: { daisy: 2, herb: 1 } }] },
    { id: 'stone', title: 'The Singing Stone', steps: [
      { t: 'On the beach {n} hears a low hum. A smooth round stone is singing to itself.', a: 'Hum along', b: 'Press an ear to it', ra: 'The stone brightens and hums higher.', rb: 'It is whispering the sea\'s secrets.' },
      { t: 'The stone wants to go back to the water, but the tide is out.', a: 'Carry it to the waves', b: 'Dig it a little pool', ra: 'The walk is long and the sand is warm.', rb: 'A tiny crab helps shovel.' },
      { t: 'The stone sinks in with a happy bloop.', a: 'Wave goodbye', b: 'Look for a shell to remember it', ra: 'The water sparkles back.', rb: 'A pretty shell rolls up to your feet.' } ],
      ends: ['The sea sends back a shiny coin purse.', 'The shell turns out to be lucky: it holds a few seeds and some coins.'], rewards: [{ c: 40, ing: { fish: 1, seaweed: 1 } }, { c: 30, seeds: { berry: 1, carrot: 1 } }] }
  ];
  const story = id => STORIES.find(x => x.id === id);
  function startStory(s, id, now) { if (s.story || !story(id)) return { s, ok: false }; if (((s.storyAt || {})[id] || 0) > now - 7 * DAY) return { s, ok: false, msg: 'That story needs a week to feel fresh again' }; return { s: cp(s, { story: { id, step: 0, picks: '', ready: now } }), ok: true }; }
  const storyNow = (s, now) => s.story && s.story.ready <= now ? story(s.story.id).steps[s.story.step] : null;
  function choose(s, c, now) {
    if (!storyNow(s, now) || (c !== 'a' && c !== 'b')) return { s, ok: false };
    const st = story(s.story.id), step = st.steps[s.story.step], picks = s.story.picks + c, out = c === 'a' ? step.ra : step.rb;
    if (picks.length < 3) return { s: cp(s, { story: { id: st.id, step: s.story.step + 1, picks, ready: now + GAP } }), ok: true, out };
    const e = (picks.match(/a/g) || []).length >= 2 ? 0 : 1, r = st.rewards[e]; let n = cp(s, { stories: (s.stories || []).indexOf(st.id) < 0 ? (s.stories || []).concat(st.id) : s.stories, storyAt: cp(s.storyAt, { [st.id]: now }) }); delete n.story; n = give(n, r.c);
    Object.keys(r.ing || {}).forEach(k => { n.pantry = add(n.pantry, k, r.ing[k]); }); Object.keys(r.seeds || {}).forEach(k => { n.seeds = add(n.seeds, k, r.seeds[k]); });
    return { s: n, ok: true, out, done: true, end: st.ends[e], reward: r };
  }

  // ---- Weekly letter from the pet, written from the journal. One per week, kept (last 8).
  const weekKey = now => { const d = new Date(now - 4 * H); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const letterDue = (s, now) => !!s.hatchedAt && now - s.hatchedAt > 2 * DAY && s.letterWeek !== weekKey(now);
  function letter(s, now) {
    const j = (s.journal || []).filter(e => now - e.t < 7 * DAY), c = w => j.filter(e => e.x.toLowerCase().indexOf(w) >= 0).length, q = P.quirkOf(s);
    const open = { greedy: 'I thought about snacks a lot this week.', sleepy: 'I found so many good napping spots this week.', playful: 'I had energy for everything this week.', shy: 'I peeked out from behind the plant more than usual this week.' }[q];
    const lines = ['Dear friend,', open];
    if (c('adventure')) lines.push('We went on ' + c('adventure') + ' adventure' + (c('adventure') > 1 ? 's' : '') + ' together.'); if (c('focus')) lines.push('You spent ' + c('focus') + ' focus session' + (c('focus') > 1 ? 's' : '') + ' with me nearby.');
    if (c('postcard')) lines.push('A friend sent me a postcard, which was lovely.'); if (c('visited') || c('dropped by')) lines.push('We had visitors, and I liked every one of them.');
    if (j.length < 2) lines.push('It was a quiet week and that is completely fine. I was glad you came back.'); if (s.best > 2) lines.push('Your best streak is ' + s.best + ' days. I noticed.');
    lines.push('Thank you for looking after me.', '- ' + s.name);
    const w = weekKey(now); return { s: cp(s, { letterWeek: w, letters: (s.letters || []).concat({ w, t: now, x: lines.join('\n') }).slice(-8) }), text: lines.join('\n') };
  }

  // ---- Birthdays: the pet's "hatch day" each month (from month 1). A free party gift, and friends' pets show a cake.
  const dim = (y, m) => new Date(y, m + 1, 0).getDate();
  function bday(s, now) {
    if (!s.hatchedAt) return null; const h = new Date(s.hatchedAt - 4 * H), t = new Date(now - 4 * H), months = (t.getFullYear() - h.getFullYear()) * 12 + t.getMonth() - h.getMonth();
    if (months < 1 || t.getDate() !== Math.min(h.getDate(), dim(t.getFullYear(), t.getMonth()))) return null;
    return { months, key: t.getFullYear() + '-' + (t.getMonth() + 1), label: months >= 12 && months % 12 === 0 ? months / 12 + ' year' + (months > 12 ? 's' : '') : months + ' month' + (months > 1 ? 's' : '') };
  }
  function claimBday(s, now) { const b = bday(s, now); if (!b || s.bday === b.key) return { s, ok: false }; return { s: cp(give(s, 30), { bday: b.key, tickets: (s.tickets || 0) + 1 }), ok: true, b }; }

  // ---- Question of the day: same for everyone, four fixed answers, shown on each friend's pet.
  const QS = [['Best snack?', ['Pizza', 'Noodles', 'Fruit', 'Chocolate']], ['Perfect weather?', ['Sunny', 'Rainy', 'Snowy', 'Cloudy']], ['Morning or night?', ['Early bird', 'Night owl', 'Neither', 'Both']], ['Favourite season?', ['Spring', 'Summer', 'Autumn', 'Winter']],
    ['Dream pet superpower?', ['Flying', 'Invisibility', 'Talking', 'Teleporting']], ['Best way to relax?', ['Music', 'Nap', 'Walk', 'Game']], ['Pick a drink', ['Tea', 'Coffee', 'Bubble tea', 'Juice']], ['Weekend plan?', ['Stay in', 'See friends', 'Explore', 'Sleep']],
    ['Favourite colour mood?', ['Warm', 'Cool', 'Pastel', 'Bold']], ['Go-to comfort?', ['Blanket', 'Soup', 'Show', 'Hug']], ['Pick a place', ['Beach', 'Forest', 'City', 'Mountain']], ['Choose a sound', ['Rain', 'Waves', 'Fire', 'Birds']],
    ['Best pet name vibe?', ['Silly', 'Sweet', 'Fancy', 'Tiny']], ['Lunch pick?', ['Rice', 'Bread', 'Noodles', 'Salad']], ['Favourite game type?', ['Cosy', 'Puzzle', 'Racing', 'Story']], ['Pick a treat', ['Ice cream', 'Cake', 'Cookies', 'Candy']],
    ['Study spot?', ['Library', 'Cafe', 'Bed', 'Desk']], ['Choose a hobby', ['Drawing', 'Reading', 'Sports', 'Cooking']], ['Which time is best?', ['Dawn', 'Noon', 'Dusk', 'Midnight']], ['Pick a shape', ['Circle', 'Square', 'Star', 'Heart']],
    ['Cuddle or play?', ['Cuddle', 'Play', 'Both', 'Snack']], ['Best day of the week?', ['Friday', 'Saturday', 'Sunday', 'Monday']], ['Pick a flower', ['Daisy', 'Tulip', 'Rose', 'Sunflower']], ['Sleeping style?', ['Curled up', 'Sprawled', 'Under blankets', 'On a sofa']]];
  const qToday = now => { let h = 5; for (const c of dk(now)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return QS[h % QS.length]; };
  function answer(s, i, now) { const d = dk(now); if (!(i >= 0 && i < 4)) return { s, ok: false }; const n = cp(s, { qa: { d, a: i } }), first = s.qaPaid !== d; if (first) { n.qaPaid = d; return { s: give(n, 3), ok: true, first }; } return { s: n, ok: true, first: false }; }

  const api = { ING, SEEDS, PLOTLV, plots, init, plant, ready, harvest, loot, R, rkey, cook, TRICKS, SEQ, NEED, practice, freeTrick, CATCH, reel, shelve, STORIES, story, startStory, storyNow, choose, GAP, weekKey, letterDue, letter, bday, claimBday, QS, qToday, answer };
  if (typeof module !== 'undefined') module.exports = api; else root.Life = api;
})(this);
