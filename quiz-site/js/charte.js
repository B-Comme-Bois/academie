/* ---------- Redesign R1 : couleurs officielles des univers et accueil chaleureux ---------- */
(function(){
  const C = {"agencement":"#C77660","sols-murs":"#E5AB85","bardage":"#93AE8F","terrasse":"#C3CCB2","menuiserie":"#F1BF68",
    "bois-massif":"#E0A084","structure":"#BB795F","isolation":"#5F9595","libre-service":"#A8C4BF"};
  FAMILLES.forEach(f => { if (C[f.id]) f.c = C[f.id]; });
})();
const _acadCh = academie;
academie = function(){
  _acadCh();
  const h = $app.querySelector(".topbar h2");
  if (h) { h.classList.add("hand"); h.textContent = S.name ? `Salut ${S.name} !` : "Bienvenue !"; }
};
if (document.querySelector(".fams")) academie();
