/* App notifications service worker — Vision / ASI / Anthony / FreeChat (same file each app) */
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data && e.data.text() }; }
  const title = d.title || 'Notification';
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || '', icon: d.icon || '/icons/icon-512.png', badge: d.badge || '/icons/icon-512.png',
    tag: d.tag || 'app-notify', renotify: true, data: { url: d.url || '/' },
    actions: [{ action: 'open', title: 'Open' }, { action: 'dismiss', title: 'Dismiss' }]
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  if (e.action === 'dismiss') return;
  let url = (e.notification.data && e.notification.data.url) || '/';
  try { const u = new URL(url, self.location.origin); url = u.origin === self.location.origin ? u.pathname + u.search + u.hash : '/'; } catch (_) { url = '/'; }
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) { if ('focus' in c) { c.navigate && c.navigate(url); return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
self.addEventListener('message', e => {
  if (e.data && e.data.type === 'app-notify-test') {
    self.registration.showNotification(e.data.title || 'Test notification', {
      body: e.data.body || 'Notifications are working.', icon: '/icons/icon-512.png',
      tag: 'app-notify-test', renotify: true, data: { url: e.data.url || '/' }
    });
  }
});
