// Run: node apps-script/test.js  (checks the backend rules against an in-memory fake of Google Sheets)
const fs=require('fs'),crypto=require('crypto'),assert=require('assert');
const mk=(h)=>{const d=[h.slice()];return{d,getLastRow:()=>d.length,getDataRange:()=>({getValues:()=>d.map(r=>r.slice())}),appendRow:r=>d.push(r),deleteRow:n=>{d.splice(n-1,1)},getRange:(a,b,c,e)=>typeof a==='string'?{getValue:()=>(d[+a.slice(1)-1]||[])[a[0]==='A'?0:1],setValues:v=>{const [A,B]=a.split(':');d[+A.slice(1)-1]=v[0]}}:({setValues:v=>{v[0].forEach((x,k)=>d[a-1][b-1+k]=x)},setValue:v=>{d[a-1][b-1]=v}})}};
const sheets={Players:mk(['id','nick','key_hash','joined_at','pet_json','updated_at','last_push','tz','trip_pushed']),Progress:mk(['id','updated_at','data_json']),Blocks:mk(['id','blocked']),Reports:mk(['time','from_id','target_id']),Gifts:mk(['time','from_id','to_id','kind','seen']),Config:mk(['key','value']),Notes:mk(['id','time','from_id','to_id','text'])};sheets.Config.d[1]=['group_code','ABC234'];sheets.Config.d[2]=['quiet_start',22];sheets.Config.d[3]=['quiet_end',8];
global.SpreadsheetApp={getActiveSpreadsheet:()=>({getSheetByName:n=>sheets[n]})};
global.Utilities={DigestAlgorithm:{SHA_256:1},computeDigest:(a,s)=>[...crypto.createHash('sha256').update(s).digest()].map(b=>b>127?b-256:b)};
const sent=[];global.GCID='';const PR={},store={},mails=[];global.PropertiesService={getScriptProperties:()=>({getProperty:k=>PR[k]!==undefined?PR[k]:k==='ONESIGNAL_APP_ID'?'app':k==='OPEN'?(global.GCID?'1':''):k==='SECRET'?'sec':/^MAIL_/.test(k)?null:'key',setProperties:o=>Object.assign(PR,o)})};global.CacheService={getScriptCache:()=>({get:k=>store[k]===undefined?null:store[k],put:(k,v)=>{store[k]=v},remove:k=>{delete store[k]}})};global.MailApp={sendEmail:(to,sub,b)=>mails.push({to,b})};global.UrlFetchApp={fetch:(u,o)=>sent.push(JSON.parse(o.payload))};global.Session={getScriptTimeZone:()=>'UTC'};let HOUR=12;global.Utilities.formatDate=()=>String(HOUR);global.Utilities.getUuid=()=>require('crypto').randomUUID();
global.LockService={getScriptLock:()=>({waitLock(){},releaseLock(){}})};
global.ContentService={createTextOutput:t=>({t,setMimeType(){return this}}),MimeType:{JSON:1}};
eval(fs.readFileSync(__dirname+'/Code.gs','utf8')+';global.doPost=doPost;global.checkPets=checkPets;global.tripCheck=tripCheck;global.birthdays=birthdays');
const call=b=>JSON.parse(doPost({postData:{contents:JSON.stringify(b)}}).t);
assert.ok(call({action:'join',code:'zzz',nick:'A'}).error);
const a=call({action:'join',code:'abc234',nick:'Ann'}), b=call({action:'join',code:'ABC234',nick:'Bo'});
assert.ok(a.id&&b.key);
{ const d = call({action:'join',code:'ABC234',nick:'ann'}); assert.ok(d.id && sheets.Players.d.some(r=>r[0]===d.id&&r[1]==='ann 2'),'dup nick gets a number'); sheets.Players.d.pop(); }
assert.ok(call({action:'sync',id:a.id,key:'bad'}).error);
call({action:'sync',id:b.id,key:b.key,pet:{name:'Bo'}});
let s=call({action:'sync',id:a.id,key:a.key,pet:{name:'Ann'}}); assert.strictEqual(s.friends.length,1);
assert.ok(call({action:'gift',id:a.id,key:a.key,to:b.id,kind:'wave'}).ok);
assert.ok(call({action:'gift',id:a.id,key:a.key,to:b.id,kind:'wave'}).error,'rate limit');
{ const q = call({action:'sync',id:b.id,key:b.key,quiet:true,pet:{name:'Bo2'}}); assert.ok(q.ok && q.v === 2 && !q.gifts, 'quiet save returns early'); }
s=call({action:'sync',id:b.id,key:b.key}); assert.ok(s.gifts[0].t > 0, 'gift carries its send time'); assert.deepStrictEqual(s.gifts.map(g => ({from:g.from,kind:g.kind})),[{from:'Ann',kind:'wave'}]);
assert.strictEqual(s.v, 2);
assert.strictEqual(call({action:'sync',id:b.id,key:b.key}).gifts.length,0,'gift delivered once');
assert.strictEqual(sent.length,1,'gift pushes'); assert.deepStrictEqual(sent[0].include_aliases.external_id,[b.id]); assert.ok(sent[0].contents.en.startsWith('Ann waved'));
// hourly check: hungry pet gets one nudge, then a cool-down, and nothing in quiet hours
const hungry=Date.now()-40*36e5; call({action:'sync',id:a.id,key:a.key,pet:{name:'Pip',hatchedAt:1,t:hungry,hunger:60,fun:90,clean:90,energy:90}});
HOUR=23; checkPets(); assert.strictEqual(sent.length,1,'quiet hours');
HOUR=12; checkPets(); assert.strictEqual(sent.length,2); assert.strictEqual(sent[1].contents.en,'Pip is hungry'); checkPets(); assert.strictEqual(sent.length,2,'cool-down');
call({action:'sync',id:a.id,key:a.key,owner:'Alex'}); call({action:'gift',id:a.id,key:a.key,to:b.id,kind:'snack'}); assert.ok(sent[sent.length-1].contents.en.startsWith('Alex '),'notification uses the owner name');
console.log('apps script ok');

