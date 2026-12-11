function pushBox() {
  if (!Push.enabled()) return '';
  const s = Push.state(), t = { on: 'Notifications are on. You will hear when your pet needs you or a friend waves. Quiet hours are 10 pm to 8 am.', blocked: 'Notifications are blocked. Allow them for this app in your phone settings.', needsinstall: 'On iPhone, first add the app to your Home Screen (Safari > Share > Add to Home Screen), open it from there, then come back here.', unsupported: 'This browser cannot do notifications.', off: 'Get a nudge when your pet is hungry or a friend waves. Quiet hours 10 pm to 8 am.' }[s];
  return `<h2 class="grp">Notifications</h2><p class="say">${t}</p>${s === 'off' ? '<button class="big" data-a="push">Turn on notifications</button>' : ''}`;
}
const ago = t => { const m = Math.max(0, Math.round((Date.now() - t) / 6e4)); return m < 2 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; };
const needsHug = f => f.pet.hugAsk && Date.now() - f.pet.hugAsk < 864e5;
const friendRow = f => { const { s, m, room } = pose(f.pet), b = Life.bday(f.pet, Date.now());
  return `<button class="fr" data-visit="${esc(f.id)}"><div class="mini">${room}</div><span><b>${esc(who(f))}</b><small><i class="dot ${m}"></i>${esc(Pet.status(s))}${moodOf(f.pet) ? ' · ' + moodDot(f.pet) + NMOOD[moodOf(f.pet)] : ''}</small><small>Lv ${f.pet.lv}${(f.pet.pals || []).length ? ' · +' + f.pet.pals.length + ' more pet' + (f.pet.pals.length > 1 ? 's' : '') : ''}${needsHug(f) ? ' · wants a hug' : ''}${b ? ' · birthday' : ''}</small><small>Last seen ${ago(f.pet.t)}</small></span><span class="go">&gt;</span></button>`; };
