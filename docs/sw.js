importScripts('./precache.js')

const scope = self.registration.scope
const prefix = 'book-tower:' + scope + ':'
const name = prefix + self.release.id
const assets = new Map(Object.entries(self.release.files).map(([file, integrity]) =>
  [new URL(file, scope).href, integrity]))

// addAll записує набір атомарно. Якщо хоча б одна контрольна сума
// не збігається, попередня версія залишається активною.
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(name)
    const requests = Array.from(assets, ([url, integrity]) =>
      new Request(url, { integrity, cache: 'reload' }))
    await cache.addAll(requests)
  })())
})

// Без skipWaiting старі вкладки зберігають свій набір ресурсів.
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== name)
      .map(key => caches.delete(key)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return
  const url = new URL(event.request.url)
  url.search = ''
  url.hash = ''
  const key = url.href === scope ? scope + 'index.html' : url.href
  if (!assets.has(key)) return
  event.respondWith((async () => {
    const cache = await caches.open(name)
    const hit = await cache.match(key)
    if (hit) return hit
    const fresh = await fetch(key, { integrity: assets.get(key), cache: 'reload' })
    if (fresh.ok) await cache.put(key, fresh.clone())
    return fresh
  })())
})
