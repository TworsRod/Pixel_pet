// Pixel Pet backend. Lives inside the "Pixel Pet data" Google Sheet (Extensions > Apps Script).
// Run setup() once, then Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
// Works whether the script is bound to the Sheet or standalone (then it opens the Sheet by its id).
const SHEET_ID = '1xh41kORlZLEBsBTMlB-pn6TvndHCsO7baibH845p_7s';
const SS = () => SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById(SHEET_ID);
const ITEM_RE = /^item:(wear|room)\.[a-z]+\.[a-z0-9]+$/; // a bought cosmetic, e.g. item:wear.hat.crown
const NOTE_RE = /^note:[0-5]$/; // a preset friendly note, text lives in the app
const SWAP_RE = /^swap(ok)?:(wear|room)\.[a-z]+\.[a-z0-9]+:(wear|room)\.[a-z]+\.[a-z0-9]+$/; // swap offer / accepted, e.g. swap:wear.hat.crown:room.left.sofa
const PLACES = { garden: 'garden', beach: 'beach', forest: 'forest' };
const GIFT_TEXT = { play: ' came over to play', hug: ' sent you a hug', wave: ' waved at you', snack: ' left you a snack', coins: ' sent you 10 coins', cheer: ' cheered your pet on', cake: ' sent you a slice of birthday cake' };
const TABS = { Players: ['id', 'nick', 'key_hash', 'joined_at', 'pet_json', 'updated_at', 'last_push', 'tz', 'trip_pushed', 'gsub', 'hidden', 'recovery', 'owner'], Blocks: ['id', 'blocked'], Reports: ['time', 'from_id', 'target_id'], Progress: ['id', 'updated_at', 'data_json'], Gifts: ['time', 'from_id', 'to_id', 'kind', 'seen'], Config: ['key', 'value'], Notes: ['id', 'time', 'from_id', 'to_id', 'text'] };
// Anything a player typed goes through this before it reaches the Sheet, so it is stored as plain text.
const cell = s => /^[=+\-@']/.test(s) ? "'" + s : s;
const NOTE_DAYS = 14; // private notes vanish after this many days
const noteSheet = ss => { let n = ss.getSheetByName('Notes'); if (!n) { n = ss.insertSheet('Notes'); n.appendRow(TABS.Notes); } return n; };
// Open mode (everyone who signs in with an emailed code can see each other) switches on when the Script property OPEN is set to 1.
const PROP = k => PropertiesService.getScriptProperties().getProperty(k) || '';
const isOpen = () => PROP('OPEN') === '1';
const OPEN_LIST = 60; // the street shows the 60 most recently active players, plus anyone you followed
// Email sign-in: the script mails a 6-digit code from the owner's Gmail and checks it itself. Only hashes are kept, never the address.
const MAIL_PER_DAY = 90, MAIL_PER_HOUR = 3, CODE_TRIES = 5; // Gmail allows about 100 mails a day for a free account
const mailKey = e => hash(PROP('SECRET') + ':mail:' + e);
function sendCode(email) {
  email = String(email || '').trim().toLowerCase();
  if (!/^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(email) || email.length > 120) throw new Error('That email does not look right');
  const cache = CacheService.getScriptCache(), k = mailKey(email), n = +cache.get('n:' + k) || 0, day = new Date().toISOString().slice(0, 10), props = PropertiesService.getScriptProperties();
  if (n >= MAIL_PER_HOUR) throw new Error('Too many codes for that email, try again in an hour');
  const sent = props.getProperty('MAIL_DAY') === day ? +props.getProperty('MAIL_N') : 0;
  if (sent >= MAIL_PER_DAY) throw new Error('Too many sign-ins today, try again tomorrow');
  const code = String(parseInt(Utilities.getUuid().replace(/\D/g, '').slice(0, 9) || '0', 10) % 1e6).padStart(6, '0');
  cache.put('c:' + k, hash(code + k), 600); cache.put('t:' + k, '0', 600); cache.put('n:' + k, String(n + 1), 3600);
  props.setProperties({ MAIL_DAY: day, MAIL_N: String(sent + 1) });
  MailApp.sendEmail(email, 'Your Pixel Pet code', 'Your Pixel Pet sign-in code is ' + code + '. It works for 10 minutes. If you did not ask for it, ignore this email.');
}
// Check the emailed code and return a private, stable id for that email (a hash).
function gsubOf(email, code) {
  email = String(email || '').trim().toLowerCase(); const cache = CacheService.getScriptCache(), k = mailKey(email), tries = +cache.get('t:' + k);
  if (!cache.get('c:' + k) || tries >= CODE_TRIES) throw new Error('That code has expired, send a new one');
  cache.put('t:' + k, String(tries + 1), 600);
  if (cache.get('c:' + k) !== hash(String(code || '').trim() + k)) throw new Error("That code didn't work. Check the latest email, or send a new one.");
  cache.remove('c:' + k);
  return k;
}
const keyFor = g => hash('key:' + PROP('SECRET') + g).slice(0, 24); // the same email always gets the same key, on any phone
const cleanNick = (n, ss) => { const s = String(n || '').replace(/[^A-Za-z0-9 _-]/g, '').trim().slice(0, 12); if (!s) return ''; const bad = (ss.getSheetByName('Config').getDataRange().getValues().filter(x => x[0] === 'blocked').map(x => String(x[1]).toLowerCase().trim()).filter(Boolean)); return bad.some(w => s.toLowerCase().indexOf(w) >= 0) ? '' : s; };
// Who a player can see. Group mode: everyone in the group. Open mode: the most recently active, plus followed players, minus hidden and blocked.
function blockedWith(ss, id) { const B = ss.getSheetByName('Blocks'); if (!B) return {}; const o = {}; B.getDataRange().getValues().forEach((x, n) => { if (n > 0 && x[0] === id) o[x[1]] = 1; else if (n > 0 && x[1] === id) o[x[0]] = 1; }); return o; }
function street(ss, rows, r) {
  const live = rows.slice(1).filter(x => x[0] !== r.id && x[4]);
  if (!isOpen()) return live;
  const bl = blockedWith(ss, r.id), ok = live.filter(x => String(x[10]) !== '1' && !bl[x[0]]), want = {}; (Array.isArray(r.follow) ? r.follow : []).slice(0, 30).forEach(f => { want[String(f)] = 1; });
  const recent = ok.slice().sort((a, b) => new Date(b[5]).getTime() - new Date(a[5]).getTime()).slice(0, OPEN_LIST);
  return recent.concat(ok.filter(x => want[x[0]] && recent.indexOf(x) < 0));
}
const ABC = 'abcdefghjkmnpqrstuvwxyz23456789';
const rand = n => Array.from({ length: n }, () => ABC[Math.floor(Math.random() * ABC.length)]).join('');
const hash = k => Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(k)).map(b => (b & 255).toString(16).padStart(2, '0')).join('');

