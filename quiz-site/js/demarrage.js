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
})();
