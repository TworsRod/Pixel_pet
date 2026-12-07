# Pixel Pet setup guide

This is the one guide for everything you need to do yourself. It gets updated with every stage, so check the "Last updated" line.

**Last updated:** Stage 2 (friends), 16 breeds, wardrobe and rooms, plus hand-drawn dogs, cats and birds

## What's new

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
| 3 | Push notifications | Make a OneSignal account (steps will appear here) | Not started |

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

## Coming next: Stage 3, push notifications

Steps will be added here when we start. Expect: a free OneSignal account, a short walkthrough for friends to add the app to their Home Screen (iPhone needs this for alerts), and a timer in the Sheet's script. I'll ask you before any push address is stored.
