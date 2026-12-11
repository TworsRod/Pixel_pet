function bars(s) {
  return [['Hunger', 'hunger'], ['Fun', 'fun'], ['Energy', 'energy'], ['Clean', 'clean']].map(([l, k]) =>
    `<div class="row"><span>${l}</span><div class="trk ${k}${s[k] < 25 ? ' low' : ''}${barUp && barUp.k === k && s === st ? ' up' : ''}"${barUp && barUp.k === k && s === st ? ` style="--g:'+${barUp.g}'"` : ''} role="img" aria-label="${l} ${Math.round(s[k])} out of 100"><i style="width:${Math.round(s[k])}%"></i></div></div>`).join('');
}
function view() { if (st && st.hatchedAt) { if (st.focus && focusOpen && st.focus.end > Date.now()) return focusView(); if (breathing) return breatheView(); if (train) return trainView(); } const v = view0(); return st && st.hatchedAt && !adopting ? (navigator.onLine === false ? '<p class="say off">Offline. Everything is saved on this phone and will sync later.</p>' : '') + (upd ? '<p class="say off">A new version is ready. <button class="link" data-a="reload">Refresh now</button></p>' : '') + v + tabs() : v; }
function view0() {
  if (!st && tab === 'friends' && Net.open()) return `<h1>Sign in</h1>${signForm()}<p class="say">${net}</p><button class="link" data-tab="pet">Back</button>`;
  if (!st || adopting) return `<h1>${adopting ? 'Adopt another pet' : 'Pick your pet'}</h1>${Object.entries(Sprites.groups()).map(([g, ids]) => `<h2 class="grp">${g}</h2><div class="pick">${ids.map(k => `<button class="sp${draft.species === k ? ' sel' : ''}" data-sp="${k}" aria-label="${Sprites.name(k)}"><div class="mini">${sprite(k, '', 'happy')}</div>${Sprites.name(k)}</button>`).join('')}</div>`).join('')}
  <label class="nm">Name <input id="nm" maxlength="12" value="${esc(draft.name || '')}" placeholder="Mochi" autocomplete="off"></label>
  ${adopting ? `<button class="big" data-a="start">Pay ${slotCost()} coins for this egg</button><button class="link" data-a="adoptcancel">Cancel</button>` : `<label class="nm">Your name <input id="ow" maxlength="12" value="${esc(draft.owner || '')}" placeholder="So friends know it is you" autocomplete="off"></label>
  <button class="big" data-a="start">Get my egg</button>${Net.enabled() && Net.open() ? `<h2 class="grp">Already have a pet?</h2><button class="big small" data-a="gsign">Sign in with email</button>` : ''}${Net.enabled() ? `<h2 class="grp">Restore</h2><p class="say">Already have a pet? Paste your recovery code (Friends tab, Backup).</p><label class="nm">Recovery code<input id="rc" autocomplete="off" autocapitalize="off"></label><button class="link" data-a="recover">Restore my pet</button><p class="say">${esc(net)}</p>` : ''}`}`;
  const now = Date.now();
  if (!st.hatchedAt) return hatching ? hatchView() : eggView();
  if (st.t > now + 6e5) st.t = now;
  st = Pet.decay(st, now); if (st.hatchedAt) rollWild();
  if (st.levelUp) { msg = 'Level ' + st.levelUp + ', ' + Pet.title(st.levelUp) + '! New colours unlocked and a free lucky roll (Wardrobe tab)'; jot('Reached level ' + st.levelUp); delete st.levelUp; Sfx.play('fanfare'); save(); }
  if (friends.length && st.visitDay !== Pet.dayKey(now)) { const v = friends.find(x => x.id === Pet.visitor(friends.map(y => y.id), now)); if (v) { st.visitDay = Pet.dayKey(now); st.coins = (st.coins || 0) + 3; jot(who(v) + '\'s pet dropped by and left 3 coins'); msg = esc(who(v)) + '\'s pet dropped by! +3 coins'; save(); } }
  { const f = Pet.focusDone(st, now); if (f.ok) { st = f.s; focusOpen = false; msg = 'Focus done! A tree joined your focus forest.' + (f.gain ? ' +' + f.gain + ' coins' : ' No coins left for today, but the tree counts.'); jot('Finished ' + f.mins + ' minutes of focus time' + (f.what ? ': ' + f.what : '')); Sfx.play('fanfare'); save(); queueSync(); } }
  { const r = Pet.collect(st, now, Micro.ids, Math.random); if (r.ok) { st = r.s; petDid('home_again'); Sfx.play('fanfare'); msg = r.msg + (r.found ? ' and found a ' + Micro.name(r.found) + '!' : ''); if (r.found && !st.buddy) st.buddy = r.found; { const l = Life.loot(st, r.place, Math.random); st = l.s; msg += ' Brought back ' + l.n + ' ' + Life.ING[l.seed].toLowerCase() + ' seed' + (l.n > 1 ? 's' : '') + ' and some ' + Life.ING[l.ing].toLowerCase() + '.'; } jot('Back from an adventure' + (r.found ? ' with a ' + Micro.name(r.found).toLowerCase() : '')); save(); queueSync(); } }
  if (Life.letterDue(st, now)) { st = Life.letter(st, now).s; st.unread = 1; save(); }
  if (tour.on(st)) return tour.view();
  if (news.on(st)) return news.view();
  if (petsOpen) return petsView();
  if (tab === 'garden') return gardenView();
  if (tab === 'friends') return friendsView();
  if (tab === 'play') return playView();
  if (tab === 'wardrobe') return wardrobeView();
  const m = Pet.mood(st), sg = Pet.stage(st, now);
  return `<div class="top"><h1>${esc(st.name)}</h1><span>${nm(st.species)} · ${sg}${look(st, sg).fm ? ' · ' + Pet.FORMS[look(st, sg).fm].toLowerCase() : ''} · ${Pet.quirkOf(st)}</span></div>${petChips()}${questBar()}${Net.joined() && !st.owner ? `<label class="nm">Your name, so friends know it is you<input id="own" placeholder="Your name" maxlength="12" autocomplete="off"></label>` : ''}
  ${st.trip ? win('outing.exe', tripScene(), true) + '<div class="chips"><button class="chip" data-a="tripx">Cancel outing</button></div>' : win(esc(st.name.toLowerCase()) + '.room', `<div class="lcd room"><div class="pet ${m}${showT ? ' t-' + showT : ''}${popIn ? ' pop-in' : ''}">${roomView(st, m, sg, true)}</div>${m === 'sleep' ? sleepFx() : ''}${fxHtml()}</div>`, true) + placeBox()}
  <p class="say bub" aria-live="polite">${msg || esc((todayMood() ? '' : moodLine()) || petSays(now))}</p>
  <div class="btns">${[['feed', 'Feed'], ['play', 'Play'], ['wash', 'Wash'], ['sleep', st.asleep ? 'Wake' : 'Sleep']].map(([a, l]) => `<button data-a="${a}"${Pet.why(st, a) || st.asleep && a !== 'sleep' ? ' class="off"' : ''}>${ic(a)}<span>${l}</span></button>`).join('')}</div>
  ${win('needs.dat', `<div class="bars">${bars(st)}</div>`)}${friendStrip()}
  ${todayFold()}${bdayBox()}${letterBox()}${a2hsBox() || bkBox()}
  <button class="link" data-snap="1">Save a photo of the room</button>`;
}
const applyRestore = j => { if (!j.pet) throw new Error('No pet saved under that code'); let prog = {}; try { prog = JSON.parse(j.prog) || {}; } catch (e) {}
  st = Object.assign({}, clean(j.pet), { hardcore: !!j.pet.hardcore, tricks: (Array.isArray(j.pet.tricks) ? j.pet.tricks : []).filter(t => Life.TRICKS[t]) }, pickBK(prog)); delete st.pals;
  if ((st.others || []).some(o => petKey(o) === petKey(st))) { // saved while an egg waited
    if (prog.egg) { PETF.forEach(k => delete st[k]); Object.assign(st, prog.egg); } else st.others = st.others.filter(o => petKey(o) !== petKey(st)); }
  net = ''; migrate(); save(); tab = 'pet'; msg = j.prog ? 'Welcome back! Your coins, items and journal are restored.' : 'Welcome back! (No progress backup found, only the pet.)'; draw(); sync(); };