// Nightly copy of the Players tab as "Backup yyyy-mm-dd"; the newest 7 are kept.
function backup() {
  const ss = SS(), name = 'Backup ' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  if (!ss.getSheetByName(name)) ss.getSheetByName('Players').copyTo(ss).setName(name);
  trimGifts();
  ss.getSheets().filter(s => /^Backup /.test(s.getName())).sort((a, b) => a.getName() < b.getName() ? 1 : -1).slice(7).forEach(s => ss.deleteSheet(s));
}
// Also drops Gifts rows older than 30 days so the tab stays small.
function trimGifts() {
  const NT = noteSheet(SS()), nv = NT.getDataRange().getValues(), nold = Date.now() - NOTE_DAYS * 864e5;
  for (let n = nv.length - 1; n > 0; n--) if (new Date(nv[n][1]).getTime() < nold) NT.deleteRow(n + 1);
  const G = SS().getSheetByName('Gifts'), v = G.getDataRange().getValues(), old = Date.now() - 30 * 864e5;
  for (let n = v.length - 1; n > 0; n--) if (new Date(v[n][0]).getTime() < old) G.deleteRow(n + 1);
}
function setup() {
  const ss = SS();
  Object.keys(TABS).forEach(n => { const sh = ss.getSheetByName(n) || ss.insertSheet(n); sh.getRange(1, 1, 1, TABS[n].length).setValues([TABS[n]]); });
  const cfg = ss.getSheetByName('Config');
  if (!cfg.getRange('B2').getValue()) cfg.getRange('A2:B2').setValues([['group_code', rand(6).toUpperCase()]]);
  [['quiet_start', 22], ['quiet_end', 8]].forEach(([k, v], n) => { if (!cfg.getRange('A' + (n + 3)).getValue()) cfg.getRange('A' + (n + 3) + ':B' + (n + 3)).setValues([[k, v]]); });
  if (!ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'checkPets')) ScriptApp.newTrigger('checkPets').timeBased().everyHours(1).create();
  if (!ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'tripCheck')) ScriptApp.newTrigger('tripCheck').timeBased().everyMinutes(10).create();
  if (!ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'birthdays')) ScriptApp.newTrigger('birthdays').timeBased().atHour(9).everyDays(1).create();
  if (!ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'backup')) ScriptApp.newTrigger('backup').timeBased().atHour(3).everyDays(1).create();
  if (!PROP('SECRET')) PropertiesService.getScriptProperties().setProperty('SECRET', Utilities.getUuid() + Utilities.getUuid());
  const d = ss.getSheetByName('Sheet1'); if (d && ss.getSheets().length > 1) ss.deleteSheet(d);
  Logger.log('Group code: ' + cfg.getRange('B2').getValue());
}

