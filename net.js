// Talks to the Apps Script backend. text/plain keeps the request "simple" so the browser skips a CORS preflight.
// Clock guard: the game never trusts the phone's clock alone. Time never runs backwards, and when we hear from the server
// and the phone is more than 2 minutes off, we use the server's time. (Offline, nothing can be checked, so cheating there only hurts yourself.)
(function () {
  const REAL = Date.now.bind(Date), ls = k => { try { return +localStorage.getItem(k) || 0; } catch (e) { return 0; } }, put = (k, v) => { try { localStorage.setItem(k, String(v)); } catch (e) {} };
  let skew = ls('pixelpet.skew'), hi = ls('pixelpet.hi'), saved = hi;
  Date.now = () => { const t = Math.max(REAL() - skew, hi); if (t > hi) { hi = t; if (t - saved > 15000) { saved = t; put('pixelpet.hi', t); } } return t; };
  window.Clock = { raw: REAL, check(serverNow, t0) { if (!serverNow) return; const d = (t0 + REAL()) / 2 - serverNow; skew = Math.abs(d) > 12e4 ? d : 0; hi = REAL() - skew; saved = hi; put('pixelpet.skew', skew); put('pixelpet.hi', hi); } };
})();
(function () {
  const K = 'pixelpet.net'; let c = null, ver = +(localStorage.getItem('pixelpet.ver') || 0);
  try { c = JSON.parse(localStorage.getItem(K)); } catch (e) {}
  const lsj = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const call = async b => {
    let j; try { j = await (await fetch(window.PET_API, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(b) })).json(); }
    catch (e) { console.warn(e); throw new Error(navigator.onLine === false ? 'You are offline. Try again when you have internet.' : "Couldn't reach the game server. Try again in a bit."); }
    // Our own server errors are written for players; Google's internal ones (quota, locks, timeouts) are not
    if (j.error && /^Exception|Service|Lock|timed out|invoked too many/i.test(j.error)) { console.warn(j.error); throw new Error('The game server is busy. Try again in a minute.'); }
    if (j.error) throw new Error(j.error); return j;
  };
  window.Net = {
    enabled: () => !!window.PET_API, joined: () => !!c, id: () => c && c.id,
    async join(code, nick) { const j = await call({ action: 'join', code, nick }); c = { id: j.id, key: j.key }; try { localStorage.setItem(K, JSON.stringify(c)); localStorage.setItem('pixelpet.group', String(code).trim().toUpperCase()); } catch (e) {} },
    group: () => { try { return localStorage.getItem('pixelpet.group') || ''; } catch (e) { return ''; } },
    sync: async (pet, prog) => { const t0 = Clock.raw(); const j = await call({ action: 'sync', id: c.id, key: c.key, pet, prog, tz: new Date().getTimezoneOffset(), nick: pet && pet.name, owner: pet && pet.owner, follow: lsj('pixelpet.follow', []), hide: lsj('pixelpet.hide', false) }); Clock.check(j.now, t0); if (j.v) { ver = j.v; try { localStorage.setItem('pixelpet.ver', ver); } catch (e) {} } return j; },
    // Last-gasp save when the app is closed or hidden. Only used once the script says it understands "quiet" (v2), so older scripts never lose gifts.
    canFlush: () => !!c && ver >= 2,
    flush(pet, prog) { try { fetch(window.PET_API, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ action: 'sync', id: c.id, key: c.key, pet, prog, tz: new Date().getTimezoneOffset(), nick: pet && pet.name, owner: pet && pet.owner, quiet: true }), keepalive: true }).catch(() => {}); } catch (e) {} },
    code: () => c ? c.id + '.' + c.key : '',
    async recover(code) { const [id, key] = String(code || '').trim().split('.'); if (!id || !key) throw new Error('That code does not look right'); const j = await call({ action: 'restore', id, key }); c = { id, key }; try { localStorage.setItem(K, JSON.stringify(c)); } catch (e) {} return j; },
    open: () => !!window.OPEN_STREET,
    // Sign in by emailed code: works in a Home Screen app, no redirect.
    sendCode: email => call({ action: 'sendcode', email }),
    async login(email, code, nick) { const was = c && c.id, j = await call({ action: 'login', email, code, nick, id: c && c.id, key: c && c.key }); c = { id: j.id, key: j.key }; try { localStorage.setItem(K, JSON.stringify(c)); } catch (e) {} j.same = was === j.id; return j; },
    restoreMine: () => call({ action: 'restore', id: c.id, key: c.key }),
    find: q => call({ action: 'find', id: c.id, key: c.key, q }),
    block: to => call({ action: 'block', id: c.id, key: c.key, to }), unblock: to => call({ action: 'unblock', id: c.id, key: c.key, to }),
    report: to => call({ action: 'report', id: c.id, key: c.key, to }),
    async erase() { await call({ action: 'delacct', id: c.id, key: c.key }); c = null; try { localStorage.removeItem(K); localStorage.removeItem('pixelpet.follow'); localStorage.removeItem('pixelpet.hide'); localStorage.removeItem('pixelpet.blocked'); } catch (e) {} },
    note: (to, text) => call({ action: 'note', id: c.id, key: c.key, to, text }),
    noteDel: nid => call({ action: 'notedel', id: c.id, key: c.key, nid }),
    gift: (to, kind) => call({ action: 'gift', id: c.id, key: c.key, to, kind })
  };
})();