let lastHtml = '', upd = false;
// A new service worker took over: offer a refresh instead of asking friends to hard-refresh.
try { if (navigator.serviceWorker && navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { upd = true; draw(true); }); } catch (e) {}
// Badge on the app icon (unread notes and hugs), set when the app is put away.
const setBadge = () => { try { const n = st && st.hatchedAt ? unreadNotes() + friends.filter(needsHug).length : 0; if (n && navigator.setAppBadge) navigator.setAppBadge(n); else if (navigator.clearAppBadge) navigator.clearAppBadge(); } catch (e) {} };
// "Today" (login streak, mood, events) folds away once it's all done, and stays open while something is waiting
const todayFold = () => { const todo = badge('pet') || !todayMood(), open = ui.today === undefined ? todo : ui.today; return `<details class="fold" data-fold="today"${open ? ' open' : ''}><summary>Today${todo ? '<i class="bd" aria-label="Something to do"></i>' : ''}</summary>${dailyBox().replace('<h2 class="grp">Today</h2>', '')}</details>`; };
// remember only the player's own open/close, not the automatic one (the click fires before the browser flips it)
$.addEventListener('click', e => { const f = e.target.closest && e.target.closest('.fold > summary'); if (f) ui.today = !f.parentNode.open; }, true);
const later = f => requestAnimationFrame(() => setTimeout(f, 0));
// Patch the page in place: untouched parts (the big room picture, icons) stay put, only what changed is updated.
const tpl = document.createElement('template');
function morph(a, b) {
  if (a.nodeType !== 1) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
  if (a.isEqualNode(b)) return;
  if (b.nodeType === 1) {
    for (const at of [...a.attributes]) if (!b.hasAttribute(at.name)) a.removeAttribute(at.name);
    for (const at of b.attributes) if (a.getAttribute(at.name) !== at.value) a.setAttribute(at.name, at.value);
  }
  const ac = [...a.childNodes], bc = [...b.childNodes];
  bc.forEach((y, i) => { const x = ac[i]; if (!x) a.appendChild(y); else if (x.nodeType !== y.nodeType || x.nodeName !== y.nodeName) a.replaceChild(y, x); else morph(x, y); });
  for (let i = bc.length; i < ac.length; i++) a.removeChild(ac[i]);
  const t = a.nodeName; if (t === 'INPUT' || t === 'TEXTAREA') { if (a.value !== b.value) a.value = b.value; if (a.checked !== b.checked) a.checked = b.checked; } else if (t === 'SELECT' && a.value !== b.value) a.value = b.value;
}
let kick = 0;
// Add ?perf=1 to the address to see how long the last tap took to paint (off by default).
const PERF = /[?&]perf=1/.test(location.search); let perfEl = null; const perfN = [];
function perfTap(t0) { if (!PERF) return; requestAnimationFrame(() => { const ms = performance.now() - t0; perfN.push(ms); if (perfN.length > 20) perfN.shift(); if (!perfEl) { perfEl = document.createElement('div'); perfEl.style.cssText = 'position:fixed;top:2px;left:2px;z-index:9999;background:#000c;color:#9f9;font:12px monospace;padding:2px 6px;pointer-events:none'; document.body.appendChild(perfEl); } perfEl.textContent = 'tap ' + ms.toFixed(0) + 'ms  avg ' + (perfN.reduce((a, b) => a + b, 0) / perfN.length).toFixed(0) + 'ms'; }); }
function draw(idle) {
  if (idle && (game && game.cv || breathing || hatching || train)) return;
  const h = view(); if (idle && h === lastHtml) return; lastHtml = h;
  if (game && game.cv) $.innerHTML = h; else { tpl.innerHTML = h; morph($, tpl.content); }
  if (game && game.cv) arcMount();
  if (kick) { kick = 0; const r = $.querySelector('.lcd.room'); if (r && r.getAnimations) r.getAnimations({ subtree: true }).forEach(x => { x.cancel(); x.play(); }); }
  if (showT) { const t = showT; setTimeout(() => { if (showT === t) showT = ''; }, 1500); }
}
$.addEventListener('change', e => { if (e.target.id === 'own') { st.owner = e.target.value.trim().slice(0, 12); save(); queueSync(); return; } const g = e.target.dataset && e.target.dataset.gen; if (!g) return; const v = e.target.value;
  if (g === 'dye') st.dye = v === 'd0' ? '' : v; else if (g === 'fin') st.finish = v === 'f0' ? '' : cleanFin(v); else if (g === 'mark') st.mark = v === 'm0' ? '' : cleanMk(v); else { const o = Object.assign({}, getRoom()); if (/^[a-z]0$/.test(v)) delete o[g]; else o[g] = v; setRoom(o); }
  save(); queueSync(); draw(); });
