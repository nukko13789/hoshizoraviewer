// 本体とデータをすべて保存し、保存したものを先に返す。版とファイルの一覧はビルド時に入る
const VERSION = '8b67acd9', CACHE = 'hoshizora-' + VERSION, FILES = ["./assets/areas-BKjvC0LJ.js","./assets/index-BllLX-EN.css","./assets/index-BsgjEAn8.js","./data/milkyway.png","./data/sky.json","./data/stars.bin","./icons/icon-180.png","./icons/icon-192.png","./icons/icon-512.png","./icons/maskable-512.png","./","./licenses.txt","./manifest.webmanifest"];
const url = (f) => new URL(f, self.registration.scope).href;
self.addEventListener('install', (e) => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  // どれか1つでも失敗したら、この版は使わない（中途半端な状態で圏外に出ないため）
  await Promise.all(FILES.map(async (f) => { const r = await fetch(url(f), { cache: 'reload' }); if (!r.ok) throw new Error(f); await c.put(url(f), r); }));
})()));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('hoshizora-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message', (e) => {
  if (e.data === 'activate') self.skipWaiting();
  if (e.data === 'status') e.waitUntil((async () => {
    const c = await caches.open(CACHE), hit = await Promise.all(FILES.map((f) => c.match(url(f))));
    e.ports[0].postMessage({ version: VERSION, total: FILES.length, cached: hit.filter(Boolean).length });
  })());
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const key = e.request.mode === 'navigate' && !/\.\w+$/.test(u.pathname) ? url('./') : u.origin + u.pathname;
    return (await c.match(key)) ?? fetch(e.request);
  })());
});
