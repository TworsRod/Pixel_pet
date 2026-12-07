// Micropets: tiny 8x8 companions found on adventures. One can sit in your pet's room.
(function (root) {
  const P = { k: '#2b2230', r: '#e8473f', w: '#fff', y: '#ffd23f', o: '#f29a3c', g: '#6fcf6f', p: '#ff9fb5', t: '#d9b48a', b: '#8a5a3c', l: '#bfe6ff', d: '#4a9a4a', n: '#4a4a78', e: '#b9b3c8' };
  const M = {
    ladybird: ['Ladybird', ['..kkkk..', '.krrrrk.', 'krkrrkrk', 'krrrkrrk', 'krkrrrrk', '.krrkrk.', '..kkkk..']],
    mouse: ['Mouse', ['.kk..kk.', 'kpkttkpk', 'kttttttk', 'ktkttktk', 'kttkpttk', '.kttttk.', '..kkkk..']],
    frog: ['Frog', ['.kk..kk.', 'kwkggkwk', 'kggggggk', 'kgkggkgk', 'kggkkggk', '.kgggk..', '.kk.kk..']],
    bee: ['Bee', ['.lk..kl.', 'lllkkll.', '.kykyky.', '.kkykyk.', '.kykyky.', '..kkkk..', '...kk...']],
    bunny: ['Bunny', ['.kk..kk.', 'kpwkkwpk', 'kwwwwwwk', 'kwkwwkwk', 'kwwpwwwk', '.kwwwwk.', '..kkkk..']],
    turtle: ['Turtle', ['..kkkk..', '.kddddk.', 'kdgddgdk', 'kddgdgdk', 'kdgddgdk', '.kkkkkk.', 'kgk..kgk', 'kk....kk']],
    duck: ['Duckling', ['..kkk...', '.kyyyk..', '.kykyoo.', '.kyyykoo', '..kyyyyk', '.kyyyyyk', '.kyyyyk.', '..oo.oo.']],
    hedgehog: ['Hedgehog', ['..kkkk..', '.kbbbbk.', 'kbkbkbbk', 'kbbbbtkk', 'kbbbtktk', '.kbbtttk', '..kttkk.', '..k..k..']],
    fox: ['Fox', ['ko....ok', 'kooooook', 'kokookok', 'kwwkkwwk', '.kwwwwk.', '..kkkk..', '........', '........']],
    penguin: ['Penguin', ['..kkkk..', '.knnnnk.', 'knwnnwnk', 'knnoonnk', 'knwwwwnk', 'knwwwwnk', '.knwwnk.', '..oo.oo.']],
    ghost: ['Ghost', ['..kkkk..', '.kwwwwk.', 'kwwwwwwk', 'kwkwwkwk', 'kpwwwwpk', 'kwwwwwwk', 'kwkwwkwk', '.k.kk.k.']],
    chick: ['Chick', ['..kkkk..', '.kyyyyk.', 'kykyykyk', 'kyyooyyk', 'kyyyyyyk', '.kyyyyk.', '..koko..']]
  };
  // Wild visitors: drop by when the room holds something they like (item ids from the shop).
  const V = {
    owl: ['Owl', ['k.kkkk.k', 'kbbbbbbk', 'kwwbbwwk', 'kwkbbkwk', 'kbbyybbk', 'kbttttbk', '.kttttk.', '..y..y..'], ['lamp', 'moon', 'stars', 'clock']],
    deer: ['Deer', ['k.k..k.k', '.kkttkk.', 'kttttttk', 'ktkttktk', 'kttttttk', '.ktwwtk.', '..kkkk..', '........'], ['plant', 'tree', 'meadow', 'xmastree']],
    squirrel: ['Squirrel', ['.kk..kk.', 'kbbkkbbk', 'kbbbbbbk', 'kbkbbkbk', 'kbbwwbbk', 'kbwwwwbk', '.kbkkbk.', '..k..k..'], ['tree', 'bookcase', 'pumpkin']],
    raccoon: ['Raccoon', ['.kk..kk.', 'keeeeeek', 'kkwkkwkk', 'keekkeek', 'kewwwwek', '.kewwek.', '..kkkk..', '........'], ['toybox', 'cactus', 'sofa']],
    butterfly: ['Butterfly', ['kk....kk', 'kpkkkkpk', 'kppkkppk', 'kppkkppk', '.kpkkpk.', '.kbkkbk.', 'kbbkkbbk', '.kk..kk.'], ['vase', 'plant', 'meadow', 'heart']],
    otter: ['Otter', ['..kkkk..', '.kbbbbk.', 'kbkbbkbk', 'kbbttbbk', 'kbtwwtbk', 'kbtwwtbk', '.kbbbbk.', '..kttk..'], ['fishbowl', 'globe']],
    bat: ['Bat', ['k.k..k.k', 'kk.kk.kk', 'knnnnnnk', 'knwnnwnk', 'knnnnnnk', '.knnnnk.', '..knnk..', '...kk...'], ['moon', 'stars', 'night']],
    sheep: ['Lamb', ['.kwwwwk.', 'kwwwwwwk', 'kwkttkwk', 'kwttttwk', 'kwttttwk', '.kwttwk.', '..kttk..', '...kk...'], ['bed', 'teddy', 'armchair']]
  };
  const ids = Object.keys(M), monthly = ['hedgehog', 'bunny', 'chick', 'frog', 'ladybird', 'bee', 'turtle', 'duck', 'mouse', 'ghost', 'fox', 'penguin']; // January first; December is the penguin
  const svg = (id, x, y, s) => { const m = M[id] || V[id]; if (!m) return ''; let o = ''; m[1].forEach((r, j) => { for (let i = 0; i < 8; i++) { const c = P[r[i]]; if (c) o += `<rect x="${x + i * s}" y="${y + j * s}" width="${s}" height="${s}" fill="${c}"/>`; } }); return o; };
  const api = { ids, monthly, visitors: Object.keys(V), likes: Object.keys(V).reduce((o, k) => (o[k] = V[k][2], o), {}), vname: id => (V[id] || ['?'])[0], name: id => (M[id] || ['?'])[0], has: id => !!M[id], svg };
  if (typeof module !== 'undefined') module.exports = api; else root.Micro = api;
})(this);