$.addEventListener('click', e => { if (e.target.closest && e.target.closest('.lcd.room .pet')) boop(); });
$.addEventListener('input', e => { if (e.target.id === 'nm') draft.name = e.target.value; if (e.target.id === 'ow') draft.owner = e.target.value; if (e.target.id === 'own') { st.owner = e.target.value.trim().slice(0, 12); save(); } });
$.addEventListener('click', e => {
  perfTap(performance.now());
  const b = e.target.closest('[data-a],[data-sp],[data-col],[data-tab],[data-visit],[data-set],[data-keep],[data-adv],[data-buddy],[data-focus],[data-hit],[data-hc],[data-pref],[data-note],[data-amb],[data-g],[data-ct],[data-mc],[data-deal],[data-login],[data-mood],[data-snap],[data-roll],[data-giftitem],[data-notesend],[data-seg],[data-seed],[data-plot],[data-ing],[data-story],[data-choose],[data-free],[data-prac],[data-show],[data-watch],[data-qa],[data-ndel],[data-petsw],[data-place],[data-pc],[data-acc],[data-dec],[data-tour],[data-news]'); if (!b) return;
  const d = b.dataset; msg = ''; if (prefs.amb && !Sfx.ambOn()) Sfx.amb(prefs.amb);
  if (d.a === 'feed' || d.a === 'play' || d.a === 'wash' || d.a === 'sleep') { const was = st, r = Pet.act(st, d.a, Date.now()); st = r.s; msg = r.msg; Sfx.play(r.ok ? 'ok' : 'err'); if (r.ok) { const e = Pet.earn(st, d.a, Date.now()); st = e.s; msg += ' +' + e.gain + ' coins'; msg += careReact(d.a, was); petDid(d.a !== 'sleep' ? d.a : st.asleep ? 'asleep' : 'wake'); } kick = 1; draw(); later(() => { save(); queueSync(); }); return; }
  if (d.seg) { const [g, v] = d.seg.split(':'); ui[g] = v; if (g === 'wc' || g === 'rc' || g === 'w') ui.wn = 12; draw(); return; }
  if (d.a === 'wmore') { ui.wn = (ui.wn || 12) + 12; draw(); return; }
  if (d.tour) { tour.click(d.tour); return; }
  if (d.news) { news.click(d.news); return; }
  if (reactClick(d) || outingClick(d) || lifeClick(d) || worldClick(d) || hubClick(d)) return;
  if (d.tab && game) { arcStop(); clearInterval(gtick); game = null; }
  if (d.tab) { tab = d.tab; visit = null; petsOpen = false; Sfx.play('tab'); draw(); if (tab === 'friends') sync(); return; }
  if (d.roll) { const r = Pet.roll(st, Math.random, rollPool()); st = r.s; if (!r.ok) { msg = r.msg; Sfx.play('err'); } else if (r.dust) { msg = 'You own everything! +45 coins instead'; Sfx.play('ok'); } else { const n = itemName(r.key); msg = (r.tier === 'epic' ? 'Epic! ' : r.tier === 'rare' ? 'Rare! ' : '') + 'You got a ' + n.toLowerCase(); jot('Lucky roll gave me a ' + n.toLowerCase() + ' (' + r.tier + ')'); Sfx.play(r.tier === 'common' ? 'buy' : 'fanfare'); } save(); draw(); return; }
  if (d.giftitem) { const key = (document.getElementById('gi') || {}).value, [g, k, id] = (key || '').split('.'), p = key ? priceOf(g, k, id) : 0; if (!key) return; if ((st.coins || 0) < p) { msg = 'Need ' + (p - (st.coins || 0)) + ' more coins'; draw(); return; } Net.gift(visit, 'item:' + key).then(() => { st.coins -= p; jot('Gave a ' + itemName(key).toLowerCase() + ' to a friend'); save(); msg = 'Sent a ' + esc(itemName(key).toLowerCase()) + '!'; draw(); }).catch(x => { msg = esc(x.message); draw(); }); return; }
  if (d.snap) { snapshot(); return; }
  if (d.login) { const r = Pet.claimLogin(st, Date.now()); if (r.ok) { st = r.s; Sfx.play('fanfare'); msg = (r.rest ? 'A rest day kept your streak. ' : '') + 'Day ' + r.n + ' of your login streak: +' + r.reward.c + ' coins' + (r.reward.t ? ' and a free lucky roll' : ''); jot('Logged in, day ' + r.n + ' of the streak'); save(); } draw(); return; }
  if (d.mood) { const r = Pet.checkin(st, d.mood, Date.now()); if (r.ok) { st = r.s; moodMsg = MOODMSG[d.mood]; Sfx.play('ok'); if (r.first) msg = '+3 coins'; save(); moodReact(d.mood); } draw(); return; }
  if (d.notesend) { const i = +(document.getElementById('note') || {}).value || 0; Net.gift(visit, 'note:' + i).then(() => { msg = 'Postcard sent: ' + NOTES[i]; draw(); }).catch(x => { msg = esc(x.message); draw(); }); return; }
  if (d.note !== undefined) { const i = +d.note; Net.gift(visit, 'note:' + i).then(() => { msg = 'Postcard sent: ' + NOTES[i]; draw(); }).catch(x => { msg = esc(x.message); draw(); }); return; }
  if (d.a === 'playdate') { const f = friends.find(x => x.id === visit), day = Pet.dayKey(Date.now()); if (!f) return; const ids = st.play && st.play.day === day ? st.play.ids : []; if (ids.indexOf(f.id) >= 0) return; Net.gift(visit, 'play').then(() => { st.play = { day, ids: ids.concat(f.id) }; st = Object.assign({}, st, Pet.grantCoins(st, 5)); jot('Played with ' + who(f) + '\'s pet'); msg = 'You had a lovely playdate! +5 coins'; Sfx.play('fanfare'); save(); draw(); }).catch(x => { msg = esc(x.message); draw(); }); return; }
  if (d.a === 'evclaim') { const r = Pet.claimEvent(st, Date.now()); if (r.ok) { st = r.s; const [g, k, id] = r.key.split('.'); msg = r.had ? 'You already had it, +20 coins instead' : 'Event prize: ' + optName(g, k, id) + '!'; jot('Finished the ' + Pet.eventNow(Date.now())[0] + ' event'); Sfx.play('fanfare'); save(); } draw(); return; }
  if (d.a === 'recap') { recap(); return; }
  if (d.a === 'year') { yearCard(); return; }
  if (d.amb !== undefined) { prefs.amb = d.amb; applyPrefs(); Sfx.amb(prefs.amb); draw(); return; }
  if (d.pref) { prefs[d.pref] = !prefs[d.pref]; applyPrefs(); Sfx.play('ok'); draw(); return; }
  if (d.focus) { const r = Pet.focusStart(st, +d.focus, Date.now()); if (r.ok) st = r.s; save(); draw(); return; }
  if (d.hc !== undefined) { st.hardcore = d.hc === '1'; st = Pet.decay(st, Date.now()); save(); queueSync(); draw(); return; }
  if (d.hit !== undefined) { if (game && +d.hit === game.cell) { game.score++; Sfx.play('pop'); game.cell = Math.floor(Math.random() * 9); draw(); } return; }
  if (d.a === 'fstop') { delete st.focus; save(); draw(); return; }
  if (d.g) { startGame(d.g); return; }
  if (d.a === 'gquit') { arcStop(); clearInterval(gtick); game = null; msg = ''; draw(); return; }
  if (d.ct !== undefined) { if (game && game.f && game.f[+d.ct]) { game.f[+d.ct] = 0; game.score++; Sfx.play('pop'); draw(); } return; }
  if (d.mc !== undefined) { const i = +d.mc; if (!game || !game.cards || game.lock || game.open.indexOf(i) >= 0 || game.done.indexOf(i) >= 0) return; game.open.push(i); Sfx.play('pop');
    if (game.open.length === 2) { game.score++; const [x, y] = game.open; if (game.cards[x] === game.cards[y]) { game.done.push(x, y); game.open = []; if (game.done.length === 12) { endGame(); return; } } else { game.lock = 1; setTimeout(() => { if (game) { game.open = []; game.lock = 0; memPaint() || draw(); } }, 700); } }
    memPaint() || draw(); return; }
  if (d.a === 'tripx') { if (st.trip && confirm('Call ' + st.name + ' back now? No coins or finds from this trip, and it does not use up today\'s trips.')) { st = Pet.cancel(st); msg = st.name + ' came home early'; save(); queueSync(); } draw(); return; }
  if (d.adv) { const r = Pet.go(Pet.decay(st, Date.now()), d.adv, Date.now()); st = r.s; msg = r.msg; save(); queueSync(); draw(); return; }
  if (d.buddy !== undefined) { st.buddy = d.buddy; save(); queueSync(); draw(); return; }
  if (d.keep !== undefined) { st.keepBaby = d.keep === '1'; save(); queueSync(); draw(); return; }
  if (d.set) { const [g, k, id] = d.set.split('.'); if (!lvOk(g, k, id)) { msg = 'Reach level ' + Pet.TIERLV[tierOf(g, k, id)] + ' to buy this, or try a lucky roll'; Sfx.play('err'); draw(); return; } if (!isOwned(g, k, id)) { const r = Pet.buy(st, keyOf(g, k, id), priceOf(g, k, id)); st = r.s; msg = r.msg; Sfx.play(r.ok ? 'buy' : 'err'); if (!r.ok) { draw(); return; } jot('Got new ' + optName(g, k, id).toLowerCase()); } const o = Object.assign({}, g === 'wear' ? st.wear : getRoom()); if (id) o[k] = id; else delete o[k]; if (g === 'wear') st.wear = Sprites.cleanWear(o); else setRoom(Sprites.cleanRoom(o)); save(); queueSync(); draw(); return; }
  if (d.visit) { visit = d.visit; tab = 'friends'; draw(); return; }
  if (d.a === 'push') { Push.enable(Net.id()).then(draw, draw); return; }
  if (d.a === 'back') { visit = null; draw(); return; }
  if (d.a === 'copycode') { navigator.clipboard.writeText(Net.group()).then(() => { msg = 'Code copied'; draw(); }).catch(() => { msg = 'Could not copy, long-press the code instead'; draw(); }); return; }
  if (d.a === 'sharecode') { const g = Net.group(), t = 'Join my Pixel Pet group! Open the app, hatch a pet, go to Friends and type the code ' + g; (navigator.share ? navigator.share({ text: t }) : navigator.clipboard.writeText(t).then(() => { msg = 'Copied to share'; draw(); })).catch(() => {}); return; }
  if (d.a === 'join') { const code = document.getElementById('gc').value; net = 'Joining...'; draw(); Net.join(code, st.name).then(sync).catch(x => { net = x.message; draw(); document.getElementById('gc').value = code; }); return; }
  if (['wave', 'snack', 'cheer', 'coins', 'hug', 'cake'].indexOf(d.a) >= 0) { if (d.a === 'coins' && (st.coins || 0) < 10) { msg = 'Need 10 coins to send'; draw(); return; } Net.gift(visit, d.a).then(() => { if (d.a === 'coins') { st.coins -= 10; save(); } msg = { wave: 'Waved!', snack: 'Snack sent!', cheer: 'Cheered!', coins: 'Sent 10 coins!', hug: 'Hug sent!', cake: 'Cake sent!' }[d.a]; draw(); }).catch(x => { msg = esc(x.message); draw(); }); return; }
  if (d.a === 'hugask') { const r = Pet.askHug(st, Date.now()); if (r.ok) { st = r.s; save(); queueSync(); msg = 'Asked. Friends can see it and send a hug.'; } else msg = 'Already asked a little while ago'; draw(); return; }
  if (d.a === 'bkno') { prefs.bkAt = Date.now(); applyPrefs(); draw(); return; }
  if (d.a === 'a2hs') { prefs.a2hs = true; applyPrefs(); draw(); return; }
  if (d.a === 'showcode') { showCode = !showCode; draw(); return; }
  if (d.a === 'recover') { const code = (document.getElementById('rc') || {}).value; net = 'Looking for your pet...'; draw(); Net.recover(code).then(applyRestore).catch(x => { net = esc(x.message); draw(); }); return; }
  if (d.deal) { const [g, k, id] = d.deal.split('.'); if (deals().indexOf(d.deal) < 0 || isOwned(g, k, id)) { draw(); return; } const r = Pet.buy(st, d.deal, dealPrice(d.deal)); st = r.s; msg = r.ok ? 'Bought the ' + optName(g, k, id).toLowerCase() + ' at 30% off. Wear it from the lists below.' : r.msg; Sfx.play(r.ok ? 'buy' : 'err'); if (r.ok) { jot('Got a ' + optName(g, k, id).toLowerCase() + ' from the daily deals'); save(); } draw(); return; }
  if (d.sp) { draft.species = d.sp; draft.name = (document.getElementById('nm') || {}).value; draw(); return; }
  if (d.col) { draft.color = d.col; draft.name = (document.getElementById('nm') || {}).value; draw(); return; }
  if (d.a === 'start' && adopting) { if (!petAdopt(draft.species, draft.color, (document.getElementById('nm').value.trim() || 'Mochi').slice(0, 12))) return; adopting = false; petsOpen = false; taps = 0; tab = 'pet'; msg = ''; Sfx.play('buy'); }
  else if (d.a === 'start') { st = Pet.fresh(draft.species, draft.color, (document.getElementById('nm').value.trim() || 'Mochi').slice(0, 12), Date.now()); st.owner = (document.getElementById('ow').value || '').trim().slice(0, 12); st.blank = 1; st.room = { deco: 'none', rug: 'none', left: 'none', right: 'none' }; migrate(); }
  else if (d.a === 'tap') { eggTap(); return; }
  else { const r = Pet.act(st, d.a, Date.now()); st = r.s; msg = r.msg; Sfx.play(r.ok ? 'ok' : 'err'); if (r.ok) { const e = Pet.earn(st, d.a, Date.now()); st = e.s; msg += ' +' + e.gain + ' coins'; msg += careReact(d.a); } }
  confirmReset = false; kick = 1; draw(); if (st) later(() => { save(); queueSync(); });
});
$.addEventListener('input', e => { if (e.target.id === 'nm') draft.name = e.target.value; }); // a redraw must not wipe the typed name
setInterval(() => { if (st && st.hatchedAt && !document.hidden && !prefs.low) { msg = ''; if (!typing()) { draw(true); save(); } } }, 30000);
addEventListener('storage', e => { if (e.key === KEY && e.newValue) { try { st = JSON.parse(e.newValue); draw(); } catch (x) {} } });
// Away greeting: the time of the last close lives outside the save so it never syncs
const SEEN = 'pixelpet.seen';
function welcome() { try { const t = +localStorage.getItem(SEEN) || 0, g = Date.now() - t, now = Date.now(); if (!(st && st.hatchedAt && t && g > 6 * 36e5)) return;
  const ready = (st.garden || []).filter(p => p && Life.ready(p, now)).length, swaps = (st.inbox || []).filter(x => now - x.t < 2592e5).length, news = [];
  if (ready) news.push(ready + (ready > 1 ? ' plants are' : ' plant is') + ' ready in the garden'); if (st.unread) news.push('a letter is waiting'); if (swaps) news.push(swaps + ' swap offer' + (swaps > 1 ? 's' : ''));
  msg = (g > 2 * 864e5 ? esc(st.name) + ' missed you. Welcome back!' : esc(st.name) + ' is happy to see you again.') + (news.length ? ' While you were away: ' + news.join(', ') + '.' : ''); } catch (e) {} }
