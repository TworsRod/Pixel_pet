// Pixel Pet backend. Lives inside the "Pixel Pet data" Google Sheet (Extensions > Apps Script).
// Run setup() once, then Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
const TABS = { Players: ['id', 'nick', 'key_hash', 'joined_at', 'pet_json', 'updated_at'], Gifts: ['time', 'from_id', 'to_id', 'kind', 'seen'], Config: ['key', 'value'] };
const ABC = 'abcdefghjkmnpqrstuvwxyz23456789';
const rand = n => Array.from({ length: n }, () => ABC[Math.floor(Math.random() * ABC.length)]).join('');
const hash = k => Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(k)).map(b => (b & 255).toString(16).padStart(2, '0')).join('');

function setup() {
  const ss = SpreadsheetApp.getActive();
  Object.keys(TABS).forEach(n => { const sh = ss.getSheetByName(n) || ss.insertSheet(n); sh.getRange(1, 1, 1, TABS[n].length).setValues([TABS[n]]); });
  const cfg = ss.getSheetByName('Config');
  if (!cfg.getRange('B2').getValue()) cfg.getRange('A2:B2').setValues([['group_code', rand(6).toUpperCase()]]);
  const d = ss.getSheetByName('Sheet1'); if (d && ss.getSheets().length > 1) ss.deleteSheet(d);
  Logger.log('Group code: ' + cfg.getRange('B2').getValue());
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
  const ss = SpreadsheetApp.getActive(), P = ss.getSheetByName('Players'), G = ss.getSheetByName('Gifts');
  const rows = P.getDataRange().getValues(); // row 0 is the header
  if (r.action === 'join') {
    if (String(r.code).trim().toUpperCase() !== String(ss.getSheetByName('Config').getRange('B2').getValue())) throw new Error('Wrong group code');
    const nick = String(r.nick || '').trim().slice(0, 12); if (!nick) throw new Error('Pick a name first');
    if (rows.length > 20) throw new Error('The group is full');
    if (rows.slice(1).some(x => String(x[1]).toLowerCase() === nick.toLowerCase())) throw new Error('Someone already has that name');
    const id = rand(10), key = rand(24);
    P.appendRow([id, nick, hash(key), new Date(), '', '']);
    return { id, key };
  }
  const i = rows.findIndex((x, n) => n > 0 && x[0] === r.id && x[2] === hash(r.key));
  if (i < 1) throw new Error('Not signed in');
  if (r.action === 'sync') {
    if (r.pet) { const j = JSON.stringify(r.pet); if (j.length > 2000) throw new Error('Pet data too big'); P.getRange(i + 1, 5, 1, 2).setValues([[j, new Date()]]); }
    const nick = id => (rows.find(x => x[0] === id) || [])[1] || 'A friend';
    const friends = rows.slice(1).filter(x => x[0] !== r.id && x[4]).map(x => ({ id: x[0], nick: x[1], pet: JSON.parse(x[4]) }));
    const gifts = [], gv = G.getDataRange().getValues();
    gv.forEach((g, n) => { if (n > 0 && g[2] === r.id && g[4] !== true) { gifts.push({ from: nick(g[1]), kind: g[3] }); G.getRange(n + 1, 5).setValue(true); } });
    return { friends, gifts: gifts.slice(0, 10) };
  }
  if (r.action === 'gift') {
    if (['wave', 'snack'].indexOf(r.kind) < 0) throw new Error('Unknown gift');
    if (r.to === r.id || !rows.some((x, n) => n > 0 && x[0] === r.to)) throw new Error('No such friend');
    const gv = G.getDataRange().getValues(), hourAgo = Date.now() - 36e5;
    if (gv.some((g, n) => n > 0 && g[1] === r.id && g[2] === r.to && g[3] === r.kind && new Date(g[0]).getTime() > hourAgo)) throw new Error('Already sent one this hour');
    G.appendRow([new Date(), r.id, r.to, r.kind, false]);
    return { ok: true };
  }
  throw new Error('Unknown action');
}
