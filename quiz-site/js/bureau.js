/* ---------- Version ordinateur (maquette validée) et variantes « B comme… » ----------
   Sur grand écran (1100 px et plus) : ouverture sur 2 colonnes, accueil sur 3 colonnes (menu, contenu, agence),
   question sur 2 colonnes (énoncé à gauche, réponses à droite), fin de niveau sur 2 colonnes (Bosco à gauche).
   Sur téléphone et tablette, rien ne change. */
const ECRAN_LARGE = window.matchMedia("(min-width: 1100px)");

(function(){
  const st = document.createElement("style");
  st.textContent = `
  @media (min-width:1100px){
    html body .app.ecran-accueil{max-width:1280px;padding:24px 40px 48px}
    html body .app.ecran-question{max-width:1120px}
    html body .app.ecran-fin,html body .app.ecran-ouverture{max-width:1200px}

    /* Accueil : en-tête avec les repères à droite, puis 3 colonnes */
    .ecran-accueil > .topbar{gap:12px;margin-bottom:20px}
    .ecran-accueil > .topbar .ac-tete{flex:1}
    .ecran-accueil > .topbar .reperes{margin:0;flex-wrap:nowrap}
    .bureau-grille{display:grid;grid-template-columns:220px minmax(0,1fr) 340px;gap:24px;align-items:start}
    .bureau-gauche{display:flex;flex-direction:column;gap:8px;position:sticky;top:20px}
    .bureau-gauche .nav3{display:flex;flex-direction:column;gap:8px;max-width:none;margin:0}
    .bureau-gauche .nav3 button{flex-direction:row;justify-content:flex-start;align-items:center;gap:10px;padding:12px 14px;min-height:0;width:100%;text-align:left;font-size:15px}
    .bureau-gauche .nav3 button span:first-child{font-size:18px}
    .bureau-gauche .nav-accueil{display:flex;align-items:center;gap:10px;border:0;border-radius:14px;padding:12px 14px;width:100%;background:var(--poussin,#FED99B);color:var(--text);font:700 15px Jost,system-ui,sans-serif;text-align:left;cursor:default}
    .bureau-gauche .nav-accueil span{font-size:18px}
    .bureau-gauche .avenir-h{margin:18px 0 6px}
    .bureau-gauche .avenir{display:flex;flex-direction:column;align-items:stretch;gap:6px}
    .bureau-gauche .avenir .av{justify-content:flex-start}
    .bureau-centre > *{margin-left:0;margin-right:0}
    html body .bureau-centre .fams{display:grid !important;grid-template-columns:1fr 1fr !important;gap:16px;align-items:stretch}
    html body .bureau-centre .fams > *{margin:0 !important;height:100%}
    .bureau-droite{display:flex;flex-direction:column;gap:16px}
    .carte-bureau{background:var(--surface);border-radius:22px;padding:18px}
    .carte-bureau h3{margin:0 0 12px;font-size:17px}
    .carte-bureau .ligne-cl{display:flex;align-items:center;gap:10px;padding:5px 6px;margin:0 -6px;font-size:15px;border-radius:10px}
    .carte-bureau .ligne-cl.moi{background:var(--poussin,#FED99B);font-weight:700}
    .carte-bureau .ligne-cl .rg{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-weight:800;background:#E6DCD3;flex:none}
    .carte-bureau .ligne-cl:nth-child(2) .rg{background:#FDD400}
    .carte-bureau .ligne-cl .nm{flex:1}
    .carte-bureau .cases{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin:4px 0 10px}
    .carte-bureau .cases i{height:10px;border-radius:5px;background:#E6DCD3}
    .carte-bureau .cases i.ok{background:#C77660}
    .carte-bureau .lien{border:0;background:none;padding:0;font:700 14px Jost,system-ui,sans-serif;color:var(--text);text-decoration:underline;cursor:pointer}

    /* Question : énoncé à gauche, réponses à droite */
    .ecran-question{display:grid;grid-template-columns:420px minmax(0,1fr);column-gap:40px;align-content:start}
    .ecran-question > *{grid-column:1}
    .ecran-question > .hud,.ecran-question > .seg,.ecran-question > .progress,.ecran-question > .timer,.ecran-question > #fb{grid-column:1 / -1}
    .ecran-question > .answers{grid-column:2;grid-row:4 / span 6;align-self:start;margin-top:30px}
    .ecran-question > .prompt{font-size:28px;line-height:1.15}
    .ecran-question > .qimg{max-height:260px}

    /* Fin de niveau : Bosco à gauche, résultats à droite */
    .ecran-fin .end{display:grid;grid-template-columns:460px minmax(0,1fr);column-gap:48px;align-items:start;text-align:left}
    .ecran-fin .end > *{grid-column:2}
    .ecran-fin .end > .fin-bosco{grid-column:1;grid-row:1 / span 30;height:min(78vh,620px);margin:0;border-radius:32px;position:sticky;top:24px}
    .ecran-fin .end > .fin-bosco img{height:94%}
    .ecran-fin .end .stat,.ecran-fin .end .big-stars{justify-content:flex-start}
    .ecran-fin .end .stack{align-items:flex-start}
    .ecran-fin .end .stack .end-row{width:100%;align-self:stretch;gap:14px}
    .ecran-fin .end .stack .end-row .btn{min-height:56px;font-size:17px;padding:10px 18px;white-space:nowrap}

    /* Ouverture : le grand bandeau à gauche, les atouts et les boutons à droite (maquette « Ordinateur · Ouverture ») */
    html body .ecran-ouverture .ouv{display:grid;grid-template-columns:1.1fr 1fr;grid-template-rows:1fr auto auto auto 1fr;column-gap:56px;row-gap:14px;margin:0;padding:0;min-height:calc(100vh - 80px)}
    html body .ecran-ouverture .ouv-hero{grid-column:1;grid-row:1 / -1;align-self:center;height:min(720px, calc(100vh - 120px));min-height:560px;padding:40px;border-radius:32px;box-sizing:border-box}
    html body .ecran-ouverture .ouv-hero .lg{width:80px;height:80px}
    html body .ecran-ouverture .ouv-hero h1{font-size:58px;line-height:1;max-width:340px;margin:28px 0 0}
    html body .ecran-ouverture .ouv-hero p{font-size:38px;line-height:1.05;max-width:290px;margin:16px 0 0}
    html body .ecran-ouverture .ouv-hero .bosco{width:min(300px, 52%);right:-20px;bottom:-10px}
    html body .ecran-ouverture .ouv-titre-bureau{display:block;grid-column:2;grid-row:2;margin:0 0 4px;font-size:26px;line-height:1.2;font-weight:800}
    html body .ecran-ouverture .ouv-atouts{grid-column:2;grid-row:3;margin:0}
    html body .ecran-ouverture .ouv-bas{grid-column:2;grid-row:4;margin:0}
    html body .ecran-ouverture .ouv-logos{flex-direction:row;flex-wrap:nowrap;justify-content:center;align-items:flex-start;gap:22px;padding-top:10px}
    html body .ecran-ouverture .ouv-logos div{gap:22px}
    html body .ecran-ouverture .ouv-logos .bouney{height:26px}
    html body .ecran-ouverture .ouv-logos .beaumartin,html body .ecran-ouverture .ouv-logos .batibois{height:21px}
    html body .ecran-ouverture .ouv-logos .dockbois{height:34px;margin-top:-2px}
  }
  .ouv-titre-bureau{display:none}`;
  document.head.appendChild(st);
})();

