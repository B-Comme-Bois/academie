/* ---------- Sécurité : ne jamais afficher telle quelle une donnée venue d’un autre joueur ---------- */
const entier = (v, min, max) => { const n = parseInt(v, 10); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min; };

/* Duel : la progression envoyée par l’adversaire est ramenée à des nombres sûrs avant affichage */
if (typeof paintLive === "function") {
  const _plS = paintLive;
  paintLive = function(){
    if (typeof DUEL !== "undefined" && DUEL && DUEL.opp) {
      const o = DUEL.opp;
      DUEL.opp = {i: entier(o.i, 0, 10), score: entier(o.score, 0, 5000), fini: o.fini === true};
    }
    return _plS();
  };
}

/* Rang dans l’agence : l’agence est neutralisée avant affichage */
if (typeof chargerRang === "function") {
  const _crS = chargerRang;
  chargerRang = async function(){
    await _crS();
    if (RANG && RANG.txt) {
      RANG.txt = RANG.txt.replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
      const b = document.getElementById("repRang"); if (b) b.textContent = "🏅 " + RANG.txt.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
    }
  };
}
