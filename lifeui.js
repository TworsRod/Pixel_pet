// Screens for the garden, cooking, tricks, fishing, museum, stories, letters, birthdays and the daily question.
Object.assign(IC, {
  sprout: ['........', '...gg...', '..gggg.g', '.g.gg.gg', '...gg...', '...gg...', '..nnnn..', '.nnnnnn.'],
  bloom: ['..pp.pp.', '.pyppypp', '..pppp..', '...gg...', '.g.gg.g.', '..gggg..', '...gg...', '.nnnnnn.'],
  minnow: ['........', '........', '.bbbb..b', 'bbwbbbbb', 'bbbbbbb.', '.bbbb..b', '........', '........'],
  goldfish: ['........', '........', '.oooo..o', 'oowooooo', 'ooooooo.', '.oooo..o', '........', '........'],
  boot: ['..kk....', '..kk....', '..kk....', '..kkk...', '..kkkk..', '.kkkkkk.', 'kkkkkkk.', 'nnnnnnn.'],
  starfish: ['...oo...', '...oo...', 'oooooooo', '.oooooo.', '..oooo..', '.oo..oo.', 'oo....oo', '........'],
  crab: ['r......r', 'rr....rr', '.r.rr.r.', '..rrrr..', '.rwrrwr.', '..rrrr..', '.r.rr.r.', 'r......r'],
  gem: ['........', '..cccc..', '.cwcccc.', 'cwcccccc', '.cccccc.', '..cccc..', '...cc...', '........'],
  bottle: ['...nn...', '...cc...', '..cccc..', '..cwcc..', '..cccc..', '..cccc..', '..cccc..', '...cc...'],
  anchor: ['...dd...', '..d..d..', '...dd...', '.dddddd.', '...dd...', 'd..dd..d', '.d.dd.d.', '..dddd..'],
  fossil: ['..nnnn..', '.n....n.', 'n..nn..n', 'n.n..n.n', 'n.n.nn.n', 'n..nn..n', '.n....n.', '..nnnn..'],
  coin: ['..yyyy..', '.yywwyy.', 'yywyyyyy', 'yywyyyyy', 'yyyyyyyy', 'yyyyyyyy', '.yyyyyy.', '..yyyy..'],
  shell: IC.shell
});
const ICOL = { daisy: '#fff', tulip: '#f59ab8', berry: '#a24b7a', carrot: '#ff9a4d', herb: '#6fbf73', mushroom: '#c98a5a', honey: '#ffc94d', nut: '#9a6a3c', fish: '#5aa9e6', seaweed: '#3f9a6a' };
let selSeed = '', cookSel = [], showT = '', ftimer = 0, letterOpen = -1;
const ingChip = (id, n, attr, sel) => `<button class="chip${sel ? ' sel' : ''}" ${attr}><i class="dot" style="background:${ICOL[id]}"></i>${Life.ING[id]} ×${n}</button>`;
const left = ms => { const m = Math.max(1, Math.ceil(ms / 6e4)); return m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60) + ' min' : m + ' min'; };
const eff = e => Object.keys(e).map(k => k + ' +' + e[k]).join(', ');

