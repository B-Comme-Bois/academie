/* ---------- Académie B comme bois : les 9 familles de produits du site ---------- */
const FAMILLES = [
  {id:"agencement", nom:"Agencement", ico:"🗄️", c:"#C77660", dispo:true,
   sf:["Stratifiés, mélaminés, compacts, chants","Essences fines","Panneaux bois massifs","Plans de travail","Panneaux déco","Panneaux bruts et techniques"]},
  {id:"sols-murs", nom:"Sols & murs", ico:"🏠", c:"#E5A57E",
   sf:["Parquets massifs et contrecollés","Stratifiés et vinyles","Pose et accessoires (sous-couches, plinthes, seuils, colles, entretien)","Habillages muraux (lambris, moulures, tasseaux)"]},
  {id:"bardage", nom:"Bardage", ico:"🏡", c:"#7F9C83",
   sf:["Bardage bois (autoclave, naturel, finitions, thermo-traité)","Bardage composite","Panneaux de façades","Accessoires et pose"]},
  {id:"terrasse", nom:"Terrasse", ico:"🌿", c:"#AFAE94",
   sf:["Terrasse bois (exotiques, résineux, feuillus)","Terrasse composite","Bois de structure","Accessoires et pose"]},
  {id:"menuiserie", nom:"Menuiserie", ico:"🚪", c:"#EDB44C",
   sf:["Menuiserie intérieure","Menuiserie extérieure","Accessoires"]},
  {id:"bois-massif", nom:"Bois massif", ico:"🌳", c:"#D9967A",
   sf:["Bois feuillus","Bois exotiques","Bois résineux","Carrelets 3 plis"]},
  {id:"structure", nom:"Structure & charpente", ico:"🏗️", c:"#A8614A",
   sf:["Sapin, épicéa, pin","Douglas et chêne","Poutres techniques et couverture","Maison ossature bois (MOB)","Accessoires"]},
  {id:"isolation", nom:"Isolation & étanchéité", ico:"🧱", c:"#4F8A8B",
   sf:["Isolants (fibre de bois, laines, polyuréthane, liège)","Pare-pluie et pare-vapeur","Accessoires"]},
  {id:"libre-service", nom:"Libre-service", ico:"🛒", c:"#8FB3B3",
   sf:["Colles","Chants","Lasures et vernis","Traitements","Quincaillerie","Outillage","Plan de vente du site"]}
];
const ACAD = {inMod:false};

(function addAcadStyles(){
  const css = `
  .fams{display:grid;grid-template-columns:1fr;gap:12px}
  .fam{position:relative;display:flex;gap:14px;align-items:flex-start;width:100%;text-align:left;background:var(--surface);border-radius:18px;padding:16px 16px 16px 20px;overflow:hidden;box-shadow:0 3px 0 var(--surface2)}
  .fam::before{content:"";position:absolute;left:0;top:0;bottom:0;width:6px;background:var(--fc)}
  .fam .fico{flex:none;width:48px;height:48px;border-radius:14px;display:grid;place-items:center;font-size:24px;background:color-mix(in srgb,var(--fc) 22%,transparent)}
  .fam h3{font-size:16px;font-weight:800;margin:0}
  .fam .sf{font-size:12px;color:var(--muted);margin-top:3px;line-height:1.35}
  .fam .fstate{display:flex;align-items:center;gap:10px;margin-top:10px;font-size:13px;font-weight:700}
  .fam .fbar{flex:1;height:8px;background:var(--surface2);border-radius:4px;overflow:hidden;max-width:160px}
  .fam .fbar span{display:block;height:100%;background:var(--fc)}
  .fam.soon{opacity:.62}
  .fam.soon .fico{filter:grayscale(.5)}
  .fam .lockt{color:var(--muted);font-weight:600}
  .fam .cert{background:#FCD415;color:#1D1D1B;border-radius:999px;padding:2px 8px;font-size:11px;font-weight:800}
  .acad-intro{margin:-4px 0 16px;color:var(--muted);font-size:14px}
  @media (min-width:900px){ .fams{grid-template-columns:repeat(3,1fr)} .fam{flex-direction:column} .app:has(.fams){max-width:1080px} }
  @media (hover:hover){ .fam:not(.soon):hover{transform:translateY(-2px)} .fam{transition:transform .12s} }`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
})();

function agencementProgress(){
  const done = [1,2,3,4,5].filter(n => S.prog[n] && S.prog[n].stars > 0).length;
  const stars = [1,2,3,4,5,6].reduce((s,n) => s + ((S.prog[n] && S.prog[n].stars) || 0), 0);
  return {done, stars};
}

