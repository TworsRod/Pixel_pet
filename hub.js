// Stage 7: private notes between friends, friends' daily mood, and up to three pets (Settings > Adopt another pet).
// Pets: the active pet's own fields live on st; the other pets' own fields sit in st.others. Coins, items, room, garden, level (xp) and everything else are shared.
const NMOOD = { great: 'feeling great', good: 'feeling good', okay: 'feeling okay', low: 'having a low day', rough: 'having a rough day' };
const todayMoodPub = () => { const d = Pet.dayKey(Date.now()), m = (st.moods || {})[d]; return m ? d + ':' + m : ''; };
const cleanMd = v => /^[\d-]{6,12}:(great|good|okay|low|rough)$/.test(v || '') ? v : '';
const moodOf = p => { const v = cleanMd(p.md); return v && v.split(':')[0] === Pet.dayKey(Date.now()) ? v.split(':')[1] : ''; };
const moodDot = p => { const m = moodOf(p); return m ? `<i class="dot" style="background:${MCOL[m]}" title="${NMOOD[m]}"></i>` : ''; };

// ---- notes
let notes = [];
const NSEEN = 'pixelpet.notesSeen';
const seenNotes = () => { try { return JSON.parse(localStorage.getItem(NSEEN)) || []; } catch (e) { return []; } };
function notesIn(list) {
  notes = (Array.isArray(list) ? list : []).filter(n => n && /^[a-z0-9]{4,12}$/i.test(n.id)).map(n => ({ id: n.id, fid: String(n.fid || ''), from: String(n.from || 'A friend').slice(0, 12), t: +n.t || 0, text: String(n.text || '').slice(0, 140) })).sort((a, b) => b.t - a.t);
  const fresh = notes.filter(n => seenNotes().indexOf(n.id) < 0);
  if (fresh.length && ui.f !== 'notes') { Sfx.play('ping'); msg = esc(fresh[0].from) + ' left you a private note (Friends > Notes)'; }
}
const unreadNotes = () => ui.f === 'notes' ? 0 : notes.filter(n => seenNotes().indexOf(n.id) < 0).length;
const notesView = () => {
  try { localStorage.setItem(NSEEN, JSON.stringify(notes.map(n => n.id))); } catch (e) {}
  return `<p class="say">Private notes from friends. Only you can read these, and they vanish after 14 days. To write one, open a friend from the Street.</p>` + (notes.length ? notes.map(n => `<div class="panel" style="margin:0 3px 8px;padding:10px 12px;text-align:left"><b>${esc(n.from)}</b> <small>${ago(n.t)}</small><p class="letter" style="margin:6px 0">${esc(n.text)}</p><div class="chips">${friends.some(f => f.id === n.fid) ? `<button class="chip" data-visit="${esc(n.fid)}">Reply</button>` : ''}<button class="chip" data-ndel="${esc(n.id)}">Delete</button></div></div>`).join('') : '<p class="say">No notes right now.</p>');
};
const noteCompose = f => `<h2 class="grp">Private note</h2><label class="nm">Note for ${esc(f.nick)}<input id="nt" maxlength="140" autocomplete="off" placeholder="Up to 140 characters"></label><button class="big small" data-a="pnote" data-to="${esc(f.id)}">Send note</button><p class="say">Only ${esc(f.nick)} can read it. It disappears after 14 days.</p>`;

// ---- pets
const PETF = ['species', 'color', 'name', 'hatchedAt', 'createdAt', 't', 'hunger', 'fun', 'energy', 'clean', 'asleep', 'keepBaby', 'dye', 'finish', 'wear', 'buddy', 'care', 'quirk', 'tricks', 'trick', 'prac', 'freeTrick', 'hugAsk', 'sleepAt', 'form'];
const petSnap = s => Object.fromEntries(PETF.filter(k => s[k] !== undefined).map(k => [k, s[k]]));
const MAXPETS = 3;
let adopting = false;
const petNames = () => [st.name].concat((st.others || []).map(o => o.name));
function petSwitch(i) {
  const o = (st.others || [])[i]; if (!o || st.trip || (st.focus && st.focus.end > Date.now())) return false;
  const others = st.others.slice(); others[i] = petSnap(st); const s = Object.assign({}, st); PETF.forEach(k => delete s[k]);
  st = Object.assign(s, o, { others, t: Date.now() }); migrate(); return true;
}
function petAdopt(species, color, name) { // the current pet moves to the shelf, the new egg becomes the active pet
  const fresh = Pet.fresh(species, color, name, Date.now()), others = (st.others || []).concat([petSnap(st)]), s = Object.assign({}, st); PETF.forEach(k => delete s[k]);
  st = Object.assign(s, fresh, { others, tricks: [], trick: {}, care: { feed: 0, play: 0, wash: 0, sleep: 0 } }); delete st.wear; delete st.dye; delete st.finish; delete st.buddy; delete st.freeTrick; delete st.prac;
}
const petsBox = () => {
  const n = petNames().length, busyNow = st.trip || (st.focus && st.focus.end > Date.now());
  return `<h2 class="grp">Your pets · ${n} of ${MAXPETS}</h2><p class="say" style="text-align:left">Pets share your coins, things, room and level. Each keeps its own needs, tricks and outfit. Only the pet you are with gets hungry.</p>`
    + ((st.others || []).length ? `<div class="chips">${(st.others || []).map((o, i) => `<button class="chip" data-petsw="${i}"${busyNow ? ' disabled' : ''}>Switch to ${esc(o.name)}</button>`).join('')}</div>${busyNow ? '<p class="say">Finish the outing or focus time before switching.</p>' : ''}` : '')
    + (n < MAXPETS ? `<div class="chips"><button class="chip" data-a="adopt">Adopt another pet</button></div>` : '<p class="say">That is the most pets for now.</p>');
};
const petChips = () => (st.others || []).length ? `<div class="chips"><button class="chip sel" disabled>${esc(st.name)}</button>${(st.others || []).map((o, i) => `<button class="chip" data-petsw="${i}">${esc(o.name)}</button>`).join('')}</div>` : '';

function hubClick(d) {
  if (d.ndel) { notes = notes.filter(n => n.id !== d.ndel); draw(); Net.noteDel(d.ndel).catch(() => { net = 'Could not delete that note, try again'; }); return true; }
  if (d.a === 'pnote') { const el = document.getElementById('nt'), text = el ? el.value.trim() : ''; if (!text) { msg = 'Write something first'; draw(); return true; } Net.note(d.to, text.slice(0, 140)).then(() => { msg = 'Note sent'; Sfx.play('ok'); draw(); }).catch(e => { msg = esc(e.message); Sfx.play('err'); draw(); }); return true; }
  if (d.petsw !== undefined) { if (petSwitch(+d.petsw)) { msg = 'Hello again, ' + st.name + '!'; Sfx.play('ok'); save(); queueSync(); } else msg = 'Finish the outing or focus time first'; draw(); return true; }
  if (d.a === 'adopt') { if (petNames().length >= MAXPETS) return true; adopting = true; draft.name = ''; draw(); return true; }
  if (d.a === 'adoptcancel') { adopting = false; draw(); return true; }
  return false;
}
