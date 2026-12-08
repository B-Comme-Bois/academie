/* ---------- Transitions entre les écrans (View Transitions du navigateur, aucun service externe) ----------
   Glissement vers la gauche quand on avance, vers la droite quand on revient, fondu entre deux questions,
   « pop » sur les écrans de fin. Les éléments présents sur les deux écrans voyagent de l’un à l’autre.
   Sans effet sur les navigateurs qui ne savent pas faire, ni si le téléphone demande de réduire les animations. */
(function(){
  const st = document.createElement("style");
  st.textContent = `
  ::view-transition-old(root),::view-transition-new(root){animation-duration:.28s;animation-timing-function:cubic-bezier(.2,.8,.2,1)}
  html[data-vt="avant"]::view-transition-old(root){animation-name:vtSortGauche}
  html[data-vt="avant"]::view-transition-new(root){animation-name:vtEntreDroite}
  html[data-vt="retour"]::view-transition-old(root){animation-name:vtSortDroite}
  html[data-vt="retour"]::view-transition-new(root){animation-name:vtEntreGauche}
  html[data-vt="fondu"]::view-transition-old(root){animation:vtFonduSort .18s ease both}
  html[data-vt="fondu"]::view-transition-new(root){animation:vtFonduEntre .22s ease both}
  html[data-vt="pop"]::view-transition-old(root){animation:vtFonduSort .2s ease both}
  html[data-vt="pop"]::view-transition-new(root){animation:vtPop .38s cubic-bezier(.2,1.3,.4,1) both}
  ::view-transition-group(*){animation-duration:.34s;animation-timing-function:cubic-bezier(.2,.8,.2,1)}
  @keyframes vtSortGauche{to{opacity:0;transform:translateX(-36px)}}
  @keyframes vtEntreDroite{from{opacity:0;transform:translateX(36px)}}
  @keyframes vtSortDroite{to{opacity:0;transform:translateX(36px)}}
  @keyframes vtEntreGauche{from{opacity:0;transform:translateX(-36px)}}
  @keyframes vtFonduSort{to{opacity:0}}
  @keyframes vtFonduEntre{from{opacity:0}}
  @keyframes vtPop{from{opacity:0;transform:scale(.94)}}
  @media (prefers-reduced-motion:reduce){::view-transition-group(*),::view-transition-old(*),::view-transition-new(*){animation:none!important}}`;
  document.head.appendChild(st);
})();

/* Profondeur de chaque écran : plus profond = on avance, moins profond = on revient */
const VT_PROF = {home: 0, academie: 1, mesFormations: 2, map: 2, fiches: 2, leaderboard: 2, profile: 2, reglages: 2, ensemble: 2, survieEntree: 2,
  certificate: 3, start: 3, question: 3, survieLancer: 3, survieQuestion: 3, end: 4, survieFin: 4};
const VT_EFFET = {question: "fondu", survieQuestion: "fondu", end: "pop", survieFin: "pop"};

/* Les éléments qui voyagent : un même nom sur l’écran de départ et sur l’écran d’arrivée */
const VT_NOMS = [
  ["vt-survie", el => el.querySelector("#survieGo") || el.querySelector(".sv-hero")],
  ["vt-fam", el => el.querySelector("#famAgencement") || el.querySelector("#mfRep") || (el.querySelector(".ch-chemin") ? el.querySelector(".ch-banniere") : null)],
  ["vt-titre-fam", el => el.querySelector("#famAgencement .tx b") || el.querySelector("#mfRep .lab") || (el.querySelector(".ch-chemin") ? el.querySelector(".topbar h2") : null)],
  ["vt-logo", el => el.querySelector(".ac-tete .lg") || el.querySelector(".ouv-hero .lg") || el.querySelector(".home-top .logo")],
  ["vt-bosco", el => el.querySelector(".ouv-hero .bosco") || el.querySelector(".cx-titre img") || el.querySelector(".sv-hero img")],
  ["vt-hud", el => el.querySelector(".hud")],
  ["vt-seg", el => el.querySelector(".seg")],
  ["vt-sv-tete", el => el.querySelector(".sv-tete")],
  ["vt-sv-compteur", el => el.querySelector(".sv-compteur")],
  ["vt-sv-chrono", el => el.querySelector(".sv-chrono")],
  ["vt-reperes", el => el.querySelector(".reperes")]
];
function vtNommer(){
  const app = document.getElementById("app"); if (!app) return;
  app.querySelectorAll("[data-vt-nom]").forEach(e => { e.style.viewTransitionName = ""; e.removeAttribute("data-vt-nom"); });
  VT_NOMS.forEach(([nom, trouver]) => {
    const e = trouver(app);
    if (e && e.getClientRects().length) { e.style.viewTransitionName = nom; e.setAttribute("data-vt-nom", "1"); }
  });
}

let VT_DANS = false, VT_PROF_ACTUELLE = 0;
const vtPossible = () => !!document.startViewTransition && !navigator.webdriver
  && !matchMedia("(prefers-reduced-motion: reduce)").matches && !(S.reg && S.reg.anim === "off");

Object.keys(VT_PROF).forEach(nom => {
  const orig = window[nom]; if (typeof orig !== "function") return;
  const avecTransition = function(...args){
    if (VT_DANS || !vtPossible() || document.getElementById("sheet")) { VT_PROF_ACTUELLE = VT_PROF[nom]; return orig.apply(this, args); }
    const prof = VT_PROF[nom];
    document.documentElement.dataset.vt = VT_EFFET[nom] || (prof >= VT_PROF_ACTUELLE ? "avant" : "retour");
    VT_PROF_ACTUELLE = prof;
    vtNommer();
    let res;
    try {
      const t = document.startViewTransition(() => {
        VT_DANS = true;
        try { res = orig.apply(this, args); } finally { VT_DANS = false; }
        vtNommer();
      });
      t.finished.finally(() => { delete document.documentElement.dataset.vt; });
    } catch(e) { VT_DANS = false; res = orig.apply(this, args); }
    return res;
  };
  window[nom] = avecTransition;
});
