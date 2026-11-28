/* Académie B comme bois : fonctionnement hors ligne simple (réseau d'abord, copie locale en secours) */
const CACHE = "quiz-bcb-v2";
const CORE = ["./", "./index.html", "./manifest.webmanifest",
  "./quiz-site/css/style.css", "./quiz-site/css/ordinateur.css",
  "./quiz-site/js/data.js", "./quiz-site/js/app.js", "./quiz-site/js/admin.js", "./quiz-site/js/phase3.js",
  "./quiz-site/js/academie.js", "./quiz-site/js/duel.js", "./quiz-site/js/salle.js", "./quiz-site/js/anim.js",
  "./quiz-site/js/progres.js", "./quiz-site/js/reglages.js", "./quiz-site/js/layout.js",
  "./quiz-site/img/logo.png", "./quiz-site/img/hero.jpg", "./quiz-site/img/icon-192.png"];
self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => {}));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then(r => r || caches.match("./index.html")))
  );
});
