// 저장해 둔 화면을 바로 열고, 새 버전은 뒤에서 받아 다음에 열 때 바뀐다
const C = 'chehwa-1', F = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(F))); });
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return; // 체스닷컴과 리체스는 건드리지 않는다
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(C).then(async c => { const old = await c.match(key), net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(key, r.clone()); return r; }); if (old) { e.waitUntil(net.catch(() => {})); return old; } return net; }));
});
