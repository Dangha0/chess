// 저장해 둔 화면을 바로 열고, 새 버전은 뒤에서 받아 다음에 열 때 바뀐다
const C = 'chehwa-1', F = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(F))); });
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || /(sw\.js|(engine|stats)-\d\.bin)$/.test(u.pathname)) return; // 체스닷컴과 리체스는 건드리지 않는다
  const nav = e.request.mode === 'navigate', key = nav ? './' : e.request;
  // 엔진이 코어를 여러 개 쓰려면 화면에 이 머리글이 있어야 한다
  const iso = r => { if (!nav || !r.ok) return r; const h = new Headers(r.headers); h.set('Cross-Origin-Opener-Policy', 'same-origin'); h.set('Cross-Origin-Embedder-Policy', 'require-corp'); return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h }); };
  e.respondWith(caches.open(C).then(async c => { const old = await c.match(key), net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(key, r.clone()); return r; }); if (old) { e.waitUntil(net.catch(() => {})); return iso(old); } return iso(await net); }));
});
// 복습 알림
addEventListener('push', e => { let d = {}; try { d = e.data.json(); } catch {} e.waitUntil(registration.showNotification(d.title || '체화노트', { body: d.body || '오늘 복습할 것이 있어요.', icon: 'icon-192.png', tag: d.go || 'rev', renotify: true, data: d.go || 'rev' })); });
addEventListener('notificationclick', e => { const go = e.notification.data || 'rev'; e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => { const w = l[0]; if (w) { w.postMessage(go); return w.focus(); } return clients.openWindow('./#' + go); })); });
