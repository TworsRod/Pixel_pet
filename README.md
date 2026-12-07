# Pixel Pet

A Tamagotchi-style pixel pet web app for a small friend group. Installable on a phone home screen, no app store.

- Plan: [docs/plan.html](docs/plan.html) (download and open in a browser)
- Stack: static app on GitHub Pages, data in a Google Sheet behind Google Apps Script, push via OneSignal
- Status: Stage 2 built (friends: join with a group code, see friends' pets, wave, send snacks). It switches on once the Apps Script is deployed, see [apps-script/SETUP.md](apps-script/SETUP.md). Tests: `node test.js` and `node apps-script/test.js`.

Species to choose from: dogs, cats, birds, reptiles and other mammals.
