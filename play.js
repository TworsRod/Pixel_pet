let game = null, gtick = 0;
const gameLeft = k => st.games && st.games.day === Pet.dayKey(Date.now()) ? 2 - (st.games[k] || 0) : 2;
const GNAME = { pop: 'Pop the bubbles', catch: 'Catch the treats', memory: 'Memory match', fish: 'Fishing' }, MEM = ['feed', 'play', 'wash', 'sleep', 'star', 'heart'];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const GB = { pop: 'p', catch: 'k', memory: 'm', fish: 'f' };
function endGame() {
  arcStop(); clearInterval(gtick); const k = game.kind, r = Pet.gameDone(st, game.score, Date.now(), k); st = r.s; petDid('game');
  msg = (k === 'fish' ? 'Caught ' + game.n + ' fish for ' + game.score + ' points. ' : k === 'memory' ? 'Matched all pairs in ' + game.score + ' moves. ' : (k === 'catch' ? 'Caught ' : 'Popped ') + game.score + ' points. ') + (r.gain ? '+' + r.gain + ' coins' : gameLeft(k) > 0 ? 'No coins this time, try again!' : 'No paid plays left today, still fun!');
  const hi = Object.assign({}, st.hi), old = hi[k], better = game.score > 0 && (k === 'memory' ? !old || game.score < old : game.score > (old || 0)); if (better) { hi[k] = game.score; st.hi = hi; msg += ' New best!'; }
  game = null; save(); draw(); // the rank needs st.hi saved first
  if (better && Net.joined()) { queueSync(); const { rows } = lbRows(GB[k]), i = rows.findIndex(x => x.r.me); if (rows.length > 1) { msg += ' You are #' + (i + 1) + ' of ' + rows.length + ' among friends.'; draw(); } }
}
function startGame(k) {
  if (game || !GNAME[k]) return; clearInterval(gtick);
  const tick = (ms, f) => { gtick = setInterval(() => { if (Date.now() >= game.end) endGame(); else { f(); draw(); } }, ms); };
  if (k === 'pop' || k === 'catch' || k === 'fish') { arcStart(k); return; }
  game = { kind: k, score: 0, cards: shuffle(MEM.concat(MEM)), open: [], done: [] };
  draw();
}
const gameView = () => {
  const secs = Math.max(0, Math.ceil((game.end - Date.now()) / 1000));
  if (game.cv) return `<div class="arcwrap"><canvas id="gc" width="120" height="160" aria-label="${GNAME[game.kind]} game"></canvas></div><button class="link" data-a="gquit">Stop without paying out</button>`;
  if (game.kind === 'pop') return `<p class="say">${secs}s · ${game.score} popped</p><div class="pop">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<button class="cell${game.cell === i ? ' on' : ''}" data-hit="${i}" aria-label="${game.cell === i ? 'Bubble' : 'Empty'}"></button>`).join('')}</div>`;
  if (game.kind === 'catch') return `<p class="say">${secs}s · ${game.score} caught. Tap the treats before they land.</p><div class="pop catch">${game.f.map((v, i) => `<button class="cell${v ? ' on' : ''}" data-ct="${i}" aria-label="${v ? 'Treat' : 'Empty'}">${v ? ic('feed') : ''}</button>`).join('')}</div>`;
  return `<p class="say" id="mv">${game.score} move${game.score === 1 ? "" : "s"}. Find the matching pairs.</p><div class="pop mem">${game.cards.map((c, i) => { const up = game.open.indexOf(i) >= 0 || game.done.indexOf(i) >= 0; return `<button class="cell${up ? ' on' : ''}" data-mc="${i}" aria-label="${up ? c : 'Card'}">${up ? ic(c) : ''}</button>`; }).join('')}</div><button class="link" data-a="gquit">Stop without paying out</button>`;
};
const playView = () => {
  const left = st.focus ? Math.max(0, Math.ceil((st.focus.end - Date.now()) / 60000)) : 0;
  let h = `<h1>Play</h1>${questBar()}${seg('p', [['games', 'Games'], ['book', 'Book'], ['set', 'Settings']])}<p class="say bub" aria-live="polite">${msg || (ui.p === 'games' ? 'Games and focus time earn coins.' : ui.p === 'book' ? 'Everything you have collected so far.' : 'Make it comfortable.')}</p>`;
  if (ui.p === 'games') {
    h += focusBox();
    h += `<h2 class="grp">${game ? GNAME[game.kind] : 'Mini-games'}</h2>` + (game ? gameView() : `<div class="rows">${Object.keys(GNAME).map(k => `<button class="rw" data-g="${k}">${ic(GIC[k])}<span><b>${GNAME[k]}</b><small>${gameLeft(k)} paid ${gameLeft(k) === 1 ? 'play' : 'plays'} left today${(st.hi || {})[k] ? ' · best ' + st.hi[k] + (k === 'memory' ? ' moves' : '') : ''}${topFriend(k)}</small></span><span class="go">&gt;</span></button>`).join('')}</div>`);
    return h + trickBox();
  }
  if (ui.p === 'book') return h + stickerBox() + museumBox() + lettersList() + journalBox() + moodBox();
  h += `<h2 class="grp">Your name</h2><label class="nm">Shown to friends next to ${esc(st.name)}<input id="own" placeholder="Your name" maxlength="12" value="${esc(st.owner || '')}" autocomplete="off"></label><h2 class="grp">Comfort</h2><div class="chips"><button class="chip${prefs.sound ? ' sel' : ''}" data-pref="sound">Sound ${prefs.sound ? 'on' : 'off'}</button><button class="chip${prefs.buzz ? ' sel' : ''}" data-pref="buzz">Vibration ${prefs.buzz ? 'on' : 'off'}</button><button class="chip${prefs.big ? ' sel' : ''}" data-pref="big">Bigger text ${prefs.big ? 'on' : 'off'}</button><button class="chip${prefs.calm ? ' sel' : ''}" data-pref="calm">Calm motion ${prefs.calm ? 'on' : 'off'}</button><button class="chip${prefs.low ? ' sel' : ''}" data-pref="low">Low power ${prefs.low ? 'on' : 'off'}</button></div><h2 class="grp">Ambience</h2><div class="chips">${[['', 'None'], ['rain', 'Rain'], ['fire', 'Fireside'], ['night', 'Crickets'], ['tune', 'Lullaby']].map(([k, l]) => `<button class="chip${prefs.amb === k ? ' sel' : ''}" data-amb="${k}">${l}</button>`).join('')}</div>`;
  h += petsBox();
  h += `<h2 class="grp">Help</h2><div class="chips"><button class="chip" data-tour="replay">How to play</button><button class="chip" data-news="open">What's new</button></div>`;
  return h + `<h2 class="grp">Hardcore mode</h2><div class="chips"><button class="chip${st.hardcore ? ' sel' : ''}" data-hc="${st.hardcore ? 0 : 1}">${st.hardcore ? 'On, tap to turn off' : 'Off, tap to turn on'}</button></div><p class="say" style="text-align:left">Stats can fall all the way to 0 instead of stopping at 10. ${esc(st.name)} still never dies.</p>`;
};
const topFriend = k => { if (!friends.length) return ''; const { B, rows } = lbRows(GB[k]), t = rows[0]; return t.v > 0 && !t.r.me ? ' · ' + esc(t.r.nick) + ' leads, ' + B[3](t.r.bd).replace('best ', '') : ''; };
const GIC = { pop: 'play', catch: 'feed', memory: 'star', fish: 'minnow' };
// Seasonal items only appear in the shop in their window (month, day to month, day); once owned they stay.

// Memory cards update in place. Redrawing the whole page on every flip (all icons, all cards) is what made it stutter.
function memPaint() {
  const cs = document.querySelectorAll('[data-mc]'); if (!game || !game.cards || cs.length !== game.cards.length) return false;
  cs.forEach((b, i) => { const up = game.open.indexOf(i) >= 0 || game.done.indexOf(i) >= 0, was = b.classList.contains('on'); if (up === was) return; b.classList.toggle('on', up); b.innerHTML = up ? ic(game.cards[i]) : ''; b.setAttribute('aria-label', up ? game.cards[i] : 'Card'); });
  const m = document.getElementById('mv'); if (m) m.textContent = game.score + ' move' + (game.score === 1 ? '' : 's') + '. Find the matching pairs.'; lastHtml = $.innerHTML; return true;
}
