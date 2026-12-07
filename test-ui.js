// Run: node test-ui.js   (needs Playwright; opens every screen with a seeded save and a fake backend, fails on any page error)
const { chromium } = require('playwright'), { spawn } = require('child_process'), assert = require('assert');
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', '8131'], { cwd: __dirname, stdio: 'ignore' }); await new Promise(r => setTimeout(r, 700));
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 400, height: 860 } })).newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  const now = Date.now(), pet = { species: 'corgi', name: 'Pip', hatchedAt: now - 20 * 864e5, createdAt: now - 20 * 864e5, t: now, hunger: 80, fun: 80, energy: 90, clean: 90, coins: 300, xp: 3000, tickets: 1, micro: ['bee'], care: { play: 9 } };
  await p.route(/script\.google\.com/, r => r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ friends: [{ id: 'f1', nick: 'Bo', pet: Object.assign({}, pet, { name: 'Mochi', species: 'tabby', hugAsk: Date.now() }) }], gifts: [] }) }));
  await p.goto('http://localhost:8131/'); await p.evaluate(v => { localStorage.setItem('pixelpet.v1', v); localStorage.setItem('pixelpet.net', '{"id":"me","key":"k"}'); }, JSON.stringify(pet)); await p.reload(); await p.waitForTimeout(1200);
  for (const t of ['pet', 'play', 'wardrobe', 'friends']) { await p.click(`[data-tab="${t}"]`); await p.waitForTimeout(150); assert.ok((await p.textContent('#app')).length > 50, t); }
  await p.click('[data-visit="f1"]'); await p.waitForTimeout(150);
  await p.click('[data-tab="play"]'); for (const g of ['pop', 'catch', 'memory']) { await p.click(`[data-g="${g}"]`); await p.waitForTimeout(300); assert.ok(await p.$('.pop'), g); await p.reload(); await p.waitForTimeout(600); await p.click('[data-tab="play"]'); }
  assert.deepStrictEqual(errs, []); console.log('ui ok'); await b.close(); srv.kill();
})().catch(e => { console.error(e); process.exit(1); });
