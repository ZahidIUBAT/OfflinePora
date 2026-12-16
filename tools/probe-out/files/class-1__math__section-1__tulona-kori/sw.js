// পড়াশোনা service worker (docs/24-pwa.md). Registered by shared/js/pwa.js.
// Rule: the network always wins when online — pages, code (JS/CSS) and data are network-first and only come from the
// cache when the device is offline (an old lesson-kit.js once broke pages; never serve stale code while online).
// Images and fonts are cache-first (they don't change in place). Accounts, admin, API and MCP are never cached.
const V = 'pb-v1';
const PAGES = `${V}-pages`, ASSETS = `${V}-assets`, CORE = `${V}-core`;
const CORE_FILES = ['/offline', '/shared/css/base.css', '/shared/css/site-header.css', '/shared/icons/icons.svg', '/shared/icons/pwa/icon-192.png'];
const NO_CACHE = /^\/(?:en\/)?(?:api|mcp|admin|login|logout|onboarding|dashboard|notifications|reports|groups)(?:\/|$)/;
const MAX_PAGES = 150, MAX_ASSETS = 400;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CORE).then((c) => c.addAll(CORE_FILES)).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (!k.startsWith(V)) await caches.delete(k);
    if (self.registration.navigationPreload) await self.registration.navigationPreload.enable().catch(() => {});
    await self.clients.claim();
  })());
});

async function trim(name, max) {
  const c = await caches.open(name);
  const keys = await c.keys();
  for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]);
}
const cacheable = (res) => res && res.ok && res.status === 200 && !res.redirected && (res.type === 'basic' || res.type === 'cors');

async function networkFirst(req, name, max, preload) {
  try {
    const res = (await preload) || await fetch(req);
    if (cacheable(res)) {
      const copy = res.clone();
      caches.open(name).then((c) => c.put(req, copy)).then(() => trim(name, max)).catch(() => {});
    }
    return res;
  } catch (err) {
    const hit = await caches.match(req, { ignoreSearch: req.mode === 'navigate' });
    if (hit) return hit;
    if (req.mode === 'navigate') return (await caches.match('/offline')) || Response.error();
    throw err;
  }
}

async function cacheFirst(req, name, max) {
  const hit = await caches.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (cacheable(res) || res.type === 'opaque') {
    const copy = res.clone();
    caches.open(name).then((c) => c.put(req, copy)).then(() => trim(name, max)).catch(() => {});
  }
  return res;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  // Google Fonts: cache-first (versioned URLs)
  if (url.hostname === 'fonts.gstatic.com' || url.hostname === 'fonts.googleapis.com') {
    e.respondWith(cacheFirst(req, ASSETS, MAX_ASSETS));
    return;
  }
  if (url.origin !== location.origin || NO_CACHE.test(url.pathname) || url.pathname === '/sw.js') return;
  if (req.mode === 'navigate') {
    e.respondWith(networkFirst(req, PAGES, MAX_PAGES, e.preloadResponse));
    return;
  }
  if (/\.(?:png|jpe?g|webp|gif|avif|ico|woff2?)$/i.test(url.pathname) || req.destination === 'image' || req.destination === 'font') {
    e.respondWith(cacheFirst(req, ASSETS, MAX_ASSETS));
    return;
  }
  e.respondWith(networkFirst(req, ASSETS, MAX_ASSETS));
});
