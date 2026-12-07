# Pixel Pet setup guide

This is the one guide for everything you need to do yourself. It gets updated with every stage, so check the "Last updated" line.

**Last updated:** UI overhaul, fair-play audit, fair play and fresh start, Round 3 (How to play, garden and cooking, tricks, fishing and museum, stories, weekly letter, birthdays, neighbourhood map, question of the day, item swaps, extra rooms, free decor; needs a script redeploy), Round 2 (adventure-end push, friend postcards, playdates, wild visitors, sticker book, monthly event, mood history, weekly card, night and weather room, ambience, personalities, growth forms, coat finishes, icon shortcuts; needs a script redeploy), Stage 8 (progress backup and recovery code, 4 am day, monthly micropet, 12 micropets, postcards, daily deals, two more mini-games, ask for a hug, time-zone quiet hours; needs a script redeploy), endless levels (flat 600 XP each), 14 more items, mythic tier, level unlocks; levels, rarity, lucky rolls, gift items (needs script redeploy), gift box, mood check-in, visits, journal, seasonal items, room photo, more furniture, cozy redesign, carefree pace (slower decay, at most one nudge a day), Stage 7 polish (sounds, bigger text, nightly backup), Stage 6 Play tab (focus timer, bubble game, hardcore switch), Stage 5 friend gifts (needs a script redeploy), adventures and micropets, plus coins, daily quests, streak and shop, plus Stage 2 (friends), 16 breeds, wardrobe and rooms, hand-drawn dogs, cats and birds, plus push notifications (waiting on your OneSignal set-up)

## What's new

- **UI overhaul (new, no script change):** pixel-native look (bundled pixel fonts, outlined panels, colour-coded care buttons), shorter Home, new Explore tab (outings, garden), sub-pages in Play and Wardrobe, badges on the tab bar, and a rebuilt Friends tab: street list with each friend's room, mood and last seen, one-tap visits from Home, and a visit screen showing their stat bars with Hug, Wave, Snack, Cheer, Play together, postcards, gifts and swaps. Friends now also share their level. Nothing for you to do.

- **Fair-play audit (new, NEEDS A SCRIPT REDEPLOY for the server time check and gift cap):** adventures now have daily trip limits (garden 2, beach 2, forest 1) and need a fed, rested pet; cooking only works when the dish would actually help; each story can be replayed once a week; swaps now set your item aside until they answer (back after 4 days) and ignore unsolicited "accepted" messages; the game checks the phone clock against the Sheet's time when online and never lets time run backwards; restoring a backup only accepts known fields; two open tabs no longer overwrite each other; the server caps gifts at 40 a day per player and throttles hug pings. **To do:** paste the attached `Code.gs`, New version, Deploy. No `setup` needed.

- **Fair play and a true fresh start (new, no script change):** new pets start with 0 coins and no seeds; everything is earned. Care buttons now need a reason: Feed, Play and Wash only work when that bar is below 90 (so each is roughly once a day, and coins only come when it actually helps). Sleep only works below 80 energy and lasts until energy is back to 90 (auto-wakes at 100). Greyed buttons mean "not needed right now". Fishing pays a coin per repeat catch only on your 3 paid plays a day.

- **Round 3 (new, NEEDS A SCRIPT REDEPLOY for swaps, cake and birthday pings):** (1) **How to play:** an 8-card walkthrough the first time you open the app; replay it from Play > Help. (2) **Garden** tab: plant seeds from adventures, harvest hours later, cook two ingredients into dishes (14 recipes). (3) **Tricks:** practise on Home, show them off; friends can watch them. (4) **Fishing** mini-game and a museum shelf. (5) **Story adventures** (3 steps, 8 hours apart, with choices). (6) **Weekly letter** from your pet. (7) **Birthday** each month: party for you, friends get a cake button and a ping. (8) **Neighbourhood map** of everyone's houses (Friends tab). (9) **Question of the day** with friends' answers. (10) **Item swaps** between friends. (11) **Extra rooms** (yard Lv 5, bedroom Lv 10, rooftop Lv 15). (12) **Free decor:** drag up to 6 pieces around a room in the Wardrobe tab.
  - **To do:** paste the attached `Code.gs` over the old one, **Deploy > Manage deployments > pencil > New version > Deploy**, then run `setup` once (adds the daily birthday timer). Pet data limit raised from 2000 to 4000 characters.

