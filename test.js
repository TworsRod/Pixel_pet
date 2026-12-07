// Run: node test.js
const P = require('./logic.js'), assert = require('assert'), H = 3600000, t0 = 1e12;
const s = P.fresh('cat', '#8a63e8', 'Mochi', t0);
let d = P.decay(s, t0 + 5 * H);
assert.strictEqual(d.hunger, 60); assert.strictEqual(d.energy, 80);
assert.strictEqual(P.decay(s, t0 + 1000 * H).hunger, 10, 'never below the floor');
assert.strictEqual(P.act(s, 'feed', t0).msg, 'Yum!');
assert.strictEqual(P.act(Object.assign({}, s, { hunger: 100 }), 'feed', t0).msg, 'Not hungry');
let r = P.act(Object.assign({}, s, { energy: 30 }), 'sleep', t0); assert.ok(r.s.asleep);
assert.strictEqual(P.act(r.s, 'play', t0).msg, 'Shh, sleeping');
assert.strictEqual(P.decay(r.s, t0 + 10 * H).asleep, false, 'wakes when rested');
assert.strictEqual(P.stage(Object.assign({}, s, { hatchedAt: t0 }), t0 + 3 * 864e5), 'child');
assert.strictEqual(P.mood(Object.assign({}, s, { clean: 12 })), 'sad');
assert.strictEqual(P.gift(s, 'wave', t0).fun, 90); assert.strictEqual(P.gift(s, 'snack', t0).hunger, 100);
console.log('all good');
