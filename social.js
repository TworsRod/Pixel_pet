function pushBox() {
  if (!Push.enabled()) return '';
  const s = Push.state(), t = { on: 'Notifications are on. You will hear when your pet needs you or a friend waves. Quiet hours are 10 pm to 8 am.', blocked: 'Notifications are blocked. Allow them for this app in your phone settings.', needsinstall: 'On iPhone, first add the app to your Home Screen (Safari > Share > Add to Home Screen), open it from there, then come back here.', unsupported: 'This browser cannot do notifications.', off: 'Get a nudge when your pet is hungry or a friend waves. Quiet hours 10 pm to 8 am.' }[s];
  return `<h2 class="grp">Notifications</h2><p class="say">${t}</p>${s === 'off' ? '<button class="big" data-a="push">Turn on notifications</button>' : ''}`;
}
function friendsView() {
  if (!Net.enabled()) return '<h1>Friends</h1><p class="say">Friends are not switched on yet.</p>';
  if (!Net.joined()) return `<h1>Friends</h1><p>Enter the group code. ${esc(st.name)} will join as "${esc(st.name)}".</p><label class="nm">Group code<input id="gc" maxlength="8" autocapitalize="characters" autocomplete="off"></label><button class="big" data-a="join">Join</button><p class="say">${esc(net)}</p>`;
  const f = visit && friends.find(x => x.id === visit);
  if (f) { const { s, m, room } = pose(f.pet);
    return `<div class="top"><h1>${esc(f.nick)}</h1><span>${nm(s.species)}</span></div><div class="lcd room"><div class="pet ${m}${showT ? ' t-' + showT : ''}">${room}</div></div><p class="say" aria-live="polite">${msg || esc(Pet.status(s))}</p>
    <div class="btns"><button data-a="wave">Wave</button><button data-a="snack">Snack</button><button data-a="cheer">Cheer</button><button data-a="coins">10 coins</button><button data-a="hug"${f.pet.hugAsk && Date.now() - f.pet.hugAsk < 864e5 ? ' class="ask"' : ''}>Hug</button></div>${f.pet.tricks && f.pet.tricks.length ? `<div class="chips">${f.pet.tricks.map(t => `<button class="chip" data-watch="${t}">Watch ${Life.TRICKS[t].toLowerCase()}</button>`).join('')}</div>` : ''}${Life.bday(f.pet, Date.now()) ? `<button class="big small" data-a="cake">It is ${esc(f.nick)}'s pet's birthday! Send cake</button>` : ''}${friendExtras(f)}${swapBox(f)}${giftPicker()}<button class="link" data-a="back">Back to friends</button>`; }
  return `<h1>Friends</h1>${msg ? `<p class="say">${msg}</p>` : ''}${mapView()}${inboxBox()}<div class="flist">${friends.length ? friends.map(f => { const { s, svg } = pose(f.pet); return `<button class="fr" data-visit="${esc(f.id)}"><div class="mini">${svg}</div><div><b>${esc(f.nick)}</b><br>${esc(Pet.status(s))}${f.pet.hugAsk && Date.now() - f.pet.hugAsk < 864e5 ? ' · could use a hug' : ''}</div></button>`; }).join('') : '<p class="say">No friends yet. Ask them to hatch a pet and join with the group code.</p>'}</div>${qaBox()}<p class="say">${esc(net)}</p>${pushBox()}${backupBox()}`;
}
const BK = ['coins', 'owned', 'streak', 'quests', 'micro', 'games', 'box', 'xp', 'tickets', 'pity', 'journal', 'visitDay', 'cards', 'monthly', 'album', 'ev', 'best', 'seeds', 'pantry', 'garden', 'recipes', 'museum', 'trick', 'prac', 'story', 'stories', 'letters', 'letterWeek', 'qaPaid', 'bday', 'rooms', 'place', 'esc', 'storyAt', 'advDay'];
const pickBK = o => Object.fromEntries(BK.filter(k => o && Object.prototype.hasOwnProperty.call(o, k)).map(k => [k, o[k]]));
let lastProg = '', lastProgAt = 0;
const typing = () => { const a = document.activeElement; return a && (a.tagName === 'INPUT' || a.tagName === 'SELECT'); };
async function sync() {
  if (!Net.joined() || !st || !st.hatchedAt || busy) return; busy = true;
  try {
    const pj = JSON.stringify(Object.fromEntries(BK.filter(k => st[k] !== undefined).map(k => [k, st[k]]))), sendP = pj !== lastProg && Date.now() - lastProgAt > 6e5, j = await Net.sync(pub(), sendP ? pj : undefined); if (sendP) { lastProg = pj; lastProgAt = Date.now(); }
    friends = j.friends.map(f => ({ id: String(f.id), nick: String(f.nick), pet: clean(f.pet) })).filter(f => f.pet.hatchedAt);
    j.gifts.forEach(g => { if (/^item:/.test(g.kind)) { msg = receiveItem(g.from, g.kind) || msg; return; } if (/^swap(ok)?:/.test(g.kind)) { msg = receiveSwap(g.from, g.kind) || msg; return; } if (/^note:[0-5]$/.test(g.kind)) { const t = NOTES[+g.kind.slice(5)]; jot(g.from + ' sent a postcard: ' + t); msg = esc(g.from) + ' sent you a postcard: ' + esc(t); return; } st = Pet.gift(st, g.kind, Date.now()); msg = esc(g.from) + ({ wave: ' waved at you', snack: ' left you a snack', coins: ' sent you 10 coins', cheer: ' cheered your pet on', hug: ' sent you a hug', play: '\'s pet came over to play', cake: ' sent you a slice of birthday cake' }[g.kind] || ' said hi'); });
    net = ''; save(); Push.resume(Net.id());
  } catch (e) { net = 'Offline for now, will retry'; }
  busy = false; if (!typing()) draw();
}
const queueSync = () => { clearTimeout(timer); timer = setTimeout(sync, 2500); };