/* Repère l’écran affiché pour appliquer la bonne mise en page */
function marquerEcran(){
  const a = $app; if (!a) return;
  a.classList.toggle("ecran-question", !!a.querySelector(":scope > .answers"));
  a.classList.toggle("ecran-fin", !!a.querySelector(":scope > .end .fin-bosco"));
  a.classList.toggle("ecran-ouverture", !!a.querySelector(":scope > .ouv"));
  if (!a.querySelector(".bureau-grille")) a.classList.remove("ecran-accueil");
  const ouv = a.querySelector(":scope > .ouv");
  if (ouv) {
    // Le titre de la colonne de droite (affiché seulement sur grand écran)
    const atouts = ouv.querySelector(".ouv-atouts");
    if (atouts && !ouv.querySelector(".ouv-titre-bureau")) atouts.insertAdjacentHTML("beforebegin", `<h2 class="ouv-titre-bureau">Deviens l’expert que tes clients viennent chercher</h2>`);
    // Espace insécable avant le point d’exclamation (le « ! » ne part plus seul à la ligne)
    const p = ouv.querySelector(".ouv-hero p");
    if (p && / !/.test(p.textContent)) p.textContent = p.textContent.replace(/ !/g, "\u00a0!");
  }
}
new MutationObserver(marquerEcran).observe(document.getElementById("app"), {childList: true});
marquerEcran();
window.addEventListener("load", marquerEcran);

