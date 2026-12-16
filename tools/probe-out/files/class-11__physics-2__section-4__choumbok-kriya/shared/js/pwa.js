// PWA (docs/24-pwa.md): registers /sw.js and drives the "অ্যাপ ইনস্টল করুন" link in the site header strip
// ([data-pwa-install], scripts/site-header.mjs). Loaded on every page (the build adds it).
// - Chrome / Edge / Android: the link shows once the browser fires `beforeinstallprompt`; a click opens its install dialog.
// - iPhone / iPad / Safari on Mac: no install prompt exists, so the link opens short "add to home screen / dock" steps.
// - Already installed (running as an app) or another browser: the link stays hidden.
(() => {
  if (window.__pbPwa) return;
  window.__pbPwa = true;
  const en = /^\/en(\/|$)/.test(location.pathname);
  const T = (bn, eng) => (en ? eng : bn);

  // The static lesson dev server (:5173) gets no service worker: cached files would only confuse lesson building.
  // Vocational pages on cdn.porashona.bd (docs/06): /sw.js is not there, and a worker must be same-origin.
  if ('serviceWorker' in navigator && location.port !== '5173' && location.hostname !== 'cdn.porashona.bd') {
    addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}); });
  }

  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const safari = /Safari/.test(ua) && !/Chrome|Chromium|CriOS|FxiOS|EdgiOS|Edg\/|OPR|Android/.test(ua);
  const macSafari = safari && !ios && /Version\/(1[7-9]|[2-9]\d)/.test(ua); // "Add to Dock" since Safari 17
  const buttons = () => [...document.querySelectorAll('[data-pwa-install]')];
  const show = (on) => buttons().forEach((b) => { b.hidden = !on; });
  let deferred = null;

  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; if (!standalone()) show(true); });
  addEventListener('appinstalled', () => { deferred = null; show(false); });
  if (!standalone() && ((ios && safari) || macSafari)) show(true);

  function help() {
    const bg = document.createElement('div');
    bg.className = 'pwa-help-bg';
    const box = document.createElement('div');
    box.className = 'pwa-help';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-labelledby', 'pwa-help-t');
    const steps = ios
      ? [T('নিচের (iPad-এ ওপরের) <b>শেয়ার</b> বোতামে চাপুন (চারকোনা বাক্স থেকে ওপরে তীর)।', 'Tap the <b>Share</b> button (a square with an arrow up).'),
        T('তালিকা থেকে <b>Add to Home Screen</b> (হোম স্ক্রিনে যোগ করুন) বেছে নিন।', 'Choose <b>Add to Home Screen</b>.'),
        T('ওপরে ডানে <b>Add</b> চাপুন। হোম স্ক্রিনে পড়াশোনার আইকন চলে আসবে।', 'Tap <b>Add</b>. Porashona appears on your home screen.')]
      : [T('Safari-র মেনু থেকে <b>File</b> (ফাইল) খুলুন।', 'Open the <b>File</b> menu in Safari.'),
        T('<b>Add to Dock…</b> বেছে নিন।', 'Choose <b>Add to Dock…</b>'),
        T('<b>Add</b> চাপুন। ডকে পড়াশোনার আইকন চলে আসবে।', 'Click <b>Add</b>. Porashona appears in your Dock.')];
    box.innerHTML = `<h2 id="pwa-help-t">${T('পড়াশোনা অ্যাপ হিসেবে যোগ করুন', 'Add Porashona as an app')}</h2><ol>${steps.map((s) => `<li>${s}</li>`).join('')}</ol><button type="button">${T('ঠিক আছে', 'OK')}</button>`;
    const close = () => { bg.remove(); box.remove(); removeEventListener('keydown', onKey); last?.focus(); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    const last = document.activeElement;
    bg.addEventListener('click', close);
    box.querySelector('button').addEventListener('click', close);
    addEventListener('keydown', onKey);
    document.body.append(bg, box);
    box.querySelector('button').focus();
  }

  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-pwa-install]');
    if (!b) return;
    if (deferred) {
      const ev = deferred; deferred = null;
      ev.prompt();
      const choice = await ev.userChoice.catch(() => null);
      // accepted: installed; dismissed: the browser fires beforeinstallprompt again later, which shows the link again
      if (choice) show(false);
      return;
    }
    help();
  });
})();
