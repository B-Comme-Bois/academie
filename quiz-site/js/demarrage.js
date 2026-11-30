/* ---------- Démarrage : l’écran affiché pendant le chargement est redessiné une fois tous les modules en place ----------
   Sans cela, l’accueil ouvert au lancement n’a pas les derniers ajouts (Partager, bandeau Survie, version ordinateur…)
   tant qu’on n’a pas changé d’écran. Ce fichier doit rester le dernier chargé. */
(function(){
  const a = document.getElementById("app"); if (!a) return;
  const vt = typeof VT_DANS !== "undefined";
  try {
    if (vt) VT_DANS = true;
    if (document.getElementById("actionJour")) academie();
    else if (a.querySelector(":scope > .ouv")) { if (ME || typeof accueil !== "function") window.home(); else accueil(); }
    else if (a.querySelector(".acct")) window.home();
  } catch(e) {} finally { if (vt) VT_DANS = false; }
  // L’app est complète : on lève l’écran d’attente posé par index.html
  document.documentElement.classList.remove("charge");
})();

/* Si une mise à jour du site finit d’arriver après l’affichage, on recharge une seule fois, et seulement
   quand cela ne dérange pas (accueil ou ouverture, pas en pleine partie). Sinon elle sera là au prochain lancement. */
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.addEventListener("message", e => {
    if (!e.data || e.data.type !== "maj-site") return;
    let dernier = 0; try { dernier = +sessionStorage.getItem("bcb-maj") || 0; } catch(err) {}
    const a = document.getElementById("app");
    const tranquille = a && (document.getElementById("actionJour") || a.querySelector(":scope > .ouv")) && !document.getElementById("sheet");
    if (tranquille && Date.now() - dernier > 5 * 60 * 1000) {
      try { sessionStorage.setItem("bcb-maj", String(Date.now())); } catch(err) {}
      location.reload();
    }
  });
}
