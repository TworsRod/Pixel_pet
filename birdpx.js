// Hand-placed pixel birds. Each form is the LEFT half of a 24-wide sprite, one string per row, mirrored at load.
// Letters: k outline, y head, Y head highlight, g body, G belly, h wing, q wing edge, b beak, o feet, c tail/extra,
// v cheek patch, s dark flecks, p blush, l eye disc (owl), e eye, W eye shine ('e' and 'W' are drawn as the blinking eyes).
(function (root) {
  const half = rows => rows.map((r, i) => { if (r.length !== 12) throw new Error('birdpx row ' + i + ': ' + r); return r + [...r].reverse().join(''); });
  const T = parts => parts.map(([c, n]) => c.repeat(n)).join('');
  const shine = rows => rows.map(r => r.replace('we', 'We'));
  const plain = rows => rows.map((r, i) => i < 13 ? r.replace(/[vs]/g, 'y') : r.replace(/s/g, 'q')); // drop budgie cheek patch and throat spots

  const BUDGIE_ADULT = shine(["............", ".......kkkkk", ".....kkyyyyy", "....kyyYYyyy", "...kyYYyyyyy", "..kyYyyyysyy", "..kyyyyyyyyy", ".kyyyyyyyyyy", ".kyyyyweyyyy", ".kyyyyeeyybb", ".kyyvveeyybb", ".kyyvvyyyyyb", "..kyysyysyyy", "...kyyyyyyyy", "...kgGGggggg", "..kgGGggggGG", "..kqhhgggGGG", "..kqhshggGGG", "..kqhhshgGGG", "..kkqhhhggGG", "...kkgggggGG", "....kkgggggg", ".....kkkkkkk", "......ooo...", "..........ck", "..........ck", "..........kk"]);
  const BUDGIE_BABY = shine(["........kkkk", "......kkyyyy", "....kkyYYyyy", "...kyYYyyyyy", "..kyYyyyyyyy", ".kyyyyyyyyyy", ".kyyyyyyyyyy", "kyyyyweyyyyy", "kyyyyeeyyyyy", "kyyyyeeyyybb", "kyppyyyyyyyb", "kyyyyyyyyyyy", ".kggyyyyyyyy", ".kgggggggggg", ".kghhgggGGGG", "..khhhggGGGG", "...kkgggGGGG", ".....kkkkkkk", "........oo.."]);
  const COCK_ADULT = shine(["............", "..........kk", ".........kyy", "........kyyY", ".......kyyyy", "....kkkyyYyy", "...kyyyyyyyy", "..kyyyyyyyyy", "..kyyyyweyyy", "..kooyyeeyyy", "..kooyyeeybb", "..kyyyyyyyyb", "...kyyyyyyyy", "...kgGGggggg", "..kgGGggggGG", "..kqhhgggGGG", "..kqwhhggGGG", "..kqwwhggGGG", "..kkqhhhggGG", "...kkgggggGG", "....kkgggggg", ".....kkkkkkk", "......ooo...", "..........hk", "..........hk", "..........kk"]);
  const COCK_BABY = shine(["............", "..........kk", ".........kyy", "......kkkyyy", "....kkyyyyyy", "...kyyYyyyyy", "..kyyYyyyyyy", ".kyyyyyyyyyy", ".kyyyyweyyyy", ".kyyyyeeyyyy", ".kooyyeeyybb", ".kooyyyyyyyb", ".kyyyyyyyyyy", ".kggggyyyyyy", ".kggggggggGG", ".khhhgggGGGG", ".kwhhgggGGGG", "..kwhhggGGGG", "...kkgggGGGG", ".....kkkkkkk", "........oo.."]);
  // Duckling: same body, wide flat bill
  const duckA = plain(BUDGIE_ADULT.map(r => r.slice(0, 12))).map((r, i) => i === 9 ? '.kyyyyeeybbb' : i === 10 ? '.kyyyyeeybbb' : i === 11 ? '.kyyyyyyybbb' : r);
  const duckB = plain(BUDGIE_BABY.map(r => r.slice(0, 12))).map((r, i) => i === 9 ? 'kyyyyeeyybbb' : i === 10 ? 'kyppyyyybbbb' : r);
  const row = (...p) => T(p);
  const OWL_ADULT = half([row(['.', 2], ['k', 2], ['.', 8]), row(['.', 2], ['k', 1], ['y', 2], ['k', 1], ['.', 6]), row(['.', 2], ['k', 1], ['y', 9]), row(['.', 1], ['k', 1], ['y', 10]), row(['.', 1], ['k', 1], ['y', 1], ['Y', 2], ['y', 7]), row(['.', 1], ['k', 1], ['y', 10]),
    row(['.', 1], ['k', 1], ['y', 2], ['l', 6], ['y', 2]), row(['.', 1], ['k', 1], ['y', 1], ['l', 3], ['W', 1], ['e', 1], ['l', 3], ['y', 1]), row(['.', 1], ['k', 1], ['y', 1], ['l', 3], ['e', 2], ['l', 3], ['y', 1]), row(['.', 1], ['k', 1], ['y', 1], ['l', 3], ['e', 2], ['l', 3], ['b', 1], ['y', 1]).slice(0, 12),
    row(['.', 1], ['k', 1], ['y', 1], ['l', 8], ['b', 1]), row(['.', 1], ['k', 1], ['y', 2], ['l', 6], ['y', 2]), row(['.', 1], ['k', 1], ['y', 10]),
    row(['.', 2], ['k', 1], ['g', 3], ['G', 6]), row(['.', 1], ['k', 1], ['h', 3], ['G', 7]), row(['.', 1], ['k', 1], ['h', 3], ['G', 2], ['c', 1], ['G', 1], ['c', 1], ['G', 2]), row(['.', 1], ['k', 1], ['h', 3], ['G', 7]), row(['.', 1], ['k', 1], ['h', 3], ['G', 1], ['c', 1], ['G', 1], ['c', 1], ['G', 3]),
    row(['.', 2], ['k', 1], ['h', 2], ['G', 7]), row(['.', 3], ['k', 1], ['g', 2], ['G', 6]), row(['.', 4], ['k', 8]), row(['.', 6], ['o', 3], ['.', 3])]);
  const OWL_BABY = half([row(['.', 2], ['k', 2], ['.', 8]), row(['.', 2], ['k', 1], ['y', 2], ['k', 1], ['.', 6]), row(['.', 2], ['k', 1], ['y', 9]), row(['.', 1], ['k', 1], ['y', 10]), row(['.', 1], ['k', 1], ['y', 2], ['Y', 2], ['y', 6]), row(['.', 1], ['k', 1], ['y', 10]),
    row(['k', 1], ['y', 2], ['l', 7], ['y', 2]), row(['k', 1], ['y', 1], ['l', 3], ['W', 1], ['e', 1], ['l', 4], ['y', 1]), row(['k', 1], ['y', 1], ['l', 3], ['e', 2], ['l', 4], ['y', 1]), row(['k', 1], ['y', 1], ['l', 3], ['e', 2], ['l', 3], ['b', 1], ['y', 1]), row(['k', 1], ['y', 1], ['l', 9], ['y', 1]), row(['k', 1], ['y', 2], ['l', 7], ['y', 2]),
    row(['.', 1], ['k', 1], ['g', 2], ['G', 8]), row(['.', 1], ['k', 1], ['h', 2], ['G', 3], ['c', 1], ['G', 1], ['c', 1], ['G', 2]), row(['.', 2], ['k', 1], ['h', 2], ['G', 7]), row(['.', 3], ['k', 1], ['g', 2], ['G', 6]), row(['.', 5], ['k', 7]), row(['.', 7], ['o', 2], ['.', 3])]);

  const base = { e: '#2a2033', W: '#ffffff', w: '#ffffff', s: '#2a2a33', p: '#ff9fb5' };
  const P = (o) => Object.assign({}, base, o);
  const birds = [
    { id: 'budgie', name: 'Budgie', pal: P({ k: '#1f5a3a', y: '#ffe75a', Y: '#fff7b0', g: '#58c95f', G: '#8ee27a', h: '#3fa84a', q: '#2a7a3f', b: '#ff9a3c', v: '#8a5be0', o: '#ff9a3c', c: '#3c7be0' }), baby: BUDGIE_BABY, adult: BUDGIE_ADULT },
    { id: 'bluebudgie', name: 'Blue budgie', pal: P({ k: '#244a85', y: '#f4f8ff', Y: '#ffffff', g: '#5aa8f0', G: '#a8d4ff', h: '#3d86d4', q: '#2a63a8', b: '#ffb347', v: '#8a5be0', o: '#ffb347', c: '#2a63a8' }), baby: BUDGIE_BABY, adult: BUDGIE_ADULT },
    { id: 'lovebird', name: 'Lovebird', pal: P({ k: '#1f5a3a', y: '#ff8a5c', Y: '#ffb596', g: '#58c95f', G: '#8ee27a', h: '#3fa84a', q: '#2a7a3f', b: '#ffd9c2', o: '#ff9a8a', c: '#3c7be0' }), baby: plain(BUDGIE_BABY), adult: plain(BUDGIE_ADULT) },
    { id: 'canary', name: 'Canary', pal: P({ k: '#a8760c', y: '#ffe14d', Y: '#fff7a8', g: '#ffd633', G: '#fff0a0', h: '#f0b81c', q: '#c99010', b: '#ff9a3c', o: '#ff9a3c', c: '#f0b81c' }), baby: plain(BUDGIE_BABY), adult: plain(BUDGIE_ADULT) },
    { id: 'conure', name: 'Sun conure', pal: P({ k: '#8a4a14', y: '#ffd23f', Y: '#fff0a0', g: '#ff9a2e', G: '#ffc24d', h: '#4fbf5f', q: '#2f8f4a', b: '#4a4a52', o: '#a0a0a8', c: '#4fbf5f' }), baby: plain(BUDGIE_BABY), adult: plain(BUDGIE_ADULT) },
    { id: 'cockatiel', name: 'Cockatiel', pal: P({ k: '#4a4f5c', y: '#ffe05a', Y: '#fff5b0', g: '#a7aeb9', G: '#c9cfd8', h: '#868d99', q: '#6a7080', b: '#7b8290', o: '#ff8a3d', c: '#868d99' }), baby: COCK_BABY, adult: COCK_ADULT },
    { id: 'duckling', name: 'Duckling', pal: P({ k: '#a8760c', y: '#ffe14d', Y: '#fff7a8', g: '#ffe14d', G: '#fff0a0', h: '#f0b81c', q: '#c99010', b: '#ff9a2e', o: '#ff9a2e', c: '#f0b81c' }), baby: half(duckB), adult: half(duckA) },
    { id: 'owl', eyeBg: 'l', name: 'Owl', pal: P({ k: '#3d2814', y: '#9a6b45', Y: '#b98a5f', g: '#8a5c38', G: '#f2dcb8', h: '#6b4529', c: '#d9b88c', l: '#f6e8cf', b: '#ffb02e', o: '#ffb02e' }), baby: OWL_BABY, adult: OWL_ADULT }
  ];
  birds.forEach(b => { ['baby', 'adult'].forEach(f => { if (b[f].length && b[f][0].length === 12) b[f] = half(b[f]); }); });
  const api = { birds };
  if (typeof module !== 'undefined') module.exports = api; else root.BirdPX = api;
})(this);
