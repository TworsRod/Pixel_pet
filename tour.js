// First-time "How to play" walkthrough. Shows once after hatching, and any time from Play > Help.
const TOUR = [
  ['home', 'Meet your pet', 'Feed, play, wash and let it sleep from the Home tab. The four bars slowly drop, but nothing ever dies or gets sick. Come back whenever you like.'],
  ['star', 'Coins and levels', 'Caring for your pet, quests, games and focus time earn coins. Coins also fill your level bar. Levels never run out and unlock new colours, rooms and plots.'],
  ['hat', 'Wardrobe and rooms', 'Spend coins on hats, furniture and wallpaper. Drag free decor around the room in the Wardrobe tab. From level 5 you unlock a yard, then a bedroom and a rooftop.'],
  ['sprout', 'Garden and cooking', 'Adventures bring home seeds and ingredients. Plant seeds in the Garden tab, harvest later, then mix two ingredients into a dish your pet loves.'],
  ['star', 'Games, fishing and tricks', 'The Play tab has mini-games and fishing for the museum shelf. Practise tricks on the Home tab and your pet can show them off to friends.'],
  ['heart', 'Friends', 'There is no room to create: everyone who enters the same group code is friends. The code is in the Sheet (Config tab, cell B2), and Friends shows it once you join so you can share it. You get a neighbourhood map, can visit rooms, send hugs and postcards, swap spare items and answer the question of the day together.'],
  ['flower', 'Little extras', 'Open the daily gift box, check in with your mood, and read the weekly letter from your pet. Seasonal events and birthdays pop up on their own.'],
  ['shell', 'Your data', 'Everything is saved on your phone. In Friends > Backup you will find a recovery code, so keep it somewhere safe in case you switch phones.']
];
const tour = (() => {
  let i = 0, open = false;
  const on = s => !!(s && s.hatchedAt) && (open || !prefs.tour);
  const done = () => { open = false; i = 0; prefs.tour = true; applyPrefs(); draw(); };
  return {
    on,
    view() {
      const [icon, h, p] = TOUR[i], last = i === TOUR.length - 1;
      return `<div class="tour" role="dialog" aria-modal="true" aria-label="How to play"><div class="tcard"><span class="bigic">${ic(icon)}</span><h1>${h}</h1><p>${p}</p>
      <div class="tdots" aria-hidden="true">${TOUR.map((_, k) => `<i${k === i ? ' class="on"' : ''}></i>`).join('')}</div>
      <div class="trow">${i ? '<button class="chip" data-tour="back">Back</button>' : '<button class="chip" data-tour="skip">Skip</button>'}<button class="big small" data-tour="${last ? 'done' : 'next'}">${last ? 'Got it' : 'Next'}</button></div></div></div>`;
    },
    click(a) {
      if (a === 'replay') { open = true; i = 0; tab = 'pet'; } else if (a === 'next') i = Math.min(i + 1, TOUR.length - 1); else if (a === 'back') i = Math.max(0, i - 1); else { done(); return; }
      draw();
    }
  };
})();
