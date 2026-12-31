const version = "horsegame-v1";
const files = [
  "./",
  "index.html",
  "game.js",
  "style.css",
  "stable.webp",
  "manifest.webmanifest",
  "apple-touch-icon.png",
  "icon.png",
  "icon192.png",
  "nunito-latin-800-normal.woff2",
  "lilita-one-latin-400-normal.woff2",
  ...Array.from({ length: 9 }, (_, i) => "i" + i + ".webp"),
  ...Array.from({ length: 4 }, (_, i) => "horse" + i + ".webp"),
];
self.oninstall = (e) =>
  e.waitUntil(
    caches
      .open(version)
      .then((c) => c.addAll(files))
      .then(() => self.skipWaiting()),
  );
self.onactivate = (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("horsegame-") && k !== version)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
self.onfetch = (e) =>
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
