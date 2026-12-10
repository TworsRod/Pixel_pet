// Hand-placed pixel birds. Each form is the LEFT half of a 24-wide sprite, one string per row, mirrored at load.
// Letters: k outline, y head, Y head highlight, g body, G belly, h wing, q wing edge, b beak, o feet, c tail/extra,
// v cheek patch, s dark flecks, p blush, l eye disc (owl), e eye, W eye shine ('e' and 'W' are drawn as the blinking eyes).
(function (root) {
  const half = rows => rows.map((r, i) => { if (r.length === 24) return r; if (r.length !== 12) throw new Error('birdpx row ' + i + ': ' + r); return r + [...r].reverse().join(''); });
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

  // ---- Cats and dogs. Shared cat head; dogs swap the face. Rows 0-11 head, 12+ body.
  const CAT_HEAD = ["..k.........", ".kyk........", ".kyyk.......", ".kyppk......", ".kyppykkkkkk", "..kyyyyyyyyy", ".kyyyyYYyyyy", "kyyyyyyyyyyy", "kyyyyyWeyyyy", "kyyyyyeeyyyy", "kyppyyeeyyyn", "kyyyyyyyyyyy", ".kyyyyyyyyyy"].map(r => r.slice(0, 12));
  const CAT_BABY = CAT_HEAD.concat(["..kyyyyyyyyy", "..kyyyyyGGGG", "...kyyyyGGGG", "....kkyyyyyy", ".....kkkkkkk", "......ooo..."]);
  const CAT_ADULT = CAT_HEAD.concat(["..kyyyyyyyyy", "...kyyyyyGGG", "...kyyyyyGGG", "...kyyyyyGGG", "...kyyyyyGGG", "...kyyyyyGGG", "...kkyyyyGGG", "....kkkkkkkk", "....oooo.ooo"]);
  const DUP_HEAD = CAT_HEAD.map((r, i) => i === 9 ? 'kyyyyyeeyGGG' : i === 10 ? 'kyyyyyeeyGGn' : i === 11 ? 'kyyyyyyyyGGt' : i === 12 ? '.kyyyyyyyGGG' : r);
  const DOG_UP_BABY = DUP_HEAD.concat(CAT_BABY.slice(13)), DOG_UP_ADULT = DUP_HEAD.concat(CAT_ADULT.slice(13));
  const FLOP_HEAD = ["............", "........kkkk", "......kkyyyy", "..kkkkyyYYyy", ".khhhkyyyyyy", ".khhhhyyyyyy", "khhhhhyyyyyy", "khhhhhyyyyyy", "khhhhyWeyyyy", ".khhhyeeyGGG", "..khhyeeyGGn", "..kyyyyyyGGt", "..kyyyyyyGGG"];
  const DOG_FLOP_BABY = FLOP_HEAD.concat(CAT_BABY.slice(13)), DOG_FLOP_ADULT = FLOP_HEAD.concat(CAT_ADULT.slice(13));
  const patch = (rows, list) => rows.map((r, i) => list.reduce((x, [ri, c, ch]) => ri === i ? x.slice(0, c) + ch + x.slice(c + 1) : x, r));
  const husky = rows => rows.map((r, i) => i >= 5 && i <= 6 ? r.replace(/y/g, 'h') : i >= 8 && i <= 12 ? r.slice(0, 5) + r.slice(5).replace(/y/g, 'G') : r);
  const spots = [[6, 3, 'h'], [7, 8, 'h'], [9, 3, 'h'], [14, 5, 'h'], [16, 7, 'h'], [18, 4, 'h']];
  const noS = rows => rows.map(r => r.replace(/s/g, 'y'));
  const catPal = o => P(Object.assign({ n: '#ff7a90', t: '#ff8fa6', p: '#ffb0c4', Y: '#ffffff' }, o));
  const pets = [
    { id: 'tabby', name: 'Tabby cat', group: 'Cats', pal: catPal({ k: '#7a3d12', y: '#f2a24f', Y: '#ffd08a', g: '#f2a24f', G: '#fff0d8', h: '#c76a22', o: '#fff0d8' }), baby: CAT_BABY, adult: CAT_ADULT },
    { id: 'blackcat', name: 'Black cat', group: 'Cats', pal: catPal({ e: '#ffd23f', k: '#14141f', y: '#3c3c52', Y: '#5a5a78', g: '#3c3c52', G: '#55556f', h: '#2a2a3c', o: '#55556f' }), baby: CAT_BABY, adult: CAT_ADULT },
    { id: 'siamese', name: 'Siamese cat', group: 'Cats', pal: catPal({ e: '#3a8fe0', k: '#5a3f32', y: '#f6e8d0', Y: '#ffffff', g: '#f6e8d0', G: '#fff8ec', h: '#6a4b3c', o: '#6a4b3c', p: '#a07860' }), baby: CAT_BABY, adult: CAT_ADULT },
    { id: 'greycat', name: 'Grey cat', group: 'Cats', pal: catPal({ e: '#7ed957', k: '#3f4a5c', y: '#9aa7b8', Y: '#c9d3e0', g: '#9aa7b8', G: '#dfe6ee', h: '#6f7c8f', o: '#dfe6ee' }), baby: CAT_BABY, adult: CAT_ADULT },
    { id: 'corgi', name: 'Corgi', group: 'Dogs', pal: catPal({ k: '#7a3d12', y: '#ee9a3a', Y: '#ffc680', g: '#ee9a3a', G: '#fff3df', h: '#c76a22', n: '#3a2428', t: '#ff8fa6', o: '#fff3df', p: '#ffa0b0' }), baby: DOG_UP_BABY, adult: DOG_UP_ADULT },
    { id: 'husky', name: 'Husky', group: 'Dogs', pal: catPal({ e: '#3a8fe0', k: '#2a3038', y: '#8793a1', Y: '#b6c0cc', g: '#8793a1', G: '#ffffff', h: '#3d4552', n: '#25252d', t: '#ff8fa6', o: '#ffffff', p: '#ffa0b0' }), baby: husky(DOG_UP_BABY), adult: husky(DOG_UP_ADULT) },
    { id: 'golden', name: 'Golden retriever', group: 'Dogs', pal: catPal({ k: '#6b4410', y: '#e9b45a', Y: '#fbd78e', g: '#e9b45a', G: '#fff0cf', h: '#c98a2e', n: '#3a2428', t: '#ff8fa6', o: '#fff0cf' }), baby: DOG_FLOP_BABY, adult: DOG_FLOP_ADULT },
    { id: 'dalmatian', name: 'Dalmatian', group: 'Dogs', pal: catPal({ k: '#4a4f5c', y: '#fafafa', Y: '#ffffff', g: '#fafafa', G: '#ffffff', h: '#25252d', n: '#25252d', t: '#ff8fa6', o: '#ffffff' }), baby: patch(DOG_FLOP_BABY, spots.filter(x => x[0] < 17)), adult: patch(DOG_FLOP_ADULT, spots) }
  ];
  // ---- Sausage dog, samoyed, poodle, green cheeked conure, black chicken, fried chicken bird and cow.
  const SAM_HEAD = ["..kk........",".kyyk.......",".kyppk......",".kyppykkkkkk",".kyyyyyyyyyy","kyyyyyyyyyyy","kyyyyyyyyyyy","kyyyyyyyyyyy","kyyyyyWeyyyy","kyyyyyeeyyyy","kyppyyyyGGnn",".kyyyyyGGkGG",".kyyyyyyGktt"];
  const SAM_B = ["kyGyyyyyGGGG",".kyyyyyGGGGG","kyyyyyGGGGGG",".kyyyyyyGGGG","..kkyyyyyyyy","....kkkkkkkk",".....ooo...."];
  const SAM_A = ["kyGyyyyyGGGG","kGyyyyyGGGGG",".kyyyyGGGGGG","kyyyyyGGGGGG",".kyyyyGGGGGG","kyyyyyyGGGGG",".kyyyyyyyyyy","..kkyykkkkkk","...kooo.kooo"];
  const POO_HEAD = ["........kkkk", "......kkyYyy", ".....kyYyyYy", ".....kyyyyyy", "......kkkkkk", "...kkkkyyyyy", "..khYhkyyyyy", ".khhhhkyWeyy", "khYhhhkyeeyy", "khhhhYkyyGnn", "khhYhhkyyGGG", ".khhhk.kyGtt", "..kkk..kkGGG"];
  const POO_B = [".....kkyyyyy", "....kyyyyYYy", "....kyyyYYYY", ".....kyyyYYy", "......kkkkkk", ".....kyyyk..", "......kkk..."];
  const POO_A = [".....kkyyyyy", "....kyYyyYYy", "...kyyyyYYYY", "....kyyyyYYy", ".....kyyyyyy", "......kyk.kk", "......kyk...", "....kkyyyk..", "....kkkkkk.."];
  const SAUS_HEAD = ["............",".......kkkkk",".....kkyyyyy","..kkkkyyYYyy",".khhhkyyyyyy",".khhhhyyyyyy",".khhhhWeyyyy",".khhhheeyyyy",".khhhhyyyGGG",".khhhhyyGGnn",".khhhkyyGGGt"];
  const SAUS_B = SAUS_HEAD.map(r => r + [...r].reverse().join('') + '....').concat(["..khhk.kkyyGGyykk...........", "...kk..kyyyGGyyyykkkkkkkkk..", ".......kyyyGGGGyyyyyyyyyyyk.", ".......kyyyyyyyyyyyyyyyyyyk.", "........kookkook.....kookok."]);
  const SAUS_A = SAUS_HEAD.map(r => r + [...r].reverse().join('') + '....').concat(["..khhk.kkyyGGyykk...........", "..khhk.kyyyGGyyyk.........k.", "...kk.kyyyGGGGyyykkkkkkkkkyk", "......kyyyGGGGyyyyyyyyyyyyyk", "......kyyyyGGyyyyyyyyyyyyyyk", "......kyyyyyyyyyyyyyyyyyyyk.", "......koook.koook...koookook"]);
  const HEN_TOP = ["..........kk",".........kcc","......kkkccc",".....kyyyycc","....kyYYyyyy","...kyYyyyyyy","...kyyyyyyyy","...kyyWeyyyy","...kyyeeyybb","...kyyyyyccb","...kyyyyyccy"];
  const HEN_B = ["..kgGGgggggg",".khhhgggGGGG",".khhhhggGGGG","..kkhhggGGGG","....kkkkkkkk","......ooo..."];
  const HEN_A = ["..kgGGgggccg",".kggGGggggGG","kghhgggGGGGG","khhhhggGGGGG","khhhhhgGGGGG",".kkhhhggGGGG","...kkgggGGGG",".....kkkkkkk","......o.....",".....ooo...."];
  const FRY_TOP = ["........k.kk",".......kYkyy",".....kkyyyyy","....kYyYyyyy","...kyyyhyyYy","..kYyyyyyyyy","..kyhyyyyyhy",".kYyyyWeyyyy",".kyyyyeeyybb","kYyhppyyyybb","kyyyyyyyhyyy",".kyYyyyyyyYy"];
  const FRY_B = ["kYyyhyGGGGGG",".khhyyGGhGGG","..kyyYyyhyyy","...kkykkykkk",".....kwk....","....kk.kk..."];
  const FRY_A = ["kYyyhyGGGGGG","kyhhyyGGhGGG",".khhyhGGGGhG","kYyyyyGhGGGG",".kyhyyyGGGhG","..kyyYyyhyyy","...kkykkykkk",".....kwk....","....kwwwk...","....kk.kk..."];
  const COW_TOP = ["..k.........",".kck........",".kcck..kkkkk","..kcckkyyyyy","kkkkcyyyyyyy","khppkhhhyyyy","khhpkhhhhyyy",".kkkkhhhhyyy","....khWeyyyy","....kheeyyyy","....kyyppppp","...kyypppppp","...kyyppnnpp","...kyyyppppp","....kkyyyyyy"];
  const COW_B = ["...kyyyyyGGG","..khhyyyyGGG","..khhyyyyyyy","...kyyyyyppp","....kkkkkkkk","....ooo....."];
  const COW_A = ["...kyyyyyGGG","..khhyyyyGGG",".khhhhyyyGGG",".khhhyyyyGGG",".kyhhyyyyyyy","..kyyyyyyppp","..kyyykkkkpp","..kyyyk..kkk","..kooook...."];
  const bird = (id, name, pal, baby, adult) => ({ id, name, pal: P(pal), baby, adult });
  const GCC_BABY = [".......kkkkk", ".....kkyyyyy", "...kkyyYYyyy", "..kyyYYyyyyy", "..kyyyyyyyyy", ".kyyyyyyyyyy", ".kvvviiiiybb", ".kvvviWeibbb", ".kvvvieeibbb", ".kppviiiivdb", ".kvvvvvvvvvd", "..kvvvvvvvvv", ".khhgsGsgsGs", ".khhhsGGsGGs", ".kqhhgGsGGsG", "..kqhhgrrrrr", "...kkggggrrr", ".....kkkkkkk", "......oo..cc"];
  const GCC_ADULT = [".......kkkkk", ".....kkyyyyy", "....kyyYYyyy", "...kyYYyyyyy", "..kyyyyyyyyy", ".kyyyyyyyyyy", ".kvvyyyyyyyy", ".kvvviiiiybb", ".kvvviWeibbb", ".kvvvieeibbb", ".kvvviiiivdb", ".kvvvvvvvvvd", "..kvvvvvvvvv", "..khggsGsgsG", ".khhhsGGsGGs", ".khhhhGsGGsG", ".khHhhsGGsGG", ".khHHhGGsGGs", ".kqhHhgrrrrr", ".kqqhhgrrrrr", "..kqqhggrrrr", "..kqqqkgggrr", "...kkq.kkkkk", "......ooo.cc", "..........cc", "..........kk"];
  birds.push(
    Object.assign(bird('gcconure', 'Green cheeked conure', { e: '#1c1822', k: '#25301f', y: '#4d3f42', Y: '#6b5a5c', v: '#79c94b', i: '#fffaf0', b: '#2f2b33', d: '#5d5766', g: '#8f8f6a', G: '#ddd0a6', s: '#7a6f55', h: '#3f9f45', H: '#6cc455', q: '#2f62c9', r: '#b5443c', c: '#9c332f', o: '#8d8894' }, GCC_BABY, GCC_ADULT), { eyeBg: 'i' }),
    bird('blackchicken', 'Black chicken', { e: '#ffd23f', k: '#0d0d14', y: '#34343f', Y: '#565668', g: '#34343f', G: '#45455a', h: '#252530', c: '#e8473f', b: '#ffb02e', o: '#ffb02e' }, HEN_TOP.concat(HEN_B), HEN_TOP.concat(HEN_A)),
    bird('friedchicken', 'Fried chicken bird', { k: '#6b3510', y: '#e39a34', Y: '#ffd77a', g: '#e39a34', G: '#f2b950', h: '#b86a1c', b: '#e8473f', w: '#fff6e0' }, FRY_TOP.concat(FRY_B), FRY_TOP.concat(FRY_A))
  );
  birds.forEach(b => b.group = 'Birds');
  pets.push(
    { id: 'sausage', name: 'Sausage dog', group: 'Dogs', pal: catPal({ k: '#3a1f10', y: '#a85a28', Y: '#cf7f42', g: '#a85a28', G: '#e8b478', h: '#6e3416', n: '#25181a', o: '#e8b478' }), baby: SAUS_B, adult: SAUS_A },
    { id: 'samoyed', name: 'Samoyed', group: 'Dogs', pal: catPal({ k: '#7f8aa6', y: '#f4f1ea', Y: '#ffffff', g: '#ffffff', G: '#ffffff', n: '#25252d', t: '#ff8fa6', o: '#e4e0d6', p: '#ffb9c8' }), baby: SAM_HEAD.concat(SAM_B), adult: SAM_HEAD.concat(SAM_A) },
    { id: 'poodle', name: 'Poodle', group: 'Dogs', pal: catPal({ k: '#8a4a2e', y: '#f0b583', Y: '#ffd9b3', g: '#f0b583', G: '#ffe3c8', h: '#d98f5c', n: '#3a2428', o: '#ffd9b3' }), baby: POO_HEAD.concat(POO_B), adult: POO_HEAD.concat(POO_A) },
    { id: 'cow', name: 'Cow', group: 'Cows', pal: catPal({ k: '#3a3540', y: '#fbf8f2', Y: '#ffffff', g: '#fbf8f2', G: '#ffffff', h: '#34303c', c: '#e8c88a', p: '#ffadc0', n: '#a8506a', o: '#6b5a4a' }), baby: COW_TOP.concat(COW_B), adult: COW_TOP.concat(COW_A) }
  );
  birds.push(...pets);
  birds.forEach(b => { ['baby', 'adult'].forEach(f => { if (b[f].length && b[f][0].length === 12) b[f] = half(b[f]); }); });
  const api = { birds, noS };
  if (typeof module !== 'undefined') module.exports = api; else root.PetPX = api;
})(this);