// A thin row of friends on Home so a visit is one tap away.
const friendStrip = () => {
  if (!Net.enabled()) return '';
  if (!Net.joined()) return `<h2 class="grp">Friends</h2><div class="rows">${row('heart', 'Join your friends', 'Enter the group code to see their pets', 'data-tab="friends"')}</div>`;
  if (!friends.length) return '';
  return `<h2 class="grp">Friends</h2><div class="strip">${friends.map(f => { const { m, svg } = pose(f.pet); return `<button class="fs" data-visit="${esc(f.id)}" aria-label="Visit ${esc(who(f))}"><div class="mini">${svg}</div><span><i class="dot ${m}"></i>${esc(who(f))}</span>${needsHug(f) ? '<i class="bd" aria-label="Wants a hug"></i>' : ''}</button>`; }).join('')}</div>`;
};
function friendView(f) {
  const { s, m, room } = pose(f.pet), b = Life.bday(f.pet, Date.now()), tricks = f.pet.tricks || [], hug = needsHug(f);
  return `<div class="backrow"><button class="chip" data-a="back">&lt; Friends</button><span>Lv ${f.pet.lv} · seen ${ago(f.pet.t)}</span></div>
  <div class="top"><h1>${esc(who(f))}</h1><span>with ${esc(f.pet.name)} the ${nm(s.species).toLowerCase()}</span></div>
  ${win('visit.room', `<div class="lcd room"><div class="pet ${m}${showT ? ' t-' + showT : ''}">${room}</div></div>`, true)}
  <p class="say bub" aria-live="polite">${msg || esc(Pet.status(s))}</p>${moodOf(f.pet) ? `<p class="say">${moodDot(f.pet)} ${esc(who(f))} is ${NMOOD[moodOf(f.pet)]} today.</p>` : ''}
  ${(f.pet.pals || []).length ? `<h2 class="grp">Their other pets</h2><div class="pals">${f.pet.pals.map(p => `<div>${miniPet(p)}<small>${esc(p.name)}</small></div>`).join('')}</div>` : ''}
  ${win('needs.dat', `<div class="bars">${bars(s)}</div>`)}
  <div class="btns"><button data-a="hug"${hug ? ' class="ask"' : ''}>${ic('heart')}<span>Hug</span></button><button data-a="wave">${ic('flower')}<span>Wave</span></button><button data-a="snack">${ic('feed')}<span>Snack</span></button><button data-a="cheer">${ic('star')}<span>Cheer</span></button></div>
  ${hug ? `<p class="say">${esc(who(f))}'s pet could use a hug.</p>` : ''}
  ${Net.open() ? `<div class="chips" style="margin-top:10px"><button class="chip" data-a="blk">Block ${esc(who(f))}</button><button class="chip" data-a="rpt">Report</button></div>` : ''}
  ${b ? `<button class="big small" data-a="cake">It is their birthday. Send a cake</button>` : ''}
  ${tricks.length ? `<h2 class="grp">Tricks</h2><div class="chips">${tricks.map(t => `<button class="chip" data-watch="${t}">${Life.TRICKS[t]}</button>`).join('')}</div>` : ''}
  <h2 class="grp">Do together</h2>${friendExtras(f)}
  ${Net.open() ? '' : noteCompose(f)}<h2 class="grp">Give</h2><div class="rows"><button class="rw" data-a="coins">${ic('coin')}<span><b>10 coins</b><small>From your purse, up to 5 a day</small></span><span class="go">&gt;</span></button></div>${giftPicker()}${swapBox(f)}`;
}
function friendsView() {
  if (!Net.enabled()) return '<h1>Friends</h1><p class="say">Friends are not switched on yet.</p>';
  if (!Net.joined() && Net.open()) return `<h1>Friends</h1><p class="say bub">Sign in with your email to see every other player's pet and let them see yours. Only a private code made from your email is kept, never the address itself.</p>${signForm()}<p class="say">${esc(net)}</p>`;
  if (!Net.joined()) return `<h1>Friends</h1><p class="say bub">Friends play together in one shared group. Type the group code you were given and you will see each other.</p>
  <div class="panel" style="margin:0 3px 10px;padding:10px 12px;text-align:left"><b>How it works</b><ol class="how"><li>Ask the friend who invited you for the group code.</li><li>Type it below, once.</li><li>Your pets then show up on each other's Friends tab. Tap one to visit.</li></ol></div>
  <label class="nm">Group code<input id="gc" maxlength="8" autocapitalize="characters" autocomplete="off" placeholder="e.g. K7M2QX"></label><button class="big" data-a="join">Join the group</button><p class="say">${esc(net)}</p><h2 class="grp">Backup</h2><p class="say">Until you join a group, your pet is only saved on this phone. Keep a copy as a file.</p>${bkFile}`;
  const f = visit && friends.find(x => x.id === visit); if (f) return friendView(f);
  const now = Date.now(), hugs = friends.filter(needsHug), bdays = friends.filter(x => Life.bday(x.pet, now)), alerts = hugs.map(x => row('heart', esc(who(x)) + ' could use a hug', esc(x.pet.name) + ' is waiting', `data-visit="${esc(x.id)}"`, 1)).concat(bdays.map(x => row('star', esc(who(x)) + '\'s pet has a birthday', 'Send a cake', `data-visit="${esc(x.id)}"`, 1)));
  const tabs = () => seg('f', [['street', 'Street'], ...(Net.open() ? [] : [['notes', 'Notes' + (unreadNotes() ? ' (' + unreadNotes() + ')' : '')]]), ['board', 'Leaderboard'], ['more', 'More']]), top = `<h1>Friends</h1>${tabs()}${msg ? `<p class="say bub">${msg}</p>` : ''}`;
  if (ui.f === 'board') return `<h1>Friends</h1>${tabs()}${boardView()}`;
  if (ui.f === 'notes') return top + notesView();
  if (ui.f === 'more') return top + `${Net.open() ? accountBox() : groupBox()}${inboxBox()}${qaBox()}<p class="say">${esc(net)}</p>${hugBox()}${pushBox()}${backupBox()}`;
  return top + `${alerts.length ? `<div class="rows">${alerts.join('')}</div>` : ''}
  <h2 class="grp">Your street${friends.length ? ' · ' + friends.length : ''}</h2>${friends.length ? `<div class="flist">${friends.map(friendRow).join('')}</div>` : '<p class="say">No friends yet. Ask them to hatch a pet and join with the group code.</p>'}
  ${feedBox()}${friends.length ? `<h2 class="grp">Map</h2>${mapView()}` : ''}<p class="say">${esc(net)}</p>`;
}
const groupBox = () => { const g = Net.group(); return `<div class="panel" style="margin:0 3px 10px;padding:10px 12px;text-align:left"><b>Your group${g ? ': ' + esc(g) : ''}</b><br><small>${g ? 'To add a friend, send them this code. They hatch a pet, open Friends and type it.' : 'Friends join with a group code. Ask the friend who invited you.'}</small>${g ? '<div class="chips" style="margin-top:8px"><button class="chip" data-a="copycode">Copy code</button><button class="chip" data-a="sharecode">Share invite</button></div>' : ''}</div>`; };
const FK = 'pixelpet.feed';
const feedLoad = () => { try { return JSON.parse(localStorage.getItem(FK)) || { snap: {}, log: [] }; } catch (e) { return { snap: {}, log: [] }; } };
// Friend activity: compare each friend's pet with what we saw last sync and note level-ups, outings and birthdays. Stays on this phone.
function feedScan() {
  const F = feedLoad(), now = Date.now(), add = (t, text) => F.log.unshift({ t, text }), first = !Object.keys(F.snap).length, before = F.log.length;
  friends.forEach(f => {
    const p = f.pet, o = F.snap[f.id], cur = { lv: p.lv || 1, trip: !!p.trip, bday: !!Life.bday(p, now) };
    if (o && !first) {
      if (cur.lv > o.lv) add(now, `${who(f)}'s ${p.name} reached level ${cur.lv}`);
      if (cur.trip && !o.trip) add(now, `${p.name} went out exploring`);
      if (!cur.trip && o.trip) add(now, `${p.name} is back home`);
      if (cur.bday && !o.bday) add(now, `${p.name} has a birthday today`);
    }
    F.snap[f.id] = cur;
  });
  F.log = F.log.slice(0, 20);
  if (F.log.length !== before || (F.log[0] && F.log[0].t === now)) { Sfx.play('ping'); }
  try { localStorage.setItem(FK, JSON.stringify(F)); } catch (e) {}
}
const feedBox = () => { const L = feedLoad().log.slice(0, 6); return L.length ? `<h2 class="grp">Lately</h2><div class="rows">${L.map(e => row('star', esc(e.text), ago(e.t), 'disabled')).join('')}</div>` : ''; };

