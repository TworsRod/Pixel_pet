// What the pet "says" on Home. Lines are picked from whatever is true right now; {n} = pet name, {f} = a friend's pet.
// Only claim things that are really on screen or really happened: no pretend coins, gifts or items.
const L = s => s.trim().split('\n').map(x => x.trim());
const SAY = {
  hunger: L(`{n} is hungry
    {n} keeps looking at the food bowl, then at you
    {n}'s tummy just made a very long noise
    {n} is pretending to faint from hunger. Convincing
    {n} licked the empty bowl, just to check
    {n} would trade a lot for one snack`),
  fun: L(`{n} is bored
    {n} has counted every plank in the floor
    {n} is staring at you in a "play with me" way
    {n} sighed very loudly, on purpose
    {n} made up a game but the rules need two
    {n} is rolling over and over for something to do`),
  energy: L(`{n} is sleepy
    {n} can barely keep their eyes open
    {n} yawned so big they surprised themselves
    {n} is leaning on the wall, definitely not napping
    {n} walked in a circle looking for the comfy spot`),
  clean: L(`{n} is a bit grubby
    {n} has a mystery smudge and no explanation
    {n} left tiny footprints across the floor
    {n} insists the mud is a fashion choice
    {n} smells faintly of adventure. Wash time?`),
  asleep: L(`{n} is asleep
    {n} is dreaming of rainbows
    {n} is dreaming of a snack the size of a house
    {n} mumbled your name, then snored
    {n}'s paws are twitching. A very fast dream
    {n} is dreaming about flying
    {n} rolled over and took all the room
    Shh. {n} is recharging
    {n} is dreaming they can read
    {n} is smiling in their sleep`),
  feed: L(`{n} is licking their lips
    {n} rates that meal ten out of ten
    {n} is doing a small full-tummy dance
    {n} saved one crumb for later
    {n} thinks you are an excellent chef
    {n} is too full to move and very happy about it`),
  play: L(`{n} is still bouncing from that game
    {n} wants one more go. Then one more
    {n} is out of breath and grinning
    {n} says they let you win
    {n} keeps replaying the best bit`),
  wash: L(`{n} is sparkling
    {n} shook water all over the room
    {n} smells like a fresh towel
    {n} is admiring their reflection
    {n} pretends they never disliked baths
    {n} is fluffier than ten minutes ago`),
  wake: L(`{n} is blinking at the daylight
    {n} woke up mid-dream and wants to finish it
    {n} has pillow face
    {n} stretched all the way to the tips of their toes
    {n} is up and asking about breakfast`),
  game: L(`{n} was cheering the whole way through
    {n} thinks you are very good at that
    {n} is copying your winning moves
    {n} wants to hear about your score again`),
  home_again: L(`{n} is back and has a lot to tell you
    {n} still smells of outdoors
    {n} missed you the whole way`),
  trick: L(`{n} wants to show off the new trick
    {n} is very pleased with how clever they are
    {n} is practising it again, just in case`),
  cook: L(`{n} is sniffing the air. Something smells good
    {n} supervised the cooking very seriously
    {n} is hoping there are leftovers`),
  focus: L(`{n} is being very quiet so you can focus
    {n} is concentrating with you
    {n} is guarding your phone. Off you go
    {n} is reading the same page again and again, studiously
    {n} believes in you
    {n} will do the worrying. You do the task`),
  gentle: L(`{n} is staying close to you today
    {n} sat down next to you, no need to talk
    {n} saved you the warm spot
    {n} thinks you are doing better than it feels
    {n} says small steps still count
    {n} is happy just to be here with you
    Have you had some water? {n} is asking`),
  great: L(`{n} caught your good mood and is zooming about
    {n} is doing a happy wiggle with you
    {n} wants to hear what made today good
    {n} is celebrating, details to follow`),
  quirk: {
    greedy: L(`{n} is dreaming about snacks
      {n} is sniffing for crumbs under the rug
      {n} is writing a list of favourite foods. It is long
      {n} wonders if it is nearly dinner`),
    sleepy: L(`{n} is yawning happily
      {n} is testing which spot is softest
      {n} is thinking about a nap after this nap
      {n} is melting into the floor`),
    playful: L(`{n} wants to play
      {n} is chasing something only they can see
      {n} did a spin for no reason
      {n} is hiding badly and waiting to be found`),
    shy: L(`{n} is peeking out from behind the plant
      {n} gave you a tiny wave, then hid
      {n} is humming very quietly
      {n} likes it when it is just the two of you`),
  },
  Dogs: L(`{n} is wagging at nothing in particular
    {n} heard the word "walk" in their head
    {n} brought you an invisible stick
    {n} is tilting their head to understand you
    {n} is guarding the door from the wind
    {n} did three circles before sitting down`),
  Cats: L(`{n} is judging the furniture
    {n} slow-blinked at you. That is love
    {n} is thinking about knocking something over
    {n} is loafing, paws fully tucked
    {n} found a sunbeam in their imagination
    {n} is ignoring you affectionately`),
  Birds: L(`{n} is whistling half a song
    {n} fluffed up into a perfect ball
    {n} is preening one very important feather
    {n} is bobbing to a beat
    {n} tried to say your name. Nearly
    {n} is practising a dramatic wing stretch`),
  baby: L(`{n} just discovered their own feet
    {n} is surprised by their own sneeze
    {n} thinks everything is enormous
    {n} wants to be carried`),
  grown: L(`{n} is feeling very grown up
    {n} is remembering when the room looked bigger
    {n} is pondering the meaning of snacks
    {n} gave you a wise little nod`),
  morning: L(`Good morning from {n}
    {n} is greeting the day one eye at a time
    {n} hopes you had breakfast too
    {n} has big plans for today, mostly naps`),
  day: L(`{n} is watching clouds go by
    {n} is wondering what you are up to today
    {n} is inventing a new dance
    {n} had a thought and then lost it
    {n} is collecting interesting dust
    {n} reminds you to stretch`),
  evening: L(`{n} wants to hear about your day
    {n} is watching the sky turn orange
    {n} is winding down with you
    {n} saved you a seat for the evening`),
  night: L(`{n} is counting stars
    {n} wonders why you are still up
    {n} is whispering because it is late
    {n} thinks the moon is following them
    {n} suggests bed, for both of you`),
  weekend: L(`{n} declares it a pyjama day
    {n} is delighted it is the weekend
    {n} has scheduled absolutely nothing`),
  snow: L(`{n} is trying to catch snowflakes
    {n} wants to build a snow friend
    {n} is thinking warm thoughts`),
  petals: L(`{n} has a petal on their nose
    {n} is chasing falling petals`),
  leaves: L(`{n} wants to jump in a pile of leaves
    {n} caught a leaf and is very proud`),
  fireflies: L(`{n} is counting fireflies
    {n} made a wish on a firefly`),
  home: L(`{n} is very pleased with how the room looks
    {n} is patrolling the living room`),
  yard: L(`{n} is sniffing the fresh air
    {n} is watching a beetle with great interest
    {n} is rolling in the grass`),
  bedroom: L(`{n} is eyeing the pillows
    {n} is building a nest of blankets, in theory`),
  roof: L(`{n} can see for miles up here
    {n} is waving at a passing cloud
    {n} feels tall`),
  hat: L(`{n} keeps checking the hat is still there
    {n} feels very distinguished in that hat`),
  neck: L(`{n} is showing off their neckwear
    {n} thinks that colour brings out their eyes`),
  face: L(`{n} is practising a mysterious look
    {n} feels like a secret agent`),
  back: L(`{n} is striking a heroic pose
    {n} keeps trying to see their own back`),
  ripe: L(`{n} sniffed the garden: something is ready to pick
    {n} is hinting that the garden has ripe plants`),
  friend: L(`{n} wonders what {f} is doing
    {n} is thinking of sending {f} a wave
    {n} is telling a story about {f}`),
  trip: {
    garden: L(`{n} is sniffing every flower in the garden
      {n} is following a very slow snail`),
    beach: L(`{n} is paddling at the beach
      {n} is choosing the shiniest shell`),
    town: L(`{n} is window shopping at the market
      {n} is hoping the baker notices them`),
    mountain: L(`{n} is huffing up the mountain
      {n} is shouting hello to hear the echo`),
    camp: L(`{n} is toasting something over the campfire
      {n} is being brave about tent noises`),
    forest: L(`{n} is following a trail of mushrooms
      {n} is saying hello to an owl`),
  },
};
let did = null; // the last thing you did, so the pet can talk about it for a few minutes
const petDid = a => { did = { a, t: Date.now() }; };
const HEARD = 'pixelpet.heard';
let last = {}, heard = [];
try { heard = [].concat(JSON.parse(localStorage.getItem(HEARD)) || []); } catch (e) {}
function petSays(now) {
  const d = new Date(now), h = d.getHours(), m = d.getMonth() + 1, mood = todayMood(), pools = [];
  const g = Object.entries(Sprites.groups()).find(([, ids]) => ids.indexOf(LEGACY[st.species] || st.species) >= 0);
  const low = ['hunger', 'fun', 'energy', 'clean'].reduce((a, b) => st[a] <= st[b] ? a : b), fp = friends.length ? friends[Math.floor(now / 6e5) % friends.length].pet : null;
  if (st.trip) pools.push(SAY.trip[st.trip.id] || SAY.day);
  else if (st.asleep) pools.push(SAY.asleep);
  else if (st[low] < 40) pools.push(SAY[low]);
  else if (st.focus && st.focus.end > now) pools.push(SAY.focus);
  else if (did && now - did.t < 18e4) pools.push(SAY[did.a]);
  else if (mood === 'low' || mood === 'rough') pools.push(SAY.gentle);
  else {
    pools.push(SAY.quirk[Pet.quirkOf(st)], SAY[g ? g[0] : 'Dogs'], SAY[h < 5 || h >= 22 ? 'night' : h < 11 ? 'morning' : h < 17 ? 'day' : 'evening'], SAY[curPlace()]);
    const age = Pet.stage(st, now); if (age === 'baby') pools.push(SAY.baby); else if (age === 'adult') pools.push(SAY.grown);
    if (mood === 'great' || mood === 'good') pools.push(SAY.great);
    if (d.getDay() % 6 === 0) pools.push(SAY.weekend);
    const sky = m === 12 || m <= 2 ? 'snow' : m <= 4 ? 'petals' : m === 10 || m === 11 ? 'leaves' : m >= 6 && m <= 8 && (h >= 20 || h < 5) ? 'fireflies' : ''; if (sky) pools.push(SAY[sky]); // same seasons as the room
    for (const k of ['hat', 'neck', 'face', 'back']) { const w = (st.wear || {})[k]; if (w && w !== 'none') pools.push(SAY[k]); }
    if ((st.garden || []).some(p => p && Life.ready(p, now))) pools.push(SAY.ripe);
    if (fp) pools.push(SAY.friend);
  }
  const pool = pools.filter(Boolean).flat();
  // Same line for 30 seconds, so the 15s save doesn't make it flicker. A new slot or situation takes a line not said before.
  const key = Math.floor(now / 3e4) + pool[0] + pool.length;
  if (key !== last.key) {
    const used = new Set(heard), unsaid = pool.filter(l => !used.has(l));
    if (!unsaid.length) heard = heard.filter(l => !pool.includes(l)); // heard them all: start this set again
    const from = unsaid.length ? unsaid : pool;
    last = { key, line: from[Math.floor(Math.random() * from.length)] };
    heard.push(last.line); heard = heard.slice(-1500);
    try { localStorage.setItem(HEARD, JSON.stringify(heard)); } catch (e) {}
  }
  // Birds have feet and feathers, so the shared lines are reworded for them.
  let said = last.line;
  if (g && g[0] === 'Birds') said = said.replace(/fur or feathers/g, 'feathers').replace(/\bpaws\b/g, 'feet').replace(/\bpaw\b/g, 'foot').replace(/\bfur\b/g, 'feathers');
  if (g && g[0] === 'Cows') said = said.replace(/\bpaws\b/g, 'hooves').replace(/\bpaw\b/g, 'hoof').replace(/\bfur\b/g, 'hide');
  return said.replace(/\{n\}/g, () => st.name).replace(/\{f\}/g, () => fp ? fp.name : '');
}
