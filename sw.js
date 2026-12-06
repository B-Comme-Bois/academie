/* Académie B comme bois : fonctionnement hors ligne complet.
   - À l’installation, tout le site est mis en mémoire : la page, ses styles, tous ses modules et toutes les images
     qu’ils citent (la liste se construit seule à partir de index.html, rien à tenir à jour à la main).
   - Fichiers du site : réseau d’abord (pour avoir les mises à jour), copie en mémoire si le réseau manque ou traîne.
   - Bibliothèque Supabase et polices : copie en mémoire d’abord (elles ne changent pas).
   - La base de données (Supabase) n’est jamais mise en cache : les envois hors ligne sont gérés par horsligne.js. */
const CACHE = "academie-bcb-v5";
const EXTERNES = /^https:\/\/(cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;

async function listeDuSite(){
  const base = new URL("./", self.location).href;
  const page = await (await fetch("./index.html", {cache: "no-store"})).text();
  const locaux = new Set(["./", "./index.html", "./manifest.webmanifest"]);
  const externes = new Set();
  for (const [, u] of page.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (/^https?:/.test(u)) { if (EXTERNES.test(u)) externes.add(u); }
    else if (!u.startsWith("#") && !u.startsWith("data:")) locaux.add("./" + u.replace(/^\.\//, ""));
  }
  // Les images citées dans la page et dans les modules (photos produits, Bosco, logos des négoces…)
  const modules = [...locaux].filter(u => u.endsWith(".js"));
  const textes = [page];
  await Promise.all(modules.map(async m => { try { textes.push(await (await fetch(m, {cache: "no-store"})).text()); } catch(e) {} }));
  for (const t of textes) for (const [u] of t.matchAll(/quiz-site\/img\/[\w.-]+\.(?:png|jpe?g|webp|svg)/g)) locaux.add("./" + u);
  return {locaux: [...locaux].map(u => new URL(u, base).href), externes: [...externes]};
}

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    try {
      const {locaux, externes} = await listeDuSite();
      await Promise.all(locaux.map(u => c.add(new Request(u, {cache: "reload"})).catch(() => {})));
      await Promise.all(externes.map(u => c.add(new Request(u, {mode: "cors"})).catch(() => {})));
    } catch(e) {}
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});

/* Réseau d’abord, mais pas plus de 4 secondes : au-delà, la copie en mémoire prend le relais.
   Le navigateur doit revérifier chaque fichier auprès du site (« no-cache ») : sans cela, il peut resservir pendant
   un moment ses propres copies, et l’app reste sur une ancienne version. */
function reseauDAbord(req){
  return new Promise(resolve => {
    let fini = false;
    const secours = () => caches.match(req, {ignoreSearch: true}).then(r => r || caches.match(new URL("./index.html", self.location).href));
    const minuteur = setTimeout(() => { secours().then(r => { if (r && !fini) { fini = true; resolve(r); } }); }, 4000);
    fetch(req, {cache: "no-cache"}).then(res => {
      if (res.ok) { const copie = res.clone(); caches.open(CACHE).then(c => c.put(req, copie)); }
      if (!fini) { fini = true; clearTimeout(minuteur); resolve(res); }
    }).catch(() => { clearTimeout(minuteur); secours().then(r => { if (!fini) { fini = true; resolve(r || Response.error()); } }); });
  });
}
function memoireDAbord(req){
  return caches.match(req).then(r => r || fetch(req).then(res => {
    if (res.ok) { const copie = res.clone(); caches.open(CACHE).then(c => c.put(req, copie)); }
    return res;
  }));
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) e.respondWith(reseauDAbord(req));
  else if (EXTERNES.test(req.url)) e.respondWith(memoireDAbord(req));
});

/* Notifications push : affichage, et ouverture de l’académie quand on touche la notification */
self.addEventListener("push", e => {
  let m = {};
  try { m = e.data ? e.data.json() : {}; } catch(err) { m = {titre: "L’académie B comme bois", corps: e.data ? e.data.text() : ""}; }
  e.waitUntil(self.registration.showNotification(m.titre || "L’académie B comme bois", {
    body: m.corps || "", tag: m.tag || "academie", renotify: true,
    icon: new URL("./quiz-site/img/icon-192.png", self.location).href,
    badge: new URL("./quiz-site/img/icon-192.png", self.location).href,
    data: {url: new URL(m.url || "./", self.location).href}
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const base = new URL("./", self.location).href;
  const cible = (e.notification.data && e.notification.data.url) || base;
  e.waitUntil(self.clients.matchAll({type: "window", includeUncontrolled: true}).then(fen => {
    for (const f of fen) if (f.url.startsWith(base) && "focus" in f) return f.focus();
    return self.clients.openWindow(cible);
  }));
});
