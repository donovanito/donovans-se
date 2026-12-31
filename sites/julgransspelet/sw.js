const version='hedvig-3'
const files=['./','index.html','game.js','style.css','tree.webp','snow.webp','glitter.svg','lobster.ttf','app.webmanifest','apple.png','small.png','icon.png',...Array.from({length:9},(_,i)=>i+'.webp')]
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files)).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('hedvig-')&&k!==version).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
self.onfetch=e=>e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request)))
