// Outings: the pet walks through its destination on the Home tab while it is away. Focus mode: a calm screen where a tree grows.
let focusOpen = false, focTimer = 0;
const R = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const tri = (cx, by, h, w, c) => Array.from({ length: h }, (_, i) => { const hw = Math.max(0, Math.round((i + 1) * w / 2 / h)); return R(cx - hw, by - h + i, hw * 2 + 1, 1, c); }).join('');
const bands = (c1, c2, h) => Array.from({ length: 5 }, (_, i) => R(0, i * h / 5, 48, h / 5 + .01, i % 2 ? c1 : c2)).join('');
// every scene: sky colours, a far layer and a near layer. Each is drawn for one 48 wide tile and repeated, so it scrolls without a seam.
const SCENE = {
  garden: { sky: ['#9ad7f0', '#b6e4f6'], far: o => R(o, 15, 48, 3, '#4f9a4a') + R(o, 14, 48, 1, '#6fbf73') + [0, 1, 2, 3, 4, 5, 6, 7].map(i => R(o + 3 + i * 6, 12, 3, 7, '#f2e6c8') + R(o + 4 + i * 6, 11, 1, 1, '#f2e6c8')).join('') + R(o, 18, 48, 1, '#d9c9a0'),
    near: o => R(o, 22, 48, 8, '#6fcf6a') + R(o, 22, 48, 1, '#4fbf6a') + [[5, '#f0645a'], [19, '#ffd13f'], [33, '#f59ab8'], [44, '#fff']].map(([x, c]) => R(o + x, 26, 1, 3, '#3f9a4a') + R(o + x - 1, 25, 3, 1, c) + R(o + x, 24, 1, 3, c)).join('') + [10, 27, 40].map(x => R(o + x, 28, 1, 1, '#4fbf6a') + R(o + x + 2, 27, 1, 2, '#4fbf6a')).join('') },
  beach: { sky: ['#8fd8f5', '#a9e4f8'], far: o => R(o, 14, 48, 9, '#3d8fd8') + R(o, 14, 48, 1, '#6fb6ee') + [4, 18, 30, 42].map((x, i) => R(o + x, 17 + i % 2 * 2, 4, 1, '#d9f0ff')).join('') + R(o + 30, 11, 1, 4, '#6b4a3a') + tri(o + 31, 11, 4, 3, '#fff') + R(o + 28, 15, 6, 1, '#d9503f'),
    near: o => R(o, 23, 48, 7, '#f2dc9a') + R(o, 22, 48, 1, '#d9b86a') + R(o, 23, 48, 1, '#e6c677') + [[6, 26], [20, 28], [34, 25], [43, 28]].map(([x, y], i) => R(o + x, y, 2, 1, i % 2 ? '#f59ab8' : '#e6c677')).join('') + R(o + 12, 12, 2, 11, '#a66a3a') + R(o + 8, 11, 4, 2, '#4fbf6a') + R(o + 14, 11, 4, 2, '#4fbf6a') + R(o + 10, 9, 6, 2, '#6fcf6a') },
  town: { sky: ['#a8d8f0', '#c4e6f6'], far: o => [[2, 12, '#e8805b'], [17, 14, '#6a9ae0'], [34, 12, '#d9b04a']].map(([x, w, c]) => R(o + x, 12, w, 10, '#f2e6c8') + tri(o + x + w / 2, 12, 4, w + 2, c) + R(o + x + 2, 15, 2, 3, '#5aa9e6') + R(o + x + w - 4, 15, 2, 3, '#5aa9e6') + R(o + x + w / 2 - 1, 18, 2, 4, '#8a5a33')).join(''),
    near: o => R(o, 22, 48, 8, '#b9a98a') + R(o, 22, 48, 1, '#8a7a5a') + [0, 8, 16, 24, 32, 40].map((x, i) => R(o + x + (i % 2) * 3, 25, 5, 1, '#a39374') + R(o + x + 2, 28, 5, 1, '#a39374')).join('') + R(o + 26, 11, 1, 11, '#3a3a4a') + R(o + 25, 10, 3, 2, '#ffd13f') },
  forest: { sky: ['#8fcfb0', '#a4dcc0'], far: o => [4, 14, 24, 34, 44].map((x, i) => tri(o + x, 22, 11 + i % 2 * 2, 9, '#2f6f4a')).join(''),
    near: o => R(o, 22, 48, 8, '#4f8f3f') + R(o, 22, 48, 1, '#3f7f35') + [[10, 8], [38, 7]].map(([x, h]) => R(o + x, 12, 3, 11, '#6b4a3a') + tri(o + x + 1, 14, 9, 11, '#3f8f4a') + R(o + x - 3, 7, 4, 2, '#5fae5a')).join('') + [[22, '#f0645a'], [31, '#ffd13f']].map(([x, c]) => R(o + x, 26, 3, 1, c) + R(o + x + 1, 27, 1, 2, '#f7efd6')).join('') + R(o + 3, 26, 1, 1, '#ffe27a') + R(o + 45, 25, 1, 1, '#ffe27a') },
  mountain: { sky: ['#b8d8f0', '#cfe6f6'], far: o => [[10, 15], [34, 18]].map(([x, h]) => tri(o + x, 22, h, h + 6, '#8a8aa8') + tri(o + x, 22 - h + 5, 5, 6, '#fff')).join('') + tri(o + 22, 22, 9, 12, '#a4a4bc'),
    near: o => R(o, 22, 48, 8, '#7d7d90') + R(o, 22, 48, 1, '#9a9ab0') + [[6, 25, 4], [20, 27, 3], [37, 25, 5], [28, 24, 3]].map(([x, y, w], i) => R(o + x, y, w, 1, i % 2 ? '#fff' : '#6a6a7c')).join('') + tri(o + 14, 22, 8, 7, '#2f6f4a') + R(o + 14, 22, 1, 2, '#6b4a3a') + tri(o + 42, 22, 7, 6, '#2f6f4a') },
  camp: { sky: ['#1b2250', '#232c63'], far: o => [3, 13, 23, 33, 43].map((x, i) => tri(o + x, 22, 11 + i % 2 * 2, 9, '#142a3a')).join(''),
    near: o => R(o, 22, 48, 8, '#2f5a3a') + R(o, 22, 48, 1, '#3f7f4a') + tri(o + 9, 22, 9, 12, '#e8805b') + R(o + 8, 18, 2, 4, '#f7efd6') + R(o + 28, 21, 7, 1, '#6b4a3a') + R(o + 30, 18, 3, 3, '#ffb02e') + R(o + 31, 16, 1, 3, '#ff6f3a') + R(o + 31, 19, 1, 1, '#fff2b8') },
};
const STARS = [[3, 2], [9, 6], [16, 3], [22, 8], [29, 2], [35, 7], [41, 3], [46, 9], [12, 10], [26, 12]];
function sceneSvg(k, layer) { const S = SCENE[k]; return `<svg viewBox="0 0 96 30" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true">${[0, 48].map(o => S[layer](o)).join('')}</svg>`; }
const walkPet = () => { const l = look(st, Pet.stage(st, Date.now())); return Sprites.render(l.sp, 'happy', 1, st.wear, l.form); };
function tripLeft() { const left = Math.max(0, Math.ceil((st.trip.end - Date.now()) / 60000)); return { left, txt: 'Back in ' + (left >= 60 ? Math.floor(left / 60) + ' h ' + (left % 60) + ' min' : left + ' min'), pc: Math.max(0, Math.min(100, Math.round(100 - left / Pet.ADV[st.trip.id].mins * 100))) }; }
function tripScene() {
  const k = st.trip.id, a = Pet.ADV[k], T = tripLeft(), ph = d => `animation-delay:-${((Date.now() / 1000) % d).toFixed(2)}s`, night = k === 'camp';
  return `<div class="lcd scene sc-${k}"><div class="sky" style="background:linear-gradient(#0000,#0000),repeating-linear-gradient(${SCENE[k].sky[0]} 0 14%,${SCENE[k].sky[1]} 14% 28%)">${night ? `<svg viewBox="0 0 48 30" preserveAspectRatio="none" shape-rendering="crispEdges">${STARS.map(([x, y]) => R(x, y, 1, 1, '#fff')).join('')}${R(38, 4, 4, 4, '#fff2b8')}${R(39, 3, 2, 1, '#fff2b8')}</svg>` : `<i class="cld"></i><i class="cld c2"></i>`}</div>
  <div class="lay far" style="${ph(36)}">${sceneSvg(k, 'far')}</div><div class="lay near" style="${ph(12)}">${sceneSvg(k, 'near')}</div>
  <div class="walker" style="filter:${filt(st.dye, st.finish) || 'none'}">${walkPet()}</div>
  <div class="tag"><b>${esc(st.name)} is at the ${a.name.toLowerCase()}</b><span id="tt">${T.txt}</span></div><div class="tbar"><i id="tp" style="width:${T.pc}%"></i></div></div>`;
}
setInterval(() => { if (!st || !st.trip) return; const t = document.getElementById('tt'), p = document.getElementById('tp'); if (!t) return; const T = tripLeft(); t.textContent = T.txt; p.style.width = T.pc + '%'; }, 15000);
// ---- focus mode: a tree grows while the timer runs
const TREE = [
  `${R(6, 13, 4, 1, '#8a5a33')}${R(7, 12, 2, 1, '#6b4a3a')}${R(7, 11, 1, 1, '#9ad66f')}`,
  `${R(6, 13, 4, 1, '#8a5a33')}${R(7, 9, 1, 4, '#4fbf6a')}${R(5, 8, 2, 2, '#6fcf6a')}${R(8, 7, 2, 2, '#6fcf6a')}`,
  `${R(6, 13, 4, 1, '#8a5a33')}${R(7, 8, 2, 5, '#8a5a33')}${R(4, 4, 8, 5, '#4fbf6a')}${R(5, 3, 6, 1, '#6fcf6a')}${R(5, 5, 2, 1, '#9ad66f')}`,
  `${R(5, 13, 6, 1, '#8a5a33')}${R(7, 8, 2, 6, '#8a5a33')}${R(3, 3, 10, 6, '#3f9a4a')}${R(4, 2, 8, 1, '#4fbf6a')}${R(5, 4, 3, 1, '#9ad66f')}${R(9, 6, 2, 1, '#6fcf6a')}`,
  `${R(5, 13, 6, 1, '#8a5a33')}${R(7, 8, 2, 6, '#8a5a33')}${R(2, 2, 12, 7, '#3f9a4a')}${R(4, 1, 8, 1, '#4fbf6a')}${R(4, 3, 3, 1, '#9ad66f')}${R(9, 6, 2, 1, '#6fcf6a')}${R(4, 6, 1, 1, '#f0645a')}${R(10, 4, 1, 1, '#f0645a')}${R(7, 7, 1, 1, '#f0645a')}`];
