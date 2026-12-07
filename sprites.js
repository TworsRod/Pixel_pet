// Pixel pet art. Each breed is a list of shapes on a 32x32 grid, rasterised to pixels at load time,
// then shaded (light from top-left) and outlined automatically. No image files needed.
// ops: ['e',cx,cy,rx,ry,key,'o'] ellipse  ['p',[x,y,x,y,...],key,'o'] polygon  ['r',x,y,w,h,key] rect  ['x',[[x,y],...],key] pixels   ('o' = draw an inner contour)
(function (root) {
  const N = 32;
  const mix = (h, t, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.substr(i, 2), 16) * (1 - k) + parseInt(t.substr(i, 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const inPoly = (px, py, p) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { if ((p[i + 1] > py) !== (p[j + 1] > py) && px < (p[j] - p[i]) * (py - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; } return c; };
  const mirror = (pts, w = 32) => pts.map((v, i) => i % 2 ? v : w - v);

  const B = {};
  const add = (id, name, group, pal, eyes, ops, o = {}) => { B[id] = Object.assign({ id, name, group, pal, eyes, ops, cheeks: [[7, 16], [23, 16]], eyeCol: '#2b2140' }, o); };
  const FEET = (k, y = 30, rx = 3.2) => [['e', 10, y, rx, 1.8, k, 'o'], ['e', 22, y, rx, 1.8, k, 'o']];
  const CATMOUTH = ['x', [[14, 18], [15, 19], [16, 18], [17, 19], [18, 18]], 'n'];
  const DOGMOUTH = ['x', [[15, 19], [16, 20], [17, 20], [18, 19]], 'n'];
  const stripes = (k, list) => list.map(([x, y, w, h]) => ['r', x, y, w, h, k]);

  // ---- Dogs
  add('corgi', 'Corgi', 'Dogs', { m: '#ee9a3a', l: '#fff3df', a: '#ff9fb0', n: '#3a2428' }, [[9, 11, 2, 3], [21, 11, 2, 3]], [
    ['e', 26, 26, 2.5, 2.5, 'm'], ['e', 16, 26, 9, 5, 'm', 'o'], ['e', 16, 28, 6, 3, 'l'], ...FEET('l'),
    ['p', [5, 10, 6, 0, 14, 5], 'm', 'o'], ['p', [7, 8, 7, 3, 11, 6], 'a'], ['p', [27, 10, 26, 0, 18, 5], 'm', 'o'], ['p', [25, 8, 25, 3, 21, 6], 'a'],
    ['e', 16, 13, 11, 9, 'm', 'o'], ['p', [16, 5, 12, 15, 20, 15], 'l'], ['e', 10, 17, 5, 4, 'l'], ['e', 22, 17, 5, 4, 'l'], ['e', 16, 18, 6, 4, 'l'],
    ['r', 14, 16, 4, 2, 'n'], DOGMOUTH, ['r', 16, 21, 2, 2, 'a']]);
  add('husky', 'Husky', 'Dogs', { m: '#8793a1', l: '#ffffff', d: '#3d4552', a: '#ff9fb0', n: '#25252d' }, [[9, 11, 2, 3], [21, 11, 2, 3]], [
    ['e', 27, 20, 4, 6, 'm', 'o'], ['e', 28, 15, 2.5, 3, 'l'], ['e', 16, 26, 9, 5, 'm', 'o'], ['e', 16, 27, 6, 4, 'l'], ...FEET('l'),
    ['p', [6, 10, 7, 0, 14, 5], 'm', 'o'], ['p', [8, 8, 8, 3, 11, 6], 'd'], ['p', [26, 10, 25, 0, 18, 5], 'm', 'o'], ['p', [24, 8, 24, 3, 21, 6], 'd'],
    ['e', 16, 13, 11, 9, 'm', 'o'], ['e', 16, 8, 9, 4, 'd'], ['e', 16, 16, 8, 6, 'l'], ['r', 15, 6, 2, 8, 'l'], ['x', [[10, 8], [11, 8], [21, 8], [22, 8]], 'l'],
    ['e', 16, 19, 5, 3, 'l'], ['r', 14, 16, 4, 2, 'n'], DOGMOUTH], { eyeCol: '#5fc8ff', ol: '#2a3038' });
  add('dalmatian', 'Dalmatian', 'Dogs', { m: '#fafafa', l: '#ffffff', d: '#25252d', a: '#ff9fb0', n: '#25252d' }, [[10, 11, 2, 3], [20, 11, 2, 3]], [
    ['e', 27, 24, 1.8, 4, 'm', 'o'], ['e', 16, 26, 9, 5, 'm', 'o'], ...stripes('d', [[11, 24, 2, 2], [19, 26, 2, 2], [15, 22, 2, 2], [22, 23, 3, 2]]), ...FEET('m'),
    ['e', 16, 13, 11, 9, 'm', 'o'], ...stripes('d', [[13, 6, 2, 2], [20, 5, 3, 2], [17, 9, 1, 1]]),
    ['e', 5, 13, 4, 7, 'd', 'o'], ['e', 27, 13, 4, 7, 'd', 'o'], ['e', 16, 18, 5, 4, 'l'], ['r', 14, 16, 4, 2, 'n'], DOGMOUTH, ['r', 16, 21, 2, 2, 'a']], { ol: '#5b6270' });

  // ---- Cats
  const catOps = (tail, ear, inner, extra, feet, over = []) => [
    ['e', 27, 22, 3, 7, tail, 'o'], ['e', 16, 26, 9, 5, 'm', 'o'], ['e', 16, 28, 5, 3, 'l'], ...FEET(feet || 'l'),
    ['p', [6, 10, 7, 1, 14, 6], ear, 'o'], ['p', [8, 8, 8, 4, 11, 6], inner], ['p', [26, 10, 25, 1, 18, 6], ear, 'o'], ['p', [24, 8, 24, 4, 21, 6], inner],
    ['e', 16, 13, 11, 9, 'm', 'o'], ...extra, ['e', 16, 18, 5, 3, 'l'], ...over, ['r', 15, 16, 2, 1, 'n'], CATMOUTH];
  add('tabby', 'Tabby cat', 'Cats', { m: '#f2a24f', l: '#fff0d8', d: '#c76a22', a: '#ff9fb0', n: '#ff7a90' }, [[9, 11, 2, 3], [21, 11, 2, 3]],
    catOps('m', 'm', 'a', [...stripes('d', [[15, 4, 2, 3], [12, 5, 1, 3], [19, 5, 1, 3], [5, 13, 3, 1], [5, 16, 3, 1], [24, 13, 3, 1], [24, 16, 3, 1]])]).concat(
      stripes('d', [[25, 18, 5, 1], [25, 21, 5, 1], [25, 24, 5, 1], [9, 23, 1, 3], [22, 23, 1, 3], [15, 22, 2, 2]])));
  add('siamese', 'Siamese cat', 'Cats', { m: '#f6e8d0', l: '#fff8ec', d: '#6a4b3c', a: '#a07860', n: '#e58a96' }, [[9, 11, 2, 3], [21, 11, 2, 3]],
    catOps('d', 'd', 'a', [], 'd', [['e', 16, 18, 4.5, 3.5, 'd'], ['r', 15, 11, 2, 6, 'd']]), { eyeCol: '#4aa8ff', ol: '#6a4b3c' });
  add('blackcat', 'Black cat', 'Cats', { m: '#3c3c52', l: '#55556f', d: '#2a2a3c', a: '#ff9fb0', n: '#ff7a90' }, [[9, 11, 3, 3], [20, 11, 3, 3]],
    catOps('m', 'm', 'a', []), { eyeCol: '#ffd23f', ol: '#14141f' });

  // ---- Birds
  add('budgie', 'Budgie', 'Birds', { m: '#58c95f', g: '#8ee27a', w: '#3fa84a', y: '#ffe75a', d: '#2a2a33', b: '#3c7be0', v: '#9a6cf0', a: '#ffb02e' }, [[9, 10, 2, 3], [21, 10, 2, 3]], [
    ['p', [14, 27, 18, 27, 18, 31, 14, 31], 'b', 'o'], ['e', 16, 22, 8, 7, 'm', 'o'], ['e', 16, 24, 5, 5, 'g'], ['e', 7, 22, 3, 6, 'w', 'o'], ['e', 25, 22, 3, 6, 'w', 'o'],
    ...stripes('d', [[5, 19, 4, 1], [5, 22, 4, 1], [23, 19, 4, 1], [23, 22, 4, 1]]), ['r', 12, 28, 3, 2, 'a'], ['r', 18, 28, 3, 2, 'a'],
    ['e', 16, 12, 9, 8, 'y', 'o'], ['x', [[11, 6], [13, 5], [15, 4], [17, 4], [19, 5], [21, 6], [12, 8], [14, 7], [18, 7], [20, 8]], 'd'],
    ['e', 8, 16, 1.6, 1.4, 'v'], ['e', 24, 16, 1.6, 1.4, 'v'], ['x', [[12, 19], [16, 20], [20, 19]], 'd'], ['r', 14, 13, 4, 2, 'b'], ['p', [14, 15, 18, 15, 16, 18], 'a', 'o']], { cheeks: [] });
  add('cockatiel', 'Cockatiel', 'Birds', { m: '#a7aeb9', n2: '#8a919c', w: '#ffffff', y: '#ffe05a', a: '#ff8a3d', d: '#6b7280' }, [[11, 11, 2, 3], [19, 11, 2, 3]], [
    ['p', [13, 27, 19, 27, 18, 31, 14, 31], 'd', 'o'], ['e', 16, 22, 8, 7, 'm', 'o'], ['e', 7, 22, 3, 6, 'n2', 'o'], ['e', 25, 22, 3, 6, 'n2', 'o'],
    ['r', 5, 19, 2, 4, 'w'], ['r', 25, 19, 2, 4, 'w'], ['r', 12, 28, 3, 2, 'a'], ['r', 18, 28, 3, 2, 'a'],
    ['p', [12, 8, 9, 1, 15, 6], 'y', 'o'], ['p', [14, 7, 14, 0, 18, 6], 'y', 'o'], ['p', [17, 7, 21, 2, 21, 8], 'y', 'o'],
    ['e', 16, 12, 9, 8, 'm', 'o'], ['e', 16, 13, 7, 6, 'y'], ['e', 10, 16, 2.5, 2.5, 'a'], ['e', 22, 16, 2.5, 2.5, 'a'], ['p', [14, 14, 18, 14, 16, 18], 'd', 'o']], { cheeks: [] });
  add('owl', 'Owl', 'Birds', { m: '#9a6b45', l: '#f2dcb8', d: '#6b4529', a: '#ffb02e' }, [[10, 10, 3, 4], [19, 10, 3, 4]], [
    ['e', 16, 19, 12, 11, 'm', 'o'], ['e', 16, 23, 7, 7, 'l'], ['x', [[13, 21], [14, 22], [15, 21], [17, 21], [18, 22], [19, 21], [13, 25], [14, 26], [15, 25], [17, 25], [18, 26], [19, 25]], 'd'],
    ['p', [7, 9, 6, 0, 13, 5], 'd', 'o'], ['p', [25, 9, 26, 0, 19, 5], 'd', 'o'], ['e', 5, 21, 3, 7, 'd', 'o'], ['e', 27, 21, 3, 7, 'd', 'o'],
    ['e', 11, 12, 6, 6, 'l', 'o'], ['e', 21, 12, 6, 6, 'l', 'o'], ['p', [15, 14, 17, 14, 16, 18], 'a', 'o'], ['r', 11, 29, 3, 2, 'a'], ['r', 18, 29, 3, 2, 'a']], { cheeks: [], head: [0, 16, 14, 10, 8] });
  add('duckling', 'Duckling', 'Birds', { m: '#ffe45e', l: '#fff5b0', d: '#e6b800', a: '#ff9a2e' }, [[10, 10, 2, 3], [20, 10, 2, 3]], [
    ['p', [24, 22, 30, 15, 29, 25], 'm', 'o'], ['e', 16, 24, 10, 7, 'm', 'o'], ['e', 10, 25, 4.5, 3, 'd', 'o'], ['e', 11, 31, 3, 1.2, 'a'], ['e', 21, 31, 3, 1.2, 'a'],
    ['p', [14, 5, 16, 0, 19, 5], 'm', 'o'], ['e', 16, 12, 9, 8, 'm', 'o'], ['e', 16, 17, 5, 2.4, 'a', 'o']]);

  // ---- Reptiles
  add('gecko', 'Leopard gecko', 'Reptiles', { m: '#f2d27a', l: '#fff1c0', d: '#5a4631', a: '#ff9fb0', n: '#7a5a3a' }, [[8, 6, 3, 3], [21, 6, 3, 3]], [
    ['e', 28, 17, 2.5, 6, 'm', 'o'], ['e', 27, 25, 4, 5, 'm', 'o'], ...stripes('d', [[27, 12, 3, 1], [27, 15, 3, 1], [25, 21, 4, 1], [25, 24, 4, 1], [24, 27, 4, 1]]),
    ['e', 15, 25, 10, 5, 'm', 'o'], ['e', 15, 27, 6, 3, 'l'], ['e', 7, 30, 3, 1.8, 'm', 'o'], ['e', 23, 30, 3, 1.8, 'm', 'o'], ['x', [[5, 31], [7, 31], [9, 31], [21, 31], [23, 31], [25, 31]], 'd'],
    ['e', 9, 7, 3.6, 3.6, 'm', 'o'], ['e', 23, 7, 3.6, 3.6, 'm', 'o'], ['e', 16, 13, 9, 7, 'm', 'o'], ['e', 16, 18, 5.5, 3.5, 'm'],
    ...stripes('d', [[13, 8, 2, 2], [18, 9, 2, 1], [11, 14, 2, 1], [21, 14, 2, 2], [16, 11, 1, 1], [10, 22, 2, 2], [15, 23, 2, 1], [19, 21, 2, 2], [13, 26, 2, 1], [8, 25, 1, 1]]),
    ['x', [[12, 19], [13, 20], [14, 20], [15, 20], [16, 20], [17, 20], [18, 20], [19, 19]], 'n'], ['x', [[15, 16], [17, 16]], 'n']], { cheeks: [[8, 15], [22, 15]] });
  add('turtle', 'Turtle', 'Reptiles', { m: '#6fcf6a', s: '#4f9a4a', h: '#86d06a', a: '#ff9fb0', n: '#2d6a35' }, [[11, 9, 2, 3], [19, 9, 2, 3]], [
    ['e', 5, 29, 3, 2.2, 'm', 'o'], ['e', 27, 29, 3, 2.2, 'm', 'o'], ['e', 16, 22, 13, 9, 's', 'o'],
    ['e', 16, 19, 3.5, 2.5, 'h'], ['e', 9, 22, 3, 2.5, 'h'], ['e', 23, 22, 3, 2.5, 'h'], ['e', 12, 27, 3.5, 2, 'h'], ['e', 20, 27, 3.5, 2, 'h'],
    ['e', 16, 11, 8, 7, 'm', 'o'], ['x', [[14, 14], [15, 15], [16, 15], [17, 15], [18, 14]], 'n']], { cheeks: [[9, 13], [21, 13]] });
  add('dragon', 'Bearded dragon', 'Reptiles', { m: '#c9a063', l: '#f3e2b5', d: '#7a5a35', s: '#e0c07f', b: '#5a3f25', a: '#ff9fb0', n: '#4a3320' }, [[11, 10, 2, 3], [19, 10, 2, 3]], [
    ['e', 27, 24, 3, 6, 'm', 'o'], ['e', 29, 18, 2, 3, 'm', 'o'], ['e', 16, 26, 10, 5, 'm', 'o'], ['e', 16, 28, 6, 3, 'l'], ...stripes('d', [[10, 23, 1, 4], [14, 22, 1, 5], [18, 22, 1, 5], [22, 23, 1, 4]]),
    ['e', 8, 30, 3, 1.8, 'm', 'o'], ['e', 24, 30, 3, 1.8, 'm', 'o'],
    ['p', [8, 16, 24, 16, 26, 22, 22, 20, 20, 25, 16, 21, 12, 25, 10, 20, 6, 22], 'b', 'o'],
    ['p', [7, 9, 3, 10, 6, 13], 's', 'o'], ['p', [25, 9, 29, 10, 26, 13], 's', 'o'], ['p', [6, 14, 2, 16, 7, 17], 's', 'o'], ['p', [26, 14, 30, 16, 25, 17], 's', 'o'],
    ['e', 16, 12, 8.5, 7.5, 'm', 'o'], ['e', 16, 17, 5, 3, 'm'], ['x', [[14, 5], [16, 5], [18, 5], [15, 7], [17, 7], [13, 15], [19, 15]], 'd'], ['x', [[12, 17], [13, 18], [14, 18], [15, 18], [16, 18], [17, 18], [18, 18], [19, 18], [20, 17]], 'n']], { cheeks: [[8, 14], [22, 14]] });

  // ---- Small mammals
  add('hamster', 'Hamster', 'Small pets', { m: '#e9b27a', l: '#fff2e0', d: '#b9753d', a: '#ff9fb0', n: '#e07a8c', s: '#6b4a2a', w: '#ffffff' }, [[10, 12, 2, 3], [20, 12, 2, 3]], [
    ['e', 8, 5, 3.5, 3.5, 'm', 'o'], ['e', 8, 5, 2, 2, 'a'], ['e', 24, 5, 3.5, 3.5, 'm', 'o'], ['e', 24, 5, 2, 2, 'a'],
    ['e', 16, 20, 13, 11, 'm', 'o'], ['e', 16, 26, 8, 5, 'l'], ['e', 16, 8, 7, 4, 'd'], ['e', 7, 18, 5, 5, 'l'], ['e', 25, 18, 5, 5, 'l'],
    ['e', 16, 27, 2.2, 1.6, 's', 'o'], ['e', 11, 28, 2.5, 2, 'l', 'o'], ['e', 21, 28, 2.5, 2, 'l', 'o'], ['r', 15, 18, 2, 1, 'n'], ['r', 15, 19, 1, 2, 'w'], ['r', 16, 19, 1, 2, 'w']], { cheeks: [[6, 17], [24, 17]], head: [0, 16, 15, 11, 8] });
  add('rabbit', 'Rabbit', 'Small pets', { m: '#f4f1f6', l: '#ffffff', d: '#cfc8d6', a: '#ffb0c4', n: '#ff8aa0' }, [[10, 14, 2, 3], [20, 14, 2, 3]], [
    ['e', 11, 7, 3.5, 7, 'm', 'o'], ['e', 11, 8, 1.8, 5, 'a'], ['e', 21, 7, 3.5, 7, 'm', 'o'], ['e', 21, 8, 1.8, 5, 'a'],
    ['e', 26, 27, 3, 3, 'l', 'o'], ['e', 16, 25, 9, 6, 'm', 'o'], ...FEET('l', 30, 3.5), ['e', 16, 16, 10, 8, 'm', 'o'], ['e', 16, 20, 4, 2.5, 'l'],
    ['r', 15, 18, 2, 1, 'n'], ['x', [[15, 20], [16, 21], [17, 20]], 'n']], { ol: '#7d7490', cheeks: [[7, 18], [23, 18]] });
  add('fox', 'Fox', 'Small pets', { m: '#f08a3a', l: '#fff4e4', d: '#3a2a2a', a: '#ff9fb0', n: '#2a1f22' }, [[10, 11, 2, 3], [20, 11, 2, 3]], [
    ['e', 27, 21, 4, 8, 'm', 'o'], ['e', 28, 15, 3, 3, 'l'], ['e', 16, 26, 9, 5, 'm', 'o'], ['e', 16, 27, 5, 4, 'l'], ['e', 10, 30, 3, 2, 'd', 'o'], ['e', 22, 30, 3, 2, 'd', 'o'],
    ['p', [5, 10, 6, 0, 14, 5], 'm', 'o'], ['p', [5.6, 6, 6, 0, 9.5, 2.5], 'd'], ['p', [7, 8, 7, 3, 11, 6], 'a'], ['p', [27, 10, 26, 0, 18, 5], 'm', 'o'], ['p', [26.4, 6, 26, 0, 22.5, 2.5], 'd'], ['p', [25, 8, 25, 3, 21, 6], 'a'],
    ['e', 16, 13, 11, 9, 'm', 'o'], ['e', 9, 18, 5, 4, 'l'], ['e', 23, 18, 5, 4, 'l'], ['e', 16, 19, 5, 3, 'l'], ['r', 14, 17, 3, 2, 'n']]);

  // Draw a list of shape ops onto a W x H grid. pal[key] === null punches a hole (used for glasses frames).
  function raster(ops, pal, W, H, shade) {
    const g = Array.from({ length: H }, () => Array(W).fill(null)), L = Array.from({ length: H }, () => Array(W).fill(-1)), flagged = [];
    ops.forEach((op, id) => {
      const t = op[0], put = (x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) { g[y][x] = c; L[y][x] = id; } };
      if (op[op.length - 1] === 'o') flagged.push(id);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const px = x + .5, py = y + .5;
        if (t === 'e') {
          const [, cx, cy, rx, ry, k] = op, dx = (px - cx) / rx, dy = (py - cy) / ry;
          if (dx * dx + dy * dy <= 1) { const c = pal[k], s = dx + dy; put(x, y, c === null || shade === false ? c : s < -.8 ? mix(c, '#ffffff', .26) : s > .75 ? mix(c, '#000000', .2) : c); }
        } else if (t === 'p') { if (inPoly(px, py, op[1])) put(x, y, pal[op[2]]); }
        else if (t === 'r') { const [, rx, ry, w, h, k] = op; if (x >= rx && x < rx + w && y >= ry && y < ry + h) put(x, y, pal[k]); }
        else if (t === 'x') { if (op[1].some(([a, c]) => a === x && c === y)) put(x, y, pal[op[2]]); }
      }
    });
    const at = (x, y) => (g[y] || [])[x] || null;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!g[y][x] || flagged.indexOf(L[y][x]) < 0) continue;
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, c]) => at(x + a, y + c) && L[y + c][x + a] < L[y][x])) g[y][x] = mix(g[y][x], '#000000', .35);
    }
    return g;
  }
  // Grid -> SVG rects (fill plus a 1px silhouette outline). off = 1 leaves room for the outline inside a 34x34 viewBox.
  function paint(g, ol, off) {
    const H = g.length, W = g[0].length, at = (x, y) => (g[y] || [])[x] || null; let line = '', fill = '';
    for (let y = -1; y <= H; y++) for (let x = -1; x <= W; x++) {
      const c = at(x, y);
      if (c) fill += `<rect x="${x + off}" y="${y + off}" width="1" height="1" fill="${c}"/>`;
      else if (ol && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, d]) => at(x + a, y + d))) line += `<rect x="${x + off}" y="${y + off}" width="1" height="1" fill="${ol}"/>`;
    }
    return line + fill;
  }
  const cache = {};
  const grid = id => cache[id] || (cache[id] = raster(B[id].ops, B[id].pal, N, N));

  // ---- Wardrobe. Every breed has anchors (hat = top of head, neck = base of head) found from its head shape,
  // and items are drawn in local coords: origin at the anchor, 16 units wide, y up is negative. They scale with the head.
  // Layers, bottom to top: back (cape), pet, eyes, neck (scarf, bow), face (glasses), hat.
  const ITEMS = {
    hat: {
      party: { name: 'Party hat', pal: { a: '#ff6fa5', b: '#ffe14d', c: '#ffffff' }, ops: [['p', [-4.5, 1, 4.5, 1, 0, -9], 'a', 'o'], ['x', [[-2, -2], [1, -3], [-1, -5], [0, -7]], 'b'], ['e', 0, -9.5, 1.8, 1.8, 'c', 'o']] },
      beanie: { name: 'Beanie', pal: { a: '#4aa3df', b: '#2f6fa8', c: '#ffffff' }, ops: [['e', 0, -1, 6.5, 4, 'a', 'o'], ['r', -7, 0, 14, 3, 'b'], ['e', 0, -5.2, 1.8, 1.8, 'c', 'o']] },
      crown: { name: 'Crown', pal: { a: '#ffd23f', b: '#e34b6a', c: '#fff3b0' }, ops: [['p', [-5.5, 1.5, -5.5, -5, -2.7, -2.5, 0, -6.5, 2.7, -2.5, 5.5, -5, 5.5, 1.5], 'a', 'o'], ['x', [[0, -2], [-3, -1], [3, -1]], 'b'], ['x', [[-5, -5], [0, -6], [5, -5]], 'c']] },
      tophat: { name: 'Top hat', pal: { a: '#2b2a36', b: '#e34b6a' }, ops: [['r', -7, -1, 14, 2, 'a', 'o'], ['r', -4, -8, 8, 7, 'a', 'o'], ['r', -4, -3, 8, 2, 'b']] }
    },
    face: {
      glasses: { name: 'Round glasses', pal: { f: '#2b2a36', h: null }, eyes: (c, r) => [['e', c[0], c[1], r, r, 'f'], ['e', c[0], c[1], r - 1, r - 1, 'h']], bridge: 'f' },
      shades: { name: 'Sunglasses', pal: { f: '#1b1b24', h: '#2a2a3a', g: '#8aa0ff' }, eyes: (c, r) => [['e', c[0], c[1], r, r - .5, 'f'], ['e', c[0], c[1], r - .8, r - 1.2, 'h'], ['x', [[Math.round(c[0] - r + 1.5), Math.round(c[1] - r + 1.5)]], 'g']], bridge: 'f' }
    },
    neck: {
      scarf: { name: 'Red scarf', pal: { a: '#e8505b', b: '#ffd6d9' }, ops: [['e', 0, 1.2, 7.5, 2.2, 'a', 'o'], ['p', [2, 1.5, 6, 1.5, 6.5, 8, 3.5, 7.5], 'a', 'o'], ['x', [[3, 5], [5, 5], [4, 3], [6, 3]], 'b']] },
      scarf2: { name: 'Blue scarf', pal: { a: '#4a8be0', b: '#cfe3ff' }, ops: [['e', 0, 1.2, 7.5, 2.2, 'a', 'o'], ['p', [2, 1.5, 6, 1.5, 6.5, 8, 3.5, 7.5], 'a', 'o'], ['x', [[3, 5], [5, 5], [4, 3], [6, 3]], 'b']] },
      bow: { name: 'Bow tie', pal: { a: '#9b5de5', b: '#6a3cb0' }, ops: [['p', [-6, -1.5, 0, 1, -6, 3.5], 'a', 'o'], ['p', [6, -1.5, 0, 1, 6, 3.5], 'a', 'o'], ['r', -1, -0.5, 2, 3, 'b', 'o']] }
    },
    back: {
      cape: { name: 'Red cape', pal: { a: '#d93a4a', b: '#ffd23f' }, ops: [['p', [-7, 0, 7, 0, 11, 14, -11, 14], 'a', 'o'], ['x', [[0, 1]], 'b']] }
    }
  };
  const SLOTS = ['back', 'neck', 'face', 'hat'];
  const wardrobe = () => SLOTS.reduce((o, s) => (o[s] = Object.keys(ITEMS[s]).map(k => ({ id: k, name: ITEMS[s][k].name })), o), {});

  function anchors(b) {
    if (b._a) return b._a;
    const e = b.eyes, mx = (e[0][0] + e[e.length - 1][0] + e[e.length - 1][2]) / 2, my = e[0][1] + e[0][3] / 2;
    let h = null;
    b.ops.forEach(op => { if (op[0] === 'e' && Math.pow((mx - op[1]) / op[3], 2) + Math.pow((my - op[2]) / op[4], 2) <= 1 && (!h || op[3] * op[4] > h[3] * h[4])) h = op; });
    h = b.head || (h ? [0, h[1], h[2], h[3], h[4]] : [0, 16, 13, 10, 8]);
    return (b._a = { hat: [h[1], h[2] - h[4] + 1.6, h[3] * 1.5], neck: [h[1], h[2] + h[4] + .6, h[3] * 1.7] });
  }
  const place = (ops, [ax, ay, w]) => {
    const s = w / 16, R = Math.round;
    return ops.map(op => {
      const t = op[0];
      if (t === 'e') return ['e', ax + op[1] * s, ay + op[2] * s, op[3] * s, op[4] * s].concat(op.slice(5));
      if (t === 'p') return ['p', op[1].map((v, i) => i % 2 ? ay + v * s : ax + v * s), op[2]].concat(op.slice(3));
      if (t === 'r') return ['r', R(ax + op[1] * s), R(ay + op[2] * s), Math.max(1, R(op[3] * s)), Math.max(1, R(op[4] * s)), op[5]];
      return ['x', op[1].map(([x, y]) => [R(ax + x * s), R(ay + y * s)]), op[2]];
    });
  };
  const lcache = {};
  function itemLayer(b, slot, key) {
    const it = ITEMS[slot] && ITEMS[slot][key]; if (!it) return '';
    const ck = b.id + slot + key; if (lcache[ck] !== undefined) return lcache[ck];
    let ops;
    if (it.eyes) {
      const e = b.eyes, cs = [e[0], e[e.length - 1]].map(([x, y, w, h]) => [x + w / 2, y + h / 2]), r = Math.max(2.4, Math.max(e[0][2], e[0][3]) / 2 + 1.4);
      ops = cs.flatMap(c => it.eyes(c, r)).concat([['r', Math.round(cs[0][0] + r - .5), Math.round(cs[0][1] - 1), Math.max(1, Math.round(cs[1][0] - cs[0][0] - 2 * r + 1)), 1, it.bridge]]);
    } else ops = place(it.ops, anchors(b)[slot === 'back' ? 'neck' : slot]);
    return (lcache[ck] = paint(raster(ops, it.pal, N, N, false), it.eyes ? null : mix(Object.values(it.pal).filter(Boolean)[0], '#000000', .55), 1));
  }

  // mood: happy | sad | sleep.  size: 0..1 (growth stage).  wear: { hat, neck, face, back } item ids.
  function inner(id, mood, size, wear) {
    const b = B[id] || B.corgi, ol = b.ol || mix(b.pal.m, '#000000', .62), k = size || 1; wear = wear || {}; let eyes = '', tear = false;
    const body = paint(grid(b.id), ol, 1);
    (b.cheeks || []).forEach(([x, y]) => { eyes += `<rect x="${x + 1}" y="${y + 1}" width="2" height="1" fill="#ff9fb5" fill-opacity=".85"/>`; });
    let blink = '';
    b.eyes.forEach(([x, y, w, h]) => {
      if (mood === 'sleep') { blink += `<rect x="${x + 1}" y="${y + h - .6}" width="${w}" height=".4" fill="${b.sleepCol || '#2b2140'}"/>`; return; }
      blink += `<rect x="${x + 1}" y="${y + 1}" width="${w}" height="${h}" fill="${b.eyeCol}"/><rect x="${x + 1}" y="${y + 1}" width="1" height="1" fill="#fff"/>`;
      if (h > 2) blink += `<rect x="${x + w}" y="${y + h}" width="1" height="1" fill="#fff" fill-opacity=".55"/>`;
      if (mood === 'sad' && !tear) { tear = true; blink += `<rect x="${x + 1}" y="${y + h + 1}" width="1" height="2" fill="#7fd4ff"/>`; }
    });
    const L = s => itemLayer(b, s, wear[s]);
    return `<g transform="translate(${17 - 17 * k} ${34 - 34 * k}) scale(${k})">${L('back')}${body}${eyes}<g class="eyes">${blink}</g>${L('neck')}${L('face')}${L('hat')}</g>`;
  }
  function render(id, mood, size, wear) {
    return `<svg viewBox="0 0 34 34" shape-rendering="crispEdges" role="img" aria-label="${(B[id] || B.corgi).name}">${inner(id, mood, size, wear)}</svg>`;
  }

  // ---- Room. 48x44 grid: wall above y=30, floor below. Slots: wall, rug, left, right (floor furniture). The pet stands in the middle.
  const WALLS = { cream: ['#fde7c8', '#f5d3a3'], mint: ['#c9f0dc', '#a8dfc4'], lilac: ['#e4d6fb', '#cdb8f3'], night: ['#3b3f7a', '#2d3063'] };
  const FLOORS = { wood: ['#d9a066', '#c48a50'], plank: ['#e8c48e', '#d3ab72'], tile: ['#e9edf2', '#cdd6e0'] };
  const ROOM = {
    wall: {
      window: { name: 'Window', pal: { f: '#fff7ea', s: '#8fd3ff', c: '#ffffff', t: '#ffd34d' }, ops: [['r', 31, 5, 12, 13, 'f', 'o'], ['r', 32, 6, 10, 11, 's'], ['r', 36, 6, 2, 11, 'f'], ['r', 32, 11, 10, 2, 'f'], ['e', 34, 9, 1.6, 1, 'c'], ['x', [[40, 8], [41, 8]], 't']] },
      frame: { name: 'Picture', pal: { f: '#8a5a33', p: '#fff2c9', g: '#6fcf6a', h: '#ffb347' }, ops: [['r', 32, 6, 10, 9, 'f', 'o'], ['r', 33, 7, 8, 7, 'p'], ['e', 37, 12, 4, 2, 'g'], ['e', 37, 9, 1.6, 1.6, 'h']] },
      garland: { name: 'Bunting', pal: { l: '#7a5a3a', a: '#ff6fa5', b: '#ffd23f', c: '#5ec4ff' }, ops: [['x', Array.from({ length: 22 }, (_, i) => [3 + 2 * i, 3 + Math.round(Math.sin(i / 21 * Math.PI) * 3)]), 'l'], ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => ['p', [4 + i * 5, 4 + Math.round(Math.sin((2 * i + 1) / 21 * Math.PI) * 3), 7 + i * 5, 4 + Math.round(Math.sin((2 * i + 1) / 21 * Math.PI) * 3), 5.5 + i * 5, 8 + Math.round(Math.sin((2 * i + 1) / 21 * Math.PI) * 3)], 'abc'[i % 3]])] }
    },
    rug: {
      round: { name: 'Round rug', pal: { a: '#ff8fb1', b: '#ffd6e3' }, ops: [['e', 24, 38, 17, 4.5, 'a', 'o'], ['e', 24, 38, 12, 3, 'b']] },
      stripe: { name: 'Stripy rug', pal: { a: '#5ec4ff', b: '#fff3b0', c: '#ff8fb1' }, ops: [['e', 24, 38, 17, 4.5, 'a', 'o'], ['e', 24, 38, 13, 3.4, 'b'], ['e', 24, 38, 8, 2, 'c']] }
    },
    floor: {
      plant: { name: 'Plant', pal: { p: '#d9774a', g: '#4fbf6a', h: '#7fe08a' }, ops: [['e', 0, -7, 4, 3.4, 'g', 'o'], ['e', -2, -10, 3, 3, 'h', 'o'], ['e', 2.5, -11, 2.6, 3, 'g', 'o'], ['p', [-3.5, -4, 3.5, -4, 2.5, 0, -2.5, 0], 'p', 'o']] },
      lamp: { name: 'Lamp', pal: { s: '#ffd979', b: '#6b5a4a', l: '#fff3b8' }, ops: [['p', [-4, -12, 4, -12, 6, -17, -6, -17], 's', 'o'], ['r', -1, -12, 2, 11, 'b'], ['e', 0, -0.5, 3.5, 1.2, 'b', 'o'], ['r', -2, -16, 2, 2, 'l']] },
      bed: { name: 'Pet bed', pal: { a: '#9b7be8', b: '#cdbdf7', c: '#fff' }, ops: [['e', 0, -2.5, 7, 3.5, 'a', 'o'], ['e', 0, -3.5, 5, 2, 'b'], ['x', [[-2, -3], [2, -3]], 'c']] },
      cactus: { name: 'Cactus', pal: { g: '#58c068', p: '#d9774a', f: '#ff6fa5' }, ops: [['e', 0, -7, 2.8, 6, 'g', 'o'], ['e', -4, -8, 1.5, 2.6, 'g', 'o'], ['e', 4, -6, 1.5, 2.6, 'g', 'o'], ['x', [[0, -13]], 'f'], ['p', [-3, -3, 3, -3, 2.5, 0, -2.5, 0], 'p', 'o']] }
    }
  };
  const roomWardrobe = () => ({ wall: Object.keys(ROOM.wall), rug: Object.keys(ROOM.rug), floor: Object.keys(ROOM.floor), walls: Object.keys(WALLS), floors: Object.keys(FLOORS) });
  const rcache = {};
  const rlayer = (key, def, ax, ay) => { const ck = key + ax + ay; return rcache[ck] || (rcache[ck] = paint(raster(ax === undefined ? def.ops : place(def.ops, [ax, ay, 16]), def.pal, 48, 44), mix(Object.values(def.pal).filter(Boolean)[0], '#000000', .55), 0)); };
  // room = { wall, floor, deco: 'window'|'frame'|'garland', rug, left, right }. petSvg = inner() markup is placed via pet argument.
  function scene(room, pet) {
    room = Object.assign({ wall: 'cream', floor: 'wood', deco: 'window', rug: 'round', left: 'plant', right: 'lamp' }, room || {});
    const w = WALLS[room.wall] || WALLS.cream, f = FLOORS[room.floor] || FLOORS.wood; let s = '';
    s += `<rect width="48" height="30" fill="${w[0]}"/>`;
    for (let x = 0; x < 48; x += 6) s += `<rect x="${x}" y="0" width="3" height="30" fill="${w[1]}" fill-opacity=".35"/>`;
    s += `<rect y="28" width="48" height="2" fill="${f[1]}"/><rect y="30" width="48" height="14" fill="${f[0]}"/>`;
    for (let y = 33; y < 44; y += 4) s += `<rect y="${y}" width="48" height="1" fill="${f[1]}" fill-opacity=".6"/>`;
    for (let y = 30, r = 0; y < 44; y += 4, r++) for (let x = (r % 2) * 5; x < 48; x += 10) s += `<rect x="${x}" y="${y}" width="1" height="4" fill="${f[1]}" fill-opacity=".6"/>`;
    const D = ROOM.wall[room.deco]; if (D) s += rlayer('w' + room.deco, D);
    const Rg = ROOM.rug[room.rug]; if (Rg) s += rlayer('r' + room.rug, Rg);
    const fl = (k, x) => { const d = ROOM.floor[k]; return d ? rlayer('f' + k, d, x, 38) : ''; };
    s += fl(room.left, 7) + fl(room.right, 41);
    return `<svg viewBox="0 0 48 44" shape-rendering="crispEdges" role="img" aria-label="Room">${s}<svg x="10" y="14" width="28" height="28" viewBox="0 0 34 34" overflow="visible"><g class="pb">${pet}</g></svg></svg>`;
  }
  const WEAR = ['hat', 'neck', 'face', 'back'], RK = { wall: WALLS, floor: FLOORS, deco: ROOM.wall, rug: ROOM.rug, left: ROOM.floor, right: ROOM.floor };
  // Keep only ids that exist, so a friend's pet data can never smuggle anything else into the page.
  const cleanWear = w => WEAR.reduce((o, s) => ((w && ITEMS[s][w[s]]) && (o[s] = w[s]), o), {});
  const cleanRoom = r => Object.keys(RK).reduce((o, k) => ((r && (RK[k][r[k]] || (r[k] === 'none' && k !== 'wall' && k !== 'floor'))) && (o[k] = r[k]), o), {});
  const DEF = { wall: 'cream', floor: 'wood', deco: 'window', rug: 'round', left: 'plant', right: 'lamp' };
  const api = { DEF, cleanWear, cleanRoom, RK, WEAR, render, inner, scene, ITEMS, ROOM, WALLS, FLOORS, wardrobe, roomWardrobe, ids: Object.keys(B), name: id => (B[id] || B.corgi).name, has: id => !!B[id], main: id => (B[id] || B.corgi).pal.m, groups: () => Object.keys(B).reduce((o, id) => ((o[B[id].group] = o[B[id].group] || []).push(id), o), {}), LEGACY: { dog: 'corgi', cat: 'tabby', bird: 'budgie', reptile: 'gecko', mammal: 'hamster' } };
  if (typeof module !== 'undefined') module.exports = api; else root.Sprites = api;
})(this);
