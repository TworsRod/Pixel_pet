// The garden scene: a fenced lawn with raised beds you tap to plant and harvest. Beds you have not unlocked yet are overgrown.
const CROP = { // palette per crop: [leaf, leaf light, bloom, bloom centre]
  daisy: ['#3f9a4a', '#6fcf6a', '#ffffff', '#ffd13f'], tulip: ['#3f9a4a', '#6fcf6a', '#f0645a', '#c43d3d'], herb: ['#2f8a4a', '#8fdc7a', '#4fbf6a', '#2f8a4a'],
  berry: ['#2f7a3f', '#4fbf6a', '#d9503f', '#ff8f8f'], carrot: ['#3f9a4a', '#8fdc7a', '#f0902e', '#ffb86a'], mushroom: ['#6b4a3a', '#8a5a33', '#e8505b', '#ffffff'] };
const bed = (inner) => `${R(0, 0, 12, 12, '#6b4226')}${R(1, 1, 10, 10, '#8a5a33')}${R(1, 3, 10, 1, '#7a4a2a')}${R(1, 6, 10, 1, '#7a4a2a')}${R(1, 9, 10, 1, '#7a4a2a')}${R(0, 0, 12, 1, '#c98a5a')}${R(0, 11, 12, 1, '#4a2c16')}${inner}`;
function cropArt(k, stage) { // stage 0 seed, 1 sprout, 2 growing, 3 ripe
  const [l, ll, b, bc] = CROP[k] || CROP.daisy;
  if (stage === 0) return R(4, 6, 1, 1, '#d9b04a') + R(7, 5, 1, 1, '#d9b04a') + R(5, 8, 1, 1, '#d9b04a') + R(5, 4, 2, 2, '#6b4226') + R(6, 3, 1, 1, ll);
  if (stage === 1) return R(5, 2, 1, 8, l) + R(6, 2, 1, 8, ll) + R(3, 4, 2, 1, l) + R(7, 3, 2, 1, ll) + R(4, 5, 1, 1, l) + R(8, 4, 1, 1, ll);
  if (k === 'mushroom') return stage === 2 ? R(5, 6, 2, 3, '#f2e6c8') + R(4, 5, 4, 2, '#c8a07a') + R(3, 8, 1, 1, '#f2e6c8') : R(5, 6, 2, 4, '#f2e6c8') + R(3, 3, 6, 3, b) + R(2, 5, 8, 1, b) + R(4, 4, 1, 1, bc) + R(7, 3, 1, 1, bc) + R(8, 5, 1, 1, bc) + R(1, 8, 3, 2, '#f2e6c8') + R(1, 7, 3, 1, '#d9503f') + R(9, 8, 2, 2, '#f2e6c8');
  if (k === 'carrot') return stage === 2 ? R(4, 3, 1, 5, l) + R(6, 2, 1, 6, ll) + R(8, 3, 1, 5, l) + R(5, 3, 1, 4, ll) + R(7, 3, 1, 4, l) : R(3, 2, 1, 5, l) + R(5, 1, 1, 6, ll) + R(7, 1, 1, 6, l) + R(9, 2, 1, 5, ll) + R(4, 3, 1, 3, ll) + R(6, 2, 1, 4, l) + R(8, 3, 1, 3, ll) + R(5, 7, 2, 2, b) + R(5, 9, 2, 1, bc) + R(2, 8, 2, 1, b) + R(9, 8, 2, 1, b);
  if (k === 'berry') return stage === 2 ? R(3, 4, 6, 5, l) + R(4, 3, 4, 1, ll) + R(5, 5, 1, 1, '#ff8f8f') : R(2, 3, 8, 6, l) + R(3, 2, 6, 1, ll) + R(3, 4, 1, 1, b) + R(6, 3, 1, 1, b) + R(8, 5, 1, 1, b) + R(4, 6, 1, 1, b) + R(7, 7, 1, 1, b) + R(3, 4, 1, 1, bc) + R(6, 6, 1, 1, bc) + R(5, 8, 1, 1, b);
  if (k === 'herb') return stage === 2 ? R(3, 4, 6, 5, l) + R(4, 3, 4, 1, ll) + R(5, 2, 2, 1, ll) : R(2, 4, 8, 5, l) + R(3, 3, 6, 1, ll) + R(4, 2, 4, 1, ll) + R(5, 1, 2, 1, ll) + R(3, 5, 1, 2, ll) + R(7, 6, 1, 2, ll) + R(5, 5, 2, 1, ll) + R(1, 7, 1, 2, l) + R(10, 7, 1, 2, l);
  // flowers: daisy and tulip
  const stem = R(5, 5, 1, 5, l) + R(6, 5, 1, 5, ll) + R(3, 8, 2, 1, l) + R(7, 7, 2, 1, ll);
  if (stage === 2) return stem + R(4, 3, 4, 2, ll) + R(5, 2, 2, 1, b);
  return k === 'tulip' ? stem + R(4, 2, 4, 4, b) + R(4, 1, 1, 1, b) + R(7, 1, 1, 1, b) + R(5, 3, 2, 2, bc) + R(2, 6, 2, 1, l) : stem + R(3, 2, 6, 1, b) + R(3, 5, 6, 1, b) + R(3, 3, 1, 2, b) + R(8, 3, 1, 2, b) + R(4, 3, 4, 2, bc) + R(5, 1, 2, 1, b) + R(5, 6, 2, 1, b);
}
const lockedArt = () => `${R(0, 0, 12, 12, '#5aa84a')}${[[1, 2], [4, 1], [8, 3], [2, 7], [9, 8], [6, 9]].map(([x, y]) => R(x, y, 1, 3, '#3f8f3a') + R(x + 1, y + 1, 1, 2, '#4fbf6a')).join('')}${R(5, 5, 4, 3, '#8a8aa0')}${R(5, 5, 4, 1, '#b3b3c8')}${R(4, 6, 1, 2, '#6a6a80')}${R(1, 9, 3, 2, '#8a8aa0')}`;
const plotSvg = (inner) => `<svg class="pa" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">${inner}</svg>`;
const PX = [1.8, 13.3, 24.8, 36.3], PY = [13, 35], PW = 9.5; // bed positions in scene units (scene is 48 x 60)
function gardenBg() {
  const stripes = Array.from({ length: 10 }, (_, i) => R(0, i * 6, 48, 6, i % 2 ? '#74d46f' : '#6fcf6a')).join('');
  const hedge = R(0, 0, 48, 4, '#3f8f4a') + R(0, 3, 48, 1, '#2f7a3f') + Array.from({ length: 12 }, (_, i) => R(i * 4 + 1, 1, 2, 1, '#5fae5a')).join('');
  const fence = Array.from({ length: 16 }, (_, i) => R(i * 3, 5, 2, 5, '#f2e6c8') + R(i * 3, 5, 2, 1, '#fff9e6') + R(i * 3, 9, 2, 1, '#d9c9a0')).join('') + R(0, 6, 48, 1, '#d9c9a0') + R(0, 8, 48, 1, '#d9c9a0');
  const path = R(0, 29, 48, 4, '#c9b98f') + R(0, 29, 48, 1, '#b3a37a') + R(0, 32, 48, 1, '#a39374') + Array.from({ length: 10 }, (_, i) => R(i * 5 + (i % 2) * 2, 30 + i % 2, 3, 1, '#d9c9a0') + R(i * 5 + 1, 31, 2, 1, '#b3a37a')).join('');
  const pond = [[5, 52, 8], [3, 53, 12], [2, 54, 14], [2, 55, 14], [3, 56, 12], [5, 57, 8]].map(([x, y, w]) => R(x, y, w, 1, '#2c6fb0')).join('') + [[6, 53, 6], [4, 54, 10], [4, 55, 10], [4, 56, 10], [6, 57, 6]].map(([x, y, w]) => R(x, y, w, 1, '#3d8fd8')).join('') + R(5, 54, 3, 1, '#8fd0ff') + R(9, 55, 3, 1, '#2f9a4a') + R(10, 54, 1, 1, '#f59ab8');
  const bench = R(17, 54, 12, 2, '#a66a3a') + R(17, 51, 12, 2, '#c98a5a') + R(18, 56, 1, 3, '#6b4226') + R(27, 56, 1, 3, '#6b4226') + R(17, 53, 1, 1, '#6b4226') + R(28, 53, 1, 1, '#6b4226');
  const can = R(34, 54, 6, 4, '#5aa9e6') + R(34, 54, 6, 1, '#8fcdf5') + R(40, 54, 3, 1, '#5aa9e6') + R(42, 53, 1, 1, '#5aa9e6') + R(32, 54, 2, 3, '#3f7fb8') + R(33, 53, 1, 1, '#3f7fb8');
  const pots = [44, 40].map((x, i) => i ? '' : R(x, 55, 3, 3, '#c9703a') + R(x - 1, 55, 5, 1, '#e8905a') + R(x + 1, 51, 1, 4, '#3f9a4a') + R(x, 50, 3, 2, '#f59ab8') + R(x + 1, 50, 1, 1, '#ffd13f')).join('');
  const bits = [[4, 38], [8, 49], [20, 11], [44, 12], [46, 34], [3, 28], [30, 49]].map(([x, y], i) => R(x, y, 1, 2, '#3f9a4a') + R(x, y - 1, 1, 1, ['#fff', '#ffd13f', '#f59ab8'][i % 3])).join('');
  return `<svg class="gbg" viewBox="0 0 48 60" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true">${stripes}${hedge}${fence}${path}${bits}${pond}${bench}${can}${pots}</svg>`;
}
function gardenScene(n, g, now) {
  const items = Array.from({ length: PX.length * PY.length }, (_, i) => {
    const x = PX[i % 4], y = PY[Math.floor(i / 4)], pos = `left:${(x / 48 * 100).toFixed(2)}%;top:${(y / 60 * 100).toFixed(2)}%;width:${(PW / 48 * 100).toFixed(2)}%`;
    if (i >= n) { const lv = Life.PLOTLV[i]; return `<div class="gp lock" style="${pos}">${plotSvg(lockedArt())}<small>Level ${lv}</small></div>`; }
    const p = g[i];
    if (!p) return `<button class="gp" style="${pos}" data-plot="${i}" aria-label="Empty bed ${i + 1}">${plotSvg(bed(''))}<small>Empty</small></button>`;
    const r = Life.ready(p, now), total = Life.SEEDS[p.seed] * 36e5, pc = Math.min(1, (now - p.t) / total), stage = r ? 3 : pc < .34 ? 0 : pc < .67 ? 1 : 2;
    return `<button class="gp${r ? ' ripe' : ''}" style="${pos}" data-plot="${i}" aria-label="${Life.ING[p.seed]}, ${r ? 'ready to harvest' : 'growing'}">${plotSvg(bed(cropArt(p.seed, stage)))}<small>${r ? 'Pick me' : left(p.t + total - now)}</small>${r ? '<i class="sp1"></i><i class="sp2"></i>' : ''}</button>`;
  }).join('');
  return `<div class="garden">${gardenBg()}${items}<div class="gwalk">${walkPet()}</div></div>`;
}