// ---- Push notifications (OneSignal). Needs Script properties ONESIGNAL_APP_ID and ONESIGNAL_KEY; without them push is skipped.
// OneSignal only ever sees the random player id (as its "external id"), never names or pet data beyond the message text.
function quiet(cfg, tz) {
  const h = typeof tz === 'number' && !isNaN(tz) ? (new Date().getUTCHours() - Math.round(tz / 60) + 24) % 24 : +Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'H'), a = +cfg.getRange('B3').getValue() || 22, b = +cfg.getRange('B4').getValue() || 8;
  return a > b ? h >= a || h < b : h >= a && h < b;
}
// Notifications name the player by owner name where they gave one, like the app does.
const called = row => row[12] || row[1];
function push(ids, body) {
  const p = PropertiesService.getScriptProperties(), app = p.getProperty('ONESIGNAL_APP_ID'), key = p.getProperty('ONESIGNAL_KEY');
  if (!app || !key || !ids.length) return false;
  try {
    UrlFetchApp.fetch('https://api.onesignal.com/notifications', { method: 'post', contentType: 'application/json', headers: { Authorization: 'Key ' + key }, muteHttpExceptions: true,
      payload: JSON.stringify({ app_id: app, target_channel: 'push', include_aliases: { external_id: ids }, headings: { en: 'Pixel Pet' }, contents: { en: body }, idempotency_key: Utilities.getUuid() }) });
    return true;
  } catch (err) { return false; }
}
// Hourly timer: nudge players whose pet needs something. Uses the same slow decay as the app and never pings in quiet hours or more than once per 8 hours.
function checkPets() {
  const ss = SS(), P = ss.getSheetByName('Players'), rows = P.getDataRange().getValues();
  const cfg = ss.getSheetByName('Config'), now = Date.now();
  rows.forEach((x, n) => {
    if (n < 1 || !x[4] || quiet(cfg, x[7] === '' ? undefined : +x[7]) || (x[6] && now - new Date(x[6]).getTime() < 24 * 36e5)) return;
    let p; try { p = JSON.parse(x[4]); } catch (e) { return; }
    if (!p.hatchedAt) return;
    const h = Math.max(0, (now - (+p.t || now)) / 36e5), v = k => Math.max(10, (+p[k] || 0) - h * { hunger: 1.2, fun: 1, clean: .7, energy: p.asleep ? -8 : .8 }[k]);
    const name = String(p.name || 'Your pet').slice(0, 12);
    const msg = v('hunger') <= 25 ? name + ' is hungry' : v('clean') <= 20 ? name + ' needs a wash' : v('fun') <= 20 ? name + ' is bored' : !p.asleep && v('energy') <= 15 ? name + ' is sleepy' : '';
    if (msg && push([x[0]], msg)) P.getRange(n + 1, 7).setValue(new Date());
  });
}

