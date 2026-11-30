/* Petty service worker — STATIC SHELL ONLY.
   Doctrine: agency data is never cached, never proxied, never served stale.
   Same-origin static assets: cache-first (filenames are hashed by the build).
   Navigations: network-first, offline falls back to the cached shell.
   Cross-origin (openFDA, NWS, FSA, Health Canada snapshot, GitHub…): untouched. */
const VERSION = 'petty-shell-v2.14.0'; /* bump with src/version.ts APP_VERSION on every release */
const SHELL = ['/', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/icon-maskable-512.png', '/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(VERSION)
      .then(c => c.addAll(SHELL))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting()), /* never let a cache miss break install */
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; /* agency APIs, fonts, anything cross-origin: straight to network */

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put('/', copy)); return res; })
        .catch(() => caches.match('/').then(r => r ?? Response.error())),
    );
    return;
  }
  e.respondWith(
    caches.match(req).then(cached => cached ?? fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return res;
    })),
  );
});

/* Push — wired and waiting. The payload arrives only when/if a push service is connected
   (then with the same doctrine as on-device pings: compose on-device, ≤2/week, quiet hours).
   Until then this handler never fires. Clicks route home. */
self.addEventListener('push', e => {
  let data = {};
  try { data = e.data ? e.data.json() : {}; } catch { data = {}; }
  const title = typeof data.title === 'string' ? data.title.slice(0, 120) : 'Petty';
  const body = typeof data.body === 'string' ? data.body.slice(0, 220) : 'A clock needs you.';
  const url = typeof data.url === 'string' && data.url.startsWith('/') ? data.url : '/';
  e.waitUntil(self.registration.showNotification(title, { body, icon: '/icon-192.png', badge: '/icon-192.png', tag: 'petty-clock', data: { url } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && typeof e.notification.data.url === 'string') ? e.notification.data.url : '/';
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) { if ('focus' in c) { c.postMessage({ type: 'petty:navigate', url }); return c.focus(); } }
    return clients.openWindow(url);
  }));
});
