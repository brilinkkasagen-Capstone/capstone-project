/* Service worker BRILink POS: cache aset statis + halaman yang pernah dibuka, agar aplikasi bisa dibuka offline.
   Hanya menangani permintaan GET. Server Action (POST) dan /api/* tidak pernah di-cache. */
const VERSION = 'v1';
const STATIC_CACHE = `brilink-static-${VERSION}`;
const PAGES_CACHE = `brilink-pages-${VERSION}`;
const OFFLINE_URL = '/offline.html';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) =>
      cache.addAll([OFFLINE_URL, '/manifest.json', '/icon-192.png', '/icon-512.png', '/icon.svg'])
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith('brilink-') && k !== STATIC_CACHE && k !== PAGES_CACHE)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'CLEAR_CACHES') {
    event.waitUntil(
      caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('brilink-')).map((k) => caches.delete(k))))
    );
  }
});

function isCacheable(response) {
  return response && response.ok && !response.redirected && response.type !== 'error';
}

async function networkFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (isCacheable(response)) cache.put(request, response.clone());
    return response;
  } catch (err) {
    const cached = await cache.match(request, { ignoreVary: true });
    if (cached) return cached;
    throw err;
  }
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response && (response.ok || response.type === 'opaque')) cache.put(request, response.clone());
      return response;
    })
    .catch(() => null);
  return cached || (await network) || Response.error();
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Font Google (lintas origin): stale-while-revalidate
  if (url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com') {
    event.respondWith(staleWhileRevalidate(request, STATIC_CACHE));
    return;
  }

  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  // Aset statis berversi hash: aman di-cache terus
  if (url.pathname.startsWith('/_next/static/') || /\.(?:png|svg|ico|jpg|jpeg|webp|woff2?|css|js)$/.test(url.pathname)) {
    event.respondWith(staleWhileRevalidate(request, STATIC_CACHE));
    return;
  }

  // Halaman (navigasi) dan payload RSC: network-first, jatuh ke cache saat offline
  const isNavigation = request.mode === 'navigate';
  const isRsc = request.headers.get('RSC') === '1' || url.searchParams.has('_rsc');
  if (isNavigation || isRsc) {
    event.respondWith(
      networkFirst(request, PAGES_CACHE).catch(async () => {
        if (isNavigation) {
          const cache = await caches.open(STATIC_CACHE);
          return (await cache.match(OFFLINE_URL)) || Response.error();
        }
        return Response.error();
      })
    );
  }
});