// ---- Leaderboard: ranks you and your friends from the stats each pet shares (pet.bd). Everything is computed on this phone.
const BOARDS = [['x', 'Level', p => p.x, p => 'Lv ' + (Math.floor(p.x / Pet.PER) + 1) + ' · ' + p.x + ' xp'], ['l', 'Login streak', p => liveStreak(p), p => liveStreak(p) + (liveStreak(p) === 1 ? ' day' : ' days') + ' · best ' + Math.max(p.b, liveStreak(p))], ['c', 'Collection', p => p.c, p => p.c + ' things'], ['p', 'Bubble pop', p => p.p, p => 'best ' + p.p], ['k', 'Treat catch', p => p.k, p => 'best ' + p.k], ['m', 'Memory', p => p.m ? 1000 - p.m : 0, p => p.m ? 'best ' + p.m + ' moves' : 'not played'], ['f', 'Fishing', p => p.f, p => 'best ' + p.f]];
const liveStreak = p => { const d = Pet.dayKey(Date.now()); return p.ld === d || p.ld === Pet.dayKey(Date.now() - 864e5) ? p.l : 0; };
const lbRows = k => {
  const B = BOARDS.find(b => b[0] === k) || BOARDS[0], me = { id: 'me', nick: 'You', pet: pub(), bd: boardStats(st), me: 1 };
  return { B, rows: [me].concat(friends.map(f => ({ id: f.id, nick: f.nick, pet: f.pet, bd: f.pet.bd || { x: 0, l: 0, ld: '', b: 0, c: 0, p: 0, k: 0, m: 0, f: 0 } }))).map(r => ({ r, v: B[2](r.bd) })).sort((a, b) => b.v - a.v || (a.r.nick > b.r.nick ? 1 : -1)) };
};
const boardView = () => {
  const { B, rows } = lbRows(ui.lb || 'x'), w = rows.some(x => x.v > 0), medal = ['#ffd13f', '#cfd6e6', '#d9945a'];
  return `<div class="chips">${BOARDS.map(b => `<button class="chip${b[0] === B[0] ? ' sel' : ''}" data-seg="lb:${b[0]}">${b[1]}</button>`).join('')}</div>
  <div class="lb">${rows.map(({ r }, i) => { const { svg } = pose(r.pet); return `<${r.me ? 'div' : 'button data-visit="' + esc(r.id) + '"'} class="lbr${r.me ? ' me' : ''}"><i class="rk" style="background:${medal[i] || 'var(--panel2)'}">${i + 1}</i><span class="mini sm">${svg}</span><span><b>${esc(r.me ? r.nick : who(r))}${r.me ? ' (you)' : ''}</b><small>${esc(B[3](r.bd))}</small></span></${r.me ? 'div' : 'button'}>`; }).join('')}</div>
  <p class="say" style="font-size:16px">${friends.length ? '' : 'Only you so far. Friends appear once they join and sync. '}${w ? '' : 'Nobody has a score here yet. '}Friends' stats update about once a minute.</p>`;
};
const BK = ['coins', 'owned', 'streak', 'quests', 'micro', 'games', 'box', 'xp', 'tickets', 'pity', 'journal', 'visitDay', 'cards', 'monthly', 'album', 'ev', 'best', 'seeds', 'pantry', 'garden', 'recipes', 'museum', 'trick', 'prac', 'freeTrick', 'visAt', 'login', 'hi', 'story', 'stories', 'letters', 'letterWeek', 'qaPaid', 'bday', 'rooms', 'place', 'esc', 'storyAt', 'advDay', 'fday', 'forest', 'blank', 'others'];
const pickBK = o => Object.fromEntries(BK.filter(k => o && Object.prototype.hasOwnProperty.call(o, k)).map(k => [k, o[k]]));
let lastProg = '', lastProgAt = 0;
const progJson = () => JSON.stringify(Object.assign(Object.fromEntries(BK.filter(k => st[k] !== undefined).map(k => [k, st[k]])), st.hatchedAt ? {} : { egg: petSnap(st) })); // friends are sent another pet while an egg waits, so the egg travels here
// Called when the page is hidden or closed: save locally, then send one quiet copy of the pet and progress.
function flushNow() { if (!st) return; save(); if (Net.joined() && Net.canFlush()) { const pj = progJson(); Net.flush(pub(), pj !== lastProg ? pj : undefined); if (navigator.onLine !== false) { lastProg = pj; lastProgAt = Date.now(); } } }
const typing = () => { const a = document.activeElement; return a && (a.tagName === 'INPUT' || a.tagName === 'SELECT'); };
// Open mode: your account, find players by name, who you blocked, and the privacy switches.
const lsj = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, lss = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let found = null, codeFor = '';
const signForm = () => `<div class="rows"><input id="em" type="email" autocomplete="email" aria-label="Email" placeholder="you@example.com" value="${esc(codeFor)}"><button class="big small" data-a="sendcode">Email me a code</button>${codeFor ? `<input id="cd" inputmode="numeric" autocomplete="one-time-code" aria-label="Code from your email" placeholder="Code from the email"><button class="big small" data-a="verifycode">Sign in</button>` : ''}</div><p class="say">No password. The same email works on every phone.</p>`;
const accountBox = () => { const bl = lsj('pixelpet.blocked', {}), fl = lsj('pixelpet.follow', []);
  return `<h2 class="grp">Find a player</h2><div class="giftrow"><input id="fq" maxlength="12" autocomplete="off" aria-label="Player name" placeholder="Name"><button class="chip" data-a="find">Search</button></div>` +
    (found ? (found.length ? `<div class="rows">${found.map(f => `<div class="rw"><span><b>${esc(who(f))}</b><small>${esc(f.pet.name || '')}</small></span>${fl.indexOf(f.id) >= 0 ? '<span></span>' : `<button class="chip" data-a="follow" data-to="${esc(f.id)}">Follow</button>`}</div>`).join('')}</div>` : '<p class="say">Nobody with that name.</p>') : '') +
    `<p class="say">The Street shows the 60 most recently active players, plus anyone you follow here.</p>` +
    `<h2 class="grp">Your account</h2><p class="say">Signed in with your email. Other players see your pet and name, never your email.</p><div class="chips"><button class="chip${lsj('pixelpet.hide', false) ? ' sel' : ''}" data-a="hideme">${lsj('pixelpet.hide', false) ? 'Hidden from others (tap to show)' : 'Hide me from others'}</button><button class="chip" data-a="delacct">Delete my online account</button></div>` +
    (Object.keys(bl).length ? `<h2 class="grp">Blocked</h2><div class="chips">${Object.keys(bl).map(id => `<button class="chip" data-a="unblk" data-to="${esc(id)}">Unblock ${esc(bl[id])}</button>`).join('')}</div>` : ''); };
