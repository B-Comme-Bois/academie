/* ---------- Toujours la dernière version ----------
   Une app laissée ouverte (ou installée sur l’écran d’accueil) n’est jamais rechargée par le téléphone : elle peut
   rester des jours sur une ancienne version. Ici, quand l’app revient au premier plan, on compare l’empreinte des
   fichiers du site avec celle relevée au lancement ; si elle a changé, l’app se recharge toute seule, mais seulement
   depuis un écran calme (ouverture ou accueil), jamais au milieu d’une partie. Sans réseau, rien ne se passe. */
const VERSION = {base: null, vu: 0, enAttente: false, recharger: () => location.reload()};

async function versionEmpreinte(){
  const urls = ["index.html", ...[...document.querySelectorAll("script[src], link[rel=stylesheet][href]")]
    .map(e => e.getAttribute("src") || e.getAttribute("href")).filter(u => u && !/^https?:/.test(u))];
  const marques = await Promise.all(urls.map(async u => {
    const r = await fetch(u, {method: "HEAD", cache: "no-store"});
    if (!r.ok) throw new Error("indisponible");
    return r.headers.get("etag") || r.headers.get("last-modified") || r.headers.get("content-length") || "";
  }));
  return marques.join("|");
}
function versionEcranCalme(){
  return !document.getElementById("sheet") && !!(document.getElementById("actionJour") || document.querySelector("#app > .ouv"));
}
async function versionVerifier(force){
  if (!navigator.onLine) return;
  if (VERSION.enAttente) { if (versionEcranCalme()) VERSION.recharger(); return; }
  if (!force && Date.now() - VERSION.vu < 10 * 60 * 1000) return;
  VERSION.vu = Date.now();
  let e; try { e = await versionEmpreinte(); } catch(err) { return; }
  if (VERSION.base === null) { VERSION.base = e; return; }
  if (e !== VERSION.base) {
    VERSION.enAttente = true;
    // Le service worker est mis à jour d’abord, pour que le rechargement serve bien les nouveaux fichiers
    try { const r = await navigator.serviceWorker.getRegistration(); if (r) await r.update(); } catch(err) {}
    if (versionEcranCalme()) VERSION.recharger();
  }
}
window.addEventListener("load", () => setTimeout(() => versionVerifier(true), 8000));
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") versionVerifier(false); });
window.addEventListener("pageshow", e => { if (e.persisted) versionVerifier(true); });
setInterval(() => { if (document.visibilityState === "visible") versionVerifier(false); }, 15 * 60 * 1000);