function gardenView() {
  st = Life.init(st); const now = Date.now(), n = Life.plots(Pet.LVL(st.xp)), g = st.garden || [], seeds = Object.keys(st.seeds || {}).filter(k => st.seeds[k] > 0), pan = Object.keys(st.pantry || {}).filter(k => st.pantry[k] > 0);
  let h = `<h1>Explore</h1>${questBar()}${seg('x', [['out', 'Outings'], ['gar', 'Garden']])}`;
  if (ui.x === 'out') return h + `<p class="say bub" aria-live="polite">${msg || 'Where to today?'}</p>` + advBox() + storyBox() + cardBox();
  h += `<p class="say bub" aria-live="polite">${msg || 'Plant a seed, come back later, harvest. Nothing ever wilts.'}</p><h2 class="grp">Seeds</h2>`;
  h += seeds.length ? `<div class="chips">${seeds.map(k => ingChip(k, st.seeds[k], `data-seed="${k}"`, selSeed === k)).join('')}</div><p class="say">${selSeed ? 'Now tap an empty plot.' : 'Tap a seed, then an empty plot. Adventures bring more seeds.'}</p>` : '<p class="say">No seeds right now. Adventures bring them home.</p>';
  h += `<div class="plots">${Array.from({ length: n }, (_, i) => { const p = g[i];
    if (!p) return `<button class="plot" data-plot="${i}"><span class="bigic">${ic('sprout')}</span><b>Empty</b><small>plot ${i + 1}</small></button>`;
    const r = Life.ready(p, now); return `<button class="plot${r ? ' ripe' : ''}" data-plot="${i}"><span class="bigic">${ic(r ? 'bloom' : 'sprout')}</span><b>${Life.ING[p.seed]}</b><small>${r ? 'Ready, tap to harvest' : 'Ready in ' + left(p.t + Life.SEEDS[p.seed] * 36e5 - now)}</small></button>`; }).join('')}</div>`;
  if (n < 4) h += `<p class="say">More plots unlock at level ${n < 3 ? 5 : 10}.</p>`;
  h += `<h2 class="grp">Pantry and cooking</h2>` + (pan.length ? `<div class="chips">${pan.map(k => ingChip(k, st.pantry[k], `data-ing="${k}"`, cookSel.indexOf(k) >= 0)).join('')}</div>` : '<p class="say">Harvest crops or find ingredients on adventures.</p>');
  if (cookSel.length === 2) h += `<button class="big small" data-a="cook">Cook ${Life.ING[cookSel[0]]} + ${Life.ING[cookSel[1]]}</button>`; else if (pan.length) h += '<p class="say">Pick two ingredients to cook a dish for ' + esc(st.name) + '. Try the same one twice too.</p>';
  const rs = st.recipes || [];
  h += `<h2 class="grp">Recipe book · ${rs.length} of ${Object.keys(Life.R).length}</h2><ul class="jr rb">${Object.keys(Life.R).map(k => rs.indexOf(k) >= 0 ? `<li><b>${Life.R[k][0]}</b> ${Life.ING[k.split('+')[0]]} + ${Life.ING[k.split('+')[1]]} · ${eff(Life.R[k][1])}</li>` : `<li class="dim"><b>???</b> ${Life.ING[k.split('+')[0]]} + ?</li>`).join('')}</ul>`;
  return h;
}
const storyBox = () => {
  const now = Date.now(); if (!st.story) return `<h2 class="grp">Story adventure</h2><div class="chips">${Life.STORIES.map(s => `<button class="chip" data-story="${s.id}">${esc(s.title)}${(st.stories || []).indexOf(s.id) >= 0 ? ' · done' : ''}</button>`).join('')}</div><p class="say">Three short steps, one every 8 hours, with a choice each time.</p>`;
  const S = Life.story(st.story.id), step = Life.storyNow(st, now), nm = esc(st.name);
  if (!step) return `<h2 class="grp">${esc(S.title)}</h2><p class="say">Next step in ${left(st.story.ready - now)}. ${nm} is still thinking about it.</p>`;
  return `<h2 class="grp">${esc(S.title)} · step ${st.story.step + 1} of 3</h2><p class="say story">${esc(step.t.replace(/\{n\}/g, st.name))}</p><div class="chips"><button class="chip" data-choose="a">${esc(step.a)}</button><button class="chip" data-choose="b">${esc(step.b)}</button></div>`;
};
const trickBox = () => {
  const all = Object.keys(Life.TRICKS), learned = st.tricks || [], pr = st.prac && st.prac.day === Pet.dayKey(Date.now()) ? st.prac.n : 0;
  if (!learned.length && !st.freeTrick) return `<h2 class="grp">Tricks</h2><p class="say">${esc(st.name)} can learn one trick for free. Pick the first one. The others take one swipe lesson a day for about a week.</p><div class="chips">${all.map(k => `<button class="chip" data-free="${k}">${Life.TRICKS[k]}</button>`).join('')}</div>`;
  return `<h2 class="grp">Tricks</h2>` + (learned.length ? `<div class="chips">${learned.map(k => `<button class="chip sel" data-show="${k}">Show ${Life.TRICKS[k].toLowerCase()}</button>`).join('')}</div>` : '') +
    (all.length > learned.length ? `<div class="chips">${all.filter(k => learned.indexOf(k) < 0).map(k => `<button class="chip" data-a="trainstart" data-id="${k}">${Life.TRICKS[k]} · ${(st.trick || {})[k] || 0}/${Life.NEED}</button>`).join('')}</div><p class="say">${pr ? 'Lesson done for today, come back tomorrow.' : 'Pick a trick to start today\'s swipe lesson.'} Friends can watch the tricks ${esc(st.name)} knows.</p>` : '');
};
const TMSG = { wave: ' waves hello', spin: ' does a spin', sing: ' sings la la la', roll: ' rolls over', bow: ' takes a bow', sit: ' sits like a good pet', beg: ' sits up and begs', jump: ' jumps for joy', flip: ' does a backflip', dance: ' dances', dead: ' plays dead', wiggle: ' wiggles all over', zoom: ' zooms around', peek: ' plays peekaboo', kiss: ' blows you a kiss' };
const letterBox = () => st.unread && (st.letters || []).length ? `<div class="daily"><h2 class="grp">A letter from ${esc(st.name)}</h2><p class="letter">${esc(st.letters[st.letters.length - 1].x)}</p><button class="link" data-a="lkeep">Keep it</button></div>` : '';
const lettersList = () => (st.letters || []).length ? `<h2 class="grp">Letters</h2>${(st.letters || []).slice().reverse().slice(0, 4).map((l, i) => `<details${letterOpen === i ? ' open' : ''}><summary>Week of ${new Date(l.t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</summary><p class="letter">${esc(l.x)}</p></details>`).join('')}` : '';
const bdayBox = () => { const b = Life.bday(st, Date.now()); return b ? `<div class="daily"><h2 class="grp">${esc(st.name)} is ${b.label} old today</h2>${st.bday === b.key ? '<p class="say">Party time! Friends can send a cake.</p>' : '<button class="big small" data-a="bday">Throw a birthday party</button>'}</div>` : ''; };
const qaBox = () => {
  const now = Date.now(), q = Life.qToday(now), d = Pet.dayKey(now), mine = st.qa && st.qa.d === d ? st.qa.a : -1, theirs = friends.filter(f => f.pet.qa && f.pet.qa.d === d);
  return `<h2 class="grp">Question of the day</h2><p class="say">${esc(q[0])}</p><div class="chips">${q[1].map((o, i) => `<button class="chip${mine === i ? ' sel' : ''}" data-qa="${i}">${esc(o)}</button>`).join('')}</div>` + (mine < 0 ? '<p class="say">Pick one to see what friends said.</p>' : theirs.length ? `<ul class="jr">${theirs.map(f => `<li><b>${esc(f.nick)}</b> ${esc(q[1][f.pet.qa.a])}${f.pet.qa.a === mine ? ' (same!)' : ''}</li>`).join('')}</ul>` : '<p class="say">Nobody else has answered yet.</p>');
};
const museumBox = () => { const m = st.museum || {}, ids = Object.keys(Life.CATCH), n = ids.filter(k => m[k]).length; return `<h2 class="grp">Museum shelf · ${n} of ${ids.length}</h2><div class="stks">${ids.map(k => `<div class="sk${m[k] ? ' on' : ''}" title="${Life.CATCH[k][0]}">${ic(k)}<span>${Life.CATCH[k][0]}${m[k] > 1 ? ' ×' + m[k] : ''}</span></div>`).join('')}</div>`; };

// Fishing: five casts, tap when it bites.
function fishNext() {
  clearTimeout(ftimer); if (!game || game.kind !== 'fish') return; if (game.casts >= 5) { endGame(); return; }
  game.casts++; game.phase = 'wait'; draw();
  ftimer = setTimeout(() => { if (!game) return; game.phase = 'bite'; Sfx.play('pop'); draw(); ftimer = setTimeout(() => { if (!game) return; game.last = 'It got away...'; game.phase = 'idle'; draw(); ftimer = setTimeout(fishNext, 1000); }, 1100); }, 1200 + Math.random() * 2200);
}
const fishView = () => `<p class="say" aria-live="polite">${game.casts === 0 ? '' : 'Cast ' + game.casts + ' of 5. '}${game.phase === 'bite' ? 'It bites!' : game.phase === 'wait' ? 'Waiting for a bite...' : esc(game.last || '')}</p><button class="big fishbtn${game.phase === 'bite' ? ' bite' : ''}" data-fish="1">${game.phase === 'bite' ? 'Reel in!' : 'Wait for it...'}</button><p class="say">${game.score} caught</p>`;

// Everything tappable on these screens. Returns true when it handled the tap.
function lifeClick(d) {
  if (d.seed) { selSeed = selSeed === d.seed ? '' : d.seed; draw(); return true; }
  if (d.plot !== undefined) {
    const i = +d.plot, p = (st.garden || [])[i], now = Date.now();
    if (p) { const r = Life.harvest(st, i, now, Math.random); if (r.ok) { st = r.s; msg = 'Harvested ' + r.n + ' ' + Life.ING[r.seed].toLowerCase() + '!'; jot('Harvested ' + Life.ING[r.seed].toLowerCase()); Sfx.play('ok'); save(); } else msg = 'Not ready yet, ' + left(p.t + Life.SEEDS[p.seed] * 36e5 - now) + ' to go'; }
    else if (selSeed) { const r = Life.plant(st, i, selSeed, now, Pet.LVL(st.xp)); if (r.ok) { st = r.s; msg = 'Planted ' + Life.ING[selSeed].toLowerCase() + '. See you in ' + Life.SEEDS[selSeed] + ' hours.'; if (!(st.seeds[selSeed] > 0)) selSeed = ''; Sfx.play('ok'); save(); } }
    else msg = 'Pick a seed first'; draw(); return true;
  }
  if (d.ing) { const i = cookSel.indexOf(d.ing); if (i >= 0) cookSel.splice(i, 1); else if (cookSel.length < 2) cookSel.push(d.ing); else cookSel = [d.ing]; draw(); return true; }
  if (d.a === 'cook') { const r = Life.cook(st, cookSel[0], cookSel[1], Date.now()); msg = r.msg; if (r.ok) { st = r.s; jot('Cooked ' + r.dish.toLowerCase()); Sfx.play('fanfare'); cookSel = []; save(); queueSync(); } else Sfx.play('err'); draw(); return true; }
  if (d.story) { const r = Life.startStory(st, d.story, Date.now()); if (r.ok) { st = r.s; jot('Started a story: ' + Life.story(d.story).title); save(); } else msg = r.msg || ''; draw(); return true; }
  if (d.choose) { const r = Life.choose(st, d.choose, Date.now()); if (r.ok) { st = r.s; msg = r.out.replace(/\{n\}/g, st.name) + (r.done ? ' ' + r.end.replace(/\{n\}/g, st.name) + ' +' + r.reward.c + ' coins' : ' Next step in 8 hours.'); if (r.done) { jot('Finished a story'); Sfx.play('fanfare'); } save(); queueSync(); } draw(); return true; }
  if (d.free) { const r = Life.freeTrick(st, d.free); if (r.ok) { st = r.s; msg = r.msg; Sfx.play('fanfare'); jot('Learned ' + Life.TRICKS[d.free].toLowerCase()); save(); queueSync(); } draw(); return true; }
  if (d.prac) { const r = Life.practice(st, d.prac, Date.now()); msg = r.msg; if (r.ok) { st = r.s; Sfx.play(r.learned ? 'fanfare' : 'ok'); if (r.learned) jot('Learned ' + Life.TRICKS[d.prac].toLowerCase()); save(); queueSync(); } else Sfx.play('err'); draw(); return true; }
  if (d.show) { showT = d.show; msg = st.name + TMSG[d.show]; Sfx.play('ok'); draw(); return true; }
  if (d.watch) { const f = friends.find(x => x.id === visit); if (f) { showT = d.watch; msg = f.pet.name + TMSG[d.watch]; draw(); } return true; }
  if (d.a === 'lkeep') { delete st.unread; save(); draw(); return true; }
  if (d.a === 'bday') { const r = Life.claimBday(st, Date.now()); if (r.ok) { st = r.s; msg = 'Happy birthday, ' + st.name + '! +30 coins and a free lucky roll'; jot('Had a ' + r.b.label + ' birthday party'); Sfx.play('fanfare'); save(); } draw(); return true; }
  if (d.qa !== undefined) { const r = Life.answer(st, +d.qa, Date.now()); if (r.ok) { st = r.s; if (r.first) msg = '+3 coins'; save(); queueSync(); } draw(); return true; }
  if (d.fish) { if (!game || game.kind !== 'fish') return true; clearTimeout(ftimer);
    if (game.phase === 'bite') { const id = Life.reel(Math.random), r = Life.shelve(st, id, gameLeft('fish') > 0); st = r.s; game.score++; game.phase = 'idle'; game.last = 'You caught a ' + Life.CATCH[id][0].toLowerCase() + '!' + (r.first ? ' New for the museum, +5 coins' : gameLeft('fish') > 0 ? ' +1 coin' : ''); Sfx.play('fanfare'); save(); draw(); ftimer = setTimeout(fishNext, 1200); }
    else if (game.phase === 'wait') { game.phase = 'idle'; game.last = 'Too early, the fish got scared.'; Sfx.play('err'); draw(); ftimer = setTimeout(fishNext, 1000); }
    return true; }
  return false;
}