function famCard(f){
  if (f.dispo) {
    const p = agencementProgress();
    return `<button class="fam" data-fam="${f.id}" style="--fc:${f.c}">
      <span class="fico" aria-hidden="true">${f.ico}</span>
      <span style="flex:1;min-width:0;width:100%"><h3>${f.nom}</h3><span class="sf" style="display:block">${f.sf.join(" · ")}</span>
        <span class="fstate"><span class="fbar"><span style="width:${p.done*20}%"></span></span>${p.done}/5 niveaux · ${p.stars} ★${certified() ? ` <span class="cert">🎓 Certifié</span>` : ""}</span></span>
    </button>`;
  }
  return `<button class="fam soon" data-fam="${f.id}" style="--fc:${f.c}">
    <span class="fico" aria-hidden="true">${f.ico}</span>
    <span style="flex:1;min-width:0;width:100%"><h3>${f.nom}</h3><span class="sf" style="display:block">${f.sf.join(" · ")}</span>
      <span class="fstate"><span class="lockt">🔒 Bientôt disponible</span></span></span>
  </button>`;
}

function academie(){
  stopTimer(); onLB = null; CUR = null; ACAD.inMod = false;
  $app.innerHTML = `
  <div class="topbar">
    <button class="icon-btn" id="back" aria-label="Retour à l’accueil">←</button>
    <h2>${S.name ? "À toi, " + esc(S.name) : "L’académie"}</h2>
    <span class="pill">${fmt(totalPts())} pts</span>
  </div>
  <div class="nav3${ME && ME.admin ? " nav4" : ""}">
    <button id="nLb"><span>🏅</span>Classement</button>
    <button id="nFi"><span>📘</span>Fiches</button>
    <button id="nTr"><span>🏆</span>Trophées</button>
    ${ME && ME.admin ? `<button id="nAd"><span>🛠️</span>Admin</button>` : ""}
  </div>
  <button class="defi" id="defiGo">
    <span class="ico" aria-hidden="true">🎯</span>
    <span style="flex:1;min-width:0"><h3>Défi de la semaine ${DEFI.num}</h3><p id="defiSt">${esc(defiStatus())}</p></span>
    <span class="go">${DEFI.mine ? "Rejouer" : "Jouer"}</span></button>
  <p class="acad-intro">Les 9 familles de produits B comme bois, rangées comme sur le site. Choisis un module pour commencer.</p>
  <div class="fams">${FAMILLES.map(famCard).join("")}</div>`;
  document.getElementById("back").onclick = () => window.home();
  document.getElementById("nLb").onclick = () => leaderboard();
  document.getElementById("nFi").onclick = () => fiches("map");
  document.getElementById("nTr").onclick = () => profile();
  const na = document.getElementById("nAd"); if (na) na.onclick = () => admin();
  document.getElementById("defiGo").onclick = startDefi;
  if (ME && DEFI.mine === undefined) loadMyDefi().then(() => {
    const st = document.getElementById("defiSt"); if (st) st.textContent = defiStatus();
    const go = $app.querySelector("#defiGo .go"); if (go && DEFI.mine) go.textContent = "Rejouer";
  });
  $app.querySelectorAll(".fam").forEach(b => b.onclick = () => {
    const f = FAMILLES.find(x => x.id === b.dataset.fam); if (!f) return;
    if (f.dispo) { ACAD.inMod = true; window.map("jeu"); return; }
    openSheet(`<div style="display:flex;gap:12px;align-items:center;margin-bottom:8px"><span style="font-size:32px">${f.ico}</span><h2 style="margin:0">${f.nom}</h2></div>
      <p class="small" style="margin-bottom:12px">Ce module est en préparation. Voici ce qu’il couvrira, comme sur le site B comme bois :</p>
      ${f.sf.map(s => `<div class="row" style="justify-content:flex-start;gap:10px"><span style="width:10px;height:10px;border-radius:50%;background:${f.c};flex:none"></span><span>${esc(s)}</span></div>`).join("")}`, f.nom);
  });
  window.scrollTo(0,0);
}

/* Le bouton « Jouer » et les retours mènent à l’académie ; on entre dans l’Agencement depuis sa carte */
const _mapA = window.map;
window.map = function(mode){
  if (mode === "jeu" && !ACAD.inMod) return academie();
  _mapA(mode);
  if (mode !== "jeu") return;
  const d = document.getElementById("defiGo"); if (d) d.remove();
  const h = $app.querySelector(".topbar h2"); if (h) h.textContent = "Agencement";
  const nav = $app.querySelector(".nav3"); if (nav) nav.remove();
  const back = document.getElementById("back"); if (back) back.onclick = academie;
};

