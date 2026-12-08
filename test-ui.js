// Run: node test-ui.js   (needs Playwright; opens every screen with a seeded save and a fake backend, fails on any page error)
const { chromium } = require('playwright'), { spawn } = require('child_process'), assert = require('assert');
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', '8131'], { cwd: __dirname, stdio: 'ignore' }); await new Promise(r => setTimeout(r, 700));
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 400, height: 860 } })).newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  const now = Date.now(), pet = { species: 'corgi', name: 'Pip', hatchedAt: now - 20 * 864e5, createdAt: now - 20 * 864e5, t: now, hunger: 80, fun: 80, energy: 90, clean: 90, coins: 300, xp: 3000, tickets: 1, micro: ['bee'], seeds: { daisy: 2 }, care: { play: 9 } };
  await p.route(/script\.google\.com/, r => r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ friends: [{ id: 'f1', nick: 'Bo', pet: Object.assign({}, pet, { name: 'Mochi', species: 'tabby', hugAsk: Date.now() }) }], gifts: [] }) }));
  await p.goto('http://localhost:8131/'); await p.evaluate(v => { localStorage.setItem('pixelpet.v1', v); localStorage.setItem('pixelpet.net', '{"id":"me","key":"k"}'); }, JSON.stringify(pet)); await p.reload(); await p.waitForTimeout(1200);
  assert.ok(await p.$('.tour'), 'tour shows first time'); await p.click('[data-tour="next"]'); await p.click('[data-tour="back"]'); await p.click('[data-tour="skip"]'); await p.waitForTimeout(150); assert.ok(!(await p.$('.tour')), 'tour closes');
  for (const t of ['pet', 'garden', 'play', 'wardrobe', 'friends']) { await p.click(`[data-tab="${t}"]`); await p.waitForTimeout(150); assert.ok((await p.textContent('#app')).length > 50, t); }
  await p.click('[data-tab="garden"]'); await p.click('[data-seg="x:gar"]'); await p.click('[data-seed="daisy"]'); await p.click('[data-plot="0"]'); assert.ok(await p.$('.plot:not(.ripe) small'), 'planted'); await p.click('[data-ing="daisy"]').catch(() => {});
  await p.click('[data-tab="pet"]'); await p.click('[data-place="yard"]'); assert.ok(await p.$('.chip.sel[data-place="yard"]'), 'yard'); await p.click('[data-place="home"]');
  await p.click('[data-tab="wardrobe"]'); await p.click('[data-seg="w:room"]'); await p.click('[data-pc="plant"]'); assert.ok(await p.$('[data-a="pcdel"]'), 'decor piece');
  await p.click('[data-tab="friends"]'); assert.ok(await p.$('svg.map'), 'map');
  await p.click('[data-visit="f1"]'); await p.waitForTimeout(150);
  await p.click('[data-tab="play"]'); await p.click('[data-seg="p:set"]'); await p.click('[data-tour="replay"]'); assert.ok(await p.$('.tour'), 'replay'); await p.click('[data-tour="skip"]'); await p.click('[data-tab="play"]'); await p.click('[data-seg="p:games"]'); for (const g of ['pop', 'catch', 'memory', 'fish']) { await p.click(`[data-g="${g}"]`); await p.waitForTimeout(300); assert.ok(await p.$(g === 'fish' ? '.fishbtn' : g === 'memory' ? '.pop' : '#gc'), g); await p.reload(); await p.waitForTimeout(600); await p.click('[data-tab="play"]'); }
  const sw = await p.evaluate(() => { st.owned = ['wear.hat.crown']; st.esc = []; const r = receiveSwap('Bo', 'swapok:wear.hat.crown:room.left.sofa'); const out = { r, owned: st.owned.slice() }; st.esc = [{ to: 'Bo', give: 'wear.hat.crown', want: 'room.left.sofa', t: Date.now() }]; st.owned = []; const r2 = receiveSwap('Bo', 'swapok:wear.hat.crown:room.left.sofa'); out.r2 = r2; out.owned2 = st.owned.slice(); out.esc2 = st.esc.length; return out; });
  assert.strictEqual(sw.r, '', 'unsolicited swapok ignored'); assert.deepStrictEqual(sw.owned, ['wear.hat.crown']); assert.ok(sw.r2.length && sw.owned2.indexOf('room.left.sofa') >= 0 && sw.esc2 === 0, 'matching swapok pays out');
  const ck = await p.evaluate(() => { const raw = Clock.raw; Clock.check(raw() - 3 * 864e5, raw()); const a = raw() - Date.now(); Clock.check(raw(), raw()); return [a, raw() - Date.now()]; });
  assert.ok(Math.abs(ck[0] - 3 * 864e5) < 5e3 && Math.abs(ck[1]) < 5e3, 'clock follows server time ' + ck);
  assert.deepStrictEqual(errs, []); console.log('ui ok'); await b.close(); srv.kill();
})().catch(e => { console.error(e); process.exit(1); });
