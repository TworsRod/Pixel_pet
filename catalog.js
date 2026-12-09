// Wardrobe catalogue, part 1: things the pet wears (hats, neck, glasses, back). All original pixel art.
// Items are shape lists in local coordinates (see sprites.js). Ids are lowercase letters and digits only (the server checks that).
(function (root) {
  const add = S => {
    const I = S.ITEMS, P = S.PRICES;
    const put = (slot, id, name, pr, pal, ops, extra) => { if (I[slot][id]) throw new Error('duplicate item id ' + id); I[slot][id] = Object.assign({ name, pal, ops }, extra); P[id] = pr; };
    const arc = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: n }, (_, i) => { const a = a0 + (a1 - a0) * i / (n - 1); return [Math.round(cx + rx * Math.cos(a)), Math.round(cy + ry * Math.sin(a))]; });
    const star = (cx, cy, R, r) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; return [cx + q * Math.cos(a), cy + q * Math.sin(a)]; }).flat();
    const PI = Math.PI;

    // ---------- Hats (the head's top is y = 0, up is negative) ----------
    const hat = (id, name, pr, pal, ops) => put('hat', id, name, pr, pal, ops);
    hat('sportband', 'Sports band', 60, { a: '#e8505b', w: '#ffffff' }, [['r', -7, -1, 14, 3, 'a', 'o'], ['r', -7, 0, 14, 1, 'w']]);
    hat('hairbow', 'Hair bow', 60, { a: '#ff6fa5', b: '#d63f7f' }, [['p', [3, -3, 8, -6, 8, 0], 'a', 'o'], ['p', [3, -3, -2, -6, -2, 0], 'a', 'o'], ['r', 2, -4, 2, 3, 'b', 'o']]);
    hat('sailor', 'Sailor cap', 75, { w: '#ffffff', b: '#2f4b8f', r: '#e8505b' }, [['e', 0, -2, 6.5, 3.5, 'w', 'o'], ['r', -7, -1, 14, 3, 'b', 'o'], ['x', [[4, 1]], 'r']]);
    hat('baseball', 'Ball cap', 75, { a: '#4a8be0', b: '#2f5fa8', w: '#ffffff' }, [['e', 0, -2, 6.5, 4, 'a', 'o'], ['e', 6, 0.6, 5, 1.3, 'b', 'o'], ['x', [[-1, -3], [0, -3], [1, -3]], 'w']]);
    hat('viking', 'Viking helmet', 135, { g: '#aab0bd', h: '#f4ead2' }, [['e', 0, -2, 6.5, 4, 'g', 'o'], ['r', -7, -1, 14, 2, 'g', 'o'], ['p', [-6, -1, -10, -3, -9, -9, -7, -5], 'h', 'o'], ['p', [6, -1, 10, -3, 9, -9, 7, -5], 'h', 'o']]);
    hat('knight', 'Knight helmet', 150, { g: '#aab0bd', k: '#2b2a36', r: '#e8505b' }, [['e', 0, -3, 6.5, 5, 'g', 'o'], ['r', -5, -3, 10, 2, 'k'], ['r', -0.5, -11, 1, 4, 'g'], ['p', [0, -12, 4, -10, 0, -8], 'r', 'o']]);
    hat('astro', 'Space helmet', 195, { b: '#cfeeff', w: '#ffffff', r: '#e8505b' }, [['e', 0, -3, 8, 7, 'b', 'o'], ['e', 0, -2.5, 6.4, 5.4, null], ['r', -8, 3, 16, 2, 'w', 'o'], ['x', [[5, 4]], 'r'], ['x', [[-4, -7], [-5, -6]], 'w']]);
    hat('straw', 'Straw hat', 75, { s: '#e8c46a', r: '#e8505b' }, [['e', 0, 0, 9, 2, 's', 'o'], ['e', 0, -3, 5, 3.5, 's', 'o'], ['r', -5, -2, 10, 1.4, 'r']]);
    hat('sombrero', 'Sombrero', 120, { s: '#e8c46a', g: '#e23b3b', y: '#ffd23f' }, [['e', 0, 0, 10, 2.2, 's', 'o'], ['p', [-3.5, -1, 3.5, -1, 0, -8], 's', 'o'], ['r', -4, -2.5, 8, 1.2, 'g'], ['x', [[-8, 0], [-4, 1], [0, 2], [4, 1], [8, 0]], 'y']]);
    hat('beret', 'Beret', 90, { a: '#c23b52', b: '#8a2438' }, [['e', 0, -1.5, 7, 3, 'a', 'o'], ['e', -1, -2.5, 4, 1.6, 'a'], ['r', 0, -5, 1.5, 2, 'b']]);
    hat('bucket', 'Bucket hat', 75, { a: '#7fb86a', b: '#5a9a4a' }, [['p', [-6, 0, 6, 0, 5, -6, -5, -6], 'a', 'o'], ['e', 0, 0.6, 8.5, 1.6, 'b', 'o']]);
    hat('grad', 'Graduation cap', 150, { a: '#2b2a36', y: '#ffd23f' }, [['r', -4, -3, 8, 3, 'a', 'o'], ['p', [0, -7, 9, -4, 0, -1, -9, -4], 'a', 'o'], ['x', [[8, -4], [8, -3], [8, -2], [8, -1]], 'y'], ['x', [[0, -4]], 'y']]);
    hat('police', 'Police cap', 120, { a: '#2f4b8f', b: '#1d3260', y: '#ffd23f' }, [['e', 0, -2, 6.5, 3.5, 'a', 'o'], ['r', -7, -1, 14, 2.5, 'b', 'o'], ['e', 0, -3, 1.6, 1.6, 'y', 'o']]);
    hat('fireman', 'Fire helmet', 135, { r: '#e23b3b', y: '#ffd23f', w: '#ffffff' }, [['e', 0, -2, 6.5, 4, 'r', 'o'], ['e', 0, 0.6, 8.5, 1.5, 'r', 'o'], ['p', [-3, -4, 3, -4, 2, -1, -2, -1], 'y', 'o'], ['x', [[0, -3]], 'w']]);
    hat('witch', 'Witch hat', 135, { a: '#3a3050', b: '#9b5de5', y: '#ffd23f' }, [['p', [-5, 1, 5, 1, 2, -8, 4, -12], 'a', 'o'], ['e', 0, 0.6, 8.5, 1.6, 'a', 'o'], ['r', -5, -2, 10, 2, 'b'], ['r', -1, -2, 2, 2, 'y']]);
    hat('jester', 'Jester hat', 120, { a: '#e8505b', b: '#4a8be0', y: '#ffd23f' }, [['p', [-6, 1, -2, 1, -9, -7], 'a', 'o'], ['p', [-2, 1, 2, 1, 0, -10], 'b', 'o'], ['p', [2, 1, 6, 1, 9, -7], 'a', 'o'], ['e', -9, -7.5, 1.4, 1.4, 'y', 'o'], ['e', 0, -10.5, 1.4, 1.4, 'y', 'o'], ['e', 9, -7.5, 1.4, 1.4, 'y', 'o']]);
    hat('propeller', 'Propeller cap', 90, { a: '#4aa3df', r: '#e8505b', y: '#ffd23f', k: '#2b2a36' }, [['e', 0, -1, 6.5, 3.5, 'a', 'o'], ['r', -0.5, -7, 1, 3, 'k'], ['r', -6, -8, 12, 1, 'r', 'o'], ['r', -1, -9, 2, 1, 'y']]);
    hat('cherry', 'Cherry topper', 90, { r: '#e23b3b', g: '#4fbf6a', s: '#6b4a2a' }, [['x', [[-2, -4], [-2, -5], [-1, -6], [0, -7], [2, -5], [2, -6], [1, -7]], 's'], ['e', -2.5, -2.5, 2.2, 2.2, 'r', 'o'], ['e', 2.5, -3, 2.2, 2.2, 'r', 'o'], ['e', 2.5, -7.5, 2.2, 1.2, 'g', 'o']]);
    hat('scoop', 'Ice-cream scoop', 105, { a: '#ffb3c6', b: '#fff2c9', r: '#e23b3b', s: '#6b4a2a' }, [['e', 0, -2, 6, 3, 'a', 'o'], ['r', -6, -1, 12, 2, 'b', 'o'], ['e', 0, -6, 1.8, 1.8, 'r', 'o'], ['x', [[-3, -3], [1, -4], [3, -2], [-1, -1]], 's']]);
    hat('mushroom', 'Mushroom cap', 105, { r: '#e23b3b', w: '#ffffff' }, [['e', 0, -2, 7.5, 4, 'r', 'o'], ['x', [[-4, -3], [-3, -3], [0, -5], [1, -5], [4, -2], [3, -2]], 'w']]);
    hat('pineapple', 'Pineapple', 105, { y: '#ffd23f', g: '#4fbf6a', o: '#e8a13a' }, [['e', 0, -3, 3.5, 4, 'y', 'o'], ['x', [[-1, -4], [1, -4], [0, -2], [-1, 0], [1, 0]], 'o'], ['p', [-3, -7, -2, -12, 0, -8], 'g', 'o'], ['p', [0, -8, 1, -13, 3, -7], 'g', 'o']]);
    hat('donut', 'Donut', 90, { a: '#ffb3c6', d: '#e8a86a', y: '#ffd23f', b: '#5ec4ff' }, [['e', 0, -2, 7, 3.5, 'd', 'o'], ['e', 0, -3, 6, 2.6, 'a'], ['x', [[-4, -3], [-1, -4], [2, -3], [4, -2], [0, -2]], 'y'], ['x', [[-2, -2], [3, -4]], 'b']]);
    hat('laurel', 'Laurel wreath', 105, { g: '#4fbf6a', h: '#7fe08a' }, [['x', [[-7, 0], [-6, -1], [-5, -1], [-4, -2], [-3, -2], [-2, -2], [2, -2], [3, -2], [4, -2], [5, -1], [6, -1], [7, 0]], 'g'], ['x', [[-6, 0], [-4, -1], [-2, -1], [2, -1], [4, -1], [6, 0]], 'h']]);
    hat('headphones', 'Headphones', 120, { a: '#2b2a36', b: '#e8505b' }, [['x', arc(0, 0, 7, 7, PI, 2 * PI, 22), 'a'], ['e', -7, 1, 2, 3, 'b', 'o'], ['e', 7, 1, 2, 3, 'b', 'o']]);
    hat('tiara', 'Tiara', 150, { a: '#d9d9ec', g: '#e34b6a', b: '#5ec4ff' }, [['x', arc(0, 0, 6, 3, PI, 2 * PI, 14), 'a'], ['p', [-1.5, -2, 1.5, -2, 0, -6], 'a', 'o'], ['x', [[0, -3]], 'g'], ['x', [[-4, -1], [4, -1]], 'b']]);
    hat('devil', 'Little horns', 90, { r: '#e23b3b', d: '#a8182c' }, [['p', [-6, 0, -4, 0, -6, -6], 'r', 'o'], ['p', [6, 0, 4, 0, 6, -6], 'r', 'o'], ['x', [[-6, -4], [6, -4]], 'd']]);
    hat('dino', 'Dino spikes', 120, { g: '#4fbf6a', h: '#2f9e55' }, [['p', [-6, 0, -3, 0, -5, -6], 'g', 'o'], ['p', [-3, 0, 1, 0, -1, -8], 'g', 'o'], ['p', [1, 0, 5, 0, 3, -6], 'g', 'o'], ['x', [[-1, -3]], 'h']]);
    hat('beeant', 'Bee antennae', 75, { k: '#2b2a36', y: '#ffd23f' }, [['x', [[-3, 0], [-3, -1], [-4, -2], [-4, -3], [-5, -4], [3, 0], [3, -1], [4, -2], [4, -3], [5, -4]], 'k'], ['e', -5, -5, 1.5, 1.5, 'y', 'o'], ['e', 5, -5, 1.5, 1.5, 'y', 'o']]);
    hat('fez', 'Fez', 105, { r: '#c23b3b', y: '#ffd23f' }, [['p', [-4, 0, 4, 0, 3, -6, -3, -6], 'r', 'o'], ['r', 2, -6, 1, 5, 'y'], ['x', [[3, -1], [3, 0]], 'y']]);
    hat('turban', 'Turban', 120, { a: '#f4ead2', b: '#e8a13a', g: '#e34b6a' }, [['e', 0, -2, 7.5, 4.5, 'a', 'o'], ['x', [[-5, -3], [-3, -4], [-1, -5], [1, -5], [3, -4], [5, -3]], 'b'], ['e', 0, -2, 1.4, 1.4, 'g', 'o']]);
    hat('hardhat', 'Hard hat', 90, { y: '#ffd23f', o: '#e8a13a' }, [['e', 0, -2, 6.5, 4, 'y', 'o'], ['r', -8, -1, 16, 2, 'o', 'o'], ['r', -1, -6, 2, 4, 'o']]);
    hat('birdhouse', 'Birdhouse', 135, { w: '#e8a56a', r: '#c23b3b', k: '#3a2a20' }, [['r', -4, -6, 8, 6, 'w', 'o'], ['p', [-6, -6, 6, -6, 0, -11], 'r', 'o'], ['e', 0, -3, 1.4, 1.4, 'k']]);
    hat('cakehat', 'Birthday cake', 150, { a: '#ffb3c6', b: '#fff2c9', c: '#e8a86a', y: '#ffd23f', f: '#ff8a2b' }, [['r', -6, -3, 12, 3, 'c', 'o'], ['r', -5, -6, 10, 3, 'a', 'o'], ['r', -5, -4, 10, 1, 'b'], ['r', -0.5, -9, 1, 3, 'y'], ['x', [[0, -10]], 'f']]);
    hat('paperboat', 'Paper boat', 75, { w: '#fffdf2', g: '#cfd2e6' }, [['p', [-8, -1, 8, -1, 5, 2, -5, 2], 'w', 'o'], ['p', [-4, -1, 4, -1, 0, -8], 'w', 'o'], ['x', [[0, -5], [0, -3]], 'g']]);
    hat('roundears', 'Round ears', 90, { a: '#2b2a36', p: '#ffb3c6' }, [['e', -6, -3, 3.4, 3.4, 'a', 'o'], ['e', 6, -3, 3.4, 3.4, 'a', 'o'], ['e', -6, -3, 1.5, 1.5, 'p'], ['e', 6, -3, 1.5, 1.5, 'p']]);
    hat('plumber', 'Plumber cap', 120, { r: '#e23b3b', w: '#ffffff', b: '#a8182c' }, [['e', 0, -2, 6.5, 4, 'r', 'o'], ['e', 6, 0.6, 5, 1.3, 'b', 'o'], ['e', 0, -3, 2.2, 2.2, 'w', 'o'], ['x', [[0, -4], [0, -3], [0, -2]], 'r']]);
    hat('elfcap', 'Elf hero cap', 135, { g: '#3aa05a', h: '#7fe08a', y: '#ffd23f' }, [['e', 0, -1.5, 6.5, 3.5, 'g', 'o'], ['p', [2, -4, 11, -2, 10, 2, 4, -1], 'g', 'o'], ['r', -7, 0, 14, 1.5, 'y'], ['x', [[-3, -3]], 'h']]);
    hat('ninja', 'Ninja band', 105, { a: '#2f4b8f', m: '#cfd2e6' }, [['r', -7, -1, 14, 3, 'a', 'o'], ['r', -2.5, -0.5, 5, 2, 'm', 'o'], ['p', [6, 0, 10, 2, 8, 6, 5, 1], 'a', 'o']]);
    hat('goldspikes', 'Golden spikes', 180, { y: '#ffd23f', o: '#ff9a3c' }, [['p', [-6, 1, -3, 1, -8, -8], 'y', 'o'], ['p', [-3, 1, 1, 1, -3, -11], 'y', 'o'], ['p', [1, 1, 5, 1, 4, -11], 'y', 'o'], ['p', [4, 1, 7, 1, 9, -7], 'y', 'o'], ['x', [[-3, -6], [4, -6]], 'o']]);
    hat('patchwork', 'Patchwork hat', 120, { a: '#8a5a33', b: '#a8744a', y: '#ffd23f' }, [['p', [-7, 1, 7, 1, 3, -5, 4, -12, 0, -9, -3, -5], 'a', 'o'], ['r', -7, -1, 14, 2, 'b', 'o'], ['x', [[0, -3], [-2, -2]], 'y']]);
    hat('zapears', 'Zap ears', 150, { y: '#ffd23f', k: '#2b2a36' }, [['p', [-6, 1, -3, 1, -8, -10], 'y', 'o'], ['p', [6, 1, 3, 1, 8, -10], 'y', 'o'], ['x', [[-8, -9], [-8, -8], [8, -9], [8, -8]], 'k']]);
    hat('bearears', 'Bear ears', 75, { a: '#a8744a', p: '#e8c49e' }, [['e', -6, -3, 3, 3, 'a', 'o'], ['e', 6, -3, 3, 3, 'a', 'o'], ['e', -6, -3, 1.3, 1.3, 'p'], ['e', 6, -3, 1.3, 1.3, 'p']]);
    hat('pandaears', 'Panda ears', 75, { a: '#2b2a36', w: '#ffffff' }, [['e', -6, -3, 3, 3, 'a', 'o'], ['e', 6, -3, 3, 3, 'a', 'o'], ['x', [[-7, -4], [7, -4]], 'w']]);
    hat('foxears', 'Fox ears', 90, { o: '#e8833a', w: '#ffffff', k: '#2b2a36' }, [['p', [-7, 1, -3, 1, -7, -9], 'o', 'o'], ['p', [7, 1, 3, 1, 7, -9], 'o', 'o'], ['x', [[-6, -3], [-6, -4], [6, -3], [6, -4]], 'w'], ['x', [[-7, -8], [7, -8]], 'k']]);
    hat('puppyears', 'Puppy ears', 75, { a: '#8a5a33' }, [['e', -7, -1, 2.4, 4.5, 'a', 'o'], ['e', 7, -1, 2.4, 4.5, 'a', 'o']]);
    hat('cloudhat', 'Cloud hat', 105, { w: '#ffffff', b: '#bfe6ff' }, [['e', -3, -2, 3.5, 2.6, 'w', 'o'], ['e', 2.5, -3, 4, 3, 'w', 'o'], ['e', 6, -1, 2.6, 2, 'w', 'o'], ['x', [[-4, -1], [0, -1]], 'b']]);
    hat('raincloud', 'Rain cloud', 120, { g: '#9aa3b8', b: '#5ec4ff' }, [['e', -3, -5, 3.5, 2.6, 'g', 'o'], ['e', 2.5, -6, 4, 3, 'g', 'o'], ['e', 6, -4, 2.6, 2, 'g', 'o'], ['x', [[-4, -2], [-1, -1], [2, -2], [5, -1], [-2, 1]], 'b']]);
    hat('ghostsheet', 'Ghost sheet', 120, { w: '#ffffff', k: '#2b2a36' }, [['e', 0, -2, 7.5, 5, 'w', 'o'], ['r', -7.5, -2, 15, 4, 'w'], ['x', [[-5, 3], [-1, 3], [3, 3]], 'w'], ['x', [[-2, -3], [2, -3]], 'k']]);
    hat('moonhat', 'Moon and star', 135, { y: '#ffd23f', n: '#3b3f7a' }, [['e', -2, -4, 4, 4, 'y', 'o'], ['e', 0, -4.6, 3, 3.4, null], ['p', star(5, -6, 2.8, 1.2), 'y', 'o']]);
    hat('candycane', 'Candy cane', 90, { r: '#e23b3b', w: '#ffffff' }, [['x', [[0, 0], [0, -1], [0, -2], [0, -3], [0, -4], [1, -5], [2, -5], [3, -4], [3, -3]], 'w'], ['x', [[0, -1], [0, -3], [1, -5], [3, -4]], 'r']]);
    hat('snowcrown', 'Snowflake crown', 135, { w: '#ffffff', b: '#8fd3ff' }, [['r', -6, -1, 12, 2, 'b', 'o'], ['x', [[-4, -3], [-5, -4], [-3, -4], [-4, -5], [0, -4], [-1, -5], [1, -5], [0, -6], [0, -3], [4, -3], [3, -4], [5, -4], [4, -5]], 'w']]);
    // unicorn set
    hat('unihorn', 'Unicorn horn', 165, { a: '#fff3b0', b: '#ff8fc8', p: '#cfa8ff' }, [['p', [-2, 0.5, 2, 0.5, 0, -10], 'a', 'o'], ['x', [[-1, -2], [1, -4], [-0, -6], [1, -2], [-1, -4]], 'b'], ['x', [[0, -8]], 'p'], ['p', [-6, 1, -3, 1, -6, -5], 'a', 'o'], ['p', [6, 1, 3, 1, 6, -5], 'a', 'o'], ['x', [[-5, -1], [5, -1]], 'b']]);
    hat('unimane', 'Rainbow mane', 195, { a: '#ff8fb1', b: '#ffd23f', c: '#7fe08a', d: '#5ec4ff', e: '#b58cff' }, [['e', 0, -1, 7, 3.5, 'a', 'o'], ['e', 0, -1, 5.4, 2.6, 'b'], ['e', 0, -0.5, 3.6, 1.8, 'c'], ['e', 0, 0, 2, 1, 'd']]);
    hat('unicrown', 'Pastel flower crown', 150, { g: '#7fe08a', p: '#ffb3e6', y: '#fff3b0', b: '#b8e3ff', l: '#d4b8ff' }, [['r', -6, -1, 12, 2, 'g'], ['e', -5, -2, 1.8, 1.8, 'p', 'o'], ['e', -2, -2.6, 1.8, 1.8, 'l', 'o'], ['e', 1.5, -2.6, 1.8, 1.8, 'y', 'o'], ['e', 5, -2, 1.8, 1.8, 'b', 'o']]);

    // ---------- Neck (the chin is y = 0, down is positive) ----------
    const neck = (id, name, pr, pal, ops) => put('neck', id, name, pr, pal, ops);
    const scarf = (id, name, pr, a, b, stripes) => neck(id, name, pr, { a, b }, [['e', 0, 1.2, 7.5, 2.2, 'a', 'o'], ['p', [2, 1.5, 6, 1.5, 6.5, 8, 3.5, 7.5], 'a', 'o'], ['x', stripes ? [[3, 3], [4, 3], [5, 3], [6, 3], [3, 6], [4, 6], [5, 6], [6, 6], [-5, 1], [-2, 2], [2, 2], [5, 1]] : [[3, 5], [5, 5], [4, 3], [6, 3]], 'b']]);
    [['pink', 'Pink', '#ff8fb1', '#ffd9e5'], ['yellow', 'Yellow', '#ffd23f', '#fff3b0'], ['purple', 'Purple', '#9b5de5', '#ddc8ff'], ['orange', 'Orange', '#ff8a2b', '#ffd9b0'], ['teal', 'Teal', '#2ba6a0', '#c6f2ee'], ['white', 'Snow', '#f4f4fa', '#cfd2e6'], ['black', 'Black', '#3a3a4a', '#9a9ab0'], ['brown', 'Brown', '#a8744a', '#e8c9a0'], ['grey', 'Grey', '#9aa3b8', '#dfe4f0']]
      .forEach(([k, n, a, b]) => scarf('scarf' + k, n + ' scarf', 60, a, b));
    scarf('housescarf', 'House scarf', 90, '#a8182c', '#ffd23f', true); scarf('candyscarf', 'Candy scarf', 75, '#e23b3b', '#ffffff', true); scarf('sailscarf', 'Sailor scarf', 75, '#2f4b8f', '#ffffff', true);
    scarf('sunsetscarf', 'Sunset scarf', 90, '#ff7a5c', '#ffd23f', true); scarf('mintscarf', 'Minty scarf', 75, '#7fe0c0', '#ffffff', true);
    neck('rainbowscarf', 'Rainbow scarf', 165, { a: '#ff8fb1', b: '#ffd23f', c: '#7fe08a', d: '#5ec4ff' }, [['e', 0, 1.2, 7.5, 2.2, 'a', 'o'], ['p', [2, 1.5, 6, 1.5, 6.5, 8, 3.5, 7.5], 'a', 'o'], ['r', 3, 3, 3.5, 1, 'b'], ['r', 3, 4.5, 3.5, 1, 'c'], ['r', 3, 6, 3.5, 1, 'd'], ['x', [[-5, 1], [-1, 2], [3, 2]], 'b']]);
    const bowtie = (id, name, pr, a, b) => neck(id, name, pr, { a, b }, [['p', [-6, -1.5, 0, 1, -6, 3.5], 'a', 'o'], ['p', [6, -1.5, 0, 1, 6, 3.5], 'a', 'o'], ['r', -1, -0.5, 2, 3, 'b', 'o']]);
    [['red', 'Red', '#e23b3b', '#a8182c'], ['blue', 'Blue', '#4a8be0', '#2f5fa8'], ['green', 'Green', '#3aa05a', '#256b3a'], ['yellow', 'Yellow', '#ffd23f', '#c9a000'], ['pink', 'Pink', '#ff8fb1', '#d63f7f'], ['black', 'Black', '#3a3a4a', '#1b1b24'], ['orange', 'Orange', '#ff8a2b', '#c25a00'], ['teal', 'Teal', '#2ba6a0', '#1d7a75']]
      .forEach(([k, n, a, b]) => bowtie('bow' + k, n + ' bow tie', 60, a, b));
    const tie = (id, name, pr, a, b, pat) => neck(id, name, pr, { a, b }, [['r', -2, 0, 4, 1.5, 'a', 'o'], ['p', [-1.3, 1.5, 1.3, 1.5, 2.2, 8, 0, 10, -2.2, 8], 'a', 'o'], ['x', pat ? [[0, 4], [-1, 6], [1, 6], [0, 8]] : [[0, 2]], 'b']]);
    tie('tiered', 'Red tie', 60, '#e23b3b', '#ffd6d9'); tie('tieblue', 'Blue tie', 60, '#4a8be0', '#cfe3ff'); tie('tiegreen', 'Green tie', 60, '#3aa05a', '#d3f5dc'); tie('tiepolka', 'Polka tie', 75, '#9b5de5', '#ffffff', true); tie('tiegold', 'Gold tie', 105, '#e0a800', '#fff3b0', true);
    const collar = (id, name, pr, a, t) => neck(id, name, pr, { a, t }, [['r', -5.5, -1, 11, 2, 'a', 'o'], ['e', 0, 3.2, 1.8, 1.8, 't', 'o']]);
    [['red', 'Red', '#e23b3b'], ['blue', 'Blue', '#4a8be0'], ['green', 'Green', '#3aa05a'], ['pink', 'Pink', '#ff8fb1'], ['black', 'Black', '#3a3a4a'], ['purple', 'Purple', '#9b5de5']].forEach(([k, n, a]) => collar('collar' + k, n + ' collar', 60, a, '#ffd23f'));
    [['blue', 'Blue', '#4a8be0'], ['pink', 'Pink', '#ff8fb1'], ['green', 'Green', '#3aa05a']].forEach(([k, n, a]) => neck('bell' + k, n + ' bell collar', 75, { r: a, y: '#ffd23f' }, [['r', -5, -1, 10, 2, 'r', 'o'], ['e', 0, 2.5, 1.8, 1.8, 'y', 'o']]));
    const bandana = (id, name, pr, a, b, dots) => neck(id, name, pr, { a, b }, [['e', 0, 1.2, 7, 2.2, 'a', 'o'], ['p', [-3, 2, 3, 2, 0, 7], 'a', 'o'], ['x', dots ? [[0, 4], [-1, 3], [1, 3], [-4, 1], [4, 1], [0, 6]] : [[0, 4], [-1, 3], [1, 3]], 'b']]);
    bandana('bandblue', 'Blue bandana', 60, '#4a8be0', '#ffffff'); bandana('bandgreen', 'Green bandana', 60, '#3aa05a', '#ffffff'); bandana('bandyellow', 'Yellow bandana', 60, '#ffd23f', '#e8505b'); bandana('bandpink', 'Pink bandana', 60, '#ff8fb1', '#ffffff'); bandana('bandpolka', 'Polka bandana', 75, '#2b2a36', '#ffffff', true);
    neck('shells', 'Shell necklace', 90, { w: '#fff6f0', p: '#ffb3c6', t: '#e8a56a' }, [['x', [[-5, 0], [-4, 1], [-3, 2], [-2, 3], [-1, 3], [1, 3], [2, 3], [3, 2], [4, 1], [5, 0]], 't'], ['e', 0, 4.5, 2, 1.8, 'w', 'o'], ['x', [[0, 4], [0, 5]], 'p']]);
    neck('locket', 'Heart locket', 135, { g: '#e0a800', r: '#e23b3b' }, [['x', arc(0, 0, 5, 3, 0.1, PI - 0.1, 12), 'g'], ['p', [-2.2, 4, 2.2, 4, 0, 7.5], 'r', 'o'], ['e', -1.2, 3.8, 1.3, 1.3, 'r', 'o'], ['e', 1.2, 3.8, 1.3, 1.3, 'r', 'o']]);
    neck('gemneck', 'Blue gem', 150, { g: '#c9c9d9', b: '#5ec4ff', w: '#ffffff' }, [['x', arc(0, 0, 5, 3, 0.1, PI - 0.1, 12), 'g'], ['p', [0, 2.5, 2.4, 5, 0, 8, -2.4, 5], 'b', 'o'], ['x', [[-1, 4]], 'w']]);
    neck('keyneck', 'Little key', 120, { g: '#e0a800', k: '#7a5a3a' }, [['x', arc(0, 0, 5, 3, 0.1, PI - 0.1, 12), 'k'], ['e', 0, 3.5, 1.7, 1.7, 'g', 'o'], ['r', -0.5, 5, 1, 3, 'g'], ['r', 0.5, 6.5, 1.5, 1, 'g']]);
    neck('fang', 'Tooth necklace', 105, { g: '#7a5a3a', w: '#fff6f0' }, [['x', arc(0, 0, 5, 3, 0.1, PI - 0.1, 12), 'g'], ['p', [-1.5, 3, 1.5, 3, 0, 8], 'w', 'o']]);
    neck('bling', 'Gold chain', 180, { g: '#ffd23f', h: '#fff3b0', r: '#e23b3b' }, [['r', -5, -1, 10, 1.5, 'g', 'o'], ['x', [[-5, 1], [-4, 2], [-3, 3], [3, 3], [4, 2], [5, 1]], 'g'], ['e', 0, 5, 2.6, 2.6, 'g', 'o'], ['x', [[0, 5]], 'r'], ['x', [[-1, 4]], 'h']]);
    neck('daisychain', 'Daisy chain', 90, { w: '#ffffff', y: '#ffd23f', g: '#4fbf6a' }, [['x', [[-5, 0], [-3, 1], [-1, 2], [1, 2], [3, 1], [5, 0]], 'g'], ['e', -4, 1, 1.4, 1.4, 'w', 'o'], ['e', 0, 2.5, 1.4, 1.4, 'w', 'o'], ['e', 4, 1, 1.4, 1.4, 'w', 'o'], ['x', [[-4, 1], [0, 2], [4, 1]], 'y']]);
    neck('candybeads', 'Candy beads', 90, { a: '#ff6fa5', b: '#ffd23f', c: '#5ec4ff', d: '#7fe08a' }, [['x', [[-5, 0], [5, 0]], 'a'], ['x', [[-4, 1], [4, 1]], 'b'], ['x', [[-3, 2], [3, 2]], 'c'], ['x', [[-1, 3], [1, 3]], 'd'], ['x', [[0, 3]], 'a']]);
    neck('sunpend', 'Sun pendant', 120, { g: '#7a5a3a', y: '#ffd23f', o: '#ff9a3c' }, [['r', -4, -1, 8, 1, 'g'], ['e', 0, 4.5, 2, 2, 'y', 'o'], ['x', [[0, 1.5], [0, 7.5], [-3, 4], [3, 4]].map(p => p.map(Math.round)), 'o']]);
    neck('moonpend', 'Moon pendant', 120, { g: '#7a5a3a', y: '#fff3b0' }, [['r', -4, -1, 8, 1, 'g'], ['e', 0, 4.5, 2.6, 2.6, 'y', 'o'], ['e', 1.2, 4, 2, 2.2, null]]);
    neck('pawpend', 'Paw pendant', 105, { g: '#7a5a3a', a: '#9b5de5' }, [['r', -4, -1, 8, 1, 'g'], ['e', 0, 5.5, 1.8, 1.4, 'a', 'o'], ['x', [[-2, 3], [0, 2], [2, 3]], 'a']]);
    neck('ruff', 'Frilly ruff', 105, { w: '#ffffff', g: '#cfd2e6' }, [['e', -4, 1, 2.2, 2.2, 'w', 'o'], ['e', 0, 2, 2.4, 2.4, 'w', 'o'], ['e', 4, 1, 2.2, 2.2, 'w', 'o'], ['x', [[-4, 1], [0, 2], [4, 1]], 'g']]);
    neck('ermine', 'Royal collar', 180, { w: '#ffffff', k: '#2b2a36', g: '#ffd23f' }, [['e', 0, 1.2, 7.5, 2.4, 'w', 'o'], ['x', [[-5, 1], [-2, 2], [2, 2], [5, 1], [0, 1]], 'k'], ['e', 0, 3.8, 1.3, 1.3, 'g', 'o']]);
    neck('swimring', 'Swim ring', 120, { r: '#e23b3b', w: '#ffffff' }, [['e', 0, 1.5, 8, 3.2, 'r', 'o'], ['e', 0, 0.8, 4.6, 1.4, null], ['x', [[-6, 2], [-5, 3], [6, 2], [5, 3], [0, 4]], 'w']]);
    neck('rosette', 'Blue ribbon', 105, { b: '#4a8be0', r: '#e23b3b', y: '#ffd23f' }, [['p', [-2, 3, -3, 9, 0, 7], 'r', 'o'], ['p', [2, 3, 3, 9, 0, 7], 'r', 'o'], ['e', 0, 3.5, 3, 3, 'b', 'o'], ['x', [[0, 3]], 'y']]);
    neck('dogtag', 'Dog tag', 90, { g: '#9aa3b8', c: '#cfd2e6' }, [['x', arc(0, 0, 5, 3, 0.1, PI - 0.1, 12), 'g'], ['r', -1.5, 3.5, 3, 4, 'c', 'o']]);
    neck('camera', 'Little camera', 135, { b: '#3a3a4a', l: '#8aa0ff', w: '#cfd2e6' }, [['x', arc(0, 0, 5, 3, 0.1, PI - 0.1, 12), 'b'], ['r', -3.5, 3.5, 7, 4.5, 'b', 'o'], ['e', 0, 5.7, 1.5, 1.5, 'l', 'o'], ['x', [[-2, 4]], 'w']]);
    neck('binocs', 'Binoculars', 135, { b: '#5a4a3a', l: '#8aa0ff' }, [['x', arc(0, 0, 5, 3, 0.1, PI - 0.1, 12), 'b'], ['e', -2, 5, 2, 2.6, 'b', 'o'], ['e', 2, 5, 2, 2.6, 'b', 'o'], ['x', [[-2, 6], [2, 6]], 'l']]);
    neck('stetho', 'Stethoscope', 135, { k: '#3a3a4a', s: '#cfd2e6' }, [['x', arc(0, 0, 5, 4, 0.1, PI - 0.1, 14), 'k'], ['e', 0, 6, 1.6, 1.6, 's', 'o']]);
    neck('boa', 'Feather boa', 150, { a: '#ff8fb1', b: '#ffd9e5' }, [['e', -5, 1, 2.4, 2.2, 'a', 'o'], ['e', -2, 2.2, 2.4, 2.2, 'a', 'o'], ['e', 1.5, 2.2, 2.4, 2.2, 'a', 'o'], ['e', 5, 1, 2.4, 2.2, 'a', 'o'], ['e', 6, 5, 2, 2.2, 'a', 'o'], ['x', [[-5, 1], [-1, 2], [4, 2]], 'b']]);
    neck('snowfluff', 'Fluffy collar', 90, { w: '#ffffff', b: '#cfe3ff' }, [['e', 0, 1.4, 7.5, 2.8, 'w', 'o'], ['x', [[-5, 1], [-2, 3], [2, 3], [5, 1]], 'b']]);
    neck('unirainbow', 'Unicorn scarf', 180, { a: '#ffb3e6', b: '#b8e3ff', c: '#fff3b0' }, [['e', 0, 1.2, 7.5, 2.2, 'a', 'o'], ['p', [2, 1.5, 6, 1.5, 6.5, 8, 3.5, 7.5], 'a', 'o'], ['r', 3.5, 3, 2.5, 1, 'b'], ['r', 3.5, 5, 2.5, 1, 'c'], ['x', [[-4, 1], [-1, 2], [2, 2]], 'c']]);
    neck('lanyard', 'Name badge', 105, { a: '#4a8be0', w: '#ffffff', k: '#3a3a4a' }, [['x', [[-4, 0], [-3, 1], [-2, 2], [-1, 3], [4, 0], [3, 1], [2, 2], [1, 3]], 'a'], ['r', -3, 4, 6, 4, 'w', 'o'], ['x', [[-2, 5], [-1, 5], [1, 7], [2, 7]], 'k']]);
    neck('cloudscarf', 'Cloud scarf', 105, { w: '#ffffff', b: '#bfe6ff' }, [['e', -4, 1, 3, 2.2, 'w', 'o'], ['e', 0, 2, 3, 2.4, 'w', 'o'], ['e', 4, 1, 3, 2.2, 'w', 'o'], ['x', [[-3, 1], [1, 2], [5, 1]], 'b']]);
    neck('silvermedal', 'Silver medal', 105, { r: '#5ec4ff', y: '#cfd2e6' }, [['r', -4, -1, 8, 1.5, 'r', 'o'], ['e', 0, 3.5, 2.2, 2.2, 'y', 'o']]);
    neck('bronzemedal', 'Bronze medal', 90, { r: '#e8505b', y: '#c98a5a' }, [['r', -4, -1, 8, 1.5, 'r', 'o'], ['e', 0, 3.5, 2.2, 2.2, 'y', 'o']]);

    // ---------- Glasses and masks. A lens function draws one eye; i is 0 for the left eye and 1 for the right ----------
    const face = (id, name, pr, pal, eyes, bridge, which) => put('face', id, name, pr, pal, null, { eyes, bridge, which }) && 0;
    const L = {
      round: (c, r) => [['e', c[0], c[1], r, r, 'f'], ['e', c[0], c[1], r - 1, r - 1, 'h']],
      square: (c, r) => [['r', c[0] - r, c[1] - r, 2 * r, 2 * r, 'f'], ['r', c[0] - r + 1, c[1] - r + 1, 2 * r - 2, 2 * r - 2, 'h']],
      oval: (c, r) => [['e', c[0], c[1], r + .6, r - .4, 'f'], ['e', c[0], c[1], r - .4, r - 1.4, 'h']],
      cat: (c, r, i) => [['e', c[0], c[1], r, r - .3, 'f'], ['e', c[0], c[1], r - 1, r - 1.3, 'h'], ['x', [[Math.round(c[0] + (i ? r : -r) - (i ? 0 : 1)), Math.round(c[1] - r)], [Math.round(c[0] + (i ? r + 1 : -r - 1) - (i ? 0 : 1)), Math.round(c[1] - r - 1)]], 'f']],
      hex: (c, r) => [['p', [c[0] - r, c[1], c[0] - r / 2, c[1] - r, c[0] + r / 2, c[1] - r, c[0] + r, c[1], c[0] + r / 2, c[1] + r, c[0] - r / 2, c[1] + r], 'f'], ['p', [c[0] - r + 1, c[1], c[0] - r / 2 + .5, c[1] - r + 1, c[0] + r / 2 - .5, c[1] - r + 1, c[0] + r - 1, c[1], c[0] + r / 2 - .5, c[1] + r - 1, c[0] - r / 2 + .5, c[1] + r - 1], 'h']],
      diamond: (c, r) => [['p', [c[0], c[1] - r - .6, c[0] + r + .6, c[1], c[0], c[1] + r + .6, c[0] - r - .6, c[1]], 'f'], ['p', [c[0], c[1] - r + .6, c[0] + r - .6, c[1], c[0], c[1] + r - .6, c[0] - r + .6, c[1]], 'h']],
      heart: (c, r) => [['e', c[0] - r * .45, c[1] - r * .3, r * .62, r * .62, 'f'], ['e', c[0] + r * .45, c[1] - r * .3, r * .62, r * .62, 'f'], ['p', [c[0] - r * 1.03, c[1] - r * .1, c[0] + r * 1.03, c[1] - r * .1, c[0], c[1] + r * 1.05], 'f'], ['x', [[Math.round(c[0] - r * .6), Math.round(c[1] - r * .5)]], 's']],
      star: (c, r) => [['p', star(c[0], c[1] + .3, r + 1, r * .5), 'f'], ['x', [[Math.round(c[0] - 1), Math.round(c[1] - 1)]], 's']],
      aviator: (c, r) => [['e', c[0], c[1] + .4, r, r, 'f'], ['p', [c[0] - r, c[1], c[0] + r, c[1], c[0] + r * .5, c[1] + r + 1, c[0] - r * .5, c[1] + r + 1], 'f'], ['e', c[0], c[1] + .4, r - 1, r - 1, 'h'], ['x', [[Math.round(c[0] - r + 1.5), Math.round(c[1] - r + 1.5)]], 's']],
      flower: (c, r) => [['e', c[0], c[1] - r + .5, 1.6, 1.6, 'f'], ['e', c[0], c[1] + r - .5, 1.6, 1.6, 'f'], ['e', c[0] - r + .5, c[1], 1.6, 1.6, 'f'], ['e', c[0] + r - .5, c[1], 1.6, 1.6, 'f'], ['e', c[0], c[1], r - 1, r - 1, 'h']],
      shades: (c, r) => [['e', c[0], c[1], r, r - .5, 'f'], ['e', c[0], c[1], r - .8, r - 1.2, 'h'], ['x', [[Math.round(c[0] - r + 1.5), Math.round(c[1] - r + 1.5)]], 's']]
    };
    const set = (shape, key, rows, br) => rows.forEach(([k, n, f, h, pr]) => face(key + k, n, pr || 75, { f, h, s: '#ffffff' }, L[shape], br || f));
    const colours = { blue: ['Blue', '#4a8be0'], green: ['Green', '#3aa05a'], orange: ['Orange', '#ff8a2b'], purple: ['Purple', '#9b5de5'], teal: ['Teal', '#2ba6a0'], gold: ['Gold', '#e0a800'], white: ['White', '#f4f4fa'], red: ['Red', '#e23b3b'], pink: ['Pink', '#ff8fb1'], brown: ['Brown', '#7a5a3a'], black: ['Black', '#2b2a36'] };
    const pick = (names, shape, label, key, lens, pr) => set(shape, key, names.map(k => [k, colours[k][0] + ' ' + label, colours[k][1], lens === undefined ? null : lens, pr]));
    pick(['blue', 'green', 'orange', 'purple', 'teal', 'gold', 'white'], 'round', 'round glasses', 'rd');
    pick(['red', 'blue', 'green', 'pink', 'gold', 'white'], 'square', 'square glasses', 'sq');
    pick(['black', 'brown', 'purple', 'teal', 'red'], 'oval', 'oval glasses', 'ov');
    pick(['black', 'pink', 'red', 'purple', 'white', 'blue'], 'cat', 'cat-eye glasses', 'ct', null, 90);
    pick(['black', 'gold', 'teal', 'orange'], 'hex', 'hex glasses', 'hx', null, 90);
    pick(['pink', 'blue', 'purple'], 'diamond', 'diamond glasses', 'dm', null, 105);
    pick(['pink', 'red', 'purple', 'blue'], 'heart', 'heart shades', 'ht', undefined, 105);
    [['sx', 'Gold star shades', '#e0a800'], ['sxp', 'Pink star shades', '#ff6fa5'], ['sxb', 'Blue star shades', '#4a8be0']].forEach(([k, n, f]) => face(k, n, 120, { f, s: '#fff3b0' }, L.star, f));
    [['black', 'Black'], ['blue', 'Blue'], ['red', 'Red'], ['green', 'Green'], ['pink', 'Pink']].forEach(([k, n]) => face('sh' + k, n + ' shades', 90, { f: '#1b1b24', h: colours[k][1], s: '#ffffff' }, L.shades, '#1b1b24'));
    [['gold', 'Gold aviators', '#e0a800'], ['silver', 'Silver aviators', '#cfd2e6'], ['rose', 'Rose aviators', '#e8a0a0']].forEach(([k, n, f]) => face('av' + k, n, 120, { f, h: '#3a4a6a', s: '#ffffff' }, L.aviator, f));
    pick(['pink', 'orange', 'purple'], 'flower', 'flower specs', 'fl', null, 105);
    face('monocle', 'Monocle', 135, { f: '#e0a800', h: null, c: '#cfd2e6' }, (c, r) => [['e', c[0], c[1], r, r, 'f'], ['e', c[0], c[1], r - 1, r - 1, 'h'], ['x', [[Math.round(c[0] + r), Math.round(c[1] + r)], [Math.round(c[0] + r), Math.round(c[1] + r + 1)], [Math.round(c[0] + r + 1), Math.round(c[1] + r + 2)]], 'c']], null, 1);
    face('eyepatch', 'Pirate patch', 105, { f: '#2b2a36' }, (c, r) => [['e', c[0], c[1], r, r - .3, 'f'], ['x', [[Math.round(c[0] - r), Math.round(c[1] - r)], [Math.round(c[0] - r - 1), Math.round(c[1] - r - 1)], [Math.round(c[0] + r), Math.round(c[1] - r)], [Math.round(c[0] + r + 1), Math.round(c[1] - r - 1)]], 'f']], null, 1);
    face('glasses3d', '3D glasses', 105, { f: '#f4f4fa', a: '#e23b3b', b: '#4a8be0' }, (c, r, i) => [['r', c[0] - r, c[1] - r, 2 * r, 2 * r, 'f'], ['r', c[0] - r + 1, c[1] - r + 1, 2 * r - 2, 2 * r - 2, i ? 'b' : 'a']], 'f');
    face('hero', 'Hero mask', 150, { f: '#e23b3b', h: null }, (c, r) => [['e', c[0], c[1], r + 1.2, r + .2, 'f'], ['e', c[0], c[1], r - .5, r - .7, 'h']], 'f');
    face('bandit', 'Bandit mask', 105, { f: '#2b2a36', h: null }, (c, r) => [['e', c[0], c[1], r + 1.2, r + .2, 'f'], ['e', c[0], c[1], r - .5, r - .7, 'h']], 'f');
    face('visor', 'Pixel visor', 120, { f: '#2b2a36', g: '#7fe08a' }, (c, r, i) => [['r', c[0] - r - (i ? 0 : 3), c[1] - 1, 2 * r + 3, 3, 'f'], ['x', [[Math.round(c[0] - 1), Math.round(c[1])]], 'g']], null);
    face('swimgog', 'Swim goggles', 90, { f: '#4a8be0', h: '#bfe6ff', g: '#ffffff' }, (c, r) => [['e', c[0], c[1], r, r, 'f'], ['e', c[0], c[1], r - 1, r - 1, 'h'], ['x', [[Math.round(c[0] - r + 1.5), Math.round(c[1] - r + 1.5)]], 'g']], 'f');
    face('skigog', 'Ski goggles', 135, { f: '#ff9a3c', h: '#8fd3ff', g: '#ffffff' }, (c, r, i) => [['r', c[0] - r - (i ? 0 : 1), c[1] - r, 2 * r + 1, 2 * r, 'f'], ['r', c[0] - r + (i ? 1 : 0), c[1] - r + 1, 2 * r - 1, 2 * r - 2, 'h'], ['x', [[Math.round(c[0] - r + 1.5), Math.round(c[1] - r + 1.5)]], 'g']], 'f');
    face('partyspecs', 'Party specs', 150, { f: '#ff6fa5', s: '#ffd23f', b: '#5ec4ff' }, (c, r, i) => [['p', star(c[0], c[1] + .3, r + 1.4, r * .6), i ? 'b' : 's']], 'f');
    face('nerdtape', 'Taped specs', 90, { f: '#3a2a20', h: null, t: '#f4f4fa' }, (c, r) => [['r', c[0] - r, c[1] - r, 2 * r, 2 * r, 'f'], ['r', c[0] - r + 1, c[1] - r + 1, 2 * r - 2, 2 * r - 2, 'h'], ['x', [[Math.round(c[0] - r + 1), Math.round(c[1] - r)]], 't']], 'f');
    face('uniglass', 'Sparkle specs', 150, { f: '#ffb3e6', h: null, s: '#fff3b0' }, (c, r) => [['p', star(c[0], c[1] + .3, r + 1, r * .5), 'f'], ['x', [[Math.round(c[0] - 1), Math.round(c[1] - 1)]], 's']], 'f');
    face('wizspecs', 'Student specs', 135, { f: '#2b2a36', h: null, r: '#e23b3b' }, (c, r) => [['e', c[0], c[1], r, r, 'f'], ['e', c[0], c[1], r - 1, r - 1, 'h']], 'f');

    // ---------- Back: capes, wings and packs (drawn behind the pet, around the neck anchor) ----------
    const back = (id, name, pr, pal, ops) => put('back', id, name, pr, pal, ops);
    const cape = (id, name, pr, a, b, len) => back(id, name, pr, { a, b }, [['p', [-7, 0, 7, 0, 11, len || 14, -11, len || 14], 'a', 'o'], ['r', -11, (len || 14) - 1, 22, 1, 'b'], ['x', [[0, 1]], 'b']]);
    [['blue', 'Blue', '#4a8be0'], ['purple', 'Purple', '#9b5de5'], ['pink', 'Pink', '#ff8fb1'], ['yellow', 'Yellow', '#ffd23f'], ['orange', 'Orange', '#ff8a2b'], ['black', 'Shadow', '#3a3a4a'], ['white', 'Snow', '#f4f4fa'], ['teal', 'Teal', '#2ba6a0'], ['brown', 'Brown', '#a8744a'], ['navy', 'Navy', '#2f4b8f']]
      .forEach(([k, n, a]) => cape('cape' + k, n + ' cape', 150, a, '#ffd23f'));
    cape('shortcape', 'Short cape', 120, '#e23b3b', '#ffffff', 9); cape('goldcape', 'Golden cape', 210, '#e0a800', '#fff3b0'); cape('midcape', 'Midnight cape', 195, '#3b3f7a', '#ffd23f');
    back('royal', 'Royal cape', 225, { a: '#a8182c', w: '#ffffff', k: '#2b2a36', y: '#ffd23f' }, [['p', [-7, 0, 7, 0, 11, 14, -11, 14], 'a', 'o'], ['r', -9, 12, 18, 3, 'w', 'o'], ['x', [[-7, 13], [-3, 14], [1, 13], [5, 14], [8, 13]], 'k'], ['x', [[0, 1]], 'y']]);
    back('hoodcape', 'Red riding hood', 180, { a: '#c23b3b', b: '#8a2438' }, [['p', [-7, 0, 7, 0, 10, 13, -10, 13], 'a', 'o'], ['e', 0, -1, 6, 4, 'a', 'o'], ['r', -10, 12, 20, 1, 'b']]);
    back('wizrobe', 'Starry robe', 210, { a: '#3b3f7a', y: '#ffd23f', m: '#fff3b0' }, [['p', [-7, 0, 7, 0, 11, 14, -11, 14], 'a', 'o'], ['x', [[-9, 8], [-8, 9], [-9, 10], [-10, 9], [9, 6], [8, 7], [9, 8], [10, 7], [-6, 12], [7, 12]], 'y'], ['x', [[8, 12], [-10, 5]], 'm']]);
    back('ghostcloak', 'Ghost cloak', 150, { w: '#ffffff', g: '#cfd2e6' }, [['p', [-7, 0, 7, 0, 11, 14, 9, 12, 6, 14, 3, 12, 0, 14, -3, 12, -6, 14, -9, 12, -11, 14], 'w', 'o'], ['x', [[-9, 8], [9, 8]], 'g']]);
    back('dragon', 'Dragon wings', 225, { a: '#3aa05a', b: '#2f7a42', r: '#e23b3b' }, [['p', [-4, 3, -12, -2, -11, 4, -9, 3, -8, 9, -6, 6, -4, 9], 'a', 'o'], ['p', [4, 3, 12, -2, 11, 4, 9, 3, 8, 9, 6, 6, 4, 9], 'a', 'o'], ['x', [[-9, 2], [-7, 5], [9, 2], [7, 5]], 'b'], ['x', [[-12, -2], [12, -2]], 'r']]);
    back('beewings', 'Bee wings', 120, { a: '#d9f2ff', b: '#9ad0f5' }, [['e', -7, 1, 3.4, 5.5, 'a', 'o'], ['e', 7, 1, 3.4, 5.5, 'a', 'o'], ['e', -6, 8, 2.4, 3.4, 'a', 'o'], ['e', 6, 8, 2.4, 3.4, 'a', 'o'], ['x', [[-7, 0], [7, 0]], 'b']]);
    back('featherw', 'Feather wings', 195, { a: '#4a8be0', b: '#8fd3ff' }, [['e', -9, 3, 4, 7, 'a', 'o'], ['e', 9, 3, 4, 7, 'a', 'o'], ['e', -8, 4, 2.4, 5, 'b'], ['e', 8, 4, 2.4, 5, 'b']]);
    back('jetpack', 'Jetpack', 210, { a: '#cfd2e6', b: '#e23b3b', f: '#ff9a3c', y: '#ffd23f' }, [['r', -9, 2, 4, 9, 'a', 'o'], ['r', 5, 2, 4, 9, 'a', 'o'], ['r', -9, 4, 4, 1, 'b'], ['r', 5, 4, 4, 1, 'b'], ['p', [-9, 11, -5, 11, -7, 15], 'f', 'o'], ['p', [5, 11, 9, 11, 7, 15], 'f', 'o'], ['x', [[-7, 12], [7, 12]], 'y']]);
    back('rainbowwing', 'Rainbow wings', 240, { a: '#ff8fb1', b: '#ffd23f', c: '#7fe08a', d: '#5ec4ff' }, [['e', -9, 3, 5, 7, 'a', 'o'], ['e', 9, 3, 5, 7, 'a', 'o'], ['e', -9, 3.5, 3.6, 5.4, 'b'], ['e', 9, 3.5, 3.6, 5.4, 'b'], ['e', -9, 4, 2.4, 3.8, 'c'], ['e', 9, 4, 2.4, 3.8, 'c'], ['e', -9, 4.5, 1.2, 2.2, 'd'], ['e', 9, 4.5, 1.2, 2.2, 'd']]);
    back('fireing', 'Fire wings', 225, { a: '#e23b3b', b: '#ff9a3c', c: '#ffd23f' }, [['p', [-4, 3, -12, 0, -10, 5, -9, 4, -8, 10, -6, 6, -4, 9], 'a', 'o'], ['p', [4, 3, 12, 0, 10, 5, 9, 4, 8, 10, 6, 6, 4, 9], 'a', 'o'], ['x', [[-9, 3], [-8, 6], [9, 3], [8, 6]], 'b'], ['x', [[-10, 1], [10, 1]], 'c']]);
    back('iceing', 'Ice wings', 225, { a: '#bfe6ff', b: '#ffffff', c: '#5ec4ff' }, [['p', [-4, 2, -12, -2, -9, 1, -11, 5, -7, 4, -8, 10, -4, 7], 'a', 'o'], ['p', [4, 2, 12, -2, 9, 1, 11, 5, 7, 4, 8, 10, 4, 7], 'a', 'o'], ['x', [[-9, 3], [9, 3], [-7, 6], [7, 6]], 'b'], ['x', [[-11, 0], [11, 0]], 'c']]);
    back('dragonfly', 'Dragonfly wings', 150, { a: '#cfeeff', b: '#5ec4ff' }, [['e', -8, 1, 5, 1.8, 'a', 'o'], ['e', 8, 1, 5, 1.8, 'a', 'o'], ['e', -7, 5, 4, 1.6, 'a', 'o'], ['e', 7, 5, 4, 1.6, 'a', 'o'], ['x', [[-10, 1], [10, 1]], 'b']]);
    back('mothwing', 'Moth wings', 150, { a: '#c9a98a', b: '#8a6a4a', c: '#fff3b0' }, [['e', -8, 2, 5, 5, 'a', 'o'], ['e', 8, 2, 5, 5, 'a', 'o'], ['e', -7, 8, 3.5, 3.4, 'a', 'o'], ['e', 7, 8, 3.5, 3.4, 'a', 'o'], ['x', [[-9, 2], [9, 2]], 'c'], ['x', [[-7, 3], [7, 3]], 'b']]);
    back('uniwings', 'Unicorn wings', 255, { a: '#ffffff', b: '#ffb3e6', c: '#b8e3ff' }, [['e', -9, 4, 5, 7, 'a', 'o'], ['e', 9, 4, 5, 7, 'a', 'o'], ['e', -9, 5, 3, 4.6, 'b'], ['e', 9, 5, 3, 4.6, 'b'], ['x', [[-9, 4], [9, 4]], 'c']]);
    const pack = (id, name, pr, a, b) => back(id, name, pr, { a, b }, [['r', -10, 2, 5, 10, 'a', 'o'], ['r', 5, 2, 5, 10, 'a', 'o'], ['r', -9, 6, 3, 3, 'b'], ['r', 6, 6, 3, 3, 'b']]);
    [['blue', 'Blue', '#4a8be0', '#8fb8f0'], ['green', 'Green', '#3aa05a', '#7fd19a'], ['purple', 'Purple', '#9b5de5', '#c9a8f5'], ['yellow', 'Yellow', '#ffd23f', '#fff0a0'], ['red', 'Red', '#e23b3b', '#f59a9a'], ['pink', 'Pink', '#ff8fb1', '#ffd0dc']].forEach(([k, n, a, b]) => pack('pack' + k, n + ' backpack', 120, a, b));
    back('turtleshell', 'Turtle shell', 195, { a: '#6b9a4a', b: '#4a7a30', c: '#a8c870' }, [['e', 0, 6, 9, 7, 'a', 'o'], ['x', [[-4, 4], [0, 3], [4, 4], [-2, 8], [2, 8], [0, 11]], 'b'], ['x', [[-5, 6], [5, 6], [0, 6]], 'c']]);
    back('snailshell', 'Snail shell', 165, { a: '#e8a56a', b: '#a8744a' }, [['e', 0, 6, 8, 7, 'a', 'o'], ['e', 0, 6, 5, 4.4, 'b'], ['e', 0, 6, 2.4, 2, 'a']]);
    back('ladybug', 'Ladybird shell', 165, { r: '#e23b3b', k: '#2b2a36' }, [['e', 0, 6, 9, 7, 'r', 'o'], ['r', -0.5, -1, 1, 14, 'k'], ['x', [[-5, 4], [-6, 8], [5, 4], [6, 8], [-3, 10], [3, 10]], 'k']]);
    back('surfboard', 'Surfboard', 135, { a: '#ff8a5c', b: '#fff3b0' }, [['e', 7, 3, 3, 9, 'a', 'o'], ['r', 6, 0, 1, 7, 'b']]);
    back('guitar', 'Guitar', 150, { a: '#c9843a', b: '#7a4a1a', k: '#2b2a36' }, [['e', 8, 8, 3.4, 3.6, 'a', 'o'], ['e', 8, 3.6, 2.4, 2.4, 'a', 'o'], ['r', 7.5, -4, 1, 8, 'b'], ['e', 8, 8, 1.2, 1.2, 'k']]);
    back('quiver', 'Quiver', 150, { a: '#8a5a33', f: '#e23b3b', w: '#fff3b0' }, [['r', 5, 1, 4, 10, 'a', 'o'], ['x', [[6, -1], [6, -2], [8, 0], [8, -1], [8, -2]], 'w'], ['x', [[6, -3], [8, -3]], 'f']]);
    back('tentroll', 'Camp roll', 120, { a: '#e8a13a', b: '#3aa05a', k: '#6b4a2a' }, [['r', -10, 12, 20, 4, 'a', 'o'], ['r', -10, 13, 20, 1, 'k'], ['r', -9, 3, 3, 8, 'b', 'o'], ['r', 6, 3, 3, 8, 'b', 'o']]);
    back('balloons', 'Balloon bunch', 135, { r: '#e23b3b', b: '#4a8be0', y: '#ffd23f', s: '#cfd2e6' }, [['x', [[7, 5], [7, 4], [8, 3], [8, 2], [7, 1], [9, 1], [6, 1]], 's'], ['e', 6, -3, 2.6, 3, 'r', 'o'], ['e', 10, -2, 2.6, 3, 'b', 'o'], ['e', 8, -6, 2.6, 3, 'y', 'o']]);
    back('umbrella', 'Umbrella', 135, { a: '#e23b3b', b: '#fff3b0', k: '#6b4a2a' }, [['x', [[8, 2], [8, 3], [8, 4], [8, 5], [8, 6], [8, 7], [7, 8]], 'k'], ['e', 8, 1, 6, 3, 'a', 'o'], ['x', [[5, 1], [8, 0], [11, 1]], 'b']]);
    back('kite', 'Kite', 120, { a: '#ff6fa5', b: '#ffd23f', k: '#6b4a2a' }, [['x', [[7, 8], [7, 7], [8, 6], [8, 5], [9, 4]], 'k'], ['p', [10, -6, 14, -2, 10, 3, 6, -2], 'a', 'o'], ['x', [[10, -4], [10, -2], [10, 0], [8, -2], [12, -2]], 'b']]);
    back('picnic', 'Picnic basket', 135, { a: '#c9843a', b: '#e23b3b', w: '#ffffff' }, [['r', 5, 6, 7, 5, 'a', 'o'], ['x', arc(8.5, 6, 3, 3, PI, 2 * PI, 8), 'a'], ['r', 5, 7, 7, 2, 'b'], ['x', [[6, 7], [8, 7], [10, 7]], 'w']]);
    back('hearts', 'Heart balloons', 135, { a: '#ff6fa5', b: '#ff9ec3', s: '#cfd2e6' }, [['x', [[8, 6], [8, 5], [9, 3], [8, 1]], 's'], ['e', 7, -2, 2.2, 2.2, 'a', 'o'], ['e', 10.5, -2, 2.2, 2.2, 'a', 'o'], ['p', [5, -1, 12.5, -1, 8.8, 3.5], 'a', 'o'], ['x', [[6, -3]], 'b']]);
    back('battery', 'Power pack', 165, { a: '#2b2a36', g: '#7fe08a', y: '#ffd23f' }, [['r', -10, 1, 6, 9, 'a', 'o'], ['r', 4, 1, 6, 9, 'a', 'o'], ['r', -9, 3, 4, 2, 'g'], ['r', 5, 3, 4, 2, 'g'], ['x', [[-7, 7], [7, 7]], 'y']]);
    back('sparkles', 'Fairy dust', 195, { a: '#fff3b0', b: '#ffb3e6', c: '#b8e3ff' }, [['x', [[-9, 2], [-10, 3], [-9, 3], [-8, 3], [-9, 4], [9, 6], [8, 7], [9, 7], [10, 7], [9, 8]], 'a'], ['x', [[-7, 9], [7, 1], [-11, 8], [11, 4]], 'b'], ['x', [[-8, 0], [8, 10], [-5, 12]], 'c']]);
  };
  if (typeof module !== 'undefined') module.exports = add; else add(root.Sprites);
})(this);