- **Round 2 (new, NEEDS A SCRIPT REDEPLOY for the first three):** (1) **Push when an adventure ends** ("Pip is back from the beach"), checked every 10 minutes, never in quiet hours. (2) **Friend postcards:** open a friend and tap one of six fixed notes; it lands in their journal and pings them. (3) **Playdates:** "Play together" on a friend who has been around in the last 12 hours, +5 coins for you and a little fun for their pet. (4) **Wild visitors:** each day an owl, deer, squirrel, raccoon, butterfly, otter, bat or lamb may drop by if your room has something they like (+3 coins, +8 the first time). (5) **Sticker book** and a **two-week mood strip** in the Play tab, plus "Save my week as a picture". Moods stay on your phone. (6) **Monthly event** on Home: 20 care actions in the month, then claim a free item (Dec: Snowman build). (7) **The room follows the clock and season:** darker at night, warm at dusk, snow in winter, leaves in autumn, petals in spring, fireflies on summer nights. Calm motion stops the falling bits. (8) **Ambience** in Play > Settings: rain, fireside, night crickets (needs one tap after opening the app, and Sound on). (9) **Personality** (greedy, sleepy, playful, shy; shown at the top and in the status line), **growth forms** (teens and adults grow Sporty, Foodie, Fluffy or Tidy from what you do most, after 20 actions), and six **coat finishes** unlocked from level 2 (Wardrobe > Level unlocks). Real spots and stripes need drawing per breed, so I left them for a later step. (10) **Home-screen shortcuts:** long-press the installed icon on Android for Feed, Play and Gift box (iPhone does not show them). (11) app.js is now split into core, play, shop, social, extras and main, and `node test-ui.js` opens every screen as a check.
  - **To do:** paste the attached `Code.gs` over the old one, **Deploy > Manage deployments > pencil > New version > Deploy**, then run `setup` once (adds the 10-minute trip timer and one column). Nothing else.

- **Stage 8 (new, NEEDS A SCRIPT REDEPLOY):** (1) **Backup and recovery code:** your coins, items, level, streak, micropets, postcards and journal are saved to a new `Progress` tab in your Sheet every few minutes (mood check-ins are not). Friends tab > Backup > Show recovery code. On a new phone choose "Restore" on the first screen. Keep the code private. (2) **The day now starts at 4 am** (quests, streak, gift box, deals). (3) **12 micropets, one free each month** (Dec penguin, Jan hedgehog, Feb bunny, Mar chick, Apr frog, May ladybird, Jun bee, Jul turtle, Aug duckling, Sep mouse, Oct ghost, Nov fox); claim on Home. (4) **Postcards** after every adventure. (5) **Today's deals:** four items 30% off in the Wardrobe, same for everyone. (6) **Two new mini-games** (Catch the treats, Memory match), 3 paid plays a day each, up to 10 coins. (7) **Ask friends for a hug:** friends get a push and can send a Hug (+15 fun). (8) Fixes: dropdowns no longer close themselves, the app asks the phone to keep its data, an Add to Home Screen tip, a Calm motion switch, darker grey text, quiet hours follow each person's own time zone, old gift rows are cleared after 30 days, and at most 5 coin gifts a day per person.
  - **To do:** open the Apps Script, replace everything with the attached `Code.gs`, **Deploy > Manage deployments > edit (pencil) > Version: New version > Deploy** (the URL stays the same), then pick `setup` in the function list and press Run once (adds the Progress tab, the time-zone column and keeps the timers). Then open the app, go to Friends and check Backup shows a recovery code. Write the code down somewhere private.

