// Stage 7: private notes between friends, friends' daily mood, and up to three pets (Home > All pets; extra slots are paid in coins).
// Pets: the active pet's own fields live on st; the other pets' own fields sit in st.others. Coins, items, room, garden, level (xp) and everything else are shared.
const NMOOD = { great: 'feeling great', good: 'feeling good', okay: 'feeling okay', low: 'having a low day', rough: 'having a rough day' };
const todayMoodPub = () => { const d = Pet.dayKey(Date.now()), m = (st.moods || {})[d]; return m ? d + ':' + m : ''; };
const cleanMd = v => /^[\d-]{6,12}:(great|good|okay|low|rough)$/.test(v || '') ? v : '';
const moodOf = p => { const v = cleanMd(p.md); return v && v.split(':')[0] === Pet.dayKey(Date.now()) ? v.split(':')[1] : ''; };
const moodDot = p => { const m = moodOf(p); return m ? `<i class="dot" style="background:${MCOL[m]}" title="${NMOOD[m]}"></i>` : ''; };

// ---- notes
let notes = [];
const NSEEN = 'pixelpet.notesSeen';
const toldNotes = new Set();
const seenNotes = () => { try { return JSON.parse(localStorage.getItem(NSEEN)) || []; } catch (e) { return []; } };
function notesIn(list) {
  notes = (Array.isArray(list) ? list : []).filter(n => n && /^[a-z0-9]{4,12}$/i.test(n.id)).map(n => ({ id: n.id, fid: String(n.fid || ''), from: String(n.from || 'A friend').slice(0, 12), t: +n.t || 0, text: String(n.text || '').slice(0, 140) })).sort((a, b) => b.t - a.t);
  const fresh = notes.filter(n => seenNotes().indexOf(n.id) < 0 && !toldNotes.has(n.id)); fresh.forEach(n => toldNotes.add(n.id));
  if (fresh.length && ui.f !== 'notes') { Sfx.play('ping'); msg = esc(fresh[0].from) + ' left you a private note (Friends > Notes)'; }
}
const unreadNotes = () => ui.f === 'notes' ? 0 : notes.filter(n => seenNotes().indexOf(n.id) < 0).length;
const notesView = () => {
  try { localStorage.setItem(NSEEN, JSON.stringify(notes.map(n => n.id))); } catch (e) {}
  return `<p class="say">Private notes from friends. Only you can read these, and they vanish after 14 days. To write one, open a friend from the Street.</p>` + (notes.length ? notes.map(n => `<div class="panel" style="margin:0 3px 8px;padding:10px 12px;text-align:left"><b>${esc(whoFrom(n.from))}</b> <small>${ago(n.t)}</small><p class="letter" style="margin:6px 0">${esc(n.text)}</p><div class="chips">${friends.some(f => f.id === n.fid) ? `<button class="chip" data-visit="${esc(n.fid)}">Reply</button>` : ''}<button class="chip" data-ndel="${esc(n.id)}">Delete</button></div></div>`).join('') : '<p class="say">No notes right now.</p>');
};
const noteCompose = f => `<h2 class="grp">Private note</h2><label class="nm">Note for ${esc(who(f))}<input id="nt" maxlength="140" autocomplete="off" placeholder="Up to 140 characters"></label><button class="big small" data-a="pnote" data-to="${esc(f.id)}">Send note</button><p class="say">Only ${esc(who(f))} can read it. It disappears after 14 days.</p>`;

