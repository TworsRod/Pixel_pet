# Switching friends on (about 5 minutes, once)

1. Open the **Pixel Pet data** Google Sheet in your Drive, then **Extensions > Apps Script**.
2. Delete the sample code, paste in everything from `Code.gs` (this folder), and click Save.
3. Pick the function **setup** in the toolbar and click Run. Allow the permissions (Google may say the app is unverified: Advanced > Go to project). This makes the tabs and a group code.
4. Look in the Sheet's **Config** tab, cell B2: that's your group code. Share it only with friends.
5. **Deploy > New deployment**, type **Web app**. Execute as **Me**, who has access **Anyone**. Deploy and copy the Web app URL.
6. Put the URL in `config.js` (`window.PET_API = '...'`) and push, or send it to Claude to do it.

Friends then open the app, hatch a pet, go to the Friends tab and enter the group code.

Nobody can read anything without joining: each phone gets a random secret, and only a scrambled copy of it is stored in the Sheet.
