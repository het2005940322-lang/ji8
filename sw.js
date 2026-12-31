// 把記8 的畫面存在手機上：打開不用等網路，沒網路也打得開。帳目不經過這裡。
const CACHE = 'ji8', PAGE = './';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll([PAGE, 'apple-touch-icon.png', 'favicon.png'].map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  if (e.request.mode === 'navigate' && /\/(index\.html)?$/.test(new URL(e.request.url).pathname)) e.respondWith(page(e));
});

/** 先給手機上存的那一份，背後再看有沒有新版；有的話存起來，通知畫面下次換上。 */
async function page(e) {
  const cache = await caches.open(CACHE), hit = await cache.match(PAGE), before = hit && hit.clone();
  const update = fetch(PAGE, { cache: 'no-cache' }).then(async (fresh) => {
    if (!fresh.ok) return fresh;
    const copy = fresh.clone(), text = await fresh.clone().text();
    await cache.put(PAGE, copy);
    if (before && await before.text() !== text) (await self.clients.matchAll({ includeUncontrolled: true })).forEach((c) => c.postMessage('new'));
    return fresh;
  });
  if (!hit) return update;
  e.waitUntil(update.catch(() => {}));
  return hit;
}