// ---- pets
const PETF = ['species', 'color', 'name', 'hatchedAt', 'createdAt', 't', 'hunger', 'fun', 'energy', 'clean', 'asleep', 'keepBaby', 'dye', 'finish', 'wear', 'mark', 'buddy', 'care', 'quirk', 'tricks', 'trick', 'prac', 'freeTrick', 'hugAsk', 'sleepAt', 'form'];
const petSnap = s => Object.fromEntries(PETF.filter(k => s[k] !== undefined).map(k => [k, s[k]]));
let rs = 0, rsAt = 0; // reset steps: 0 none, 1 warned, 2 name typed check, 3 final countdown
const SLOTCOST = [600, 1200]; // coins for the 2nd and 3rd pet; three is the most
let adopting = false, petsOpen = false, letGo = 0; // createdAt of the pet waiting for the release confirm
const slotCost = () => SLOTCOST[(st.others || []).length];
const petKey = p => +(p.createdAt || p.hatchedAt);
const petBusy = () => !!(st.trip || (st.focus && st.focus.end > Date.now()));
// The current pet moves to the shelf and a new egg takes its place. Coins are only taken here, so cancelling is free.
function petAdopt(species, color, name) {
  const cost = slotCost(); if (!cost || (st.coins || 0) < cost || petBusy()) return false;
  const egg = Pet.fresh(species, color, name, Date.now()), others = (st.others || []).concat([petSnap(st)]), s = Object.assign({}, st); PETF.forEach(k => delete s[k]);
  st = Object.assign(s, egg, { others, coins: st.coins - cost, tricks: [], trick: {}, care: { feed: 0, play: 0, wash: 0, sleep: 0 } });
  lastProgAt = 0;
  return true;
}
function petSwitch(i) {
  const o = (st.others || [])[i]; if (!o || st.trip || (st.focus && st.focus.end > Date.now())) return false;
  const others = st.others.slice(); others[i] = petSnap(st); const s = Object.assign({}, st); PETF.forEach(k => delete s[k]);
  st = Object.assign(s, o, { others, t: Date.now() }); migrate(); lastProgAt = 0; return true;
}
const RSWAIT = 5000;
const petCard = (p, i) => { // i is the place in st.others, or -1 for the pet you are with
  const here = i < 0, days = Math.floor((Date.now() - p.hatchedAt) / 864e5), going = !here && petKey(p) === letGo;
  return `<div class="panel pcard"><div class="who"><div class="mini">${miniPet(p)}</div><span><b>${esc(p.name)}</b><small>${nm(p.species)} · ${Pet.stage(p, Date.now())} · ${days} day${days === 1 ? '' : 's'} old${p.asleep ? ' · asleep' : ''}</small></span></div>${bars(p)}`
    + (here ? '<p class="say">You are with this pet.</p>'
      : going ? `<p class="say">Release ${esc(p.name)}? Their outfit and tricks go for good. Your other pets and coins stay, and adopting again costs coins.</p><div class="chips"><button class="chip" data-a="relno">Keep ${esc(p.name)}</button><button class="chip" data-a="relyes">Yes, release ${esc(p.name)}</button></div>`
        : `<div class="chips"><button class="chip" data-petsw="${i}"${petBusy() ? ' disabled' : ''}>Switch to ${esc(p.name)}</button><button class="chip" data-a="rel" data-pet="${petKey(p)}">Release</button></div>`) + '</div>'; };
const petsView = () => {
  const cost = slotCost(), short = cost - (st.coins || 0), busy = petBusy();
  return `<div class="backrow"><button class="chip" data-a="petsback">&lt; Back</button><span>${(st.others || []).length + 1} of 3 pet slots</span></div><h1>Your pets</h1>${msg ? `<p class="say bub" aria-live="polite">${msg}</p>` : ''}`
    + petCard(st, -1) + (st.others || []).map(petCard).join('')
    + (cost ? `<p class="say">Adopt another pet for ${cost} coins. You have ${st.coins || 0}. Pets share your coins, things, room and level; only the pet you are with gets hungry.</p><button class="big" data-a="adopt"${short > 0 || busy ? ' disabled' : ''}>${short > 0 ? 'Need ' + short + ' more coins' : busy ? 'Finish the outing or focus time first' : 'Adopt for ' + cost + ' coins'}</button>` : '<p class="say">All three pet slots are full.</p>');
};
const petsBox = () => {
  const n = esc(st.name);
  const lost = `<p class="say" style="text-align:left">This erases ${n}${(st.others || []).length ? ', your other pets' : ''}, your level (${Pet.LVL(st.xp)}), ${st.coins || 0} coins, everything you own, your room, garden and badges, from this phone. It cannot be undone.${Net.enabled() ? ' Download a backup file first (Friends tab, Backup) if you might want it back.' : ''}</p>`;
  const cancel = '<button class="chip" data-a="rscancel">Keep my pet</button>';
  let h = `<h2 class="grp">Your pets · ${(st.others || []).length + 1} of 3</h2><div class="chips"><button class="chip" data-a="pets">See your pets</button></div><h2 class="grp">Start again</h2>`;
  if (rs === 0) h += '<p class="say" style="text-align:left">Want a fresh pet? You can reset and pick a new egg.</p><div class="chips"><button class="chip" data-a="rs1">Reset my pet</button></div>';
  else if (rs === 1) h += `<p class="say" style="text-align:left"><b>Step 1 of 3.</b> Are you sure you want to reset ${n}?</p>${lost}<div class="chips">${cancel}<button class="chip" data-a="rs2">Yes, carry on</button></div>`;
  else if (rs === 2) h += `<p class="say" style="text-align:left"><b>Step 2 of 3.</b> Type ${n} below to show it is really you.</p><label class="nm"><input id="rn" maxlength="12" autocomplete="off" autocapitalize="off" placeholder="${n}"></label><div class="chips">${cancel}<button class="chip" data-a="rs3">Next</button></div>`;
  else { const left = Math.max(0, Math.ceil((rsAt + RSWAIT - Date.now()) / 1000)); h += `<p class="say" style="text-align:left"><b>Step 3 of 3.</b> Last chance. Everything on this phone will be erased.</p><div class="chips">${cancel}<button class="chip" data-a="rsgo"${left ? ' disabled' : ''}>${left ? 'Wait ' + left + 's' : 'Erase everything'}</button></div>`; }
  return h;
};
const petChips = () => (st.others || []).length ? `<div class="chips"><button class="chip sel" disabled>${esc(st.name)}</button>${(st.others || []).map((o, i) => `<button class="chip" data-petsw="${i}">${esc(o.name)}</button>`).join('')}<button class="chip" data-a="pets">All pets</button></div>` : '';

