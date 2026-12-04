const CACHE_NAME = 'bankiros-telegram-v1'
const INDEX_URL = new URL('./index.html', self.registration.scope).toString()

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME)
    const response = await fetch(INDEX_URL, { cache: 'no-store' })
    if (!response.ok) throw new Error('Unable to cache the application shell')
    const html = await response.clone().text()
    await cache.put(INDEX_URL, response)
    const assetUrls = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
      .map((match) => new URL(match[1], INDEX_URL))
      .filter((url) => url.origin === self.location.origin)
      .map((url) => url.toString())
    await Promise.all(assetUrls.map(async (url) => {
      try {
        const asset = await fetch(url)
        if (asset.ok) await cache.put(url, asset)
      } catch {
        // An optional asset can be cached on its first successful request.
      }
    }))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request)
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME)
          await cache.put(INDEX_URL, response.clone())
        }
        return response
      } catch {
        return (await caches.match(INDEX_URL)) || Response.error()
      }
    })())
    return
  }

  event.respondWith((async () => {
    const cached = await caches.match(request)
    if (cached) return cached
    const response = await fetch(request)
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME)
      await cache.put(request, response.clone())
    }
    return response
  })())
})
