const CACHE='redcowork-smart-ia-v1';
const ASSETS=['./','./index.html','./demo.html','./styles.css','./app.js','./manifest.webmanifest','./assets/logo.svg','./assets/hero-workspace.svg'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',event=>event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request))));
