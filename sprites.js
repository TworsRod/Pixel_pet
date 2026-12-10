// Pet art lives in petpx.js (hand-drawn dogs, cats and birds, baby and adult forms). This file draws them,
// adds the wardrobe (hats, scarves, glasses, cape) and the room. Items and room furniture are small shape lists rasterised at load.
// ops: ['g',x,y,['..ab.','.aab.'],] picture rows, one palette key per cell ('.' = empty; room items only)  ['e',cx,cy,rx,ry,key,'o'] ellipse  ['p',[x,y,x,y,...],key,'o'] polygon  ['r',x,y,w,h,key] rect  ['x',[[x,y],...],key] pixels   ('o' = draw an inner contour)
(function (root) {
  const N = 32;
  const mix = (h, t, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.substr(i, 2), 16) * (1 - k) + parseInt(t.substr(i, 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const inPoly = (px, py, p) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { if ((p[i + 1] > py) !== (p[j + 1] > py) && px < (p[j] - p[i]) * (py - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; } return c; };
  const mirror = (pts, w = 32) => pts.map((v, i) => i % 2 ? v : w - v);

  const B = {};
  // ---- Dogs, cats and birds: hand-placed pixels (petpx.js). Baby = Mochi, adult = Chubby.
  const BPX = typeof module !== 'undefined' ? require('./petpx.js') : root.PetPX;
  BPX.birds.forEach(b => { B[b.id] = { id: b.id, name: b.name, group: b.group, pal: { m: b.pal.y }, px: b }; });
  const pxv = {};
  function pxView(b, form) {
    form = b.px[form] ? form : 'adult'; const key = b.id + ':' + form; if (pxv[key]) return pxv[key];
    const rows = b.px[form], pal = b.px.pal, H = rows.length, gy = N - H, g = Array.from({ length: N }, () => Array(N).fill(null)), eyeCells = [];
    rows.forEach((r, y) => [...r].forEach((c, x) => {
      if (c === '.') return;
      if (c === 'e' || c === 'W') eyeCells.push([x + 4, y + gy]);
      g[y + gy][x + 4] = pal[c === 'e' || c === 'W' ? (b.px.eyeBg || 'y') : c];
    }));
    const box = cs => { const xs = cs.map(c => c[0]), ys = cs.map(c => c[1]), x0 = Math.min(...xs), y0 = Math.min(...ys); return [x0, y0, Math.max(...xs) - x0 + 1, Math.max(...ys) - y0 + 1]; };
    const eyes = [box(eyeCells.filter(c => c[0] < 16)), box(eyeCells.filter(c => c[0] >= 16))];
    const hasR = c => r => r.some(ch => ch === c), cnt = r => r.replace(/\./g, '').length, hw = Math.max(...rows.slice(0, 14).map(cnt)), top = rows.findIndex(r => cnt(r) >= hw * .6), body = rows.findIndex(r => /[gG]/.test(r));
    // Face = eyes, nose, beak, mouth, cheeks, wattle. Neckwear starts below it, hats sit above the middle of the head.
    const low = Math.max(...eyeCells.map(c => c[1])) - gy, high = Math.min(...eyeCells.map(c => c[1])) - gy, face = [];
    rows.forEach((r, y) => [...r].forEach((c, x) => { if (y >= high - 1 && y <= low + 6 && ('eWibdntpv'.indexOf(c) >= 0 || (c === 'c' && y <= low + 3))) face.push([x + 4, y + gy]); }));
    const ring = []; rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'i') ring.push([x + 4, y + gy]); }));
    const lens = ring.length ? [box(ring.concat(eyeCells).filter(c => c[0] < 16)), box(ring.concat(eyeCells).filter(c => c[0] >= 16))] : eyes;
    const keep = face.filter(([x, y]) => 'eWibdnt'.indexOf(rows[y - gy][x - 4]) >= 0);
    const chin = Math.max(...face.map(c => c[1])), crown = gy + rows.findIndex(r => r[11] !== '.' || r[12] !== '.');
    return (pxv[key] = { id: key, name: b.name, pal, g, eyes, lens, face, keep, eyeCol: pal.e, cheeks: [], _a: { hat: [16, crown + 1, hw * .75], neck: [16, gy + body - .5, hw * .85], collar: [16, chin + 2, hw * .85] } });
  }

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
          if (dx * dx + dy * dy <= 1) { const c = pal[k], s = dx + dy; put(x, y, c == null || shade === false ? c : s < -.8 ? mix(c, '#ffffff', .26) : s > .75 ? mix(c, '#000000', .2) : c); }
        } else if (t === 'p') { if (inPoly(px, py, op[1])) put(x, y, pal[op[2]]); }
        else if (t === 'r') { const [, rx, ry, w, h, k] = op; if (x >= rx && x < rx + w && y >= ry && y < ry + h) put(x, y, pal[k]); }
        else if (t === 'x') { if (op[1].some(([a, c]) => a === x && c === y)) put(x, y, pal[op[2]]); }
        else if (t === 'g') { const ch = (op[3][y - op[2]] || '')[x - op[1]]; if (ch && ch !== '.' && pal[ch] !== undefined) put(x, y, pal[ch]); }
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
  // Same-colour pixels in a row are merged into one path run, so a sprite is a few dozen paths instead of ~2000 rects.
  function paint(g, ol, off) {
    const H = g.length, W = g[0].length, at = (x, y) => (g[y] || [])[x] || null, by = {};
    const add = (c, x, y) => { const r = by[c] || (by[c] = []), l = r[r.length - 1]; if (l && l[1] === y && l[0] + l[2] === x) l[2]++; else r.push([x, y, 1]); };
    for (let y = -1; y <= H; y++) for (let x = -1; x <= W; x++) {
      const c = at(x, y);
      if (c) add(c, x + off, y + off);
      else if (ol && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, d]) => at(x + a, y + d))) add(ol, x + off, y + off);
    }
    return Object.keys(by).map(c => `<path fill="${c}" d="${by[c].map(r => `M${r[0]} ${r[1]}h${r[2]}v1h-${r[2]}z`).join('')}"/>`).join('');
  }
  const cache = {};
  const grid = id => cache[id] || (cache[id] = raster(B[id].ops, B[id].pal, N, N));

  // ---- Wardrobe. Every breed has anchors (hat = top of head, neck = base of head) found from its head shape,
  // and items are drawn in local coords: origin at the anchor, 16 units wide, y up is negative. They scale with the head.
  // Layers, bottom to top: back (cape), pet, eyes, neck (scarf, bow), face (glasses), hat.
  const ITEMS = {
    hat: {
      santa: { name: 'Santa hat', pal: { a: '#e23b3b', c: '#ffffff' }, ops: [['p', [-5, 1, 5, 1, 3, -7, 1, -8], 'a', 'o'], ['r', -5.5, -0.5, 11, 2.5, 'c', 'o'], ['e', 1.5, -8.5, 1.6, 1.6, 'c', 'o']] },
      antlers: { name: 'Antlers', pal: { b: '#8a5a33' }, ops: [['x', [[-4, 0], [-4, -1], [-4, -2], [-4, -3], [-5, -4], [-6, -5], [-3, -5], [-5, -3], [-6, -3], [4, 0], [4, -1], [4, -2], [4, -3], [5, -4], [6, -5], [3, -5], [5, -3], [6, -3]], 'b']] },
      pumpkin: { name: 'Pumpkin hat', pal: { o: '#ff8a2b', g: '#4fbf6a', k: '#3a2a20' }, ops: [['e', 0, -2, 5.5, 3.5, 'o', 'o'], ['r', -0.5, -6.5, 1.5, 2.5, 'g'], ['x', [[-2, -3], [2, -3], [-1, -1], [0, -1], [1, -1]], 'k']] },
      wizard: { name: 'Wizard hat', pal: { a: '#5a4bd6', y: '#ffd23f' }, ops: [['p', [-5, 1, 5, 1, 1, -12], 'a', 'o'], ['r', -6.5, 0, 13, 2, 'a', 'o'], ['x', [[0, -5], [-2, -2], [2, -1]], 'y']] },
      chef: { name: 'Chef hat', pal: { w: '#ffffff', g: '#cfd2e6' }, ops: [['e', 0, -6, 5.5, 3.5, 'w', 'o'], ['r', -4, -3, 8, 4, 'w', 'o'], ['x', [[-2, -3], [2, -3]], 'g']] },
      flower: { name: 'Flower crown', pal: { g: '#4fbf6a', p: '#ff8fb1', y: '#ffd23f', b: '#8fd3ff' }, ops: [['r', -6, -1, 12, 2, 'g'], ['e', -5, -2, 1.8, 1.8, 'p', 'o'], ['e', 0, -2.5, 1.8, 1.8, 'y', 'o'], ['e', 5, -2, 1.8, 1.8, 'b', 'o'], ['e', -2.5, -1.5, 1.4, 1.4, 'b', 'o'], ['e', 2.5, -1.5, 1.4, 1.4, 'p', 'o']] },
      party: { name: 'Party hat', pal: { a: '#ff6fa5', b: '#ffe14d', c: '#ffffff' }, ops: [['p', [-4.5, 1, 4.5, 1, 0, -9], 'a', 'o'], ['x', [[-2, -2], [1, -3], [-1, -5], [0, -7]], 'b'], ['e', 0, -9.5, 1.8, 1.8, 'c', 'o']] },
      beanie: { name: 'Beanie', pal: { a: '#4aa3df', b: '#2f6fa8', c: '#ffffff' }, ops: [['e', 0, -1, 6.5, 4, 'a', 'o'], ['r', -7, 0, 14, 3, 'b'], ['e', 0, -5.2, 1.8, 1.8, 'c', 'o']] },
      crown: { name: 'Crown', pal: { a: '#ffd23f', b: '#e34b6a', c: '#fff3b0' }, ops: [['p', [-5.5, 1.5, -5.5, -5, -2.7, -2.5, 0, -6.5, 2.7, -2.5, 5.5, -5, 5.5, 1.5], 'a', 'o'], ['x', [[0, -2], [-3, -1], [3, -1]], 'b'], ['x', [[-5, -5], [0, -6], [5, -5]], 'c']] },
      tophat: { name: 'Top hat', pal: { a: '#2b2a36', b: '#e34b6a' }, ops: [['r', -7, -1, 14, 2, 'a', 'o'], ['r', -4, -8, 8, 7, 'a', 'o'], ['r', -4, -3, 8, 2, 'b']] },
      catears: { name: 'Cat ears', pal: { a: '#3a3a4a', p: '#ff9fb8' }, ops: [['p', [-6.5, 1, -6, -5, -1.5, -1], 'a', 'o'], ['p', [6.5, 1, 6, -5, 1.5, -1], 'a', 'o'], ['x', [[-5, -2], [5, -2]], 'p']] },
      bunnyears: { name: 'Bunny ears', pal: { w: '#ffffff', p: '#ffb3c6' }, ops: [['e', -3, -7, 1.8, 5, 'w', 'o'], ['e', 3, -7, 1.8, 5, 'w', 'o'], ['e', -3, -7, .8, 3.5, 'p'], ['e', 3, -7, .8, 3.5, 'p']] },
      halo: { name: 'Halo', pal: { y: '#ffe14d' }, ops: [['e', 0, -6, 4.5, 1.4, 'y', 'o']] },
      cowboy: { name: 'Cowboy hat', pal: { a: '#b9824f', b: '#6b4a2a' }, ops: [['e', 0, -1, 9, 2, 'a', 'o'], ['r', -4, -6, 8, 5, 'a', 'o'], ['r', -4, -3, 8, 1.5, 'b']] },
      sprout: { name: 'Leaf sprout', pal: { g: '#4fbf6a', h: '#7fe08a' }, ops: [['r', -0.5, -4, 1, 4, 'g'], ['e', -2, -5, 2, 1.4, 'h', 'o'], ['e', 2, -6, 2, 1.4, 'g', 'o']] },
      pirate: { name: 'Pirate hat', pal: { a: '#2b2a36', w: '#ffffff' }, ops: [['p', [-8, 1, -6, -5, 0, -7, 6, -5, 8, 1], 'a', 'o'], ['x', [[0, -5], [-1, -4], [1, -4], [0, -3]], 'w']] }
    },
    face: {
      glasses: { name: 'Round glasses', pal: { f: '#2b2a36', h: null }, eyes: (c, r) => [['e', c[0], c[1], r, r, 'f'], ['e', c[0], c[1], r - 1, r - 1, 'h']], bridge: 'f' },
      rosy: { name: 'Rose glasses', pal: { f: '#d9547f', h: null }, eyes: (c, r) => [['e', c[0], c[1], r, r, 'f'], ['e', c[0], c[1], r - 1, r - 1, 'h']], bridge: 'f' },
      starry: { name: 'Star glasses', pal: { f: '#e0a800', h: null, s: '#fff3b0' }, eyes: (c, r) => [['e', c[0], c[1], r, r, 'f'], ['e', c[0], c[1], r - 1, r - 1, 'h'], ['x', [[Math.round(c[0] - r + 1.5), Math.round(c[1] - r + 1.5)]], 's']], bridge: 'f' },
      shades: { name: 'Sunglasses', pal: { f: '#1b1b24', h: '#2a2a3a', g: '#8aa0ff' }, eyes: (c, r) => [['e', c[0], c[1], r, r - .5, 'f'], ['e', c[0], c[1], r - .8, r - 1.2, 'h'], ['x', [[Math.round(c[0] - r + 1.5), Math.round(c[1] - r + 1.5)]], 'g']], bridge: 'f' },
      heartg: { name: 'Heart glasses', pal: { f: '#e23b6a', h: null, s: '#ffd0dc' }, eyes: (c, r) => [['e', c[0], c[1], r, r, 'f'], ['e', c[0], c[1], r - 1, r - 1, 'h'], ['x', [[Math.round(c[0] - r + 1.5), Math.round(c[1] - r + 1.5)]], 's']], bridge: 'f' },
      nerd: { name: 'Square glasses', pal: { f: '#3a2a20', h: null }, eyes: (c, r) => [['r', c[0] - r, c[1] - r, 2 * r, 2 * r, 'f'], ['r', c[0] - r + 1, c[1] - r + 1, 2 * r - 2, 2 * r - 2, 'h']], bridge: 'f' },
      goggles: { name: 'Goggles', pal: { f: '#ff9a3c', h: '#bfe6ff', g: '#ffffff' }, eyes: (c, r) => [['e', c[0], c[1], r, r, 'f'], ['e', c[0], c[1], r - 1, r - 1, 'h'], ['x', [[Math.round(c[0] - r + 1.5), Math.round(c[1] - r + 1.5)]], 'g']], bridge: 'f' }
    },
    neck: {
      scarf: { name: 'Red scarf', pal: { a: '#e8505b', b: '#ffd6d9' }, ops: [['e', 0, 1.2, 7.5, 2.2, 'a', 'o'], ['p', [2, 1.5, 6, 1.5, 6.5, 8, 3.5, 7.5], 'a', 'o'], ['x', [[3, 5], [5, 5], [4, 3], [6, 3]], 'b']] },
      scarf2: { name: 'Blue scarf', pal: { a: '#4a8be0', b: '#cfe3ff' }, ops: [['e', 0, 1.2, 7.5, 2.2, 'a', 'o'], ['p', [2, 1.5, 6, 1.5, 6.5, 8, 3.5, 7.5], 'a', 'o'], ['x', [[3, 5], [5, 5], [4, 3], [6, 3]], 'b']] },
      bell: { name: 'Bell collar', pal: { r: '#e23b3b', y: '#ffd23f' }, ops: [['r', -5, -1, 10, 2, 'r', 'o'], ['e', 0, 2.5, 1.8, 1.8, 'y', 'o']] },
      medal: { name: 'Gold medal', pal: { r: '#5ec4ff', y: '#ffd23f' }, ops: [['r', -4, -1, 8, 1.5, 'r', 'o'], ['e', 0, 3.5, 2.2, 2.2, 'y', 'o']] },
      bow: { name: 'Bow tie', pal: { a: '#9b5de5', b: '#6a3cb0' }, ops: [['p', [-6, -1.5, 0, 1, -6, 3.5], 'a', 'o'], ['p', [6, -1.5, 0, 1, 6, 3.5], 'a', 'o'], ['r', -1, -0.5, 2, 3, 'b', 'o']] },
      lei: { name: 'Flower lei', pal: { a: '#ff8fb1', b: '#ffd23f', c: '#7fe08a' }, ops: [['e', 0, 1.2, 7, 2.2, 'a', 'o'], ['x', [[-4, 0], [0, 2], [4, 0], [-2, 2], [2, 2]], 'b'], ['x', [[-6, 1], [6, 1], [-5, 2], [5, 2]], 'c']] },
      pearls: { name: 'Pearl necklace', pal: { w: '#fff6f0', g: '#cfd2e6' }, ops: [['x', [[-5, 0], [-3, 2], [-1, 3], [1, 3], [3, 2], [5, 0]], 'w'], ['x', [[-4, 1], [-2, 2], [0, 3], [2, 2], [4, 1]], 'g']] },
      bandana: { name: 'Bandana', pal: { a: '#e8505b', b: '#ffffff' }, ops: [['e', 0, 1.2, 7, 2.2, 'a', 'o'], ['p', [-3, 2, 3, 2, 0, 7], 'a', 'o'], ['x', [[0, 4], [-1, 3], [1, 3]], 'b']] },
      scarf3: { name: 'Green scarf', pal: { a: '#3aa05a', b: '#d3f5dc' }, ops: [['e', 0, 1.2, 7.5, 2.2, 'a', 'o'], ['p', [2, 1.5, 6, 1.5, 6.5, 8, 3.5, 7.5], 'a', 'o'], ['x', [[3, 5], [5, 5], [4, 3], [6, 3]], 'b']] },
      pendant: { name: 'Star pendant', pal: { g: '#7a5a3a', y: '#ffd23f' }, ops: [['r', -4, -1, 8, 1, 'g'], ['p', [0, 6, -2, 3, 0, 2, 2, 3], 'y', 'o']] }
    },
    back: {
      wings: { name: 'Angel wings', pal: { a: '#ffffff', b: '#cfe9ff' }, ops: [['e', -9, 5, 5, 7, 'a', 'o'], ['e', 9, 5, 5, 7, 'a', 'o'], ['e', -9, 5, 3, 4.5, 'b'], ['e', 9, 5, 3, 4.5, 'b']] },
      fairy: { name: 'Fairy wings', pal: { a: '#ffb3e6', b: '#fff0fb' }, ops: [['e', -8, 2, 4, 5, 'a', 'o'], ['e', 8, 2, 4, 5, 'a', 'o'], ['e', -7, 8, 3, 3.5, 'a', 'o'], ['e', 7, 8, 3, 3.5, 'a', 'o'], ['x', [[-8, 1], [8, 1]], 'b']] },
      cape: { name: 'Red cape', pal: { a: '#d93a4a', b: '#ffd23f' }, ops: [['p', [-7, 0, 7, 0, 11, 14, -11, 14], 'a', 'o'], ['x', [[0, 1]], 'b']] },
      cape2: { name: 'Green cape', pal: { a: '#3aa05a', b: '#ffd23f' }, ops: [['p', [-7, 0, 7, 0, 11, 14, -11, 14], 'a', 'o'], ['x', [[0, 1]], 'b']] },
      backpack: { name: 'Backpack', pal: { a: '#e8836b', b: '#f4a995' }, ops: [['r', -10, 2, 5, 10, 'a', 'o'], ['r', 5, 2, 5, 10, 'a', 'o'], ['r', -9, 6, 3, 3, 'b'], ['r', 6, 6, 3, 3, 'b']] },
      batwings: { name: 'Bat wings', pal: { a: '#3a3050', b: '#6a5a90' }, ops: [['p', [-4, 3, -12, 0, -11, 5, -9, 4, -8, 9, -6, 6, -4, 9], 'a', 'o'], ['p', [4, 3, 12, 0, 11, 5, 9, 4, 8, 9, 6, 6, 4, 9], 'a', 'o'], ['x', [[-8, 4], [8, 4]], 'b']] },
      butterfly: { name: 'Butterfly wings', pal: { a: '#ffb347', b: '#ff6fa5', k: '#3a2a20' }, ops: [['e', -9, 2, 4, 5, 'a', 'o'], ['e', 9, 2, 4, 5, 'a', 'o'], ['e', -7, 9, 3, 3.5, 'b', 'o'], ['e', 7, 9, 3, 3.5, 'b', 'o'], ['x', [[-9, 2], [9, 2]], 'k']] }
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
  const place = (ops, [ax, ay, w], tall) => {
    const s = w / 16, v = tall || s, R = Math.round;
    return ops.map(op => {
      const t = op[0];
      if (t === 'e') return ['e', ax + op[1] * s, ay + op[2] * v, op[3] * s, op[4] * v].concat(op.slice(5));
      if (t === 'p') return ['p', op[1].map((n, i) => i % 2 ? ay + n * v : ax + n * s), op[2]].concat(op.slice(3));
      if (t === 'g') return ['g', R(ax + op[1] * s), R(ay + op[2] * v), op[3]];
      if (t === 'r') return ['r', R(ax + op[1] * s), R(ay + op[2] * v), Math.max(1, R(op[3] * s)), Math.max(1, R(op[4] * v)), op[5]];
      return ['x', op[1].map(([x, y]) => [R(ax + x * s), R(ay + y * v)]), op[2]];
    });
  };
  // Hats hang above their anchor and neckwear below it, squashed if the pet leaves too little room.
  function fit(it, slot, [ax, ay, w]) {
    const ys = it.ops.flatMap(o => o[0] === 'e' ? [o[2] - o[4], o[2] + o[4]] : o[0] === 'p' ? o[1].filter((n, i) => i % 2) : o[0] === 'r' ? [o[2], o[2] + o[4]] : o[0] === 'g' ? [o[2], o[2] + o[3].length] : o[1].flatMap(c => [c[1], c[1] + 1]));
    const lo = Math.min(...ys), hi = slot === 'hat' ? Math.max(1, ...ys) : Math.max(...ys), room = slot === 'hat' ? ay : N - ay, v = Math.min(w / 16, room / (hi - lo));
    return place(it.ops, [ax, ay - (slot === 'hat' ? hi : lo) * v, w], v);
  }
  const lcache = {};
  function itemOps(b, slot, key) {
    const it = ITEMS[slot][key], a = anchors(b);
    if (it.eyes) {
      const e = (b.lens || b.eyes), cs = [e[0], e[e.length - 1]].map(([x, y, w, h]) => [x + w / 2, y + h / 2]), r = Math.max(2.4, Math.max(e[0][2], e[0][3]) / 2 + 1.4);
      ops = cs.flatMap((c, i) => it.which === undefined || it.which === i ? it.eyes(c, r, i) : []);
      if (it.bridge && it.which === undefined) ops.push(['r', Math.round(cs[0][0] + r - .5), Math.round(cs[0][1] - 1), Math.max(1, Math.round(cs[1][0] - cs[0][0] - 2 * r + 1)), 1, it.bridge]);
      return ops;
    }
    if (slot === 'back') return place(it.ops, a.neck);
    return fit(it, slot, slot === 'neck' ? a.collar || a.neck : a.hat);
  }
  // Glasses and masks never hide the eyes, nose, beak or mouth (an eye patch is meant to).
  function itemGrid(b, slot, key) {
    const it = ITEMS[slot][key], g = raster(itemOps(b, slot, key), it.pal, N, N, false);
    if (it.eyes && key !== 'eyepatch') b.keep.forEach(([x, y]) => { g[y][x] = null; });
    return g;
  }
  function itemLayer(b, slot, key) {
    const it = ITEMS[slot] && ITEMS[slot][key]; if (!it) return '';
    const ck = b.id + slot + key; if (lcache[ck] !== undefined) return lcache[ck];
    return (lcache[ck] = paint(itemGrid(b, slot, key), it.eyes ? null : mix(Object.values(it.pal).filter(Boolean)[0], '#000000', .55), 1));
  }
  // Items that hide a pet's face (glasses frames must miss the eyes). Used by the tests; should always be empty.
  function blocked() {
    const out = [];
    Object.values(B).forEach(b0 => ['baby', 'adult'].forEach(form => {
      const b = pxView(b0, form);
      ['hat', 'neck', 'face'].forEach(slot => Object.keys(ITEMS[slot]).forEach(key => {
        const it = ITEMS[slot][key], g = itemGrid(b, slot, key), solid = (x, y) => !!(g[y] || [])[x];
        const hit = key !== 'eyepatch' && (slot === 'face' ? b.keep : b.face).some(([x, y]) => solid(x, y));
        if (hit || (slot === 'face' && g.flat().filter(Boolean).length < 8)) out.push(b.id + ' ' + key); // covers the face, or has nothing left to see
      }));
    }));
    return out;
  }

  // mood: happy | sad | sleep.  size: 0..1 (growth stage).  wear: { hat, neck, face, back } item ids.
  function inner(id, mood, size, wear, form) {
    const b0 = B[id] || B.corgi, b = b0.px ? pxView(b0, form) : b0, ol = b0.px ? null : b.ol || mix(b.pal.m, '#000000', .62), k = size || 1; wear = wear || {}; let eyes = '', tear = false;
    const body = paint(b0.px ? b.g : grid(b.id), ol, 1);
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
  function render(id, mood, size, wear, form) {
    return `<svg viewBox="0 0 34 34" shape-rendering="crispEdges" role="img" aria-label="${(B[id] || B.corgi).name}">${inner(id, mood, size, wear, form)}</svg>`;
  }

  // ---- Room. 48x44 grid: wall above y=30, floor below. Slots: wall, rug, left, right (floor furniture). The pet stands in the middle.
  const WALLS = { cream: ['#fde7c8', '#f5d3a3'], ocean: ['#b8e3f0', '#9ccfe0'], sunset: ['#ffd1a8', '#ffb98a'], forest: ['#bfe0b8', '#a2cf9a'], cocoa: ['#d8bca6', '#c5a48b'], mint: ['#c9f0dc', '#a8dfc4'], lilac: ['#e4d6fb', '#cdb8f3'], night: ['#3b3f7a', '#2d3063'], sky: ['#bfe6ff', '#9ad0f5'], dusk: ['#f6b9a0', '#e99a84'], blush: ['#fbd5e2', '#f2b8cd'] };
  const FLOORS = { wood: ['#d9a066', '#c48a50'], marble: ['#eceaf2', '#d6d3e0'], carpet: ['#b66a78', '#9c5663'], sand: ['#f0dba8', '#e0c78b'], plank: ['#e8c48e', '#d3ab72'], tile: ['#e9edf2', '#cdd6e0'], grass: ['#8fcf7a', '#6fb85d'], slate: ['#8e97ab', '#737c91'] };
  const ROOM = {
    wall: {
      window: { name: 'Window', pal: { f: '#fff7ea', s: '#8fd3ff', c: '#ffffff', t: '#ffd34d' }, ops: [['r', 31, 5, 12, 13, 'f', 'o'], ['r', 32, 6, 10, 11, 's'], ['r', 36, 6, 2, 11, 'f'], ['r', 32, 11, 10, 2, 'f'], ['e', 34, 9, 1.6, 1, 'c'], ['x', [[40, 8], [41, 8]], 't']] },
      frame: { name: 'Picture', pal: { f: '#8a5a33', p: '#fff2c9', g: '#6fcf6a', h: '#ffb347' }, ops: [['r', 32, 6, 10, 9, 'f', 'o'], ['r', 33, 7, 8, 7, 'p'], ['e', 37, 12, 4, 2, 'g'], ['e', 37, 9, 1.6, 1.6, 'h']] },
      garland: { name: 'Bunting', pal: { l: '#7a5a3a', a: '#ff6fa5', b: '#ffd23f', c: '#5ec4ff' }, ops: [['x', Array.from({ length: 22 }, (_, i) => [3 + 2 * i, 3 + Math.round(Math.sin(i / 21 * Math.PI) * 3)]), 'l'], ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => ['p', [4 + i * 5, 4 + Math.round(Math.sin((2 * i + 1) / 21 * Math.PI) * 3), 7 + i * 5, 4 + Math.round(Math.sin((2 * i + 1) / 21 * Math.PI) * 3), 5.5 + i * 5, 8 + Math.round(Math.sin((2 * i + 1) / 21 * Math.PI) * 3)], 'abc'[i % 3]])] }
      ,shelf: { name: 'Shelf', pal: { w: '#a8744a', a: '#e8836b', b: '#5ec4ff', g: '#6fcf6a', p: '#d9774a' }, ops: [['r', 30, 14, 14, 2, 'w', 'o'], ['r', 31, 9, 2, 5, 'a'], ['r', 33, 10, 2, 4, 'b'], ['r', 35, 8, 2, 6, 'g'], ['r', 39, 11, 4, 3, 'p'], ['e', 41, 10, 2.4, 2, 'g']] },
      clock: { name: 'Clock', pal: { f: '#fff7ea', r: '#a8744a', h: '#4a3a30' }, ops: [['e', 37, 12, 6, 6, 'r', 'o'], ['e', 37, 12, 4.6, 4.6, 'f'], ['x', [[37, 9], [37, 10], [37, 11], [37, 12], [38, 12], [39, 12]], 'h']] },
      moon: { name: 'Moon poster', pal: { m: '#fff3b0', n: '#3b3f7a', s: '#ffd23f' }, ops: [['r', 32, 5, 10, 13, 'n', 'o'], ['e', 37, 10, 3, 3, 'm'], ['x', [[34, 7], [40, 15], [35, 15]], 's']] },
      stars: { name: 'Stars', pal: { y: '#ffd23f', m: '#fff3b0' }, ops: [['x', [[32, 6], [31, 7], [32, 7], [33, 7], [32, 8], [40, 10], [39, 11], [40, 11], [41, 11], [40, 12], [36, 17], [35, 18], [36, 18], [37, 18], [36, 19]], 'y'], ['x', [[43, 5], [30, 14], [42, 18]], 'm']] },
      rainbow: { name: 'Rainbow', pal: { r: '#ff6f6f', y: '#ffd23f', b: '#5ec4ff' }, ops: [['e', 37, 15, 6, 6, 'r', 'o'], ['e', 37, 15, 4.5, 4.5, 'y'], ['e', 37, 15, 3, 3, 'b']] },
      mirror: { name: 'Mirror', pal: { f: '#d9a441', g: '#cfeaff', h: '#ffffff' }, ops: [['e', 37, 11, 4.5, 6.5, 'f', 'o'], ['e', 37, 11, 3.3, 5.3, 'g'], ['x', [[35, 8], [35, 9]], 'h']] },
      fairylights: { name: 'Fairy lights', pal: { l: '#7a5a3a', a: '#ffd23f', b: '#ff6fa5', c: '#5ec4ff' }, ops: [['x', Array.from({ length: 22 }, (_, i) => [3 + 2 * i, 2 + Math.round(Math.sin(i / 21 * Math.PI) * 2)]), 'l'], ['x', [[7, 5], [15, 6], [23, 6], [31, 6], [39, 5]], 'a'], ['x', [[11, 6], [19, 7], [27, 7], [35, 6], [43, 4]], 'b'], ['x', [[5, 4], [13, 6], [21, 7], [29, 7], [37, 6]], 'c']] },
      landscape: { name: 'Landscape', pal: { f: '#8a5a33', s: '#bfe6ff', g: '#6fcf6a', c: '#ffffff' }, ops: [['r', 31, 6, 12, 10, 'f', 'o'], ['r', 32, 7, 10, 8, 's'], ['e', 37, 14, 5, 2.5, 'g'], ['x', [[35, 9], [36, 9], [40, 10]], 'c']] },
      flag: { name: 'Pennant', pal: { w: '#a8744a', a: '#e8505b', b: '#fff3b0' }, ops: [['r', 32, 5, 10, 2, 'w', 'o'], ['p', [32, 7, 42, 7, 37, 17], 'a', 'o'], ['x', [[37, 10], [37, 11]], 'b']] },
      sun: { name: 'Sun', pal: { y: '#ffd23f', o: '#ff9a3c' }, ops: [['e', 37, 11, 3.5, 3.5, 'y', 'o'], ['x', [[37, 5], [37, 17], [31, 11], [43, 11], [33, 7], [41, 7], [33, 15], [41, 15]], 'o']] }
    },
    rug: {
      round: { name: 'Round rug', pal: { a: '#ff8fb1', b: '#ffd6e3' }, ops: [['e', 24, 38, 17, 4.5, 'a', 'o'], ['e', 24, 38, 12, 3, 'b']] },
      stripe: { name: 'Stripy rug', pal: { a: '#5ec4ff', b: '#fff3b0', c: '#ff8fb1' }, ops: [['e', 24, 38, 17, 4.5, 'a', 'o'], ['e', 24, 38, 13, 3.4, 'b'], ['e', 24, 38, 8, 2, 'c']] },
      meadow: { name: 'Meadow rug', pal: { a: '#6fcf6a', b: '#a8e89a', f: '#ff6fa5' }, ops: [['e', 24, 38, 17, 4.5, 'a', 'o'], ['e', 24, 38, 13, 3.2, 'b'], ['x', [[16, 38], [22, 40], [30, 37], [34, 39]], 'f']] },
      heart: { name: 'Heart rug', pal: { a: '#ff6f8f', b: '#ffb3c6' }, ops: [['e', 19, 37, 6, 3.5, 'a', 'o'], ['e', 29, 37, 6, 3.5, 'a', 'o'], ['p', [13, 38, 35, 38, 24, 43], 'a', 'o'], ['e', 20, 36, 2, 1, 'b']] },
      starrug: { name: 'Star rug', pal: { a: '#7f9be8', b: '#cfdcff', c: '#ffd23f' }, ops: [['e', 24, 38, 17, 4.5, 'a', 'o'], ['e', 24, 38, 12, 3, 'b'], ['x', [[24, 36], [23, 37], [24, 37], [25, 37], [22, 38], [23, 38], [24, 38], [25, 38], [26, 38], [24, 40]], 'c']] },
      leaf: { name: 'Leaf rug', pal: { a: '#58c068', b: '#a8e89a', v: '#2f7a42' }, ops: [['e', 24, 38, 17, 4.5, 'a', 'o'], ['e', 24, 38, 13, 3, 'b'], ['x', Array.from({ length: 21 }, (_, i) => [14 + i, 38]), 'v']] },
      checker: { name: 'Checker rug', pal: { a: '#2b2a36', b: '#f7efd6' }, ops: [['e', 24, 38, 17, 4.5, 'b', 'o'], ['x', Array.from({ length: 12 }, (_, i) => [12 + i * 2 + (i % 2), 36 + (i % 2) * 2 ]), 'a'], ['x', Array.from({ length: 12 }, (_, i) => [13 + i * 2, 38 + (i % 2) * 2 - 1]), 'a']] }
    },
    floor: {
      plant: { name: 'Plant', pal: { p: '#d9774a', g: '#4fbf6a', h: '#7fe08a' }, ops: [['e', 0, -7, 4, 3.4, 'g', 'o'], ['e', -2, -10, 3, 3, 'h', 'o'], ['e', 2.5, -11, 2.6, 3, 'g', 'o'], ['p', [-3.5, -4, 3.5, -4, 2.5, 0, -2.5, 0], 'p', 'o']] },
      lamp: { name: 'Lamp', pal: { s: '#ffd979', b: '#6b5a4a', l: '#fff3b8' }, ops: [['p', [-4, -12, 4, -12, 6, -17, -6, -17], 's', 'o'], ['r', -1, -12, 2, 11, 'b'], ['e', 0, -0.5, 3.5, 1.2, 'b', 'o'], ['r', -2, -16, 2, 2, 'l']] },
      bed: { name: 'Pet bed', pal: { a: '#9b7be8', b: '#cdbdf7', c: '#fff' }, ops: [['e', 0, -2.5, 7, 3.5, 'a', 'o'], ['e', 0, -3.5, 5, 2, 'b'], ['x', [[-2, -3], [2, -3]], 'c']] },
      cactus: { name: 'Cactus', pal: { g: '#58c068', p: '#d9774a', f: '#ff6fa5' }, ops: [['e', 0, -7, 2.8, 6, 'g', 'o'], ['e', -4, -8, 1.5, 2.6, 'g', 'o'], ['e', 4, -6, 1.5, 2.6, 'g', 'o'], ['x', [[0, -13]], 'f'], ['p', [-3, -3, 3, -3, 2.5, 0, -2.5, 0], 'p', 'o']] },
      xmastree: { name: 'Xmas tree', pal: { g: '#2f9e55', y: '#ffd23f', r: '#e23b3b', t: '#8a5a33' }, ops: [['r', -1, -3, 2, 3, 't'], ['p', [-6, -3, 6, -3, 0, -9], 'g', 'o'], ['p', [-5, -8, 5, -8, 0, -14], 'g', 'o'], ['p', [-3.5, -12, 3.5, -12, 0, -17], 'g', 'o'], ['x', [[0, -18], [-2, -5], [3, -7], [-1, -10], [1, -13]], 'y'], ['x', [[2, -4], [-3, -7]], 'r']] },
      pumpkin: { name: 'Pumpkin', pal: { o: '#ff8a2b', p: '#ffb066', g: '#4fbf6a', k: '#3a2a20' }, ops: [['e', 0, -4, 6, 4, 'o', 'o'], ['e', -2.5, -4, 2, 3.6, 'p'], ['e', 2.5, -4, 2, 3.6, 'p'], ['r', -0.5, -9.5, 1.5, 2, 'g'], ['x', [[-2, -5], [2, -5]], 'k'], ['r', -1.5, -3, 3, 1, 'k']] },
      sofa: { name: 'Sofa', pal: { a: '#7f9be8', b: '#a8bcf5', l: '#8a5a33' }, ops: [['r', -5, -10, 10, 5, 'a', 'o'], ['r', -7, -7, 3, 7, 'a', 'o'], ['r', 4, -7, 3, 7, 'a', 'o'], ['r', -4, -6, 8, 4, 'b'], ['r', -6, -1, 2, 1, 'l'], ['r', 4, -1, 2, 1, 'l']] },
      vase: { name: 'Flower vase', pal: { v: '#5ec4ff', g: '#4fbf6a', p: '#ff8fb1', y: '#ffd23f' }, ops: [['x', [[0, -8], [0, -9], [-2, -9], [2, -9]], 'g'], ['e', -2.5, -11, 1.8, 1.8, 'p', 'o'], ['e', 0, -12, 1.8, 1.8, 'y', 'o'], ['e', 2.5, -11, 1.8, 1.8, 'p', 'o'], ['p', [-3, -7, 3, -7, 2.5, 0, -2.5, 0], 'v', 'o']] },
      globe: { name: 'Globe', pal: { b: '#4db6ff', g: '#6fcf6a', s: '#8a5a33' }, ops: [['r', -0.5, -3, 1.5, 3, 's'], ['e', 0, -0.5, 3, 1, 's', 'o'], ['e', 0, -8, 5, 5, 'b', 'o'], ['x', [[-2, -9], [-1, -9], [-1, -8], [1, -7], [2, -7], [1, -10]], 'g']] },
      snowman: { name: 'Snowman', pal: { w: '#ffffff', o: '#ff8a2b', k: '#3a2a20', r: '#e23b3b' }, ops: [['e', 0, -3.5, 4, 3.5, 'w', 'o'], ['e', 0, -9, 3, 2.8, 'w', 'o'], ['x', [[-1, -10], [1, -10]], 'k'], ['r', 0, -9, 3, 1, 'o'], ['r', -3, -6.5, 6, 1.2, 'r']] },
      armchair: { name: 'Armchair', pal: { a: '#e8836b', b: '#f4a995', l: '#8a5a33' }, ops: [['r', -6, -12, 12, 8, 'a', 'o'], ['r', -8, -8, 3, 8, 'a', 'o'], ['r', 5, -8, 3, 8, 'a', 'o'], ['r', -5, -7, 10, 4, 'b'], ['r', -7, -1, 2, 1, 'l'], ['r', 5, -1, 2, 1, 'l']] },
      bookcase: { name: 'Bookcase', pal: { w: '#a8744a', a: '#e8836b', b: '#5ec4ff', c: '#ffd23f', g: '#6fcf6a' }, ops: [['r', -6, -18, 12, 18, 'w', 'o'], ['r', -5, -12, 10, 1, 'w'], ['r', -5, -6, 10, 1, 'w'], ['r', -5, -16, 2, 4, 'a'], ['r', -3, -15, 2, 3, 'b'], ['r', -1, -16, 2, 4, 'c'], ['r', 1, -15, 2, 3, 'g'], ['r', 3, -16, 2, 4, 'b'], ['r', -5, -10, 2, 4, 'g'], ['r', -3, -10, 2, 4, 'c'], ['r', 0, -9, 3, 3, 'a'], ['r', -4, -4, 3, 3, 'b'], ['r', 1, -4, 3, 3, 'c']] },
      toybox: { name: 'Toy box', pal: { a: '#5ec4ff', b: '#ffd23f', c: '#ff6fa5', w: '#fff' }, ops: [['e', 0, -10, 2.2, 2.2, 'c', 'o'], ['r', -6, -7, 12, 7, 'a', 'o'], ['r', -6, -8, 12, 2, 'b'], ['x', [[-3, -4], [0, -4], [3, -4]], 'w']] },
      fishbowl: { name: 'Fish bowl', pal: { g: '#bfe6ff', w: '#4db6ff', f: '#ff9a3c', t: '#a8744a' }, ops: [['r', -5, -8, 10, 1, 't', 'o'], ['r', -4, -7, 1, 7, 't'], ['r', 3, -7, 1, 7, 't'], ['e', 0, -12, 4.5, 4, 'g', 'o'], ['e', 0, -11, 3.6, 2.6, 'w'], ['x', [[-1, -11], [0, -11], [1, -12]], 'f']] },
      teddy: { name: 'Teddy', pal: { b: '#c98a5a', l: '#e8c9a0', k: '#3a2a20' }, ops: [['e', 0, -4, 3.5, 4, 'b', 'o'], ['e', 0, -10, 3, 2.8, 'b', 'o'], ['e', -3, -12.5, 1.2, 1.2, 'b', 'o'], ['e', 3, -12.5, 1.2, 1.2, 'b', 'o'], ['e', 0, -3.5, 2, 2.4, 'l'], ['x', [[-1, -10], [1, -10]], 'k'], ['e', 0, -9, 1.2, 1, 'l']] },
      tree: { name: 'Little tree', pal: { g: '#4fbf6a', h: '#7fe08a', t: '#8a5a33', p: '#d9774a' }, ops: [['r', -1, -8, 2, 5, 't'], ['e', 0, -13, 5, 5, 'g', 'o'], ['e', -1.5, -14, 2.5, 2.5, 'h'], ['p', [-3.5, -3, 3.5, -3, 2.5, 0, -2.5, 0], 'p', 'o']] },
      beanbag: { name: 'Bean bag', pal: { a: '#e0607e', b: '#f08aa4' }, ops: [['e', 0, -4, 7, 4.5, 'a', 'o'], ['e', -2, -5, 3, 2, 'b']] },
      tv: { name: 'Television', pal: { w: '#6b5a4a', s: '#7fd0ff', k: '#2b2a36', c: '#ffffff' }, ops: [['r', -6, -9, 12, 8, 'k', 'o'], ['r', -5, -8, 10, 6, 's'], ['r', -4, -1, 8, 1, 'w'], ['x', [[-3, -7], [-2, -7]], 'c']] },
      piano: { name: 'Piano', pal: { a: '#2b2a36', w: '#ffffff', b: '#6b5a4a' }, ops: [['r', -8, -11, 16, 7, 'a', 'o'], ['r', -8, -4, 16, 4, 'w', 'o'], ['x', [[-6, -4], [-4, -4], [-1, -4], [1, -4], [4, -4], [6, -4]], 'a'], ['r', -7, 0, 2, 1, 'a'], ['r', 5, 0, 2, 1, 'a']] },
      fireplace: { name: 'Fireplace', pal: { a: '#9b8a7a', b: '#4a3a30', f: '#ff8a2b', y: '#ffd23f' }, ops: [['r', -8, -14, 16, 14, 'a', 'o'], ['r', -5, -9, 10, 9, 'b'], ['e', 0, -4, 3, 3.5, 'f'], ['e', 0, -3.5, 1.6, 2, 'y'], ['r', -9, -15, 18, 2, 'a', 'o']] },
      palm: { name: 'Palm plant', pal: { t: '#8a5a33', g: '#4fbf6a', p: '#d9774a' }, ops: [['r', -0.5, -12, 1.5, 9, 't'], ['p', [-3, -3, 3, -3, 2, 0, -2, 0], 'p', 'o'], ['e', -4, -13, 4, 1.6, 'g', 'o'], ['e', 4, -13, 4, 1.6, 'g', 'o'], ['e', 0, -15, 1.8, 3, 'g', 'o']] },
      telescope: { name: 'Telescope', pal: { a: '#c9a24d', b: '#6b5a4a' }, ops: [['r', -1, -6, 1, 6, 'b'], ['r', -4, -1, 8, 1, 'b'], ['p', [-6, -2, 5, -11, 7, -9, -4, 0], 'a', 'o']] },
      easel: { name: 'Easel', pal: { w: '#a8744a', c: '#ffffff', a: '#ff6f8f', b: '#5ec4ff' }, ops: [['p', [-4, 0, -1, -14, 1, -14, -2, 0], 'w'], ['p', [4, 0, 1, -14, -1, -14, 2, 0], 'w'], ['r', -5, -12, 10, 8, 'c', 'o'], ['e', -1, -8, 2, 1.6, 'a'], ['e', 2, -7, 2, 1.4, 'b']] },
      trophy: { name: 'Trophy', pal: { y: '#ffd23f', b: '#6b5a4a' }, ops: [['r', -3, -2, 6, 2, 'b', 'o'], ['r', -0.5, -5, 1.5, 3, 'y'], ['e', 0, -8, 3.5, 3.5, 'y', 'o'], ['x', [[-4, -8], [4, -8]], 'y']] }
    }
  };
  // Endless unlocks: wallpaper g<n>, floor h<n> and pet dye d<n> are made from a number, so every level can add a new one.
  const genRoom = (id, p) => { const m = new RegExp('^' + p + '(\\d{1,4})$').exec(id || ''); if (!m) return null; const h = (m[1] * 47) % 360; return p === 'g' ? ['hsl(' + h + ',55%,88%)', 'hsl(' + h + ',45%,78%)'] : ['hsl(' + (h + 20) % 360 + ',40%,68%)', 'hsl(' + (h + 20) % 360 + ',40%,58%)']; };
  const cleanDye = d => /^d\d{1,3}$/.test(d || '') ? d : '';
  const dye = (markup, d) => cleanDye(d) ? `<g style="filter:hue-rotate(${(d.slice(1) * 37) % 360}deg)">${markup}</g>` : markup;
  const hexc = (h, sa, l) => { h = (h % 360 + 360) % 360; sa /= 100; l /= 100; const a = sa * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); };
  const GEN = /^([ghrp])(\d{1,4})$/;
  // Level unlocks r<n> (rug) and p<n> (poster) are drawn from the number, like wallpaper and floors.
  const genRug = id => { const m = GEN.exec(id || ''); if (!m || m[1] !== 'r') return null; const h = m[2] * 53 % 360, n = m[2] % 4, pal = { a: hexc(h, 55, 62), b: hexc(h + 25, 60, 84), c: hexc(h + 180, 55, 58) };
    return { name: 'Rug ' + m[2], pal, ops: [['e', 24, 38, 17, 4.5, 'a', 'o'], ['e', 24, 38, 13, 3.2, 'b']].concat(n === 0 ? [['e', 24, 38, 7, 1.8, 'c']] : n === 1 ? [['x', Array.from({ length: 9 }, (_, i) => [14 + i * 3, 38 + (i % 2 ? 1 : -1)]), 'c']] : n === 2 ? [['r', 20, 36, 8, 4, 'c']] : [['x', [[18, 37], [24, 36], [30, 37], [21, 40], [27, 40]], 'c']]) }; };
  const genPoster = id => { const m = GEN.exec(id || ''); if (!m || m[1] !== 'p') return null; const h = m[2] * 61 % 360, n = m[2] % 5, pal = { f: hexc(h, 40, 40), p: hexc(h + 40, 60, 90), a: hexc(h + 180, 60, 55), b: hexc(h + 90, 65, 65) };
    return { name: 'Poster ' + m[2], pal, ops: [['r', 32, 6, 10, 9, 'f', 'o'], ['r', 33, 7, 8, 7, 'p']].concat(n === 0 ? [['e', 37, 11, 2.6, 2.6, 'a']] : n === 1 ? [['p', [34, 13, 37, 8, 40, 13], 'a']] : n === 2 ? [['r', 34, 8, 2, 5, 'a'], ['r', 38, 8, 2, 5, 'b']] : n === 3 ? [['x', [[35, 9], [38, 10], [36, 12], [40, 12]], 'a']] : [['e', 37, 11, 3, 1.5, 'b'], ['e', 37, 11, 1.2, 1.2, 'a']]) }; };
  const nameOf = (k, id) => NAMES[id] || (k === 'wall' || k === 'floor' ? (GEN.test(id) ? (k === 'wall' ? 'Wallpaper ' : 'Floor ') + id.slice(1) : id[0].toUpperCase() + id.slice(1)) : ((({ deco: ROOM.wall, rug: ROOM.rug, left: ROOM.floor, right: ROOM.floor })[k] || {})[id] || genRug(id) || genPoster(id) || {}).name) || id;
  // Wallpaper and floor patterns. A wall is [base, mark, pattern], a floor is the same.
  const rc = (x, y, w, h, c, o) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"${o ? ` fill-opacity="${o}"` : ''}/>`;
  const WP = {
    stripe: c => { let s = ''; for (let x = 0; x < 48; x += 6) s += rc(x, 0, 3, 30, c, .35); return s; },
    plain: () => '',
    hstripe: c => { let s = ''; for (let y = 2; y < 28; y += 6) s += rc(0, y, 48, 3, c, .35); return s; },
    dots: c => { let s = ''; for (let y = 2, r = 0; y < 28; y += 5, r++) for (let x = r % 2 ? 4 : 1; x < 48; x += 6) s += rc(x, y, 2, 2, c, .5); return s; },
    check: c => { let s = ''; for (let y = 0; y < 30; y += 5) for (let x = 0; x < 48; x += 5) if ((x / 5 + y / 5) % 2) s += rc(x, y, 5, 5, c, .3); return s; },
    brick: c => { let s = ''; for (let y = 3, r = 0; y < 30; y += 4, r++) { s += rc(0, y, 48, 1, c, .55); for (let x = r % 2 ? 3 : 0; x < 48; x += 6) s += rc(x, y - 3, 1, 3, c, .55); } return s; },
    diamond: c => { let s = ''; for (let y = 0; y < 30; y += 8) for (let x = (y / 8 % 2) * 4; x < 48; x += 8) s += `<path d="M${x} ${y + 4}L${x + 4} ${y}L${x + 8} ${y + 4}L${x + 4} ${y + 8}Z" fill="${c}" fill-opacity=".25"/>`; return s; },
    star: c => { let s = ''; for (let y = 3, r = 0; y < 28; y += 8, r++) for (let x = r % 2 ? 8 : 4; x < 46; x += 9) s += rc(x, y + 1, 3, 1, c, .7) + rc(x + 1, y, 1, 3, c, .7); return s; },
    heart: c => { let s = ''; for (let y = 3, r = 0; y < 28; y += 8, r++) for (let x = r % 2 ? 8 : 4; x < 46; x += 9) s += rc(x, y, 1, 1, c, .7) + rc(x + 2, y, 1, 1, c, .7) + rc(x, y + 1, 3, 1, c, .7) + rc(x + 1, y + 2, 1, 1, c, .7); return s; },
    panel: c => { let s = rc(0, 21, 48, 1, c, .6); for (let x = 0; x < 48; x += 8) s += rc(x, 0, 1, 30, c, .55); return s; },
    bands: c => rc(0, 8, 48, 8, c, .22) + rc(0, 16, 48, 14, c, .22),
    sparkle: () => { let s = ''; [[4, 3], [13, 9], [22, 4], [31, 12], [40, 5], [8, 17], [18, 21], [27, 18], [36, 24], [44, 15], [3, 26], [12, 28], [30, 27]].forEach(([x, y]) => { s += rc(x, y, 1, 1, '#ffffff', .9); }); return s; },
    wave: c => { let s = ''; for (let y = 4; y < 30; y += 6) for (let x = 0; x < 48; x += 2) s += rc(x, y + (x / 2 % 2), 2, 1, c, .6); return s; },
    zig: c => { let s = ''; for (let y = 3; y < 30; y += 6) for (let x = 0; x < 48; x += 2) s += rc(x, y + (x / 2 % 4 < 2 ? x / 2 % 2 : 1 - x / 2 % 2), 2, 1, c, .6); return s; }
  };
  const FP = {
    plank: c => { let s = ''; for (let y = 33; y < 44; y += 4) s += rc(0, y, 48, 1, c, .6); for (let y = 30, r = 0; y < 44; y += 4, r++) for (let x = (r % 2) * 5; x < 48; x += 10) s += rc(x, y, 1, 4, c, .6); return s; },
    tile: c => { let s = ''; for (let y = 36; y < 44; y += 6) s += rc(0, y, 48, 1, c, .7); for (let x = 0; x < 48; x += 8) s += rc(x, 30, 1, 14, c, .7); return s; },
    check: c => { let s = ''; for (let y = 30, r = 0; y < 44; y += 4, r++) for (let x = (r % 2) * 4; x < 48; x += 8) s += rc(x, y, 4, 4, c, .55); return s; },
    stripe: c => { let s = ''; for (let y = 31; y < 44; y += 4) s += rc(0, y, 48, 2, c, .5); return s; },
    cobble: c => { let s = ''; for (let y = 30, r = 0; y < 44; y += 4, r++) for (let x = (r % 2) * 4; x < 48; x += 8) s += rc(x + 1, y + 1, 6, 2, c, .5); return s; },
    herring: c => { let s = ''; for (let y = 30; y < 44; y += 4) for (let x = 0; x < 48; x += 4) s += rc(x, y + (x / 4 % 2) * 2, 3, 1, c, .7) + rc(x + 3, y + (x / 4 % 2) * 2 + 1, 1, 2, c, .5); return s; },
    plain: () => '',
    grass: c => { let s = ''; for (let y = 31, r = 0; y < 44; y += 3, r++) for (let x = r % 2 ? 2 : 5; x < 48; x += 7) s += rc(x, y, 1, 2, c, .8) + rc(x + 1, y + 1, 1, 1, c, .8); return s; },
    sand: c => { let s = ''; for (let y = 31, r = 0; y < 44; y += 4, r++) for (let x = r % 2 ? 3 : 9; x < 48; x += 12) s += rc(x, y, 2, 1, c, .7); return s; }
  };
  const PRICES = {}, NAMES = {};
  const roomWardrobe = () => ({ wall: Object.keys(ROOM.wall), rug: Object.keys(ROOM.rug), floor: Object.keys(ROOM.floor), walls: Object.keys(WALLS), floors: Object.keys(FLOORS) });
  const rcache = {};
  const rlayer = (key, def, ax, ay) => { const ck = key + ax + ay; return rcache[ck] || (rcache[ck] = paint(raster(ax === undefined ? def.ops : place(def.ops, [ax, ay, 16]), def.pal, 48, 44), mix(Object.values(def.pal).filter(Boolean)[0], '#000000', .55), 0)); };
  // room = { wall, floor, deco: 'window'|'frame'|'garland', rug, left, right }. petSvg = inner() markup is placed via pet argument.
  function scene(room, pet, buddy) {
    room = Object.assign({ wall: 'cream', floor: 'wood', deco: 'window', rug: 'round', left: 'plant', right: 'lamp' }, room || {});
    const w = WALLS[room.wall] || genRoom(room.wall, 'g') || WALLS.cream, f = FLOORS[room.floor] || genRoom(room.floor, 'h') || FLOORS.wood; let s = '';
    s += `<rect width="48" height="30" fill="${w[0]}"/>${(WP[w[2]] || WP.stripe)(w[1])}`;
    s += `<rect y="28" width="48" height="2" fill="${f[1]}"/><rect y="30" width="48" height="14" fill="${f[0]}"/>${(FP[f[2]] || FP.plank)(f[1])}`;
    const D = ROOM.wall[room.deco] || genPoster(room.deco); if (D) s += rlayer('w' + room.deco, D);
    const Rg = ROOM.rug[room.rug] || genRug(room.rug); if (Rg) s += rlayer('r' + room.rug, Rg);
    const fl = (k, x) => { const d = ROOM.floor[k]; return d ? rlayer('f' + k, d, x, 38) : ''; };
    s += fl(room.left, 9) + fl(room.right, 40);
    (room.pcs || []).slice().sort((a, b) => a.y - b.y).forEach(p => { if (ROOM.floor[p.id]) s += rlayer('f' + p.id, ROOM.floor[p.id], p.x, p.y); });
    return `<svg viewBox="0 0 48 44" shape-rendering="crispEdges" role="img" aria-label="Room">${s}<svg x="10" y="14" width="28" height="28" viewBox="0 0 34 34" overflow="visible"><g class="pb">${pet}</g></svg>${buddy || ''}</svg>`;
  }
  const WEAR = ['hat', 'neck', 'face', 'back'], RK = { wall: WALLS, floor: FLOORS, deco: ROOM.wall, rug: ROOM.rug, left: ROOM.floor, right: ROOM.floor };
  // Keep only ids that exist, so a friend's pet data can never smuggle anything else into the page.
  const cleanWear = w => WEAR.reduce((o, s) => ((w && ITEMS[s][w[s]]) && (o[s] = w[s]), o), {});
  const cleanRoom0 = r => Object.keys(RK).reduce((o, k) => ((r && (RK[k][r[k]] || (k === 'wall' && genRoom(r[k], 'g')) || (k === 'floor' && genRoom(r[k], 'h')) || (k === 'rug' && genRug(r[k])) || (k === 'deco' && genPoster(r[k])) || (r[k] === 'none' && k !== 'wall' && k !== 'floor'))) && (o[k] = r[k]), o), {});
  // Free-placed floor pieces: up to 6, each an item id with a spot, clamped to the room.
  const cleanPcs = p => Array.isArray(p) ? p.slice(0, 6).filter(x => x && ROOM.floor[x.id]).map(x => ({ id: x.id, x: Math.max(4, Math.min(44, Math.round(+x.x) || 24)), y: Math.max(30, Math.min(42, Math.round(+x.y) || 38)) })) : [];
  const cleanRoom = r => { const o = cleanRoom0(r), p = cleanPcs(r && r.pcs); if (p.length) o.pcs = p; return o; };
  const DEF = { wall: 'cream', floor: 'wood', deco: 'window', rug: 'round', left: 'plant', right: 'lamp' };
  const api = { blocked, PRICES, NAMES, nameOf, dye, cleanDye, forms: id => !!(B[id] && B[id].px), DEF, cleanWear, cleanRoom, RK, WEAR, render, inner, scene, ITEMS, ROOM, WALLS, FLOORS, wardrobe, roomWardrobe, ids: Object.keys(B), name: id => (B[id] || B.corgi).name, has: id => !!B[id], main: id => (B[id] || B.corgi).pal.m, groups: () => ['Dogs', 'Cats', 'Birds', 'Cows'].reduce((o, g) => (o[g] = Object.keys(B).filter(id => B[id].group === g), o), {}), LEGACY: { dog: 'corgi', cat: 'tabby', bird: 'budgie', reptile: 'corgi', mammal: 'corgi', gecko: 'corgi', turtle: 'corgi', dragon: 'corgi', hamster: 'corgi', rabbit: 'corgi', fox: 'corgi' } };
  if (typeof module !== 'undefined') { module.exports = api; ['./catalog.js', './catalog2.js', './catalog3.js'].forEach(f => require(f)(api)); } else root.Sprites = api;
})(this);