assert.ok(call({action:'gift',id:a.id,key:a.key,to:b.id,kind:'coins'}).ok,'coins gift ok'); assert.ok(call({action:'gift',id:a.id,key:a.key,to:b.id,kind:'bogus'}).error,'unknown kind');
assert.ok(call({action:'gift',id:a.id,key:a.key,to:b.id,kind:'item:wear.hat.crown'}).ok,'item gift ok');
assert.ok(call({action:'gift',id:a.id,key:a.key,to:b.id,kind:'item:room.left.tree'}).error,'one item a day');
assert.ok(call({action:'gift',id:b.id,key:b.key,to:a.id,kind:'item:../../x'}).error,'bad item key');
console.log('gift kinds ok');

{ // backup, restore, hug ask, time zones, coin cap
  const c = call({ action: 'join', code: 'ABC234', nick: 'Cy' });
  call({ action: 'sync', id: c.id, key: c.key, pet: { name: 'Cy', hatchedAt: 1 }, prog: JSON.stringify({ coins: 77, owned: ['wear.hat.crown'] }) });
  call({ action: 'sync', id: c.id, key: c.key, pet: { name: 'Cy', hatchedAt: 1 }, prog: JSON.stringify({ coins: 80 }) });
  assert.strictEqual(sheets.Progress.d.length, 2, 'one progress row per player, updated in place');
  const r = call({ action: 'restore', id: c.id, key: c.key }); assert.strictEqual(JSON.parse(r.prog).coins, 80); assert.strictEqual(r.pet.name, 'Cy');
  assert.ok(call({ action: 'restore', id: c.id, key: 'nope' }).error, 'wrong code');
  assert.ok(call({ action: 'sync', id: c.id, key: c.key, prog: 'x'.repeat(20001) }).error, 'big progress refused');
  const n = sent.length, HUG = Date.now(); HOUR = 12;
  call({ action: 'sync', id: c.id, key: c.key, pet: { name: 'Cy', hatchedAt: 1, hugAsk: HUG } });
  assert.ok(sent.length > n && sent[sent.length - 1].contents.en === 'Cy could use a hug', 'hug ask pings friends');
  const m = sent.length; call({ action: 'sync', id: c.id, key: c.key, pet: { name: 'Cy', hatchedAt: 1, hugAsk: HUG } }); assert.strictEqual(sent.length, m, 'same ask does not ping twice');
  assert.ok(call({ action: 'gift', id: b.id, key: b.key, to: c.id, kind: 'hug' }).ok, 'hug gift');
  for (let i = 0; i < 6; i++) { const g = sheets.Gifts.d; g.push([new Date(), c.id, a.id, 'coins', true]); }
  assert.ok(call({ action: 'gift', id: c.id, key: c.key, to: a.id, kind: 'coins' }).error, 'coin gift cap');
  console.log('backup and hugs ok');
}

