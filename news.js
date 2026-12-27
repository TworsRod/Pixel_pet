// Patch notes. Add a new entry at the TOP for every update (bump v by 1): players see it once as "What's new", and can reopen it from Play > Help.
const CHANGES = [
  { v: 31, d: '27 Dec', items: ['Fixed: background sound (rain, fireside, crickets) no longer sounds like static on phones. Rain is now soft drops instead of steady noise. Added a soft Lullaby.'] },
  { v: 30, d: '11 Dec', items: ['Clearer wording about what friends can see of your mood.'] },
  { v: 29, d: '11 Dec', items: ['Fixed: private notes no longer ping over and over, mini games no longer speed up, and you cannot cook for a pet that is out.', 'Fixed: sign in with email now works, and swaps and friends are safer.'] },
  { v: 28, d: '11 Dec', items: ['Fixed: long names on the Friends map no longer run into each other.'] },
  { v: 27, d: '11 Dec', items: ['Fixed: text and buttons cut off on small phones and with Bigger text on, including long pet names, the room buttons and the Friends screens.', 'Fixed: Bigger text no longer puts a gold frame round the screen.', 'Fixed: How to play no longer mentions the old daily gift box.'] },
  { v: 26, d: '11 Dec', items: ['Fixed: your pet can no longer be fed, played with or washed while it is out on an outing.', 'Fixed: games now scroll into view when they start, so nothing hides behind the tab bar. Memory match has a Stop button like the other games.', 'The Backup file buttons now show on the Friends tab before you join a group, and the How to play text points to the right tabs.'] },
  { v: 25, d: '11 Dec', items: ['Fixed: stretched-looking text. Headings and buttons use a narrower pixel font and the speech bubbles use the normal round font again.'] },
  { v: 24, d: '11 Dec', items: ['New: Cancel outing, under the outing window on Home, calls your pet back early (no coins or finds, and the trip is not used up).', 'Fixed: your pet can no longer go to sleep while it is out on an outing.'] },
  { v: 23, d: '11 Dec', items: ['The name box on Home and in Settings now says what it is for when it is empty.'] },
  { v: 22, d: '11 Dec', items: ['Fixed: the scenery on a trip no longer jumps back and forth.', 'Fixed: your pet in the Garden now turns round at the end instead of walking backwards.'] },
  { v: 21, d: '11 Dec', items: ['New look: little desktop windows, new pixel fonts, grid paper and a few sparkles.'] },
  { v: 20, d: '10 Dec', items: ['Fixed: restoring while a new egg waits no longer copies your pet or loses the egg.', 'Fixed: the dressed-up sticker and days together count all your pets.'] },
  { v: 19, d: '10 Dec', items: ['New Your pets screen: a card for each pet, with switch, release and adopt (All pets on Home).', 'Fixed: friends no longer lose sight of you while a new egg is waiting.'] },
  { v: 18, d: '10 Dec', items: ['Fixed: items worn by any of your pets can no longer be swapped away.'] },
  { v: 17, d: '10 Dec', items: ['Your other pets no longer sit in the room. Switch with the names at the top of Home.', 'Fixed: restoring a pet keeps every trick, and a backup made with a new egg still loads.'] },
  { v: 16, d: '10 Dec', items: ['Your other pets now sit in the room at home: tap one to switch.', 'Friends are shown by owner name, and visiting one shows all their pets.'] },
  { v: 15, d: '10 Dec', items: ['Release one pet (Play, then Settings) and keep the others and your coins.'] },
  { v: 14, d: '10 Dec', items: ['Pet slots: adopt a second pet for 600 coins and a third for 1200 (Play, then Settings).'] },
  { v: 13, d: '10 Dec', items: ['Hats, scarves and glasses now leave every face showing, and the green cheeked conure has a new look.'] },
  { v: 12, d: '10 Dec', items: ['New pets: sausage dog, samoyed, poodle, green cheeked conure, black chicken, fried chicken bird and a cow.'] },
  { v: 11, d: '10 Dec', items: ['About 2,500 things for your pet to say, and it tries not to repeat itself.'] },
  { v: 10, d: '10 Dec', items: ['Your pet has lots more to say, about what you just did, the time of day, the season, what they are wearing, where they are and how you are feeling.'] },
  { v: 9, d: '10 Dec', items: ['Your pet now saves online about every 15 seconds, and again when you close the app.', 'No name yet? There is now a box for it on Home. You can change it later in Play > Settings.'] },
  { v: 8, d: '10 Dec', items: ['Fixed your pet missing from the Wardrobe while it is out on a trip. You can now dress it and rearrange the room any time.'] },
  { v: 7, d: '10 Dec', items: ['The friends list now shows each friend as Pet (Owner) and has its own Last seen line.'] },
  { v: 6, d: '10 Dec', items: ['You can now add your own name next to your pet (when you pick a pet, or later in Play > Settings). Friends see it on your page and in their list.'] },
  { v: 5, d: '9 Dec', items: ['Coming back after a while now tells you what is waiting: ripe plants, a letter, swap offers.', 'If your pet is only saved on this phone, Home now suggests keeping a backup file (once every two weeks, tap Not now to hide it).', 'Clearer messages when the internet or the game server is having trouble.'] },
  { v: 4, d: '9 Dec', items: ['Safer saves: the game keeps a spare copy of your pet on your phone and uses it if the main save ever gets damaged.', 'Fixed a rare "undefined\'s egg" screen after a broken save.', 'Quicker opening: fewer files are re-downloaded each time, and the lettering loads before the first screen so text no longer jumps.'] },
  { v: 3, d: '9 Dec', items: ['A new look for the text: pixel lettering that matches the art, with the chunky pixel font on headings and buttons.'] },
  { v: 2, d: '9 Dec', items: ['The three little boxes next to your level now say what they are: F, P and W turn green when you have fed, played with and washed your pet today.', 'Rewrote How to play and the Friends help in plain words.', 'Added this What\'s new page. It shows once after each update, and lives in Play > Help.'] },
  { v: 1, d: '8 Dec', items: ['Your streak now forgives one missed day in any week.', 'Boop your pet\'s nose for a happy reaction.', 'Coat markings: spots, patches and more in the Wardrobe.', 'A year-in-review card, plus a backup you can save as a file.', 'A bar appears when a new version is ready, and the app icon shows a badge when your pet needs you.'] }
];
const news = (() => {
  let open = false;
  const latest = CHANGES[0].v, seen = () => +prefs.newsV || 0;
  const mark = () => { prefs.newsV = latest; applyPrefs(); };
  return {
    mark,
    on: s => !!(s && s.hatchedAt) && prefs.tour && (open || seen() < latest),
    view() {
      const list = CHANGES.filter(c => open ? true : c.v > seen()).slice(0, open ? 5 : 3);
      return `<div class="tour" role="dialog" aria-modal="true" aria-label="What's new"><div class="tcard"><h1>What's new</h1><div class="news">${list.map(c => `<h2>${c.d}</h2><ul>${c.items.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`).join('')}</div><div class="trow"><button class="big small" data-news="close">Got it</button></div></div></div>`;
    },
    click(a) { if (a === 'open') open = true; else { open = false; mark(); } draw(); }
  };
})();