// File backup: the save as a .json download, and a validated restore that asks before replacing anything.
const bkOk = j => j && typeof j === 'object' && typeof j.species === 'string' && (+j.hatchedAt > 0 || (j.others || []).length > 0) && typeof j.name === 'string';
document.addEventListener('change', e => { const f = e.target.id === 'bkf' && e.target.files[0]; if (!f) return; e.target.value = '';
  if (f.size > 2e6) { msg = 'That file is too big to be a backup'; return draw(); }
  const r = new FileReader(); r.onload = () => { let j; try { j = JSON.parse(r.result); } catch (x) {} if (!bkOk(j)) { msg = 'That does not look like a Pixel Pet backup'; return draw(); }
    if (!confirm('Replace the pet on this phone with ' + String(j.name).slice(0, 12) + ' from the file?')) return;
    st = j; migrate(); save(); queueSync(); tab = 'pet'; msg = 'Backup restored. Welcome back, ' + esc(st.name) + '!'; draw(); }; r.readAsText(f); });
function hubClick(d) {
  if (d.a === 'gsign') { tab = 'friends'; draw(); return true; }
  if (d.a === 'sendcode') { const em = (document.getElementById('em') || {}).value || ''; net = 'Sending...'; draw(); Net.sendCode(em.trim()).then(() => { codeFor = em.trim(); net = 'Check your email and type the code below.'; draw(); }).catch(e => { net = esc(e.message); draw(); }); return true; }
  if (d.a === 'verifycode') { net = 'Signing in...'; draw(); Net.login(codeFor, (document.getElementById('cd') || {}).value, st && st.hatchedAt ? st.name : '').then(signedIn).catch(e => { net = esc(e.message); draw(); }); return true; }
  if (d.a === 'find') { Net.find((document.getElementById('fq') || {}).value || '').then(j => { found = j.found.map(f => ({ id: String(f.id), nick: String(f.nick), pet: clean(f.pet) })); draw(); }).catch(e => { net = esc(e.message); draw(); }); return true; }
  if (d.a === 'follow') { const fl = lsj('pixelpet.follow', []); if (fl.indexOf(d.to) < 0 && fl.length < 30) fl.push(d.to); lss('pixelpet.follow', fl); sync(); draw(); return true; }
  if (d.a === 'blk' || d.a === 'rpt') { const f = friends.find(x => x.id === visit); if (!f) return true;
    if (d.a === 'rpt') { if (confirm('Report ' + who(f) + ' to the game owner?')) Net.report(f.id).then(() => { msg = 'Reported. Thank you.'; draw(); }).catch(e => { msg = esc(e.message); draw(); }); return true; }
    if (confirm('Block ' + who(f) + '? You will not see each other any more.')) Net.block(f.id).then(() => { const bl = lsj('pixelpet.blocked', {}); bl[f.id] = who(f); lss('pixelpet.blocked', bl); friends = friends.filter(x => x.id !== f.id); visit = null; draw(); }).catch(e => { msg = esc(e.message); draw(); }); return true; }
  if (d.a === 'unblk') { Net.unblock(d.to).then(() => { const bl = lsj('pixelpet.blocked', {}); delete bl[d.to]; lss('pixelpet.blocked', bl); draw(); sync(); }).catch(e => { net = esc(e.message); draw(); }); return true; }
  if (d.a === 'hideme') { lss('pixelpet.hide', !lsj('pixelpet.hide', false)); queueSync(); draw(); return true; }
  if (d.a === 'delacct') { if (confirm('Delete your online account? Other players will no longer see you and your saved copy is erased. Your pet stays on this phone.') && confirm('Really delete it? This cannot be undone.')) Net.erase().then(() => { friends = []; net = ''; msg = 'Your online account was deleted. Your pet stays on this phone.'; draw(); }).catch(e => { net = esc(e.message); draw(); }); return true; }
  if (d.a === 'reload') { location.reload(); return true; }
  if (d.a === 'bkdl') { prefs.bkAt = Date.now(); applyPrefs(); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(st)], { type: 'application/json' })); a.download = 'pixel-pet-' + Pet.dayKey(Date.now()) + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); msg = 'Backup saved to your downloads'; draw(); return true; }
  if (d.ndel) { notes = notes.filter(n => n.id !== d.ndel); draw(); Net.noteDel(d.ndel).catch(() => { net = 'Could not delete that note, try again'; }); return true; }
  if (d.a === 'pnote') { const el = document.getElementById('nt'), text = el ? el.value.trim() : ''; if (!text) { msg = 'Write something first'; draw(); return true; } Net.note(d.to, text.slice(0, 140)).then(() => { msg = 'Note sent'; Sfx.play('ok'); draw(); }).catch(e => { msg = esc(e.message); Sfx.play('err'); draw(); }); return true; }
  if (d.a === 'pets' || d.a === 'petsback') { petsOpen = d.a === 'pets'; letGo = 0; msg = ''; draw(); window.scrollTo(0, 0); return true; }
  if (d.a === 'adopt') { if (slotCost() && (st.coins || 0) >= slotCost() && !petBusy()) { adopting = true; draft = { species: 'corgi', color: COLORS[0] }; msg = ''; draw(); } return true; }
  if (d.a === 'adoptcancel') { adopting = false; draw(); return true; }
  if (d.a === 'rel' || d.a === 'relno') { letGo = d.a === 'rel' ? +d.pet : 0; draw(); return true; }
  if (d.a === 'relyes') { const o = (st.others || []).find(x => petKey(x) === letGo); letGo = 0; if (o) { st.others = st.others.filter(x => x !== o); lastProgAt = 0; msg = 'Goodbye, ' + esc(o.name) + '.'; save(); queueSync(); } draw(); return true; }
  if (d.petsw !== undefined) { letGo = 0; if (petSwitch(+d.petsw)) { msg = 'Hello again, ' + st.name + '!'; Sfx.play('ok'); save(); queueSync(); } else msg = 'Finish the outing or focus time first'; draw(); return true; }
  if (/^(rs1|rs2|rs3|rsgo|rscancel)$/.test(d.a)) { // reset steps, each only valid from the step before it
    if (d.a === 'rs1') rs = 1;
    else if (d.a === 'rs2' && rs === 1) rs = 2;
    else if (d.a === 'rs3' && rs === 2) { const v = (document.getElementById('rn') || {}).value || ''; if (v.trim().toLowerCase() !== String(st.name).toLowerCase()) { msg = 'That is not their name, try again'; Sfx.play('err'); draw(); return true; } rs = 3; rsAt = Date.now(); const tick = () => { if (rs === 3) { draw(); if (Date.now() < rsAt + RSWAIT) setTimeout(tick, 1000); } }; setTimeout(tick, 1000); }
    else if (d.a === 'rsgo' && rs === 3 && Date.now() - rsAt >= RSWAIT) { rs = 0; st = null; draft = { species: 'corgi', color: COLORS[0] }; try { localStorage.removeItem(KEY); localStorage.removeItem(KEY + '.bak'); } catch (e) {} lastSaved = ''; tab = 'pet'; msg = ''; draw(); return true; }
    else if (d.a === 'rscancel') rs = 0;
    else return true;
    draw(); return true;
  }
  return false;
}
