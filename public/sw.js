// Eerst het net, anders de bewaarde kopie: zo werkt het reisplan ook zonder internet.
const CACHE = "reisplan-6"

// Bewaar bij het eerste bezoek meteen alles: de pagina en de bestanden waarnaar ze (en haar css) verwijst.
async function bewaarAlles() {
  const cache = await caches.open(CACHE)
  const haal = async (url) => {
    const r = await fetch(url, { cache: "no-cache" })
    if (!r.ok) throw new Error(`${r.status} ${url}`)
    await cache.put(url, r.clone())
    return r.text()
  }
  const basis = self.registration.scope
  const html = await haal(basis)
  const bestanden = [...html.matchAll(/(?:src|href)="([^"]*\/assets\/[^"]+)"/g)].map((m) => new URL(m[1], basis).href)
  await Promise.all([
    cache.add(new URL("beelden/strook.jpg", basis).href),
    ...bestanden.map(async (url) => {
      const tekst = await haal(url)
      if (!url.endsWith(".css")) return
      const fonts = [...tekst.matchAll(/url\(["']?([^"')]+\.woff2)["']?\)/g)].map((m) => new URL(m[1], url).href)
      await cache.addAll([...new Set(fonts)])
    }),
  ])
}

self.addEventListener("install", (e) => {
  self.skipWaiting()
  e.waitUntil(bewaarAlles())
})
self.addEventListener("activate", (e) => {
  const oud = async () => {
    for (const naam of await caches.keys()) if (naam.startsWith("reisplan-") && naam !== CACHE) await caches.delete(naam)
    await self.clients.claim()
  }
  e.waitUntil(oud())
})
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return
  const antwoord = async () => {
    try {
      const r = await fetch(e.request)
      if (r.ok) {
        const kopie = r.clone()
        e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, kopie)))
      }
      return r
    } catch {
      return (await caches.match(e.request, { ignoreSearch: true, ignoreVary: true })) ?? Response.error()
    }
  }
  e.respondWith(antwoord())
})
