/* ---------- Sur ordinateur, le menu reste à gauche (maquette validée le 8 décembre 2026) ----------
   Classement, Fiches, Trophées et À plusieurs s’affichent dans le cadre de l’accueil : en-tête et menu à gauche
   (onglet ouvert surligné), la page sur le reste de la largeur, sans flèche retour.
   Sur téléphone et tablette, rien ne change. Les parties (questions, fin de niveau, Survie, duel, salle) restent en plein écran. */
(function(){
  const st = document.createElement("style");
  st.textContent = `@media (min-width:1100px){
    .bureau-grille.mb-page{grid-template-columns:220px minmax(0,1fr)}
    html body .app.ecran-accueil:has(.mb-page){max-width:1280px !important}
    .mb-page .bureau-centre:has(#lbBody){max-width:880px}
    .mb-page .bureau-centre > .topbar{margin-top:0}
    .mb-page .bureau-centre > .topbar #back{display:none}
    .bureau-gauche .nav3 button.mb-on{background:var(--poussin,#FED99B);color:#1D1D1B}
  }`;
  document.head.appendChild(st);
})();

const MB_ECRANS = {leaderboard: "nLb", fiches: "nFi", profile: "nTr", ensemble: "nEns"};
let MB_DANS = false;
/* Le cadre seulement pour un joueur connecté et admis, et pas pour les fiches ouvertes avant la connexion */
const mbCadre = (nom, args) => ECRAN_LARGE.matches && !MB_DANS && !!ME
  && !(typeof ACCES !== "undefined" && ACCES.attente) && !(nom === "fiches" && args[0] === "home");

function mbEncadrer(nom){
  // La page vient d’être dessinée : on la met de côté, on dessine le cadre de l’accueil, puis on l’y replace
  const page = document.createDocumentFragment(); [...$app.children].forEach(e => page.appendChild(e));
  const garde = {onLB, CUR, inMod: ACAD.inMod, mod: ACAD.mod, prof: typeof VT_PROF_ACTUELLE !== "undefined" ? VT_PROF_ACTUELLE : null};
  const remplir = remplirClassementAgence; remplirClassementAgence = () => {};   // la colonne de droite n’est pas affichée
  try { academie(); } finally { remplirClassementAgence = remplir; }
  onLB = garde.onLB; CUR = garde.CUR; ACAD.inMod = garde.inMod; ACAD.mod = garde.mod;
  if (garde.prof !== null) VT_PROF_ACTUELLE = garde.prof;
  const grille = $app.querySelector(".bureau-grille"), centre = $app.querySelector(".bureau-centre");
  if (!grille || !centre) { $app.innerHTML = ""; $app.appendChild(page); return; }   // pas de cadre possible : la page telle quelle
  grille.classList.add("mb-page");
  const droite = $app.querySelector(".bureau-droite"); if (droite) droite.remove();
  centre.innerHTML = ""; centre.appendChild(page);
  if (typeof mfMenu === "function") mfMenu(false);
  const acc = $app.querySelector(".bureau-gauche .nav-accueil");
  if (acc) { acc.removeAttribute("aria-current"); acc.classList.add("mf-off"); acc.onclick = () => academie(); }
  const b = document.getElementById(MB_ECRANS[nom]);
  if (b) { b.classList.add("mb-on"); b.setAttribute("aria-current", "page"); }
}

Object.keys(MB_ECRANS).forEach(nom => {
  const orig = window[nom]; if (typeof orig !== "function") return;
  window[nom] = function(...args){
    const cadre = mbCadre(nom, args);
    const r = orig.apply(this, args);
    if (cadre && $app.querySelector(":scope > .topbar")) {
      MB_DANS = true;
      try { mbEncadrer(nom); } finally { MB_DANS = false; }
    }
    return r;
  };
});
