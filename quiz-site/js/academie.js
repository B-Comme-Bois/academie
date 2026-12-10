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
  {id:"structure", nom:"Structure & charpente", ico:"🏗️", c:"#A8614A", module:"charpente",
   sf:["Sapin, épicéa, pin","Douglas et chêne","Poutres techniques et couverture","Maison ossature bois (MOB)","Accessoires"]},
  {id:"isolation", nom:"Isolation & étanchéité", ico:"🧱", c:"#4F8A8B", module:"charpente",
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
  const done = NIV_CERT.filter(n => S.prog[n] && S.prog[n].stars > 0).length;
  const stars = niveauxDe("agencement").map(l => l.n).reduce((s,n) => s + ((S.prog[n] && S.prog[n].stars) || 0), 0);
  return {done, stars};
}

function famCard(f){
  if (f.dispo) {
    const p = agencementProgress();
    return `<button class="fam big" data-fam="${f.id}" style="--fc:${f.c}">
      <span class="fico" aria-hidden="true">${f.ico}</span>
      <span style="flex:1;min-width:0;width:100%"><h3>${f.nom}</h3><span class="sf" style="display:block">${f.sf.join(" · ")}</span>
        <span class="fstate"><span class="fbar"><span style="width:${p.done*12.5}%"></span></span>${p.done}/8 niveaux · ${p.stars} ★${certified() ? ` <span class="cert">🎓 Certifié</span>` : ""}<span class="go-mod">${p.done ? "Continuer" : "Commencer"} →</span></span></span>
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
  <div class="fams">${FAMILLES.filter(f => f.dispo).map(famCard).join("")}</div>
  <h3 class="avenir-h">À venir</h3>
  <div class="avenir">${FAMILLES.filter(f => !f.dispo && !f.module && !(typeof MODULES !== "undefined" && MODULES[f.id])).map(f => `<button class="av" data-fam="${f.id}" style="--fc:${f.c}"><span aria-hidden="true">${f.ico}</span>${esc(f.nom)}</button>`).join("")}</div>`;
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
  $app.querySelectorAll(".fam, .av").forEach(b => b.onclick = () => {
    const f = FAMILLES.find(x => x.id === b.dataset.fam); if (!f) return;
    if (f.dispo) { ACAD.inMod = true; ACAD.mod = "agencement"; window.map("jeu"); return; }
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
  const h = $app.querySelector(".topbar h2"); if (h) h.textContent = MODULES[ACAD.mod || "agencement"].nom;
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
    ["Panneaux bruts et techniques", ["composite","cp","latte","part","fibres","osb","mfp","vapour","porte"]],
    ["Marques et finitions décoratives", ["pfleiderer","unilin","finsa","rehau","formica","fenix"]],
    ["Essences fines : la gamme", ["tranchage","decospan","natursense"]],
    ["Panneaux spéciaux", ["valchromat","fibracolour","fibralux","viroc","tricoya","mdfleger","mdfnext","troisplisq","latho","kerrock"]],
    ["Habillages muraux", ["tocca","olicat","astrata","clicwall","wetwall","lambris"]],
    ["B’CONFIG et nos services", ["bconfig","atelier","bcoupe","livraison"]]
  ],
  "libre-service": [
    ["Colles et chants", ["ls_bostik","ls_stratogrip","ls_colparquet","ls_chants"]],
    ["Finitions et traitements", ["ls_blanchon","rubio","ls_bona","ls_entretien","ls_obbia"]],
    ["Quincaillerie et fixations", ["ls_charpente","ls_vis","visserie","ls_terrasse","ls_weasyfix","ls_sol","ls_menuiserie"]],
    ["Outillage et moulures", ["ls_festool","ls_moulures"]]
  ],
  terrasse: [
    ["Les bois exotiques", ["t_ipe","t_padouk","t_cumaru","t_itauba","t_muira","t_mukulungu","t_garapa"]],
    ["Coups de cœur, composite et résineux", ["t_accoya","t_frene","t_silvadec","t_douglas","t_pin"]],
    ["Structure, traverses et clôtures", ["t_structure","t_traverses","t_clotures"]],
    ["Pose et accessoires", ["t_pose","t_weasyfix"]]
  ],
  bardage: [
    ["Épicéa et douglas", ["b_epicea","b_douglas"]],
    ["Voliges, couvre-joints et autres essences", ["b_voliges","b_autres"]],
    ["Finitions et panneaux de façade", ["b_finitions","b_canexel","b_rockpanel","b_trespa","b_fundermax","b_viroc"]],
    ["Pose et accessoires", ["b_pose"]]
  ],
  structure: [
    ["Bois brut et classes", ["c_epicea","c_douglas","c_kvh","c_infos"]],
    ["Poutres techniques", ["c_lc","c_cc","c_douglas_tech","c_poutre_i","c_lamibois","c_fermette"]],
    ["Couverture, lambris et chêne", ["c_liteaux","c_colombages","c_bandeaux","c_voliges","c_lambris","c_chene"]],
    ["Maison ossature bois (MOB)", ["c_ossature","c_pin_iv","c_coupe","c_osb","c_mfp","c_agglo","c_rwh","c_vapourblock"]],
    ["Accessoires", ["c_connecteurs","c_vis","c_design"]]
  ],
  isolation: [
    ["Isolants en fibre de bois et réflecteur", ["c_flex","c_multisol","c_duoprotect","c_triso"]],
    ["Pare-pluie, frein-vapeur et membranes", ["c_aeromax","c_intello","c_arase"]],
    ["Pose en sarking", ["c_sarking"]]
  ]
};
let FICHE_FAM = "agencement";
(function(){
  const st = document.createElement("style");
  st.textContent = `
  .fi-txt{display:grid;place-items:center;width:64px;height:64px;border-radius:18px;background:var(--poussin);color:#1D1D1B;font-weight:800;font-size:22px;letter-spacing:.02em}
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
  const card = k => `<button class="fcard" data-f="${k}"><span class="fi">${vignetteFiche(k)}</span><b>${FAM[k]}</b><small>${FICHES[k].aspect}</small></button>`;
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

/* ---------- Page d’ouverture : présentation de l’académie ---------- */
(function(){
  const st = document.createElement("style");
  st.textContent = `
  .land{display:flex;flex-direction:column;gap:22px;padding-top:4px}
  .land-hero{position:relative;border-radius:24px;overflow:hidden;min-height:340px;display:flex;align-items:flex-end;background:#1D1D1B}
  .land-hero img.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.55}
  .land-hero .in{position:relative;padding:22px;color:#fff}
  .land-hero .lg{width:72px;height:72px;margin-bottom:14px;background:#fff;border-radius:50%;padding:4px}
  .land-hero h1{font-size:34px;font-weight:800;letter-spacing:-.02em;line-height:1.1;margin:0}
  .land-hero p{margin:10px 0 0;font-size:16px;opacity:.92;max-width:520px}
  .land h2.h{font-size:18px;font-weight:800;margin:0 0 -6px}
  .steps{display:grid;grid-template-columns:1fr;gap:10px}
  .step{display:flex;gap:14px;align-items:flex-start;background:var(--surface);border-radius:16px;padding:14px}
  .step .si{flex:none;width:46px;height:46px;border-radius:14px;background:#FCD415;display:grid;place-items:center;font-size:22px}
  .step b{display:block;font-size:15px}
  .step span{font-size:13px;color:var(--muted)}
  .land-fams{display:flex;flex-wrap:wrap;gap:8px}
  .land-fams span{display:inline-flex;align-items:center;gap:8px;background:var(--surface);border-radius:999px;padding:6px 12px;font-size:13px;font-weight:600}
  .land-fams i{width:10px;height:10px;border-radius:50%;background:var(--fc)}
  .land-foot{text-align:center;font-size:12px;color:var(--muted);margin-top:4px}
  @media (min-width:900px){
    .land{display:grid;grid-template-columns:1.1fr 1fr;column-gap:40px;row-gap:20px;align-items:start}
    .land-hero{grid-row:1 / span 6;min-height:620px;position:sticky;top:24px}
    .land-hero h1{font-size:46px}
    .land > *:not(.land-hero){grid-column:2}
  }`;
  document.head.appendChild(st);
})();

function accueil(){
  stopTimer(); onLB = null; CUR = null; ACAD.inMod = false;
  const connu = !!ME;
  $app.innerHTML = `
  <section class="land">
    <div class="land-hero">
      <img class="bg" src="${IMG.hero}" alt="">
      <div class="in">
        <img class="lg" src="${IMG.logo}" alt="B comme bois">
        <h1>L’académie<br>B comme bois</h1>
        <p>Apprends nos produits en jouant : agencement, sols, bardage, terrasse… Deviens l’expert que tes clients viennent chercher.</p>
      </div>
    </div>
    <h2 class="h">Comment ça marche</h2>
    <div class="steps">
      <div class="step"><span class="si" aria-hidden="true">📚</span><div><b>9 familles de produits</b><span>Les mêmes que sur le site bcommebois.fr, avec des fiches pour réviser chaque produit.</span></div></div>
      <div class="step"><span class="si" aria-hidden="true">🎯</span><div><b>Des quiz courts et ludiques</b><span>10 questions par partie, des étoiles, des badges et un défi chaque semaine, le même pour tous.</span></div></div>
      <div class="step"><span class="si" aria-hidden="true">🏆</span><div><b>Ton certificat d’expert</b><span>Réussis chaque module, grimpe au classement et fais gagner ton agence.</span></div></div>
    </div>
    <div class="land-fams" aria-label="Les 9 familles">${FAMILLES.map(f => `<span style="--fc:${f.c}"><i></i>${esc(f.nom)}</span>`).join("")}</div>
    <div class="stack">
      <button class="btn btn-main" id="landGo">${connu ? "Continuer" + (S.name ? ", " + esc(S.name) : "") : "Commencer"}</button>
      ${connu ? "" : `<button class="btn btn-sec" id="landLogin">J’ai déjà un compte</button>`}
    </div>
    <p class="land-foot">Bouney · Beaumartin · Batibois · DockBois</p>
  </section>`;
  document.getElementById("landGo").onclick = () => { if (ME) academie(); else { LB.mode = "signup"; window.home(); } };
  const ll = document.getElementById("landLogin"); if (ll) ll.onclick = () => { LB.mode = "login"; window.home(); };
  window.scrollTo(0,0);
  if (!connu) setTimeout(() => { if (ME && document.getElementById("landLogin")) accueil(); }, 1500);
}
const _homeL = window.home;
window.home = function(){
  _homeL();
  const top = $app.querySelector(".home-top");
  if (top && !document.getElementById("toLand")) top.insertAdjacentHTML("afterbegin", `<button class="icon-btn" id="toLand" aria-label="Présentation de l’académie">←</button>`);
  const tl = document.getElementById("toLand"); if (tl) tl.onclick = accueil;
  window.scrollTo(0,0);
};
if ($app.querySelector(".home")) accueil();

/* ---------- Allègement : académie et fin de niveau ---------- */
(function(){
  const st = document.createElement("style");
  st.textContent = `
  .fams{grid-template-columns:1fr!important}
  .fam.big{padding:20px 20px 20px 24px}
  .fam.big .fico{width:56px;height:56px;font-size:28px}
  .fam.big h3{font-size:20px}
  .fam.big .sf{font-size:13px}
  .fam .fbar{flex:0 0 90px}
  .fam .go-mod{margin-left:auto;background:var(--fc);color:#fff;border-radius:999px;padding:6px 14px;font-size:13px;font-weight:800;white-space:nowrap}
  .avenir-h{font-size:15px;font-weight:800;margin:22px 0 10px;color:var(--muted)}
  .avenir{display:flex;flex-wrap:wrap;gap:8px}
  .av{display:inline-flex;align-items:center;gap:8px;padding:8px 14px 8px 12px;border-radius:999px;background:var(--surface);font-weight:600;font-size:14px;box-shadow:inset 4px 0 0 var(--fc)}
  .end-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));gap:10px}
  .end-row .btn{min-height:48px;font-size:15px;padding:8px 10px}
  .end-links{display:flex;justify-content:center;flex-wrap:wrap;gap:6px 22px;margin-top:6px}
  .end-links .linkbtn{font-size:14px;margin:0}
  @media (min-width:900px){ .fam.big{flex-direction:row!important;align-items:center} .app:has(.fams){max-width:860px} }`;
  document.head.appendChild(st);
})();

function tidyEnd(){
  const stack = $app.querySelector(".end .stack"); if (!stack || stack.dataset.tidy) return;
  stack.dataset.tidy = "1";
  const by = id => document.getElementById(id);
  const share = [...stack.querySelectorAll("button")].find(b => /Partager/.test(b.textContent));
  const primary = by("toCert") || by("nextLvl") || by("toDefiLb") || by("again");
  if (!primary) return;
  const secondary = [by("errs"), share].filter(b => b && b !== primary);
  const links = ["nextLvl","again","toLb","toMap"].map(by).filter(b => b && b !== primary && !secondary.includes(b));
  if (share) share.textContent = "Partager";
  const er = by("errs"); if (er) er.textContent = er.textContent.replace("Revoir mes erreurs", "Mes erreurs");
  primary.className = "btn btn-main";
  const row = document.createElement("div"); row.className = "end-row";
  secondary.forEach(b => { b.className = "btn btn-sec"; row.appendChild(b); });
  const lk = document.createElement("div"); lk.className = "end-links";
  links.forEach(b => { b.className = "linkbtn"; lk.appendChild(b); });
  stack.innerHTML = "";
  stack.append(primary);
  if (row.children.length) stack.append(row);
  if (lk.children.length) stack.append(lk);
}
const _endT = window.end;
window.end = function(){ const r = _endT(); tidyEnd(); return r; };

/* ---------- Connexion simplifiée ---------- */
(function(){
  const st = document.createElement("style");
  st.textContent = `
  .home.simple{display:flex!important;flex-direction:column;align-items:stretch!important;gap:18px;max-width:520px;margin:0 auto}
  .home.simple .home-top{justify-content:flex-start;gap:12px}
  .home.simple .logo{width:44px;height:44px}
  .home.simple .hh{font-size:22px;font-weight:800;margin:0;flex:1}
  .home.simple .alt{text-align:center;font-size:14px;color:var(--muted)}
  .home.simple .alt .linkbtn{font-size:14px;margin:0}`;
  document.head.appendChild(st);
})();
const profilComplet = () => !!(S.name && S.nom && AGENCES.includes(S.agence));
const _homeS = window.home;
window.home = function(){
  if (ME && profilComplet()) return academie();
  _homeS();
  const h = $app.querySelector(".home"); if (!h) return;
  h.classList.add("simple");
  const login = !ME && LB.mode === "login";
  const hero = h.querySelector(".hero"); if (hero) hero.remove();
  const t = h.querySelector(".title"); if (t && t.parentElement !== h) t.parentElement.remove();
  const inst = $app.querySelector(".install"); if (inst) inst.remove();
  const tp = document.getElementById("toProfile"); if (tp) tp.remove();
  const top = h.querySelector(".home-top");
  if (top) top.insertAdjacentHTML("beforeend", `<h1 class="hh">${ME ? "Complète ton profil" : LB.sent ? "Vérifie tes e-mails" : login ? "Me connecter" : "Créer mon compte"}</h1>`);
  const fields = [...h.querySelectorAll(".field")];
  const acct = h.querySelector(".acct");
  if (ME) { if (acct) acct.remove(); }
  else if (LB.sent || login) { fields.forEach(f => f.style.display = "none"); }
  else if (acct && fields.length) { fields[fields.length - 1].after(acct); }
  const help = acct && acct.querySelector(":scope > span.small");
  if (help && !LB.sent) help.textContent = login ? "Saisis ton e-mail : tu reçois un code à 6 chiffres, sans mot de passe. Ta progression sera récupérée." : "Saisis ton e-mail : tu reçois un code à 6 chiffres pour valider ton compte, sans mot de passe.";
  const req = h.querySelector(".req"); if (req) req.remove();
  ["rev", "fiches"].forEach(id => { const b = document.getElementById(id); if (b) b.remove(); });
  const play = document.getElementById("play");
  const stack = h.querySelector(".stack");
  if (play && !ME) {
    // Pas de jeu sans compte : sans compte, on peut seulement rejoindre une salle animée (voir sans-compte.js)
    if (stack) stack.remove(); else play.remove();
  } else if (play) { play.textContent = "Continuer"; }
  window.scrollTo(0,0);
};

/* L’encart d’installation passe dans l’académie */
const _acadI = academie;
academie = function(){
  _acadI();
  const card = typeof installCard === "function" ? installCard() : "";
  const bar = $app.querySelector(".topbar"); if (!card || !bar) return;
  bar.insertAdjacentHTML("afterend", card);
  const di = document.getElementById("doInstall");
  if (di) di.onclick = async () => { if (!installEvt) return; installEvt.prompt(); try { await installEvt.userChoice; } catch(e) {} installEvt = null; academie(); };
  const ci = document.getElementById("closeInstall");
  if (ci) ci.onclick = () => { try { localStorage.setItem("bcb-install-ferme", "1"); } catch(e) {} academie(); };
};