{ // postcards, playdates, adventure-end push
  const d = call({ action: 'join', code: 'ABC234', nick: 'Dee' }), e = call({ action: 'join', code: 'ABC234', nick: 'Eli' }); HOUR = 12;
  assert.ok(call({ action: 'gift', id: d.id, key: d.key, to: e.id, kind: 'note:3' }).ok, 'note gift');
  assert.ok(sent[sent.length - 1].contents.en.startsWith('Dee sent you a postcard'), 'note text');
  assert.ok(call({ action: 'gift', id: d.id, key: d.key, to: e.id, kind: 'note:9' }).error, 'bad note');
  assert.ok(call({ action: 'gift', id: d.id, key: d.key, to: e.id, kind: 'play' }).ok); assert.ok(sent[sent.length - 1].contents.en === 'Dee came over to play');
  assert.ok(sent[sent.length - 1].contents.en.indexOf('undefined') < 0);
  call({ action: 'sync', id: e.id, key: e.key, pet: { name: 'Eli', hatchedAt: 1, trip: { id: 'beach', end: Date.now() - 6e4 } } });
  const n = sent.length; tripCheck(); assert.strictEqual(sent.length, n + 1, 'trip push'); assert.strictEqual(sent[n].contents.en, 'Eli is back from the beach'); tripCheck(); assert.strictEqual(sent.length, n + 1, 'once per trip');
  // round 3: cake, swaps, birthday push
  assert.ok(call({ action: 'gift', id: e.id, key: e.key, to: d.id, kind: 'cake' }).ok, 'cake gift'); assert.strictEqual(sent[sent.length - 1].contents.en, 'Eli sent you a slice of birthday cake');
  const sw = 'swap:wear.hat.crown:room.left.sofa'; assert.ok(call({ action: 'gift', id: e.id, key: e.key, to: d.id, kind: sw }).ok, 'swap offer'); assert.strictEqual(sent[sent.length - 1].contents.en, 'Eli offered you a swap');
  assert.ok(call({ action: 'gift', id: d.id, key: d.key, to: e.id, kind: 'swapok:room.left.sofa:wear.hat.crown' }).ok, 'swap ok'); assert.strictEqual(sent[sent.length - 1].contents.en, 'Dee accepted your swap');
  ['swap:wear.hat.crown', 'swap:x.y.z:wear.hat.a', 'swap:wear.hat.crown:room.left.sofa;'].forEach(k => assert.ok(call({ action: 'gift', id: d.id, key: d.key, to: e.id, kind: k }).error, 'bad swap ' + k));
  const hb = new Date(Date.now() - 4 * 36e5); hb.setFullYear(hb.getFullYear() - 1);
  call({ action: 'sync', id: e.id, key: e.key, pet: { name: 'Eli', hatchedAt: hb.getTime() + 4 * 36e5 } });
  const m = sent.length; birthdays(); assert.ok(sent.length > m && /Eli's pet's birthday today/.test(sent[m].contents.en), 'birthday push');
  assert.ok(typeof call({ action: 'sync', id: d.id, key: d.key }).now === 'number', 'server time returned');
  for (let i = 0; i < 45; i++) sheets.Gifts.d.push([new Date(), e.id, d.id, 'wave', true]); assert.ok(/plenty of gifts/.test(call({ action: 'gift', id: e.id, key: e.key, to: d.id, kind: 'snack' }).error), 'daily gift cap');
  console.log('round 2 script ok');
}