/* Accueil sur 3 colonnes */
async function remplirClassementAgence(carte){
  try {
    let q = sb.from("joueurs").select("id,prenom,nom,total").order("total", {ascending: false}).limit(200);
    const parAgence = S.agence && S.agence !== "Autre";
    if (parAgence) q = q.eq("agence", S.agence);
    const {data} = await q; const l = data || []; if (!carte.isConnected) return;
    const i = ME ? l.findIndex(j => j.id === ME.id) : -1;
    const nomCourt = j => `${esc(j.prenom || "")} ${j.nom ? esc(j.nom.trim().charAt(0).toUpperCase()) + "." : ""}`.trim();
    const ligne = (j, r, moi) => `<div class="ligne-cl${moi ? " moi" : ""}"><span class="rg">${r}</span><span class="nm">${moi ? "Toi" : nomCourt(j)}</span><b>${fmt(j.total)}</b></div>`;
    let h = l.slice(0, 3).map((j, k) => ligne(j, k + 1, i === k)).join("");
    if (i >= 3) h += ligne(l[i], i + 1, true);
    carte.innerHTML = `<h3>${parAgence ? "Classement de " + esc(S.agence) : "Classement général"}</h3>${h || "<p class='small'>Personne n’a encore joué.</p>"}
      <button class="lien" id="bureauLb" style="margin-top:10px">Voir tout le classement</button>`;
    document.getElementById("bureauLb").onclick = () => { const b = document.getElementById("nLb"); if (b) b.click(); };
  } catch(e) {}
}
function accueilBureau(){
  const a = $app;
  if (!ECRAN_LARGE.matches || !a.querySelector(":scope > .fams") || a.querySelector(".bureau-grille")) return;
  const top = a.querySelector(":scope > .topbar"), rep = a.querySelector(":scope > .reperes");
  const avant = document.getElementById("partageGo") || document.getElementById("toSet");
  if (top && rep && avant && avant.parentElement === top) top.insertBefore(rep, avant);
  const grille = document.createElement("div"); grille.className = "bureau-grille";
  const g = document.createElement("div"); g.className = "bureau-gauche";
  const c = document.createElement("div"); c.className = "bureau-centre";
  const d = document.createElement("aside"); d.className = "bureau-droite"; d.setAttribute("aria-label", "Ton agence et ton certificat");
  [...a.children].forEach(el => {
    if (el === top) return;
    if (el.matches(".nav3, .avenir-h, .avenir")) g.appendChild(el); else c.appendChild(el);
  });
  const nav = g.querySelector(".nav3");
  if (nav) nav.insertAdjacentHTML("beforebegin", `<button class="nav-accueil" aria-current="page" type="button"><span aria-hidden="true">🏠</span> Accueil</button>`);
  const cl = document.createElement("div"); cl.className = "carte-bureau"; cl.innerHTML = "<h3>Classement</h3><p class='small'>Chargement…</p>"; d.appendChild(cl);
  const faits = NIV_CERT.filter(n => S.prog[n] && S.prog[n].stars > 0).length;
  d.insertAdjacentHTML("beforeend", `<div class="carte-bureau"><h3 style="display:flex;justify-content:space-between">${faits}/8 vers ton certificat <span aria-hidden="true">🎓</span></h3>
    <div class="cases" role="img" aria-label="${faits} niveaux réussis sur 8">${NIV_CERT.map(n => `<i class="${n <= faits ? "ok" : ""}"></i>`).join("")}</div>
    <p class="small" style="margin:0 0 10px">${faits >= 8 ? "Certificat obtenu : bravo !" : "Réussis les 8 niveaux d’Agencement pour décrocher ton certificat d’expert."}</p>
    <button class="lien" id="bureauTr">Voir mes trophées</button></div>`);
  grille.append(g, c, d); a.appendChild(grille); a.classList.add("ecran-accueil");
  document.getElementById("bureauTr").onclick = () => { const b = document.getElementById("nTr"); if (b) b.click(); };
  remplirClassementAgence(cl);
}
const _acadB = academie;
academie = function(){ _acadB(); accueilBureau(); };
ECRAN_LARGE.addEventListener("change", () => { if ($app.querySelector(".fams")) academie(); });

/* Variantes « B comme… » sur les bonnes réponses ordinaires (les grands moments gardent leur mot) */
const MOTS_B = ["Bien joué", "Bien joué", "Bien vu", "Bingo", "Balèze", "Bluffant", "Bonne pioche", "Bel esprit"];
let dernierMotB = "";
const _bjB = bienJoue;
bienJoue = function(gain, mot, sous){
  if (!mot) {
    const choix = MOTS_B.filter(m => m !== dernierMotB);
    mot = choix[Math.floor(Math.random() * choix.length)];
    dernierMotB = mot;
  }
  return _bjB(gain, mot, sous);
};
