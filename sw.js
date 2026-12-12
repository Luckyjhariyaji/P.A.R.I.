let bgTimerId = null;

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'CANCEL_TIMER') {
    if (bgTimerId) { clearTimeout(bgTimerId); bgTimerId = null; }
    return;
  }
  if (data.type === 'SCHEDULE_TIMER' && data.seconds > 0) {
    if (bgTimerId) clearTimeout(bgTimerId);
    const delayMs = data.seconds * 1000;
    const waitPromise = new Promise((resolve) => {
      bgTimerId = setTimeout(() => {
        bgTimerId = null;
        self.registration.showNotification(data.title || 'P.A.R.I. Timer', {
          body: data.body || 'Time is up!',
          icon: 'icon-192.png',
          vibrate: [250, 100, 250],
          tag: 'pari-timer'
        }).finally(resolve);
      }, delayMs);
    });
    if (event.waitUntil) event.waitUntil(waitPromise);
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      if (clients.length > 0) {
        return clients[0].focus();
      }
      return self.clients.openWindow('./');
    })
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (!event.request.url.startsWith(self.location.origin)) return;
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
