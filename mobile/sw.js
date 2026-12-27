const C='vision-mobile-v3';const SHELL=['/mobile/','/mobile/index.html','/mobile/manifest.webmanifest','/mobile/icon-192.png','/mobile/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
 if(u.pathname.includes('/api/'))return; // live data never cached
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));});