// Daily: tell everyone else when someone's pet has its monthly hatch-day birthday (same rule as the app: 4 am day change, from month 1).
function birthdays() {
  if (isOpen()) return; // with everyone visible, a push to every player would be spam
  const ss = SS(), rows = ss.getSheetByName('Players').getDataRange().getValues(), cfg = ss.getSheetByName('Config'), now = Date.now(), H = 36e5, t = new Date(now - 4 * H);
  rows.forEach((x, n) => {
    if (n < 1 || !x[4]) return;
    let p; try { p = JSON.parse(x[4]); } catch (e) { return; }
    if (!p.hatchedAt) return; const h = new Date(+p.hatchedAt - 4 * H), months = (t.getFullYear() - h.getFullYear()) * 12 + t.getMonth() - h.getMonth();
    if (months < 1 || t.getDate() !== Math.min(h.getDate(), new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate())) return;
    const ids = rows.filter((y, m) => m > 0 && y[0] !== x[0] && !quiet(cfg, y[7] === '' ? undefined : +y[7])).map(y => y[0]);
    push(ids, 'It is ' + String(p.name || 'a friend').slice(0, 12) + '\'s pet\'s birthday today. Send a cake!');
  });
}

// Every 10 minutes: tell players when their pet is back from an adventure (once per trip, never in quiet hours).
function tripCheck() {
  const ss = SS(), P = ss.getSheetByName('Players'), cfg = ss.getSheetByName('Config'), now = Date.now();
  P.getDataRange().getValues().forEach((x, n) => {
    if (n < 1 || !x[4]) return;
    let p; try { p = JSON.parse(x[4]); } catch (e) { return; }
    const end = p.trip && +p.trip.end; if (!end || end > now || end < now - 24 * 36e5 || String(x[8]) === String(end) || quiet(cfg, x[7] === '' ? undefined : +x[7])) return;
    if (push([x[0]], String(p.name || 'Your pet').slice(0, 12) + ' is back from the ' + (PLACES[p.trip.id] || 'trip'))) P.getRange(n + 1, 9).setValue(end);
  });
}

function doGet() { return ContentService.createTextOutput('Pixel Pet API is running'); }

