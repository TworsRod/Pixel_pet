// Micropets: tiny 8x8 companions found on adventures. One can sit in your pet's room.
(function (root) {
  const P = { k: '#2b2230', r: '#e8473f', w: '#fff', y: '#ffd23f', o: '#f29a3c', g: '#6fcf6f', p: '#ff9fb5', t: '#d9b48a', b: '#8a5a3c', l: '#bfe6ff', d: '#4a9a4a', n: '#4a4a78' };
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
  const ids = Object.keys(M), monthly = ['hedgehog', 'bunny', 'chick', 'frog', 'ladybird', 'bee', 'turtle', 'duck', 'mouse', 'ghost', 'fox', 'penguin']; // January first; December is the penguin
  const svg = (id, x, y, s) => { const m = M[id]; if (!m) return ''; let o = ''; m[1].forEach((r, j) => { for (let i = 0; i < 8; i++) { const c = P[r[i]]; if (c) o += `<rect x="${x + i * s}" y="${y + j * s}" width="${s}" height="${s}" fill="${c}"/>`; } }); return o; };
  const api = { ids, monthly, name: id => (M[id] || ['?'])[0], has: id => !!M[id], svg };
  if (typeof module !== 'undefined') module.exports = api; else root.Micro = api;
})(this);
