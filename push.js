// Push notifications via OneSignal. Off until config.js has an App ID. The only identity OneSignal gets is our random player id.
(function () {
  const app = window.ONESIGNAL_APP_ID, base = location.pathname.replace(/[^/]*$/, '');
  let ready = null;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent), standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const load = () => ready || (ready = new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = 'https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js'; s.defer = true; s.onerror = rej; document.head.appendChild(s);
    window.OneSignalDeferred = window.OneSignalDeferred || [];
    window.OneSignalDeferred.push(async OS => { try { await OS.init({ appId: app, serviceWorkerPath: base + 'push/onesignal/OneSignalSDKWorker.js', serviceWorkerParam: { scope: base + 'push/onesignal/' } }); res(OS); } catch (e) { rej(e); } });
  }));
  window.Push = {
    enabled: () => !!app,
    // off | on | blocked | needsinstall | unsupported
    state() {
      if (!app) return 'unsupported';
      if (ios && !standalone) return 'needsinstall';
      if (!('Notification' in window) || !('serviceWorker' in navigator)) return 'unsupported';
      return Notification.permission === 'granted' ? 'on' : Notification.permission === 'denied' ? 'blocked' : 'off';
    },
    // Call on every start once joined: re-links an already-allowed phone to its player id. Never prompts.
    async resume(id) { if (this.state() === 'on' && id && this.linked !== id) { this.linked = id; try { await (await load()).login(id); } catch (e) { this.linked = ''; } } }, // once per launch, not on every 15s save
    // Call only from a tap (iPhone requires that).
    async enable(id) { const OS = await load(); await OS.Notifications.requestPermission(); if (Notification.permission === 'granted') await OS.login(id); return this.state(); }
  };
})();
