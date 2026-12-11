// Run: node test-ui.js   (needs Playwright; opens every screen with a seeded save and a fake backend, fails on any page error)
const { chromium } = require('playwright'), { spawn } = require('child_process'), assert = require('assert');
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', '8131'], { cwd: __dirname, stdio: 'ignore' }); await new Promise(r => setTimeout(r, 700));
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 400, height: 860 } })).newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  const now = Date.now(), pet = { species: 'corgi', name: 'Pip', hatchedAt: now - 20 * 864e5, createdAt: now - 20 * 864e5, t: now, hunger: 80, fun: 80, energy: 90, clean: 90, coins: 300, xp: 3000, tickets: 1, micro: ['bee'], seeds: { daisy: 2 }, care: { play: 9 } };
  await p.route(/script\.google\.com/, r => r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ friends: [{ id: 'f1', nick: 'Bo', pet: Object.assign({}, pet, { name: 'Mochi', species: 'tabby', hugAsk: Date.now() }) }], gifts: [], notes: [{ id: 'n1abc', fid: 'f1', from: 'Bo', t: Date.now(), text: 'hello <b>x</b>' }] }) }));
  await p.goto('http://localhost:8131/'); await p.evaluate(v => { localStorage.setItem('pixelpet.v1', v); localStorage.setItem('pixelpet.net', '{"id":"me","key":"k"}'); }, JSON.stringify(pet)); await p.reload(); await p.waitForTimeout(1200);
  assert.ok(await p.$('.tour'), 'tour shows first time'); await p.click('[data-tour="next"]'); await p.click('[data-tour="back"]'); await p.click('[data-tour="skip"]'); await p.waitForTimeout(150); assert.ok(!(await p.$('.tour')), 'tour closes');
  // patch notes: shown once when there is a newer version, closable, reopenable from Play > Help; hud boxes are labelled
  // The look: panels sit in windows, the pixel fonts load, and Calm mode stops the window pop-in.
  assert.deepStrictEqual(await p.evaluate(async () => { await document.fonts.ready; const anim = () => getComputedStyle(document.querySelector('.win')).animationName, on = anim(); document.documentElement.classList.add('calm'); const off = anim(); document.documentElement.classList.remove('calm');
    await Promise.all(['16px PixelifySans', '700 16px Nunito'].map(f => document.fonts.load(f)));
    return [document.querySelectorAll('.win').length >= 3, on, off, [...document.fonts].filter(f => /PixelifySans|Nunito/.test(f.family) && f.status === 'loaded').length]; }), [true, 'spawn', 'none', 2], 'windows, fonts and calm mode');
  assert.ok(!(await p.$('.tour')), 'no notes after skipping the tour'); assert.strictEqual(await p.$$eval('.qs i', e => e.map(x => x.textContent).join('')), 'FPW', 'care boxes labelled');
  await p.evaluate(() => { prefs.newsV = 0; draw(); }); assert.ok((await p.textContent('.tour')).includes("What's new"), 'notes show when unseen'); await p.click('[data-news="close"]'); assert.ok(!(await p.$('.tour')), 'notes close');
  await p.evaluate(() => { location.reload(); }); await p.waitForTimeout(500); assert.ok(!(await p.$('.tour')), 'notes stay closed after reload');
  await p.click('[data-tab="play"]'); await p.click('[data-seg="p:set"]'); await p.click('[data-news="open"]'); assert.strictEqual((await p.$$('.news h2')).length, 5, 'reopen shows older notes'); await p.click('[data-news="close"]');
  if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/news.png' });
  for (const t of ['pet', 'garden', 'play', 'wardrobe', 'friends']) { await p.click(`[data-tab="${t}"]`); await p.waitForTimeout(150); assert.ok((await p.textContent('#app')).length > 50, t); }
  await p.click('[data-tab="garden"]'); await p.click('[data-seg="x:gar"]'); await p.click('[data-seed="daisy"]'); await p.click('[data-plot="0"]'); assert.ok(await p.$('.gp:not(.ripe):not(.lock) small'), 'planted'); await p.click('[data-ing="daisy"]').catch(() => {});
  await p.click('[data-tab="pet"]'); await p.click('[data-place="yard"]'); assert.ok(await p.$('.chip.sel[data-place="yard"]'), 'yard'); await p.click('[data-place="home"]');
  await p.click('[data-tab="wardrobe"]'); await p.click('[data-seg="w:room"]'); await p.click('[data-pc="plant"]'); assert.ok(await p.$('[data-a="pcdel"]'), 'decor piece');
  assert.ok(await p.evaluate(() => { const t = Object.assign({}, st, { trip: { id: Object.keys(Pet.ADV)[0], end: Date.now() + 36e5 } }), g = Pet.stage(t, Date.now()); return roomView(t, 'happy', g, false, true).length > roomView(t, 'happy', g).length + 500; }), 'pet shows in Wardrobe while out on a trip');
  await p.click('[data-seg="w:wear"]'); for (const c of ['hat', 'neck', 'face', 'back']) { await p.click(`[data-seg="wc:${c}"]`); assert.ok((await p.$$('.chip.it')).length < 30, c + ' starts short'); while (await p.$('[data-a="wmore"]')) await p.click('[data-a="wmore"]'); assert.ok((await p.$$('.chip.it')).length >= 50, c + ' has 50+ items'); }
  assert.ok(await p.evaluate(() => { const had = st.blank; st.blank = 1; const blank = priceOf('room', 'left', 'plant') > 0 && priceOf('room', 'wall', 'cream') === 0 && priceOf('room', 'rug', 'none') === 0; st.blank = had; return blank && priceOf('room', 'left', 'plant') === 0; }), 'new pets start with an empty room, old saves keep theirs');
  await p.click('[data-seg="w:room"]');
  await p.click('[data-tab="friends"]'); assert.ok(await p.$('svg.map'), 'map');
  await p.click('[data-seg="f:board"]'); assert.ok(await p.$('.lbr.me'), 'leaderboard has you'); assert.ok((await p.$$('.lbr')).length >= 2, 'leaderboard has a friend'); await p.click('[data-seg="f:street"]'); await p.click('[data-visit="f1"]'); await p.waitForTimeout(150);
  await p.click('[data-tab="play"]'); await p.click('[data-seg="p:set"]'); await p.click('[data-tour="replay"]'); assert.ok(await p.$('.tour'), 'replay'); await p.click('[data-tour="skip"]'); await p.click('[data-tab="play"]'); await p.click('[data-seg="p:games"]'); for (const g of ['pop', 'catch', 'memory', 'fish']) { await p.click(`[data-g="${g}"]`); await p.waitForTimeout(300); assert.ok(await p.$(g === 'memory' ? '.pop' : '#gc'), g); await p.reload(); await p.waitForTimeout(600); await p.click('[data-tab="play"]'); }
  const sw = await p.evaluate(() => { st.owned = ['wear.hat.wizard']; st.esc = []; const r = receiveSwap('Bo', 'swapok:wear.hat.wizard:room.left.sofa'); const out = { r, owned: st.owned.slice() }; st.esc = [{ to: 'Bo', give: 'wear.hat.wizard', want: 'room.left.sofa', t: Date.now() }]; st.owned = []; const r2 = receiveSwap('Bo', 'swapok:wear.hat.wizard:room.left.sofa'); out.r2 = r2; out.owned2 = st.owned.slice(); out.esc2 = st.esc.length; return out; });
  assert.strictEqual(sw.r, '', 'unsolicited swapok ignored'); assert.deepStrictEqual(sw.owned, ['wear.hat.wizard']); assert.ok(sw.r2.length && sw.owned2.indexOf('room.left.sofa') >= 0 && sw.esc2 === 0, 'matching swapok pays out');
  const ck = await p.evaluate(() => { const raw = Clock.raw; Clock.check(raw() - 3 * 864e5, raw()); const a = raw() - Date.now(); Clock.check(raw(), raw()); return [a, raw() - Date.now()]; });
  assert.ok(Math.abs(ck[0] - 3 * 864e5) < 5e3 && Math.abs(ck[1]) < 5e3, 'clock follows server time ' + ck);
  // stage 7: friend mood, private notes, up to three pets
  await p.click('[data-tab="friends"]'); await p.click('[data-seg="f:street"]'); await p.waitForTimeout(500); await p.evaluate(() => { friends[0].pet.md = Pet.dayKey(Date.now()) + ':good'; draw(); });
  assert.ok((await p.textContent('.flist')).includes('feeling good'), 'friend mood on the street');
  await p.click('[data-seg="f:notes"]'); assert.ok((await p.textContent('.letter')).includes('hello <b>x</b>') && !(await p.$('.letter b')), 'note is shown as plain text');
  await p.click('[data-seg="f:street"]'); await p.click('[data-visit="f1"]'); await p.fill('#nt', 'hi there'); await p.click('[data-a="pnote"]'); await p.waitForTimeout(300); assert.ok((await p.textContent('.bub')).includes('Note sent'), 'note sent'); await p.click('[data-a="back"]');
  // Reset takes three steps: warning, typing the pet's name, then a 5 second wait. A wrong name or Keep my pet leaves everything alone.
  await p.click('[data-tab="play"]'); await p.click('[data-seg="p:set"]'); const nm0 = await p.evaluate(() => st.name);
  await p.click('[data-a="rs1"]'); await p.click('[data-a="rs2"]'); await p.fill('#rn', 'nope'); await p.click('[data-a="rs3"]'); assert.ok(await p.$('#rn'), 'wrong name stays on step 2');
  await p.fill('#rn', nm0.toUpperCase()); await p.click('[data-a="rs3"]'); assert.ok(await p.$eval('[data-a="rsgo"]', b => b.disabled), 'erase waits 5 seconds');
  await p.click('[data-a="rscancel"]'); assert.strictEqual(await p.evaluate(() => st && st.name), nm0, 'Keep my pet leaves the pet alone'); await p.click('[data-tab="pet"]');
  // Pet slots: too poor is refused, cancel is free, paying shelves the old pet, switching swaps back, three is the most.
  const set = async () => { await p.click('[data-tab="play"]'); await p.click('[data-seg="p:set"]'); await p.click('[data-a="pets"]'); }, keep = await p.evaluate(() => JSON.stringify(st));
  await p.evaluate(() => { st.coins = 599; st.trip = null; st.focus = null; draw(); }); await set(); assert.ok(await p.$eval('[data-a="adopt"]', b => b.disabled), '599 coins is not enough');
  await p.evaluate(() => { st.coins = 2000; draw(); }); await p.click('[data-a="adopt"]'); await p.click('[data-a="adoptcancel"]'); assert.strictEqual(await p.evaluate(() => st.coins), 2000, 'cancel is free');
  const old = await p.evaluate(() => st.name);
  for (const [nm, left] of [['Tuna', 1400], ['Bean', 200]]) {
    await set(); await p.click('[data-a="adopt"]'); await p.click('[data-sp="cow"]'); await p.fill('#nm', nm); await p.click('[data-a="start"]'); await p.waitForTimeout(200);
    assert.deepStrictEqual(await p.evaluate(() => [st.name, st.species, st.coins, st.hatchedAt]), [nm, 'cow', left, 0], 'paid for a new egg');
    await p.evaluate(() => { st.hatchedAt = st.t = Date.now(); draw(); });
  }
  await set(); assert.ok(!(await p.$('[data-a="adopt"]')), 'three is the most'); assert.strictEqual(await p.evaluate(() => st.others.length), 2);
  await p.click('[data-petsw="0"]'); await p.waitForTimeout(200); assert.deepStrictEqual(await p.evaluate(() => [st.name, st.coins, pub().others, JSON.parse(progJson()).others.length]), [old, 200, undefined, 2], 'switch back, coins shared, extra pets backed up');
  await set(); const two = await p.evaluate(() => [st.name, st.coins, st.others[0].name, st.others[1].name]);
  await p.click('[data-a="rel"]'); await p.click('[data-a="relno"]'); assert.strictEqual(await p.evaluate(() => st.others.length), 2, 'Keep leaves the pet');
  await p.click('[data-a="rel"]'); await p.click('[data-a="relyes"]'); await p.waitForTimeout(200);
  assert.deepStrictEqual(await p.evaluate(() => [st.name, st.coins, st.others.map(o => o.name), JSON.parse(progJson()).others.length]), [two[0], two[1], [two[3]], 1], 'only that pet goes, coins stay');
  // Other pets: in the room at home (tap to switch), sent to friends, and swaps still match after a friend switches pets.
  await p.click('[data-tab="pet"]'); const here = await p.evaluate(() => st.name), there = await p.evaluate(() => st.others[0].name);
  assert.ok(!(await p.$('.lcd.room .pals, .lcd.room .pal')), 'no extra pets in the room'); await p.click('[data-petsw="0"]'); await p.waitForTimeout(200); assert.strictEqual(await p.evaluate(() => st.name), there, 'the name chip switches pets');
  const palsSent = await p.evaluate(() => ({ pals: pub().pals.map(x => x.name), back: clean(JSON.parse(JSON.stringify(pub()))).pals.length, junk: clean({ pals: [null, { species: '<img>', name: 'x'.repeat(40) }, {}, {}] }).pals.map(x => [x.species, x.name.length]) }));
  assert.deepStrictEqual([palsSent.pals, palsSent.back, palsSent.junk[0]], [[here], 1, ['corgi', 12]], 'friends get the other pets, cleaned');
  const shown = await p.evaluate(() => { const was = friends, esc0 = st.esc; friends = [{ id: 'zz', nick: 'Tofu', pet: clean({ species: 'cow', name: 'Tofu', owner: 'Sam', hatchedAt: 1, lv: 1, pals: [{ species: 'corgi', name: 'Bun', hatchedAt: 1 }] }) }];
    const html = friendRow(friends[0]) + friendView(friends[0]); st.esc = [{ to: 'Bun', give: 'wear.hat.santa', want: 'wear.hat.wizard', t: Date.now() }]; const owned = st.owned; const r = receiveSwap('Tofu', 'swapok:wear.hat.santa:wear.hat.wizard'), left = st.esc.length; st.owned = owned; st.esc = esc0; friends = was; return { html, r, left }; });
  assert.ok(shown.html.includes('<b>Sam</b>') && shown.html.includes('+1 more pet') && shown.html.includes('Their other pets') && shown.html.includes('Bun'), 'owner name first, other pets listed');
  assert.deepStrictEqual([shown.left, shown.r.startsWith('Sam')], [0, true], 'a swap still completes after the friend switched pets');
  const fixed = await p.evaluate(() => { const all = Object.keys(Life.TRICKS), was = [st, friends];
    applyRestore({ pet: { species: 'corgi', name: 'Pip', hatchedAt: 1, tricks: all }, prog: '{}' }); const n = st.tricks.length;
    const f = id => ({ id, nick: id, pet: { owner: 'Sam', name: id } }); friends = [f('Bo'), f('Cy')]; const label = who(friends[0]); [st, friends] = was; save(); draw();
    return { n, all: all.length, label, egg: bkOk({ species: 'cow', name: 'Egg', hatchedAt: 0, others: [{}] }) }; });
  assert.deepStrictEqual([fixed.n, fixed.label, fixed.egg], [fixed.all, 'Sam (Bo)', true], 'all tricks restored, same-named owners differ, egg backup loads');
  assert.deepStrictEqual(await p.evaluate(() => { const was = st; st = { owned: ['wear.hat.santa', 'wear.hat.wizard'], wear: {}, room: {}, others: [{ wear: { hat: 'santa' } }] }; const free = spare(); st = was; return free; }), ['wear.hat.wizard'], 'a hat another pet wears cannot be swapped away');
  // An unhatched egg: friends still see the pet that was just shelved, listed once.
  const egg = await p.evaluate(() => { const was = st; st = Object.assign({}, st, { name: 'Egg', hatchedAt: 0, others: [{ species: 'cow', name: 'Old', hatchedAt: 1 }, { species: 'corgi', name: 'New', hatchedAt: 2 }] }); const o = pub(); st = was; return [o.name, o.species, o.hatchedAt, o.pals.map(x => x.name)]; });
  assert.deepStrictEqual(egg, ['New', 'corgi', 2, ['Old']], 'a waiting egg does not hide you from friends');
  // A restore taken while an egg waited gives back the egg and one copy of each pet.
  const back = await p.evaluate(() => { const was = st, egg = Pet.fresh('cow', COLORS[0], 'Egg', 500); st = Object.assign({}, st, egg, { others: [{ species: 'corgi', name: 'Old', createdAt: 100, hatchedAt: 100, wear: { hat: 'santa', neck: 'scarf', face: 'round', back: 'wings' } }] });
    const j = { pet: JSON.parse(JSON.stringify(pub())), prog: progJson() }, days = firstHatch(), dressed = stickers().find(x => x[0] === 'Fully dressed')[2];
    applyRestore(j); const out = [j.pet.name, st.name, st.hatchedAt, st.others.map(o => o.name), days, dressed]; st = was; return out; });
  assert.deepStrictEqual(back, ['Old', 'Egg', 0, ['Old'], 100, true], 'egg restored once, stickers and days count every pet');
  await p.evaluate(v => { st = JSON.parse(v); save(); draw(); }, keep); await p.click('[data-tab="pet"]');
  // Settings has a Vibration switch; going offline shows a strip and coming back removes it
  await p.click('[data-tab="play"]'); await p.click('[data-seg="p:set"]'); assert.ok(await p.$('[data-pref="buzz"]'), 'vibration switch'); await p.click('[data-tab="pet"]');
  await p.context().setOffline(true); await p.waitForTimeout(200); assert.ok(await p.$('.say.off'), 'offline strip shows'); await p.context().setOffline(false); await p.waitForTimeout(300); assert.ok(!(await p.$('.say.off')), 'offline strip goes');
  // fishing and pop run end to end with scripted taps: a cast, a bite, a reel (hook held in the zone), a catch, then the game ends and pays
  const fz = await p.evaluate(() => { const c = document.createElement('canvas').getContext('2d'); const G = { kind: 'fish', cv: true, score: 0, bubbles: [], items: [], pt: [], fl: [], t: 0, rg: [], pop: 0 }; fishInit(G); const seen = {}; let guard = 0, caught = 0;
    for (let i = 0; i < 20000 && !G.over; i++) { G.t += .03; seen[G.ph] = 1; if (G.ph === 'aim' && G.k > .5) fishTap(G); else if (G.ph === 'bite' && G.k > .3) fishTap(G); else if (G.ph === 'reel') { const r = G.r; if (r.m > r.zc + 2) fishTap(G); } fishStep(c, G, .03); }
    const pg = { kind: 'pop', cv: true, score: 0, bubbles: [{ k: 's', x: 50, y: 50, r: 8, vy: 0, ph: 0 }, { k: 'n', x: 50, y: 70, r: 8, vy: 0, ph: 0 }, { k: 'i', x: 20, y: 20, r: 8, vy: 0, ph: 0 }], items: [], pt: [], fl: [], t: 1, rg: [], lastPop: -9, combo: 0, slow: 0, dur: 20, spawn: 9, shake: 0 }; popTap(pg, 50, 50); popTap(pg, 20, 20); popStep(c, pg, .03);
    return { over: G.over, score: G.score, n: G.n, seen: Object.keys(seen), popScore: pg.score, popDur: pg.dur, popLeft: pg.bubbles.length }; });
  assert.ok(fz.over && fz.n >= 1 && fz.score >= fz.n && ['aim', 'cast', 'wait', 'bite', 'reel', 'res'].every(x => fz.seen.includes(x)), 'fishing plays through ' + JSON.stringify(fz)); assert.strictEqual(fz.popScore, 5, 'star pops its neighbour, ice scores 2'); assert.strictEqual(fz.popDur, 23, 'ice adds 3s'); assert.strictEqual(fz.popLeft, 0, 'pop bubbles cleared');
  // Care moments: Feed drops a food, Play rolls a toy, Wash makes poppable bubbles; the room picture is kept, not rebuilt.
  await p.click('[data-tab="pet"]'); await p.evaluate(() => { st.hunger = 30; st.fun = 30; st.clean = 30; st.energy = 90; draw(); });
  const room0 = await p.evaluateHandle(() => document.querySelector('.lcd.room svg'));
  await p.click('[data-a="feed"]'); assert.ok(await p.$('.cfx.feed .food svg'), 'feed drops a food'); assert.ok(await p.evaluate(r => r === document.querySelector('.lcd.room svg'), room0), 'room picture kept on tap');
  await p.click('[data-a="play"]'); assert.ok(await p.$('.cfx.play .toy svg'), 'play rolls a toy');
  await p.click('[data-a="wash"]'); assert.strictEqual((await p.$$('.cfx .sd')).length, 8, 'wash makes bubbles');
  await p.evaluate(() => { const r = document.querySelector('.cfx .sd').getBoundingClientRect(); document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 })); });
  assert.ok(await p.evaluate(() => Object.keys(popped).length >= 1), 'a bubble pops');
  assert.ok(await p.evaluate(() => document.querySelector('details.fold') !== null), 'Today folds');
  // boop, markings, year card, update bar
  await p.click('[data-tab="pet"]'); await p.click('.lcd.room .pet'); assert.ok(/Woof|Boof|Wags/.test(await p.textContent('.bub')), 'boop reply');
  await p.evaluate(() => { st.boop = { day: Pet.dayKey(Date.now()), n: 19 }; }); await p.click('.lcd.room .pet'); assert.ok((await p.textContent('.bub')).includes('shiny coin'), 'tap 20 surprise');
  await p.evaluate(() => { st.mark = 'm1'; st.xp = Math.max(st.xp, 9000); draw(); }); assert.ok(await p.$('.lcd.room mask'), 'markings drawn'); if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/marks.png' });
  await p.evaluate(() => { upd = true; draw(true); }); assert.ok(await p.$('[data-a="reload"]'), 'update bar'); await p.evaluate(() => { upd = false; draw(true); });
  assert.ok(await p.evaluate(() => { let called = 0; const o = HTMLCanvasElement.prototype.toBlob; HTMLCanvasElement.prototype.toBlob = function () { called++; }; yearCard(); HTMLCanvasElement.prototype.toBlob = o; return called === 1; }), 'year card draws');
  // open mode: email-code sign-in, no Notes tab, find/account box, block and report on a profile
  await p.evaluate(() => { window.OPEN_STREET = true; });
  assert.ok(await p.evaluate(() => Net.open()), 'open mode on');
  await p.click('[data-tab="friends"]'); await p.click('[data-seg="f:more"]'); assert.ok(await p.$('#fq'), 'find box'); assert.ok(!(await p.$('[data-seg="f:notes"]')), 'notes tab hidden in open mode');
  await p.click('[data-seg="f:street"]'); await p.click('[data-visit]'); assert.ok(await p.$('[data-a="blk"]') && await p.$('[data-a="rpt"]'), 'block and report buttons'); assert.ok(!(await p.$('#nt')), 'no free-text note box');
  // signed out in open mode: email form, then the code box after "Email me a code"
  await p.evaluate(() => { localStorage.removeItem('pixelpet.net'); }); await p.reload(); await p.waitForTimeout(400); await p.evaluate(() => { window.OPEN_STREET = true; tab = 'friends'; draw(); });
  assert.ok(await p.$('#em') && !(await p.$('#cd')), 'email form, no code box yet');
  await p.fill('#em', 'a@b.co'); await p.click('[data-a="sendcode"]'); await p.waitForSelector('#cd', { timeout: 3000 }); assert.ok((await p.textContent('#app')).includes('Check your email'), 'code box appears after sending');
  await p.evaluate(() => { localStorage.setItem('pixelpet.net', '{"id":"me","key":"k"}'); }); await p.reload(); await p.waitForTimeout(400);
  // file backup: download exists, a bad file is refused, a good file restores after the confirm
  await p.click('[data-tab="friends"]'); await p.click('[data-seg="f:more"]'); assert.ok(await p.$('[data-a="bkdl"]'), 'backup button');
  const dl = p.waitForEvent('download'); await p.click('[data-a="bkdl"]'); assert.ok((await dl).suggestedFilename().endsWith('.json'), 'backup file name');
  await p.setInputFiles('#bkf', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"nope":1}') }); await p.waitForTimeout(200); assert.ok((await p.textContent('#app')).includes('does not look like'), 'bad backup refused');
  p.once('dialog', d => d.accept()); await p.setInputFiles('#bkf', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(Object.assign({}, pet, { name: 'Zed' }))) }); await p.waitForTimeout(300); assert.ok((await p.textContent('#app')).includes('Zed'), 'backup restores');
  // friendly network errors: no connection, and Google's own errors, never show raw text
  const netMsgs = await p.evaluate(async () => { const out = [], f = window.fetch; window.fetch = () => Promise.reject(new TypeError('Load failed')); try { await Net.find('ab'); } catch (e) { out.push(e.message); }
    window.fetch = async () => new Response('{"error":"Exception: Service invoked too many times for one day"}'); try { await Net.find('ab'); } catch (e) { out.push(e.message); }
    window.fetch = async () => new Response('{"error":"Someone already has that name"}'); try { await Net.find('ab'); } catch (e) { out.push(e.message); } window.fetch = f; return out; });
  assert.deepStrictEqual(netMsgs, ["Couldn't reach the game server. Try again in a bit.", 'The game server is busy. Try again in a minute.', 'Someone already has that name'], 'network errors in plain words');
  // away summary lists what is waiting
  const away = await p.evaluate(() => { localStorage.setItem('pixelpet.seen', Date.now() - 3 * 864e5); st.unread = 1; st.inbox = [{ from: 'Bo', give: 'a', want: 'b', t: Date.now() }]; welcome(); const m = msg; delete st.unread; st.inbox = []; save(); return m; });
  assert.ok(/missed you.*While you were away: a letter is waiting, 1 swap offer\./.test(away), 'away summary: ' + away);
  // backup reminder: only with no online save, a week-old pet and no recent backup file
  await p.evaluate(() => { localStorage.removeItem('pixelpet.net'); const pr = JSON.parse(localStorage.getItem('pixelpet.prefs') || '{}'); pr.a2hs = true; delete pr.bkAt; localStorage.setItem('pixelpet.prefs', JSON.stringify(pr)); }); await p.reload(); await p.waitForTimeout(600); await p.click('[data-tab="pet"]').catch(() => {});
  assert.ok(await p.$('[data-a="bkno"]'), 'backup reminder shows');
  await p.click('[data-a="bkno"]'); await p.waitForTimeout(150); assert.ok(!(await p.$('[data-a="bkno"]')), 'Not now hides it');
  await p.evaluate(() => localStorage.setItem('pixelpet.net', '{"id":"me","key":"k"}')); await p.reload(); await p.waitForTimeout(600);
  // broken saves: a corrupt main copy falls back to the rolling backup; junk that parses is not mistaken for a pet
  await p.goto('http://localhost:8131/manifest.webmanifest'); /* no game running here, so nothing saves over the test data */ await p.evaluate(v => { localStorage.setItem('pixelpet.v1', '{"species":"corgi","na'); localStorage.setItem('pixelpet.v1.bak', v); }, JSON.stringify(Object.assign({}, pet, { name: 'Backup Pip' }))); await p.goto('http://localhost:8131/'); await p.waitForTimeout(500);
  assert.ok((await p.evaluate(() => st && st.name)) === 'Backup Pip', 'corrupt save falls back to the backup');
  await p.goto('http://localhost:8131/manifest.webmanifest'); await p.evaluate(() => { localStorage.setItem('pixelpet.v1', '{}'); localStorage.removeItem('pixelpet.v1.bak'); }); await p.goto('http://localhost:8131/'); await p.waitForTimeout(500);
  assert.ok((await p.textContent('#app')).includes('Pick your pet') && !(await p.textContent('#app')).includes('undefined'), 'an empty object is not a pet');
  await p.evaluate(v => localStorage.setItem('pixelpet.v1', v), JSON.stringify(pet)); await p.reload(); await p.waitForTimeout(500);
  assert.ok(await p.evaluate(() => JSON.stringify(pub()).length < 3500), 'synced pet stays under the 4000 char server cap'); assert.deepStrictEqual(errs, []); const sent = await p.evaluate(async () => { const out = [], f = window.fetch, keep = st; window.fetch = async (u, o) => { out.push(JSON.parse(o.body)); return new Response('{"v":2}'); }; await Net.sync(pub()); out.length = 0; st = Pet.fresh('corgi', COLORS[0], 'Newbie', Date.now()); await sync(); st = keep; window.fetch = f; return out; });
  assert.ok(sent.length === 1 && sent[0].quiet && sent[0].nick === 'Newbie' && sent[0].pet.hatchedAt === 0, 'a new egg after Reset is saved quietly'); const said = await p.evaluate(() => { const keep = st, out = [], T = Date.now(), base = Object.assign(Pet.fresh('tabby', COLORS[0], 'Pip', T), { hatchedAt: T - 864e6, wear: { hat: 'crown' }, garden: [] });
    const states = [{}, { asleep: true }, { hunger: 5 }, { fun: 5 }, { energy: 5 }, { clean: 5 }, { focus: { end: T + 9e9 } }, { trip: { id: 'beach' } }, ...Object.keys(Pet.ADV).map(id => ({ trip: { id } }))];
    for (const s of states) { st = Object.assign({}, base, s); for (let i = 0; i < 300; i++) out.push(petSays(T + i * 3e4)); }
    for (const ids of Object.values(Sprites.groups())) { st = Object.assign({}, base, { species: ids[0] }); for (let i = 0; i < 300; i++) out.push(petSays(T + i * 3e4)); }
    st = base; for (const a of ['feed', 'play', 'wash', 'wake', 'game', 'asleep', 'home_again', 'trick', 'cook']) { petDid(a); out.push(petSays(T)); } st = keep; return out; });
  // over 60 different lines: needs, trips and focus deliberately use small pools
  assert.ok(said.every(l => l && !/undefined|\{|NaN/.test(l)) && new Set(said).size > 60, 'pet lines fill in for every state'); const book = await p.evaluate(() => { const all = [], walk = (o, k) => Array.isArray(o) ? all.push([k, o]) : Object.entries(o).forEach(([n, v]) => walk(v, k + '.' + n)); walk(SAY, 'SAY');
    const keep = st; st = Object.assign({}, st, { asleep: true, trip: null, focus: null }); const n = SAY.asleep.length, run = new Set(); heard = []; for (let i = 0; i < n; i++) run.add(petSays(Date.now() + i * 3e4)); st = keep;
    return { short: all.filter(([, v]) => v.length < 50).map(([k, v]) => k + ' ' + v.length), dup: all.flatMap(([k, v]) => v.filter((l, i) => v.indexOf(l) !== i)), norepeat: run.size === n }; });
  assert.deepStrictEqual(book, { short: [], dup: [], norepeat: true }, 'every situation has 50+ lines, none doubled, none repeated early'); const bird = await p.evaluate(() => { const keep = st, T = Date.now(), bad = [], id = Sprites.groups().Birds[0]; heard = [];
    const states = [{}, { asleep: true }, { hunger: 5 }, { fun: 5 }, { energy: 5 }, { clean: 5 }, { focus: { end: T + 9e9 } }, ...Object.keys(Pet.ADV).map(t => ({ trip: { id: t } }))];
    for (const x of states) { st = Object.assign({}, keep, { species: id, asleep: false, trip: null, focus: null, hunger: 80, fun: 80, energy: 80, clean: 80 }, x); for (let i = 0; i < 400; i++) { const l = petSays(T + i * 3e4); if (/\b(paws?|fur)\b|feathers or feathers/.test(l)) bad.push(l); } }
    st = keep; return bad.slice(0, 5); });
  assert.deepStrictEqual(bird, [], 'birds are never given paws or fur');
  assert.ok(await p.evaluate(() => { const had = prefs.big; prefs.big = true; applyPrefs(); const c = getComputedStyle(document.documentElement), ok = c.boxShadow === 'none' && c.marginTop === '0px'; prefs.big = had; applyPrefs(); return ok; }), 'Bigger text does not style the page as a button');
  // hostile friend data, sign-in before there is a pet, and one game loop however often the page redraws
  assert.ok(await p.evaluate(() => { const c = clean({ name: { toString: null }, species: 'constructor', wear: { hat: 'constructor' }, room: { wall: 'toString' }, buddy: '__proto__' }); return typeof c.name === 'string' && !c.wear.hat && c.species === 'corgi' && !!Sprites.render(c.species, 'happy', 'adult', c.color, c.wear); }), 'hostile pet data is dropped');
  assert.ok(await p.evaluate(() => { const had = [st, tab, window.OPEN_STREET]; st = null; tab = 'friends'; window.OPEN_STREET = true; const ok = view().includes('id="em"') && typeof signedIn === 'function'; [st, tab, window.OPEN_STREET] = had; draw(); return ok; }), 'email sign-in reachable');
  // small phones and long names: no tab may scroll sideways
  await p.setViewportSize({ width: 320, height: 700 }); await p.reload(); await p.waitForTimeout(900);
  for (const t of ['pet', 'garden', 'play', 'wardrobe', 'friends']) { await p.evaluate(v => { tab = v; st.name = friends[0].nick = friends[0].pet.name = 'Wwwwwwwwwwww'; draw(); }, t); await p.waitForTimeout(300); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll at 320: ' + t); }
  assert.ok(await p.$$eval('.map text', e => e.every(x => x.textContent.length <= 9)), 'map names are shortened to fit between houses');
  await p.click('[data-seg="f:board"]'); await p.waitForTimeout(300); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll at 320: leaderboard');
  console.log('ui ok'); await b.close(); srv.kill();
})().catch(e => { console.error(e); process.exit(1); });