function doPost(e) {
  const lock = LockService.getScriptLock(); let out;
  try { lock.waitLock(10000); out = handle(JSON.parse(e.postData.contents)); }
  catch (err) { out = { error: String(err.message || err) }; }
  finally { try { lock.releaseLock(); } catch (x) {} }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function handle(r) {
  const ss = SS(), P = ss.getSheetByName('Players'), G = ss.getSheetByName('Gifts');
  const rows = P.getDataRange().getValues(); // row 0 is the header
  if (r.action === 'join') {
    if (String(r.code).trim().toUpperCase() !== String(ss.getSheetByName('Config').getRange('B2').getValue())) throw new Error('Wrong group code');
    let nick = String(r.nick || '').trim().slice(0, 12); if (!nick) throw new Error('Pick a name first');
    if (rows.length > 20) throw new Error('The group is full');
    const taken = n => rows.slice(1).some(x => String(x[1]).toLowerCase() === n.toLowerCase());
    for (let n = 2, base = nick.slice(0, 9); taken(nick); n++) nick = base + ' ' + n;
    const id = rand(10), key = rand(24);
    P.appendRow([id, cell(nick), hash(key), new Date(), '', '', '', '', '']);
    return { id, key };
  }
  if (r.action === 'sendcode') { if (!isOpen()) throw new Error('Email sign-in is not switched on'); sendCode(r.email); return { ok: true }; }
  if (r.action === 'login') {
    // Sign in (or sign up) with an emailed code. A player who already had an id and key (the old group way) is linked to their email here.
    if (!isOpen()) throw new Error('Email sign-in is not switched on');
    const g = gsubOf(r.email, r.code), key = keyFor(g), at = rows.findIndex((x, n) => n > 0 && String(x[9] || '') === g);
    if (at > 0) { P.getRange(at + 1, 3).setValue(hash(key)); return { id: rows[at][0], key, nick: rows[at][1], existing: true }; }
    const li = r.id ? rows.findIndex((x, n) => n > 0 && x[0] === r.id && x[2] === hash(r.key)) : -1;
    if (li > 0) { P.getRange(li + 1, 3).setValue(hash(key)); P.getRange(li + 1, 10).setValue(g); return { id: rows[li][0], key, nick: rows[li][1], existing: true }; }
    const id = rand(10), nick = cleanNick(r.nick, ss) || 'Player';
    P.appendRow([id, nick, hash(key), new Date(), '', '', '', '', '', g, '']);
    return { id, key, nick };
  }
  const i = rows.findIndex((x, n) => n > 0 && x[0] === r.id && x[2] === hash(r.key));
  if (i < 1) throw new Error('Not signed in');
  if (r.action === 'sync') {
    const ow = cleanNick(r.owner, ss); if (typeof r.owner === 'string' && rows[i][12] !== ow) P.getRange(i + 1, 13).setValue(ow); // a cleared name clears the cell
    const rc = r.id + '.' + r.key; if (rows[i][11] !== rc) P.getRange(i + 1, 12).setValue(rc); // shows the recovery code in the Sheet so rod can restore a friend's pet
    if (typeof r.tz === 'number' && r.tz >= -840 && r.tz <= 840 && rows[i][7] !== r.tz) P.getRange(i + 1, 8).setValue(r.tz);
    // Column B follows the pet's name. Group mode keeps accents like join does, but never a leading = that Sheets would run as a formula.
    let nn = isOpen() ? cleanNick(r.nick, ss) : String(r.nick || '').trim().replace(/^[=+@-]+/, '').slice(0, 12);
    const used = n => rows.some((x, m) => m > 0 && m !== i && String(x[1]).toLowerCase() === n.toLowerCase()); // friends are matched by this name
    for (let k = 2, base = nn.slice(0, 9); nn && used(nn); k++) nn = base + ' ' + k;
    if (nn && nn !== rows[i][1]) { P.getRange(i + 1, 2).setValue(nn); rows[i][1] = nn; }
    if (isOpen() && typeof r.hide === 'boolean') P.getRange(i + 1, 11).setValue(r.hide ? '1' : '');
    if (r.pet) {
      const j = JSON.stringify(r.pet); if (j.length > 4000) throw new Error('Pet data too big');
      let was = 0; try { was = +JSON.parse(rows[i][4]).hugAsk || 0; } catch (e) {}
      P.getRange(i + 1, 5, 1, 2).setValues([[j, new Date()]]);
      // A new hug request pings the other players (respecting each one's quiet hours).
      if (!isOpen() && +r.pet.hugAsk > was + 6 * 36e5 && +r.pet.hugAsk > Date.now() - 36e5 && +r.pet.hugAsk <= Date.now() + 6e4) { const cfg = ss.getSheetByName('Config'); rows.forEach((x, n) => { if (n > 0 && x[0] !== r.id && !quiet(cfg, x[7] === '' ? undefined : +x[7])) push([x[0]], called(rows[i]) + ' could use a hug'); }); }
    }
    if (typeof r.prog === 'string') {
      if (r.prog.length > 20000) throw new Error('Progress too big');
      JSON.parse(r.prog); const B = ss.getSheetByName('Progress') || ss.insertSheet('Progress'), bv = B.getDataRange().getValues(), at = bv.findIndex((x, n) => n > 0 && x[0] === r.id);
      if (!bv.length) B.appendRow(TABS.Progress);
      if (at > 0) B.getRange(at + 1, 2, 1, 2).setValues([[new Date(), r.prog]]); else B.appendRow([r.id, new Date(), r.prog]);
    }
    if (r.quiet) return { ok: true, v: 2 }; // final save when the app closes: skip friends and gifts so nothing is marked seen without being read
    const nick = id => (rows.find(x => x[0] === id) || [])[1] || 'A friend';
    const friends = street(ss, rows, r).map(x => ({ id: x[0], nick: x[1], pet: JSON.parse(x[4]) }));
    const notes = noteSheet(ss).getDataRange().getValues().filter((x, n) => n > 0 && x[3] === r.id && new Date(x[1]).getTime() > Date.now() - NOTE_DAYS * 864e5).slice(-30).map(x => ({ id: x[0], fid: x[2], from: nick(x[2]), t: new Date(x[1]).getTime(), text: String(x[4]) }));
    const gifts = [], gv = G.getDataRange().getValues();
    gv.forEach((g, n) => { if (n > 0 && g[2] === r.id && g[4] !== true && gifts.length < 10) { gifts.push({ from: nick(g[1]), kind: g[3], t: new Date(g[0]).getTime() }); G.getRange(n + 1, 5).setValue(true); } });
    return { friends, gifts: gifts.slice(0, 10), notes, now: Date.now(), v: 2 };
  }
  if (r.action === 'restore') {
    // Signing in with the recovery code (id.key) already passed the check above; hand back the saved pet and progress.
    const B = ss.getSheetByName('Progress'), bv = B ? B.getDataRange().getValues() : [], at = bv.find((x, n) => n > 0 && x[0] === r.id);
    let pet = null; try { pet = JSON.parse(rows[i][4]); } catch (e) {}
    return { pet, prog: at ? String(at[2]) : '' };
  }
  if (r.action === 'find') { // look a player up by name (open mode only)
    const q = String(r.q || '').trim().toLowerCase(); if (q.length < 2 || q.length > 12) throw new Error('Type at least 2 letters');
    const bl = blockedWith(ss, r.id);
    return { found: rows.slice(1).filter(x => x[0] !== r.id && x[4] && String(x[10]) !== '1' && !bl[x[0]] && String(x[1]).toLowerCase().indexOf(q) >= 0).slice(0, 10).map(x => ({ id: x[0], nick: x[1], pet: JSON.parse(x[4]) })) };
  }
  if (r.action === 'block' || r.action === 'unblock') {
    const B = ss.getSheetByName('Blocks') || ss.insertSheet('Blocks'), bv = B.getDataRange().getValues(); if (!bv.length) B.appendRow(TABS.Blocks);
    const at = bv.findIndex((x, n) => n > 0 && x[0] === r.id && x[1] === r.to);
    if (r.action === 'block' && at < 1 && r.to !== r.id) B.appendRow([r.id, cell(String(r.to).slice(0, 12))]); else if (r.action === 'unblock' && at > 0) B.deleteRow(at + 1);
    return { ok: true };
  }
  if (r.action === 'report') { const R = ss.getSheetByName('Reports') || ss.insertSheet('Reports'); if (!R.getLastRow()) R.appendRow(TABS.Reports); R.appendRow([new Date(), r.id, cell(String(r.to).slice(0, 12))]); return { ok: true }; }
  if (r.action === 'delacct') { // erase this player everywhere: pet, progress, gifts, notes, blocks
    const wipe = (name, cols) => { const sh = ss.getSheetByName(name); if (!sh) return; const v = sh.getDataRange().getValues(); for (let n = v.length - 1; n > 0; n--) if (cols.some(c => v[n][c] === r.id)) sh.deleteRow(n + 1); };
    wipe('Progress', [0]); wipe('Gifts', [1, 2]); wipe('Notes', [2, 3]); wipe('Blocks', [0, 1]); (ss.getSheets ? ss.getSheets() : []).forEach(s => { if (/^Backup /.test(s.getName())) wipe(s.getName(), [0]); }); P.deleteRow(i + 1);
    return { ok: true };
  }
  if (r.action === 'gift') {
    if (isOpen() && blockedWith(ss, r.to)[r.id]) return { ok: true }; // they blocked you: it looks sent, nothing arrives
    if (!GIFT_TEXT[r.kind] && !ITEM_RE.test(r.kind) && !NOTE_RE.test(r.kind) && !SWAP_RE.test(r.kind)) throw new Error('Unknown gift');
    if (r.to === r.id || !rows.some((x, n) => n > 0 && x[0] === r.to)) throw new Error('No such friend');
    const gv = G.getDataRange().getValues(), hourAgo = Date.now() - 36e5;
    if (gv.some((g, n) => n > 0 && g[1] === r.id && g[2] === r.to && g[3] === r.kind && new Date(g[0]).getTime() > hourAgo)) throw new Error('Already sent one this hour');
    if (ITEM_RE.test(r.kind) && gv.some((g, n) => n > 0 && g[1] === r.id && g[2] === r.to && String(g[3]).indexOf('item:') === 0 && new Date(g[0]).getTime() > Date.now() - 864e5)) throw new Error('One gift item per friend per day');
    if (gv.filter((g, n) => n > 0 && g[1] === r.id && new Date(g[0]).getTime() > Date.now() - 864e5).length >= 40) throw new Error('That is plenty of gifts for today');
    if (r.kind === 'coins' && gv.filter((g, n) => n > 0 && g[1] === r.id && g[3] === 'coins' && new Date(g[0]).getTime() > Date.now() - 864e5).length >= 5) throw new Error('That is plenty of coins for today');
    G.appendRow([new Date(), r.id, r.to, r.kind, false]);
    const to = rows.find(x => x[0] === r.to);
    if (!quiet(ss.getSheetByName('Config'), to[7] === '' ? undefined : +to[7])) push([r.to], called(rows[i]) + (GIFT_TEXT[r.kind] || (NOTE_RE.test(r.kind) ? ' sent you a postcard' : /^swap:/.test(r.kind) ? ' offered you a swap' : /^swapok:/.test(r.kind) ? ' accepted your swap' : ' sent you a gift')));
    return { ok: true };
  }
  if (r.action === 'note') {
    if (isOpen()) throw new Error('Private notes are off while everyone can see each other. Send a postcard instead');
    // A private 1-to-1 note: at most 140 characters, 5 an hour per friend, 30 a day in all. The push never contains the text and goes out once an hour per friend.
    const text = String(r.text || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 140); if (!text) throw new Error('Write something first');
    const to = rows.find((x, n) => n > 0 && x[0] === r.to); if (!to || r.to === r.id) throw new Error('No such friend');
    const N = noteSheet(ss), nv = N.getDataRange().getValues(), mine = nv.filter((x, n) => n > 0 && x[2] === r.id);
    const recent = mine.filter(x => x[3] === r.to && new Date(x[1]).getTime() > Date.now() - 36e5);
    if (recent.length >= 5) throw new Error('Give them a moment to read those first');
    if (mine.filter(x => new Date(x[1]).getTime() > Date.now() - 864e5).length >= 30) throw new Error('That is plenty of notes for today');
    N.appendRow([rand(8), new Date(), r.id, r.to, cell(text)]);
    if (!recent.length && !quiet(ss.getSheetByName('Config'), to[7] === '' ? undefined : +to[7])) push([r.to], called(rows[i]) + ' left you a note');
    return { ok: true };
  }
  if (r.action === 'notedel') { // only the person it was sent to can delete it
    const N = noteSheet(ss), nv = N.getDataRange().getValues(), at = nv.findIndex((x, n) => n > 0 && x[0] === r.nid && x[3] === r.id); if (at > 0) N.deleteRow(at + 1);
    return { ok: true };
  }
  throw new Error('Unknown action');
}
