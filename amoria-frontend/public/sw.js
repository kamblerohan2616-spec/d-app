// Let's Meet Progressive Web App Service Worker (Network-First for instant updates)
const CACHE_NAME = 'letsmeet-shell-v4';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(keys.map((key) => caches.delete(key)));
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const requestUrl = new URL(event.request.url);

  // Strictly skip non-GET requests
  if (event.request.method !== 'GET') {
    return;
  }

  // Strictly NEVER cache API calls, WebSocket, private photos, verification, or external routes
  if (
    requestUrl.pathname.startsWith('/api') ||
    requestUrl.pathname.startsWith('/ws') ||
    requestUrl.pathname.includes('/photos/view/') ||
    requestUrl.pathname.includes('/verification/') ||
    requestUrl.origin !== self.location.origin
  ) {
    return;
  }

  // Navigation requests: NETWORK-FIRST to ensure users always receive the latest deployed build
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // Static hashed assets (.js, .css): fetch and fallback to cache
  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (
          networkResponse &&
          networkResponse.status === 200 &&
          (requestUrl.pathname.includes('/assets/') ||
           requestUrl.pathname.endsWith('.svg') ||
           requestUrl.pathname.endsWith('.png') ||
           requestUrl.pathname.endsWith('.woff2'))
        ) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      })
      .catch(() => caches.match(event.request))
  );
});