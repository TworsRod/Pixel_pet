// Talks to the Apps Script backend. text/plain keeps the request "simple" so the browser skips a CORS preflight.
(function () {
  const K = 'pixelpet.net'; let c = null;
  try { c = JSON.parse(localStorage.getItem(K)); } catch (e) {}
  const call = async b => {
    const j = await (await fetch(window.PET_API, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(b) })).json();
    if (j.error) throw new Error(j.error); return j;
  };
  window.Net = {
    enabled: () => !!window.PET_API, joined: () => !!c, id: () => c && c.id,
    async join(code, nick) { const j = await call({ action: 'join', code, nick }); c = { id: j.id, key: j.key }; try { localStorage.setItem(K, JSON.stringify(c)); } catch (e) {} },
    sync: pet => call({ action: 'sync', id: c.id, key: c.key, pet }),
    gift: (to, kind) => call({ action: 'gift', id: c.id, key: c.key, to, kind })
  };
})();