const seenNow = () => { try { localStorage.setItem(SEEN, Date.now()); } catch (e) {} };
// Back from sign-in: link this phone to the account, then load the saved pet if it is a different one.
function signedIn(j) {
  const other = j.existing && !j.same, keep = other && st && st.hatchedAt && !confirm('Use the pet already saved on this email (' + j.nick + ')? Cancel keeps the pet on this phone and replaces the saved one.');
  if (other && !keep) return Net.restoreMine().then(applyRestore).catch(x => { net = esc(x.message); draw(); });
  net = ''; tab = 'friends'; draw(); sync();
}
document.addEventListener('visibilitychange', () => { document.documentElement.classList.toggle('hid', document.hidden); if (document.hidden) { seenNow(); flushNow(); setBadge(); } else { try { navigator.clearAppBadge && navigator.clearAppBadge(); } catch (e) {} msg = '';
welcome(); seenNow(); draw(); sync();
} });
addEventListener('pagehide', flushNow);
addEventListener('online', () => { draw(true); sync(); }); addEventListener('offline', () => draw(true));
setInterval(() => { if (st && st.hatchedAt) save(); }, 10000); // autosave on the phone every 10 seconds
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
welcome(); seenNow(); draw(); sync();
{ const a = new URLSearchParams(location.search).get('a'); if (a && st && st.hatchedAt) { setTimeout(() => { const el = a === 'login' ? $.querySelector('[data-login]') : $.querySelector('[data-a="' + a + '"]'); if (el) el.click(); }, 300); history.replaceState(null, '', location.pathname); } }
setInterval(() => { if (!document.hidden) sync(); }, 15000); // autosave to the Sheet
