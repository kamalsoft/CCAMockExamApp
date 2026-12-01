// Offline use. The app shell is fetched from the network when online, and built files are cached once
// fetched. Built file names carry a content hash, so a cached file is never stale. Only same-origin GET requests are cached.
const CACHE = 'certrun-shell-v1'
const SCOPE = self.registration.scope

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          caches.open(CACHE).then((cache) => cache.put(SCOPE, response.clone()))
          return response
        })
        .catch(() => caches.match(SCOPE)),
    )
    return
  }

  if (url.pathname.includes('/assets/')) {
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const hit = await cache.match(request)
        if (hit) return hit
        const response = await fetch(request)
        if (response.ok) cache.put(request, response.clone())
        return response
      }),
    )
  }
})
