/* ---------- Étape 1 : effets visuels propres ---------- */
(function(){
  const st = document.createElement("style");
  st.textContent = `
  .bj-wrap{align-items:flex-start!important;padding-top:calc(66px + env(safe-area-inset-top,0px))}
  .bj-plank{zoom:.6;animation:bjPlank .25s ease-out both,bjOut .3s 1.05s ease-in forwards!important}
  .bj-wrap .bj-smoke{top:calc(60px + env(safe-area-inset-top,0px))!important;animation-duration:1s!important}
  .fb-links{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center;margin:4px 0 2px}
  .fb-links .linkbtn{margin:0!important}`;
  document.head.appendChild(st);
})();

/* Le gardien : à chaque changement d’écran, toute animation en cours disparaît */
const effacerAnimations = () => { ["bjFx", "bjMini"].forEach(id => { const e = document.getElementById(id); if (e) e.remove(); }); };
new MutationObserver(muts => { if (muts.some(m => m.removedNodes.length)) effacerAnimations(); })
  .observe($app, {childList: true});

/* Les célébrations différées ne s’affichent que sur l’écran de résultat ; jamais « +0 pts » */
const _bjFx = bienJoue;
bienJoue = function(gain, mot, sous){
  const differee = mot === "Bravo" || mot === "Boss" || (sous && / jours?$/.test(sous));
  if (differee && !$app.querySelector(".end")) return;
  if (sous) sous = sous.replace(/\s*·\s*\+0 pts/, "");
  return _bjFx(gain, mot, sous);
};

/* Après une réponse : un seul style de bouton, liens alignés */
const _aFx = window.answer;
window.answer = function(k){
  _aFx(k);
  const nx = document.getElementById("next"); if (nx) nx.className = "btn btn-main";
  const f = document.getElementById("fiche"), r = document.getElementById("report");
  if (f && r && !f.parentElement.classList.contains("fb-links")) {
    const row = document.createElement("div"); row.className = "fb-links";
    f.before(row); row.append(f, r); r.style.marginLeft = "";
  }
};