async function sync() {
  if (!Net.joined() || !st || busy) return;
  if (!st.hatchedAt) return flushNow(); // a new egg (after Reset): save it quietly, so no gifts are used up on it
  busy = true;
  try {
    const pj = progJson(), sendP = pj !== lastProg && Date.now() - lastProgAt > 14e3, j = await Net.sync(pub(), sendP ? pj : undefined); if (sendP) { lastProg = pj; lastProgAt = Date.now(); }
    friends = j.friends.map(f => ({ id: String(f.id), nick: String(f.nick), pet: clean(f.pet) })).filter(f => f.pet.hatchedAt); notesIn(j.notes);
    feedScan();
    j.gifts.forEach(g => { if (/^item:/.test(g.kind)) { msg = receiveItem(g.from, g.kind) || msg; return; } if (/^swap(ok)?:/.test(g.kind)) { msg = receiveSwap(g.from, g.kind, g.t) || msg; return; } if (/^note:[0-5]$/.test(g.kind)) { const t = NOTES[+g.kind.slice(5)]; jot(whoFrom(g.from) + ' sent a postcard: ' + t); msg = esc(whoFrom(g.from)) + ' sent you a postcard: ' + esc(t); return; } st = Pet.gift(st, g.kind, Date.now()); msg = esc(whoFrom(g.from)) + ({ wave: ' waved at you', snack: ' left you a snack', coins: ' sent you 10 coins', cheer: ' cheered your pet on', hug: ' sent you a hug', play: '\'s pet came over to play', cake: ' sent you a slice of birthday cake' }[g.kind] || ' said hi'); });
    escBack(); net = ''; save(); Push.resume(Net.id());
  } catch (e) { net = 'Offline for now, will retry'; }
  busy = false; if (!typing()) draw(true);
}
const queueSync = () => { clearTimeout(timer); timer = setTimeout(sync, 2500); };