const treeSvg = (i, cls) => `<svg class="${cls || 'tr'}" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${TREE[i]}</svg>`;
const stageOf = p => p < .15 ? 0 : p < .4 ? 1 : p < .7 ? 2 : p < 1 ? 3 : 4;
const fclock = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 3600) ? Math.floor(s / 3600) + ':' + String(Math.floor(s % 3600 / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0') : String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
const fprog = () => { const f = st.focus, tot = f.mins * 60000; return Math.max(0, Math.min(1, 1 - (f.end - Date.now()) / tot)); };
function focusView() {
  const f = st.focus, p = fprog();
  return `<div class="focus"><h1>Focus</h1><p class="say bub">${f.what ? esc(f.what) : 'Put the phone down. ' + esc(st.name) + ' is keeping you company.'}</p>
  <div class="lcd fscene"><div id="ftree">${treeSvg(stageOf(p), 'tr huge')}</div><div class="fpet" style="filter:${filt(st.dye, st.finish) || 'none'}">${walkPet()}</div></div>
  <div class="ftime" id="ft">${fclock(f.end - Date.now())}</div><p class="say">${esc(petSays(Date.now()))}</p><div class="xp"><i id="fp" style="width:${Math.round(p * 100)}%"></i></div>
  <h2 class="grp">Background sound</h2><div class="chips">${[['', 'Quiet'], ['rain', 'Rain'], ['fire', 'Fireside'], ['night', 'Crickets']].map(([k, l]) => `<button class="chip${(prefs.amb || '') === k ? ' sel' : ''}" data-amb="${k}">${l}</button>`).join('')}</div>
  <button class="link" data-a="fhide">Back to the app (the timer keeps going)</button><button class="link" data-a="fstop">Give up (no penalty)</button></div>`;
}
function ftick() {
  if (!st || !st.focus) { clearInterval(focTimer); return; } const f = st.focus, ms = f.end - Date.now();
  if (ms <= 0) { clearInterval(focTimer); focusOpen = false; draw(); return; }
  const t = document.getElementById('ft'), p = document.getElementById('fp'), tr = document.getElementById('ftree'); if (!t) return; const pr = fprog(); t.textContent = fclock(ms); p.style.width = Math.round(pr * 100) + '%';
  const s = stageOf(pr); if (tr && tr.dataset.s !== String(s)) { tr.dataset.s = s; tr.innerHTML = treeSvg(s, 'tr huge'); }
}
const focusStartUi = () => { focusOpen = true; clearInterval(focTimer); focTimer = setInterval(ftick, 1000); };
const FOCUSLEFT = () => Pet.FCAP - (st.fday && st.fday.day === Pet.dayKey(Date.now()) ? st.fday.c : 0);
const flen = k => k >= 60 ? k / 60 + ' h' : k + ' min';
function focusBox() {
  const forest = st.forest || 0;
  if (st.focus) { const left = Math.max(0, Math.ceil((st.focus.end - Date.now()) / 60000)); return `<h2 class="grp">Focus time</h2><div class="panel" style="margin:0 3px;padding:10px 12px"><b>${left} min to go</b><div class="trees">${treeSvg(stageOf(fprog()), 'tr')}</div></div><button class="big small" data-a="fopen">Open the focus screen</button><button class="link" data-a="fstop">Give up (no penalty)</button>`; }
  return `<h2 class="grp">Focus time</h2><p class="say" style="text-align:left">Pick a length, put the phone down and a tree grows. You earn 1 coin per ${Pet.FRATE} minutes, up to ${Pet.FCAP} coins a day (${FOCUSLEFT()} left today). Giving up costs nothing.</p>
  <label class="nm"><span>What are you working on? (optional)</span><input id="fw" maxlength="30" autocomplete="off" placeholder="Essay, revision, reading..."></label>
  <div class="chips">${Pet.FOCUS.map(k => `<button class="chip" data-focus="${k}">${flen(k)}</button>`).join('')}</div>
  ${forest ? `<p class="say" style="text-align:left">Your focus forest: ${forest} ${forest === 1 ? 'tree' : 'trees'}</p><div class="trees">${Array.from({ length: Math.min(forest, 14) }, (_, i) => treeSvg(3 + (i % 2))).join('')}</div>` : ''}`;
}
function outingClick(d) {
  if (d.a === 'fopen') { focusStartUi(); draw(); return true; }
  if (d.a === 'fhide') { focusOpen = false; clearInterval(focTimer); draw(); return true; }
  if (d.a === 'fstop') { delete st.focus; focusOpen = false; clearInterval(focTimer); save(); draw(); return true; }
  if (d.focus) { const r = Pet.focusStart(st, +d.focus, Date.now(), (document.getElementById('fw') || {}).value); if (r.ok) { st = r.s; save(); focusStartUi(); } draw(); return true; }
  return false;
}
