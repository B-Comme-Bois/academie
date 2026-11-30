/* Académie B comme bois : fonctionnement hors ligne complet.
   - À l’installation, tout le site est mis en mémoire : la page, ses styles, tous ses modules et toutes les images
     qu’ils citent (la liste se construit seule à partir de index.html, rien à tenir à jour à la main).
   - Fichiers du site : copie en mémoire d’abord (affichage immédiat). À chaque lancement, tous les fichiers sont
     vérifiés en parallèle auprès du réseau, 1,5 seconde au plus, pour afficher tout de suite la dernière version.
     Si la vérification dépasse ce délai, elle se termine en arrière-plan et la page est prévenue.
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

/* Vérifie auprès du réseau tous les fichiers du site gardés en mémoire, en parallèle. Renvoie le nombre de fichiers mis à jour. */
let verifEnCours = null, derniereVerif = 0;
const signature = r => r ? (r.headers.get("etag") || r.headers.get("last-modified") || "") : "";
function rafraichirTout(){
  if (verifEnCours) return verifEnCours;
  if (Date.now() - derniereVerif < 20000) return Promise.resolve(0);
  verifEnCours = (async () => {
    let changes = 0;
    try {
      const c = await caches.open(CACHE);
      const cles = (await c.keys()).filter(r => new URL(r.url).origin === self.location.origin);
      await Promise.all(cles.map(async r => {
        try {
          const ancien = await c.match(r);
          const neuf = await fetch(r.url, {cache: "no-cache"});
          if (!neuf.ok) return;
          const a = signature(ancien), n = signature(neuf);
          if (!a || !n || a !== n) { await c.put(r, neuf.clone()); if (ancien) changes++; }
        } catch(e) {}
      }));
      derniereVerif = Date.now();
    } catch(e) {}
    return changes;
  })();
  verifEnCours.finally(() => { verifEnCours = null; });
  return verifEnCours;
}
async function prevenirLesPages(){
  const fen = await self.clients.matchAll({type: "window"});
  fen.forEach(f => f.postMessage({type: "maj-site"}));
}

/* La page elle-même : réseau d’abord (2,5 s au plus), en laissant à la vérification des fichiers 1,5 s pour finir */
async function servirLaPage(req){
  const debut = Date.now();
  const verif = rafraichirTout();
  let res = null;
  try {
    res = await Promise.race([fetch(req), new Promise((_, rej) => setTimeout(() => rej(new Error("lent")), 2500))]);
    if (res && res.ok) { const copie = res.clone(); caches.open(CACHE).then(c => c.put(req, copie)); }
  } catch(e) { res = null; }
  if (!res || !res.ok) res = (await caches.match(req, {ignoreSearch: true})) || (await caches.match(new URL("./index.html", self.location).href)) || res;
  let finie = false;
  await Promise.race([verif.then(() => { finie = true; }), new Promise(r => setTimeout(r, Math.max(0, 1500 - (Date.now() - debut))))]);
  if (!finie) verif.then(n => { if (n) prevenirLesPages(); });
  return res || Response.error();
}
/* Les autres fichiers du site : la copie en mémoire d’abord, le réseau seulement s’il n’y en a pas */
function memoireDAbord(req, souple){
  return caches.match(req, souple ? {ignoreSearch: true} : undefined).then(r => r || fetch(req).then(res => {
    if (res.ok) { const copie = res.clone(); caches.open(CACHE).then(c => c.put(req, copie)); }
    return res;
  }));
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    if (req.mode === "navigate" || url.pathname.endsWith("/index.html")) e.respondWith(servirLaPage(req));
    else e.respondWith(memoireDAbord(req, true));
  }
  else if (EXTERNES.test(req.url)) e.respondWith(memoireDAbord(req, false));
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