{ // private notes
  const x = call({ action: 'join', code: 'ABC234', nick: 'Di' }), y = call({ action: 'join', code: 'ABC234', nick: 'Ed' }); sent.length = 0;
  assert.ok(call({ action: 'note', id: x.id, key: x.key, to: y.id, text: '   ' }).error, 'empty note');
  assert.ok(call({ action: 'note', id: x.id, key: x.key, to: x.id, text: 'hi me' }).error, 'not to yourself');
  assert.ok(call({ action: 'note', id: x.id, key: x.key, to: y.id, text: 'a'.repeat(300) }).ok, 'long note is cut, not refused');
  assert.strictEqual(sent.length, 1, 'first note pings'); assert.ok(!/aaa/.test(sent[0].contents.en) && sent[0].contents.en === 'Di left you a note', 'push never carries the text');
  call({ action: 'note', id: x.id, key: x.key, to: y.id, text: 'second' }); assert.strictEqual(sent.length, 1, 'one push an hour per friend');
  for (let n = 0; n < 3; n++) call({ action: 'note', id: x.id, key: x.key, to: y.id, text: 'n' + n });
  assert.ok(call({ action: 'note', id: x.id, key: x.key, to: y.id, text: 'too many' }).error, 'five an hour per friend');
  const got = call({ action: 'sync', id: y.id, key: y.key }).notes; assert.strictEqual(got.length, 5); assert.strictEqual(got[0].text.length, 140); assert.strictEqual(got[0].from, 'Di');
  assert.strictEqual(call({ action: 'sync', id: x.id, key: x.key }).notes.length, 0, 'the sender cannot read it back');
  call({ action: 'notedel', id: x.id, key: x.key, nid: got[0].id }); assert.strictEqual(call({ action: 'sync', id: y.id, key: y.key }).notes.length, 5, 'someone else cannot delete it');
  call({ action: 'notedel', id: y.id, key: y.key, nid: got[0].id }); assert.strictEqual(call({ action: 'sync', id: y.id, key: y.key }).notes.length, 4, 'recipient deletes');
  sheets.Notes.d[1][1] = new Date(Date.now() - 15 * 864e5); assert.strictEqual(call({ action: 'sync', id: y.id, key: y.key }).notes.length, 3, 'notes older than 14 days are hidden');
  assert.strictEqual(sheets.Players.d.find(r=>r[0]===y.id)[11], y.id+'.'+y.key, 'sync writes the recovery code into the Sheet');
  call({ action: 'sync', id: y.id, key: y.key, owner: 'Rod' }); assert.strictEqual(sheets.Players.d.find(r=>r[0]===y.id)[12], 'Rod', 'sync writes the owner name');
  const row = () => sheets.Players.d.find(r => r[0] === y.id);
  call({ action: 'sync', id: y.id, key: y.key, quiet: true, nick: '=Zoë', owner: '' }); assert.strictEqual(row()[1], 'Zoë', 'a new pet name reaches column B on close'); assert.strictEqual(row()[12], '', 'a cleared owner name clears');
  call({ action: 'sync', id: y.id, key: y.key, nick: 'Ed' });
  console.log('notes ok');
}
{ // open mode: Google sign-in, migration, street, hide, block, find, delete
  global.GCID = 'on'; const code = e => { assert.ok(call({ action: 'sendcode', email: e }).ok); return mails[mails.length - 1].b.match(/\d{6}/)[0]; }, login = (e, x) => call(Object.assign({ action: 'login', email: e, code: code(e) }, x));
  const g = login('zoe@x.co', { nick: 'Zoe!!' }); assert.ok(g.id && g.key && !g.existing && g.nick === 'Zoe', 'new google account, nick cleaned');
  const g2 = login('ZOE@x.co'); assert.ok(g2.existing && g2.id === g.id && g2.key === g.key, 'same account, same id and key on any phone');
  code('bad@x.co'); assert.ok(call({ action: 'login', email: 'bad@x.co', code: '000000' }).error, 'wrong code refused'); assert.ok(call({ action: 'sendcode', email: 'nope' }).error, 'bad email refused'); assert.ok(!call({ action: 'login', email: 'zoe@x.co', code: '123456' }).id, 'no code asked, no login'); code('lim@x.co'); code('lim@x.co'); code('lim@x.co'); assert.ok(call({ action: 'sendcode', email: 'lim@x.co' }).error, 'fourth code in an hour refused'); { const c = code('once@x.co'); assert.ok(call({ action: 'login', email: 'once@x.co', code: c }).id && call({ action: 'login', email: 'once@x.co', code: c }).error, 'a code works once'); }
  const p1 = call({ action: 'join', code: 'ABC234', nick: 'Old' }); // legacy join still works
  const mig = login('old@x.co', { id: p1.id, key: p1.key }); assert.ok(mig.existing && mig.id === p1.id && mig.key !== p1.key, 'legacy player linked to Google');
  assert.ok(call({ action: 'sync', id: p1.id, key: p1.key }).error, 'old key stops working'); assert.ok(!call({ action: 'sync', id: mig.id, key: mig.key, pet: { name: 'Old' } }).error, 'new key works');
  call({ action: 'sync', id: g.id, key: g.key, pet: { name: 'Zoe' }, nick: 'Zoe' });
  let st = call({ action: 'sync', id: mig.id, key: mig.key }); assert.ok(st.friends.some(f => f.id === g.id), 'open street shows everyone');
  call({ action: 'sync', id: g.id, key: g.key, hide: true }); st = call({ action: 'sync', id: mig.id, key: mig.key }); assert.ok(!st.friends.some(f => f.id === g.id), 'hidden players are not listed');
  assert.ok(!call({ action: 'find', id: mig.id, key: mig.key, q: 'Zo' }).found.length, 'hidden players cannot be found');
  call({ action: 'sync', id: g.id, key: g.key, hide: false }); assert.strictEqual(call({ action: 'find', id: mig.id, key: mig.key, q: 'zo' }).found.length, 1, 'find by name');
  assert.ok(call({ action: 'find', id: mig.id, key: mig.key, q: 'z' }).error, 'search needs 2 letters');
  assert.ok(call({ action: 'note', id: g.id, key: g.key, to: mig.id, text: 'hi' }).error, 'private notes are off in open mode');
  call({ action: 'block', id: g.id, key: g.key, to: mig.id });
  assert.ok(!call({ action: 'sync', id: g.id, key: g.key }).friends.some(f => f.id === mig.id) && !call({ action: 'sync', id: mig.id, key: mig.key }).friends.some(f => f.id === g.id), 'blocking hides both ways');
  const before = sheets.Gifts.d.length; assert.ok(call({ action: 'gift', id: mig.id, key: mig.key, to: g.id, kind: 'wave' }).ok && sheets.Gifts.d.length === before, 'blocked sender looks sent but nothing arrives');
  call({ action: 'unblock', id: g.id, key: g.key, to: mig.id }); assert.ok(call({ action: 'sync', id: mig.id, key: mig.key }).friends.some(f => f.id === g.id), 'unblock restores');
  assert.ok(call({ action: 'report', id: g.id, key: g.key, to: mig.id }).ok && sheets.Reports.d.some(r => r[1] === g.id), 'report logged');
  assert.ok(call({ action: 'delacct', id: g.id, key: g.key }).ok && !sheets.Players.d.some(r => r[0] === g.id), 'account deleted');
  global.GCID = ''; console.log('open mode ok');
}
{ // typed text must never reach the Sheet as a formula
  const evil = '=IMPORTDATA("x"&Players!L2)', n = call({ action: 'join', code: 'ABC234', nick: '=1+1' }), m = call({ action: 'join', code: 'ABC234', nick: 'Sink' });
  assert.ok(call({ action: 'note', id: n.id, key: n.key, to: m.id, text: evil }).ok); call({ action: 'report', id: n.id, key: n.key, to: '=2+2' }); call({ action: 'block', id: n.id, key: n.key, to: '=3+3' });
  const cells = [sheets.Players, sheets.Notes, sheets.Reports, sheets.Blocks].flatMap(s => s.d.slice(1).flat()).filter(v => typeof v === 'string');
  assert.ok(cells.includes("'" + evil) && !cells.some(v => v.startsWith('=')), 'no formulas from players');
  console.log('formula guard ok');
}
{ // two pets with one name stay distinct after syncing, which rewrites column B from the pet name
  const p = call({ action: 'join', code: 'ABC234', nick: 'Mo' }), q = call({ action: 'join', code: 'ABC234', nick: 'Mo' });
  const col = id => sheets.Players.d.find(r => r[0] === id)[1];
  for (const u of [p, q, q]) call({ action: 'sync', id: u.id, key: u.key, nick: 'Mo' });
  assert.deepStrictEqual([col(p.id), col(q.id)], ['Mo', 'Mo 2'], 'sync keeps names distinct');
  console.log('duplicate names ok');
}