- **Never-ending levels (new, no script change):** every level now needs the same 600 XP, with no cap (it was a curve before). XP is the coins you earn from caring, so a relaxed player (feed, play, wash, a gift box, a mood tap, maybe an adventure) is roughly 60 to 80 XP a day, about one level every 8 to 10 days; someone doing everything every day (quests, forest adventure, focus time, games) is 180 to 220 XP a day, about one level every 3 days. Each level has a title ("Newcomer", "Cosy Pal"... and it loops as "Newcomer II" and so on), gives a free lucky roll, and every 5th level gives a bonus roll. **Every level unlocks a brand-new wallpaper, floor and pet dye** (made from the level number, so they never run out); pick them under "Level unlocks" in the Wardrobe tab. New **mythic** tier (60 coins and up, buy at level 6, or win from a lucky roll at about 1.5%). 14 new items: wizard hat, chef hat, flower crown, bell collar, gold medal, rose glasses, star glasses, angel and fairy wings, sofa, flower vase, globe, snowman (winter only) and a moon poster. Friends see your dye and colours. Reload the app once.
- **Levels, rarity, lucky rolls and gifting items (new, needs a redeploy for the gifting part):** everything you earn from caring also counts as XP, shown as "Lv N" and a small bar under your coins. Each new level gives one free lucky roll. Items now have a rarity by price: common (under 30 coins, from level 1), rare (30 to 44, level 2) and epic (45 and up, level 4); rare and epic chips have a blue or purple underline, and items above your level show "Lv N" instead of a price. **Lucky roll** (Wardrobe tab): 20 coins or a free ticket gives a random item you don't own, and it can be any rarity even above your level. About 6% epic and 24% rare, and a guaranteed epic after 9 rolls without one. You never get a duplicate, and if you own everything you get 15 coins back. **Gift an item:** on a friend's page, pick an item, pay its price and they get it (if they already own it they get half the price in coins instead); one gift item per friend per day. **Your part for gifting:** paste the attached `Code.gs` over the old code, Save, then Deploy > Manage deployments > pencil icon > New version > Deploy. Levels, rarity and rolls work without it; only gifting an item needs it.
- **Six cosy extras (new, no script change):** (1) **Daily gift box** on the Home tab: once a day, a few coins and sometimes a free item you don't own yet. (2) **Mood check-in:** tap how you feel, your pet answers kindly, +3 coins the first time each day; the last 30 days are kept on your phone only and never sent to friends. (3) **Visitors:** each day one friend's pet pops into your room and leaves 3 coins (needs friends joined). (4) **Journal:** an automatic diary in the Play tab (hatching, adventures, focus time, gift boxes, new items, visits), also on your phone only. (5) **Seasonal items:** Santa hat, antlers and Xmas tree show up in the Wardrobe from 1 Dec to 5 Jan, a pumpkin hat and pumpkin from 15 Oct to 2 Nov; once you own one it stays. (6) **Room photo:** "Save a photo of the room" on Home saves or shares a picture of your room. Reload the app once. Nothing for you to do.
- **More furniture and a lighter app (new):** six new floor items (armchair, bookcase, toy box, fish bowl, teddy, little tree), three wall decorations (shelf, clock, stars) and two rugs (meadow, heart), all 25 to 45 coins in the Wardrobe tab. The app also stops syncing in the background while it's hidden, which saves battery and data. Reload the app once. No script change.
- **Cozy redesign (new):** warm cream and peach look, rounded cards, a floating bottom bar, and new fonts (Fredoka for headings, Nunito for text, stored in the app's `fonts` folder so it works offline). The feed, play, wash and sleep buttons and the tab icons are now little pixel icons instead of plain text, and the stat bars are soft sliders. Layout is the same, buttons now sit right under the room. Nothing for you to do: reload the app once, twice if it still looks old.
- **Carefree pace (new):** pets now lose stats about three times slower (a fed pet is fine for a day or two) and the push nudge comes at most once a day, only when something is properly low. Nothing punishes you for being away. Reload the app once. The nudge change is in the attached `Code.gs`, so it goes live with the same redeploy as the backup (steps in the entry below).
- **Polish (new, small script change):** (1) Little beeps when you feed, buy, pop bubbles or an adventure or focus session finishes; switch them off in Play > Settings. (2) A "Bigger text" switch in the same place. (3) Clearer keyboard focus outline. (4) **Nightly backup:** every night around 3 am the script copies the Players tab into a new tab called "Backup yyyy-mm-dd" in your Sheet and keeps the last 7, so a bad edit or deleted row is recoverable. **Your part for the backup:** paste the attached `Code.gs` over the old code (same redeploy steps as before: Deploy > Manage deployments > pencil icon > New version > Deploy), then in the Apps Script editor pick `setup` in the function dropdown and press Run once (it only adds the new nightly timer and won't change your group code or keys). Sounds and text size work without any of that: reload the app once.
- **Play tab (new):** a fourth tab with three things. **Focus time:** pick 10, 25 or 45 minutes, put the phone down, and you get 1 coin per minute when you next open the app after it ends (stopping early costs nothing). **Pop the bubbles:** a 15-second tap game, 1 coin per 2 pops up to 10, three paid plays a day. **Hardcore mode:** off by default; when on, stats can drop to 0 instead of stopping at 10. Your pet still never dies. Nothing for you to do: reload the app once. No script change. Shared party goals are not built yet because they need a script change; that's the next piece.
- **More ways to be nice to friends (new, needs a redeploy):** when you visit a friend you now have four buttons: Wave, Snack, Cheer (a bit of energy) and 10 coins (costs you 10, they get 10). Still one of each kind per friend per hour, and they get a push for each. **Your part:** open the attached `Code.gs`, paste it over the old code in Apps Script, Save, then Deploy > Manage deployments > pencil icon > Version: New version > Deploy (the URL stays the same). No need to run `setup` again. Until you redeploy, Cheer and 10 coins will show an error and Wave and Snack keep working.
- **Adventures and micropets (new):** on the My pet screen, send your pet to the Garden (15 min), Beach (1 h) or Forest (4 h). The room is empty while they're out. When you open the app after they're back, you get coins (about 8 to 80) and sometimes a micropet: ladybird, mouse, frog, bee, bunny or chick. You only ever find ones you don't have yet. Pick which micropet sits in the room under Wardrobe. Friends can see your micropet. Nothing for you to do: reload the app once. No script change.
- **Coins, daily quests, streak and shop (new):** looking after your pet earns coins (+2 per action, a bonus for the first action each day that grows with your streak, +10 for each daily quest and +15 for finishing all three: feed, play, wash). Missing a day just restarts the streak quietly, no penalty. You start with 30 coins, anything you were already wearing counts as owned, and the rest of the Wardrobe items now cost 15 to 60 coins (tap a dashed item to buy it). Coins and purchases stay on your phone and are not shared with friends. Nothing for you to do: reload the app once. No script change.
- **Push notifications (built, needs your set-up):** friends get a nudge when their pet is hungry, dirty, bored or sleepy, and when someone waves or sends a snack. Quiet hours are 10 pm to 8 am (script time zone), and a pet nudge comes at most once per 8 hours. OneSignal only knows each phone's push address and the random player ID, never names or pets. Follow "Stage 3" below. Until you do, the app looks the same.
- **Dogs and cats, and only dogs, cats and birds (new):** four dogs (corgi, husky, golden retriever, dalmatian), four cats (tabby, black, Siamese, grey) and the eight birds, all hand-drawn with a baby (Mochi) and adult (Chubby) form and the "Stay a baby" switch in the Wardrobe tab. Reptiles and small pets are gone. A pet you hatched as one of those turns into a corgi and keeps its stats and name. Nothing for you to do: reload the app once.
- **Hand-drawn birds, baby and adult (new):** eight birds redrawn pixel by pixel: budgie, blue budgie, lovebird, canary, sun conure, cockatiel, duckling and owl. Every bird hatches as a round baby (Mochi) and grows into the adult (Chubby) at the teen stage. In the Wardrobe tab, "Look when grown up" lets you keep the baby look for good. Hats, scarves and glasses fit both forms. Nothing for you to do, no script change. Non-bird breeds are unchanged for now.
- **Wardrobe and rooms (new):** your pet now lives in a room, and there's a Wardrobe tab. Pick hats (party, beanie, crown, top hat), neck items (red or blue scarf, bow tie), glasses (round, sunglasses) and a cape, then redecorate: wall colour, floor, a window, picture or bunting, a rug, and two floor spots (plant, lamp, pet bed, cactus). Friends see your outfit and room when they visit. Everything is free for now; coins and a shop come later. Nothing for you to do: close and reopen the app (or reload once if it looks stale). No script change, so no redeploy.
- **16 breeds with proper pixel art:** Dogs (corgi, husky, dalmatian), cats (tabby, Siamese, black), birds (budgie, cockatiel, owl, duckling), reptiles (leopard gecko, turtle, bearded dragon) and small pets (hamster, rabbit, fox). Each has its own markings and shading, and they blink, nap and get teary. Nothing for you to do: close and reopen the app. Pets you already hatched switch to the closest breed (dog to corgi, cat to tabby, bird to budgie, reptile to gecko, mammal to hamster), keeping their stats. The colour picker is gone because each breed has its own colours.

## Where things stand

| Stage | What it does | Your part | Status |
|---|---|---|---|
| 0 | Installable hello page | Turn on GitHub Pages | Done |
| 1 | Pick a pet, hatch it, look after it | Nothing | Done |
| 2 | Friends: join, visit, wave, send snacks | Set up the Sheet script | Done, waiting on a live test |
| 3 | Push notifications | OneSignal account, script keys, redeploy (steps below) | Built, waiting on your set-up |

## What's already set up

- **App address:** https://tworsrod.github.io/Pixel_pet/
- **Code:** https://github.com/TworsRod/Pixel_pet (public, no pet data in it)
- **Data:** the "Pixel Pet data" Google Sheet in your Pixel Pet Drive folder
- **Backend:** the Apps Script attached to that Sheet, deployed as a web app

## Stage 0 and 1: the app itself

1. In the repo go to Settings > Pages, set Source to "Deploy from a branch", branch `main`, folder `/ (root)`. (Done.)
2. Open the app address on your phone.
3. To install it, iPhone: Safari > Share > Add to Home Screen. Android: Chrome menu > Install app.

## Stage 2: friends

### One-time set-up (done)
1. Open the Sheet, then Extensions > Apps Script.
2. Paste in everything from `apps-script/Code.gs`, Save.
3. Run the `setup` function once and allow the permissions. This makes the tabs and the group code.
4. Deploy > New deployment > Web app, Execute as **Me**, access **Anyone**. Copy the web app URL.
5. The URL goes in `config.js` (already done for you).

### Using it
- **Group code:** Sheet > Config tab > cell B2. Give it only to friends you trust.
- **Friends join:** open the app, hatch a pet, tap Friends, enter the group code.
- The group holds up to 20 players. Names must be unique.

### Changing the script later
Whenever `Code.gs` changes, I'll send you the new file. Paste it over the old code, Save, then **Deploy > Manage deployments > pencil icon > Version: New version > Deploy**. The web app URL stays the same. Skipping this step is the most common reason a change "doesn't work".

### Where the data lives
All friend data is in the Sheet: **Players** (nickname, scrambled key, pet stats), **Gifts** (waves and snacks), **Config** (group code). You can read and edit it any time. Deleting a Players row removes that friend.

## Troubleshooting

| What you see | What to try |
|---|---|
| "Wrong group code" | Copy it again from Config!B2 (capitals don't matter) |
| "Not signed in" | That friend's row was deleted from Players. Clear the site data in their browser and join again |
| "Offline for now, will retry" | Check internet. If it stays, check the deployment is set to "Anyone" |
| Changes to the script have no effect | Deploy a **New version** (see above) |
| App looks old after an update | Close it fully and reopen. It refreshes itself on the next load |
| Friends tab says "not switched on" | The web app URL is missing from `config.js` |
| No Notifications box in the Friends tab | The OneSignal App ID is not in `config.js` yet |
| Waves arrive but no push | Check both script properties are set, and that you deployed a New version |

## Stage 3: push notifications

### Your set-up (about 15 minutes)
1. Make a free account at onesignal.com. Create an app, name it Pixel Pet, choose **Web**, then **Custom Code**.
2. Site name: Pixel Pet. Site URL: `https://tworsrod.github.io` (no trailing path). Turn on "My site is not fully HTTPS" only if it asks and you are testing locally; leave it off.
3. When it asks for the service worker, choose **Custom Code** and say you'll set the path in code. The file is already in the repo (`push/onesignal/OneSignalSDKWorker.js`), so skip the download.
4. In the app's **Settings > Keys & IDs** copy the **App ID** and the **REST API Key**.
5. Send me the **App ID** in the chat. It's safe to share. I put it in `config.js`.
6. **Never paste the REST API Key into chat or the repo.** Instead, in the Sheet's Apps Script: Project Settings (gear) > Script properties > Add script property. Add `ONESIGNAL_APP_ID` (the App ID) and `ONESIGNAL_KEY` (the REST API Key).
7. Paste the new `Code.gs` (I attach it), Save, run `setup` once (it adds the hourly timer and quiet hours in the Config tab), allow the new permission to contact other services, then **Deploy > Manage deployments > pencil > New version > Deploy**.
8. Open the app, Friends tab, tap **Turn on notifications**, allow. Ask a friend to wave at you to test.

### For your friends
- **Android:** just tap Turn on notifications in the Friends tab.
- **iPhone (iOS 16.4 or later):** install the app first (Safari > Share > Add to Home Screen), open it from the Home Screen icon, then tap Turn on notifications. Notifications do not work from a normal Safari tab.

### Changing quiet hours
Sheet > Config tab, cells B3 (start hour) and B4 (end hour), 24-hour clock. Default 22 and 8.

### Good to know
- OneSignal's free plan is plenty for ~5 friends. The script's timer uses a few minutes of Google's daily trigger allowance.
- If someone stops getting alerts, check Friends > Notifications says "on", and that the phone allows notifications for the app.

