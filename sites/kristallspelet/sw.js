const cache = "kristall-v1";
self.oninstall = (e) =>
  e.waitUntil(
    caches
      .open(cache)
      .then((c) =>
        c.addAll([
          "./",
          "index.html",
          "game.js",
          "art.js",
          "jersey.ttf",
          "manifest.webmanifest",
          "apple.png",
          "icon.png",
          "small.png",
        ]),
      ),
  );
self.onactivate = (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("kristall-") && k !== cache)
            .map((k) => caches.delete(k)),
        ),
      ),
  );
self.onfetch = (e) =>
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