const _homeA = window.home;
window.home = function(){
  ACAD.inMod = false;
  _homeA();
  const t = $app.querySelector(".title"); if (t) t.textContent = "L’académie B comme bois";
  const s = $app.querySelector(".home .sub"); if (s) s.textContent = "Agencement, sols, bardage, terrasse, menuiserie… Deviens incollable sur toutes les familles de produits.";
  const bq = $app.querySelector(".badge-q"); if (bq) bq.textContent = "9 familles de produits";
  const rev = document.getElementById("rev"); if (rev) rev.textContent = "Réviser l’agencement sans chrono";
};
document.title = "L’académie B comme bois";
if ($app.querySelector(".home")) window.home();

/* ---------- Fiches rangées par famille et sous-famille ---------- */
const FICHES_SF = {
  agencement: [
    ["Stratifiés, mélaminés, compacts, chants", ["mel","strat","compact","hdf"]],
    ["Essences fines", ["essf","placage"]],
    ["Panneaux bois massifs", ["about","nonabout","troisplis"]],
    ["Plans de travail", ["ptagglo","solid"]],
    ["Panneaux déco", []],
    ["Panneaux bruts et techniques", ["composite"]]
  ]
};
let FICHE_FAM = "agencement";
(function(){
  const st = document.createElement("style");
  st.textContent = `
  .fam-chips{flex-wrap:nowrap;overflow-x:auto;padding-bottom:6px;margin-bottom:14px;scrollbar-width:thin}
  .fam-chips .chip{flex:none;display:inline-flex;align-items:center;gap:8px;white-space:nowrap}
  .fam-chips .chip i{width:10px;height:10px;border-radius:50%;background:var(--fc);display:inline-block}
  .fam-chips .chip[aria-pressed="true"]{background:var(--fc);color:#fff}
  .fam-chips .chip[aria-pressed="true"] i{background:#fff}
  .sfh{display:flex;align-items:center;gap:10px;font-size:16px;font-weight:800;margin:20px 0 10px}
  .sfh span{width:6px;height:20px;border-radius:3px;background:var(--fc);flex:none}
  .sfh small{font-weight:600;color:var(--muted);font-size:12px}
  @media (min-width:900px){ .fam-chips{flex-wrap:wrap;overflow:visible} .app:has(.fam-chips){max-width:1080px} }`;
  document.head.appendChild(st);
})();

window.fiches = function(from){
  stopTimer(); onLB = null; CUR = null;
  const f = FAMILLES.find(x => x.id === FICHE_FAM) || FAMILLES[0];
  const groups = FICHES_SF[f.id];
  const card = k => `<button class="fcard" data-f="${k}"><span class="fi"><img src="${IMG[FICHES[k].img]}" alt=""></span><b>${FAM[k]}</b><small>${FICHES[k].aspect}</small></button>`;
  const body = groups
    ? groups.map(([t, keys]) => `<h3 class="sfh" style="--fc:${f.c}"><span></span>${esc(t)}${keys.length ? "" : " <small>· fiches à venir</small>"}</h3>` + (keys.length ? `<div class="fgrid">${keys.map(card).join("")}</div>` : "")).join("")
    : `<div class="note">Les fiches ${esc(f.nom)} arriveront avec le module. Sous-familles prévues :</div>
       ${f.sf.map(s => `<h3 class="sfh" style="--fc:${f.c}"><span></span>${esc(s)}</h3>`).join("")}`;
  $app.innerHTML = `
  <div class="topbar">
    <button class="icon-btn" id="back" aria-label="Retour">←</button>
    <h2>Fiches produits</h2>
  </div>
  <div class="chips fam-chips" role="group" aria-label="Familles de produits">
    ${FAMILLES.map(x => `<button class="chip" data-ff="${x.id}" style="--fc:${x.c}" aria-pressed="${x.id === f.id}"><i></i>${esc(x.nom)}</button>`).join("")}
  </div>
  ${body}`;
  document.getElementById("back").onclick = () => from === "home" ? window.home() : map("jeu");
  $app.querySelectorAll("[data-ff]").forEach(b => b.onclick = () => { FICHE_FAM = b.dataset.ff; window.fiches(from); });
  $app.querySelectorAll(".fcard").forEach(b => b.onclick = () => openFiche(b.dataset.f));
  const cur = $app.querySelector('[data-ff][aria-pressed="true"]'); if (cur && cur.scrollIntoView) cur.scrollIntoView({block:"nearest", inline:"center"});
  window.scrollTo(0,0);
};
const _homeF = window.home;
window.home = function(){ _homeF(); const b = document.getElementById("fiches"); if (b) b.textContent = "Fiches produits"; };
if ($app.querySelector(".home")) window.home();
