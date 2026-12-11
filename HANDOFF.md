# Pixel Pet handoff

Tamagotchi-style pixel pet web app for a small friend group. Static files on GitHub Pages (assumed to build from `main`), data in a Google Sheet behind Apps Script, push via OneSignal. See `README.md` for the overview and `SETUP.md` for the per-update "what you do" notes.

## How it fits together
- Plain browser JS, no build step. `index.html` loads the scripts in a fixed order, `main.js` last. Globals are shared across files (`st` is the pet state, `draw()` re-renders, `save()` writes localStorage).
- `draw()` patches the page in place (`morph` in `main.js`), so running CSS animations are not restarted by a redraw. Don't write values that change on every render (clock-based inline styles) into the markup, or the animation jumps.
- Game rules live in `logic.js` (care, outings, coins) and `life.js` (garden, cooking, tricks, fishing). Screens are in `main.js`, `lifeui.js`, `play.js`, `shop.js`, `social.js`, `outing.js`, `garden.js`, `hub.js`.
- Fonts: Pixelify Sans (headings, buttons, tabs) and Nunito (body and speech bubbles), in `fonts/`.

## Every update, do all of these
1. Add a patch note at the top of `news.js` (bump `v` by 1).
2. Bump the cache name in `sw.js` (`pixel-pet-vNN`), or phones keep the old files.
3. Add a line to `SETUP.md` (say whether the Apps Script needs redeploying; most updates don't).
4. Run `node test.js` and `node test-ui.js` (the UI test needs Playwright and starts its own server). `node apps-script/test.js` covers the script.

Current: patch note v26, cache v74.

## Working rules we settled on
- Rodrigue wants fixes pushed without status chatter. Open a draft PR, and merge only when he says "merge".
- Force-push is refused here. If a branch has already been merged, start a new `claude/...` branch from `main`.
- Memory is empty, so this file is the only record. Keep it current.

## Done in the latest session
- Trip scenery no longer jumps (was a clock-based `animation-delay` rewritten on each redraw).
- Garden pet turns round instead of walking backwards.
- Cancel outing button on Home; no sleeping, feeding, playing or washing while out.
- Fonts: wide Press Start 2P and tall VT323 replaced (Pixelify Sans and Nunito).
- Games scroll into view; Memory match has a Stop button; backup file buttons show before joining a group; tour text corrected; name box hint.

## Known gaps and ideas
- Only tested in desktop Chromium. Real-phone checks (Safari, touch, coming back from the background) are still needed.
- At 320px wide the "Level 10/13/16" labels under locked garden plots clip by about 5px.
- Friends features can't be tested in the sandbox (the Apps Script host is blocked), so they were only exercised against a fake backend in `test-ui.js`.
- Tricks, cooking and the Reset flow were not walked through by hand in the last review.
