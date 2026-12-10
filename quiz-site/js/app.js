const LEVELS = [
  {n:1, t:"Décors et stratifiés", d:"Mélaminé, stratifié, compacts", layers:["#C77660","#F7F0EA","#E5AB85","#F7F0EA","#C77660"], badge:"roi_strat"},
  {n:2, t:"Composites, plans de travail, résine", d:"Alu, PVC, aggloméré, solid surface", layers:["#C9BEB7","#5F9595","#C9BEB7","#E5AB85","#C9BEB7"], badge:"as_compo"},
  {n:3, t:"Panneaux et placages bois", d:"Essences fines, placages", layers:["#A8744F","#E5AB85","#D9B48A","#E5AB85","#A8744F"], badge:"fine_lame"},
  {n:4, t:"Bois massifs", d:"Abouté, non abouté, 3 plis", layers:["#D9B48A","#B98A5E","#D9B48A","#B98A5E","#D9B48A"], badge:"main_verte"},
  {n:5, t:"Contreplaqués et lattés", d:"Plis croisés, âme en lattes", layers:["#E5C59A","#A8744F","#E5C59A","#A8744F","#E5C59A"], badge:"pli_parfait"},
  {n:6, t:"Particules et fibres", d:"Aggloméré, MDF, HDF", layers:["#C9A46B","#D9B48A","#B98A5E","#D9B48A","#C9A46B"], badge:"fin_fibre"},
  {n:7, t:"Contreventement et portes", d:"OSB, MFP, Vapourblock, porte isolante", layers:["#D9A400","#B98A5E","#5F9595","#B98A5E","#D9A400"], badge:"contrevent"},
  {n:8, t:"Défi final", d:"Les 20 fiches mélangées", layers:["#FCD415","#F0A23B","#E5632E","#DE1729","#C77660"], badge:"expert"},
  {n:9, t:"Le bon conseil", d:"Mises en situation client", layers:["#FCD415","#1D1D1B","#FCD415","#1D1D1B","#FCD415"], badge:"conseiller", bonus:true},
  {n:10, t:"Pour les experts", d:"Normes, marquages, émissions, feu", layers:["#1D1D1B","#DE1729","#1D1D1B","#FCD415","#1D1D1B"], badge:"maitre", expert:true},
  /* La gamme : quatre niveaux ajoutés au parcours Agencement, hors certificat */
  {n:11, lab:"A", gamme:true, t:"Marques et finitions", d:"Pfleiderer, Unilin, Finsa, Rehau, Formica, Fenix", layers:["#C77660","#F7F0EA","#1D1D1B","#F7F0EA","#C77660"]},
  {n:12, lab:"B", gamme:true, t:"Essences fines", d:"Tranchage, assemblage, Decospan, Natur Sense", layers:["#A8744F","#E5AB85","#D9B48A","#E5AB85","#A8744F"]},
  {n:13, lab:"C", gamme:true, t:"Panneaux spéciaux", d:"Teintés masse, MDF spéciaux, 3 plis, Latho, Kerrock", layers:["#1D1D1B","#5F9595","#C9BEB7","#5F9595","#1D1D1B"]},
  {n:14, lab:"D", gamme:true, t:"Habillages muraux", d:"Tocca, Olicat, Astrata, Clicwall, Wetwall, lambris", layers:["#D9B48A","#1D1D1B","#D9B48A","#1D1D1B","#D9B48A"]},
  /* Modules à part : B’CONFIG et Nos services */
  {n:15, lab:"1", mod:"bconfig", t:"Composer un meuble", d:"Les 7 modèles, les matières, l’assemblage", layers:["#1D1D1B","#C77660","#F7F0EA","#C77660","#1D1D1B"]},
  {n:16, lab:"2", mod:"bconfig", t:"Équiper et ajuster", d:"Quincaillerie, dressing, nouveautés de la V2", layers:["#1D1D1B","#FCD415","#F7F0EA","#FCD415","#1D1D1B"], badge:"ref_bconfig"},
  {n:17, lab:"1", mod:"services", t:"L’atelier", d:"Découpe, pressage, usinage, chants", layers:["#B9A998","#F7F0EA","#B9A998","#F7F0EA","#B9A998"]},
  {n:18, lab:"2", mod:"services", t:"B’COUPE et livraison", d:"Découpe en ligne, délais, flotte", layers:["#B9A998","#FCD415","#B9A998","#FCD415","#B9A998"]},
  {n:19, lab:"1", mod:"libre-service", t:"Colles et chants", d:"Bostik, Stratogrip, colles à parquet, chants", layers:["#8FB3B3","#F7F0EA","#8FB3B3","#F7F0EA","#8FB3B3"]},
  {n:20, lab:"2", mod:"libre-service", t:"Finitions et traitements", d:"Saturateurs, huiles, vernis, entretien", layers:["#8FB3B3","#FCD415","#8FB3B3","#FCD415","#8FB3B3"]},
  {n:21, lab:"3", mod:"libre-service", t:"Quincaillerie et fixations", d:"Charpente, vis, terrasse, sols, menuiserie", layers:["#8FB3B3","#C77660","#8FB3B3","#C77660","#8FB3B3"]},
  {n:22, lab:"4", mod:"libre-service", t:"Outillage et moulures", d:"Festool, moulures, plinthes, profils", layers:["#8FB3B3","#1D1D1B","#8FB3B3","#1D1D1B","#8FB3B3"], badge:"pro_ls"},
  {n:23, lab:"1", mod:"terrasse", t:"Les bois exotiques", d:"Ipé, padouk, cumaru, itauba, muiracatiara, mukulungu, garapa", layers:["#AFAE94","#F7F0EA","#AFAE94","#F7F0EA","#AFAE94"]},
  {n:24, lab:"2", mod:"terrasse", t:"Coups de cœur, composite et résineux", d:"Accoya, frêne thermo, Silvadec, douglas, pin sylvestre", layers:["#AFAE94","#FCD415","#AFAE94","#FCD415","#AFAE94"]},
  {n:25, lab:"3", mod:"terrasse", t:"Structure, traverses et clôtures", d:"Lambourdes, traverses, clôtures bois et béton", layers:["#AFAE94","#C77660","#AFAE94","#C77660","#AFAE94"]},
  {n:26, lab:"4", mod:"terrasse", t:"Pose et accessoires", d:"Vis, clips, plots, Weasyfix, cales, ventilation", layers:["#AFAE94","#1D1D1B","#AFAE94","#1D1D1B","#AFAE94"], badge:"roi_terrasse"},
  {n:27, lab:"1", mod:"bardage", t:"Épicéa et douglas", d:"Clins, faux claire-voie, tasseaux", layers:["#7F9C83","#F7F0EA","#7F9C83","#F7F0EA","#7F9C83"]},
  {n:28, lab:"2", mod:"bardage", t:"Voliges, couvre-joints et autres essences", d:"Pin, douglas, Duoza, ayous, padouk, red cedar", layers:["#7F9C83","#FCD415","#7F9C83","#FCD415","#7F9C83"]},
  {n:29, lab:"3", mod:"bardage", t:"Finitions et panneaux de façade", d:"Nelio, WEO 35, CanExel, Rockpanel, Trespa, Fundermax, Viroc", layers:["#7F9C83","#C77660","#7F9C83","#C77660","#7F9C83"]},
  {n:30, lab:"4", mod:"bardage", t:"Pose et accessoires", d:"Pare-pluie, ossature, EPDM, fixations", layers:["#7F9C83","#1D1D1B","#7F9C83","#1D1D1B","#7F9C83"], badge:"as_bardage"},
  {n:31, lab:"1", mod:"charpente", t:"Bois brut et classes", d:"Épicéa, douglas, KVH, C18, C24, SI et NSI", layers:["#BB795F","#F7F0EA","#BB795F","#F7F0EA","#BB795F"]},
  {n:32, lab:"2", mod:"charpente", t:"Poutres techniques", d:"Lamellé-collé, contrecollé, poutre I, lamibois, fermette", layers:["#BB795F","#FCD415","#BB795F","#FCD415","#BB795F"]},
  {n:33, lab:"3", mod:"charpente", t:"Couverture, lambris, chêne et fixations", d:"Liteaux, voliges, bandeaux, lambris, chêne, sabots, vis", layers:["#BB795F","#C77660","#BB795F","#C77660","#BB795F"]},
  {n:34, lab:"4", mod:"charpente", t:"Ossature et contreventement", d:"Ossature MOB, pin classe IV, OSB, MFP, RWH, Vapourblock", layers:["#BB795F","#93AE8F","#BB795F","#93AE8F","#BB795F"]},
  {n:35, lab:"5", mod:"charpente", t:"Isolation et membranes", d:"Fibre de bois, Multisol, Triso, pare-pluie, frein-vapeur, sarking", layers:["#BB795F","#5F9595","#BB795F","#5F9595","#BB795F"]},
  {n:36, lab:"6", mod:"charpente", t:"Le bon conseil", d:"Mises en situation au comptoir", layers:["#BB795F","#1D1D1B","#BB795F","#1D1D1B","#BB795F"], badge:"maitre_charpentier"}
];
/* Les modules de l’académie : le parcours Agencement, et les modules à part */
const MODULES = {
  agencement: {nom:"Agencement", c:"#C77660"},
  bconfig: {nom:"B’CONFIG", c:"#1D1D1B", ico:"🧩", sous:"L’outil de configuration 3D", acc:"Créez. Visualisez. Chiffrez."},
  services: {nom:"Nos services", c:"#B9A998", ico:"🚚", sous:"Atelier, B’COUPE, livraison", acc:"Ce que nous faisons pour nos clients."},
  "libre-service": {nom:"Libre-service", c:"#8FB3B3", ico:"🛒", sous:"Colles, finitions, quincaillerie, outillage", acc:"Le bon produit pour chaque besoin du client."},
  terrasse: {nom:"Terrasse", c:"#AFAE94", ico:"🌿", sous:"Bois exotiques, résineux, composite, pose", acc:"La bonne lame et la bonne pose pour chaque terrasse."},
  bardage: {nom:"Bardage", c:"#7F9C83", ico:"🏡", sous:"Bois, voliges, panneaux de façade, pose", acc:"Habiller une façade, du clin au panneau."},
  charpente: {nom:"Charpente & isolation", c:"#BB795F", ico:"🏗️", sous:"Bois de structure, poutres, MOB, isolation", acc:"Du bon bois de charpente au mur bien isolé."}
};
const niveauxDe = mod => LEVELS.filter(l => (l.mod || "agencement") === mod);
/* Niveaux ouverts d’emblée : le 1, le bonus, le premier niveau de la gamme et de chaque module */
const NIV_LIBRES = [1, 9, 11, 15, 17, 19, 23, 27, 31];
/* Les niveaux 1 à 8 donnent le certificat ; le 9 est le bonus ; le 10 (experts) donne le grade Maître panneautier */
const NIV_CERT = [1,2,3,4,5,6,7,8], NIV_BONUS = 9, NIV_EXPERT = 10;
const PER = {1:10,2:10,3:10,4:10,5:10,6:10,7:10,8:10,9:8,10:10,11:10,12:10,13:10,14:10,15:10,16:10,17:10,18:10,19:10,20:10,21:10,22:10,23:10,24:10,25:10,26:10,27:10,28:10,29:10,30:10,31:10,32:10,33:10,34:10,35:10,36:10};
const TIME = n => n===NIV_BONUS ? 35000 : n===NIV_EXPERT ? 30000 : 25000;
const AGENCES = ["Bouney","Beaumartin","Batibois","DockBois","Autre"];

const BADGES = {
  roi_strat:{i:"👑", t:"Roi du stratifié", d:"Niveau 1 sans faute"},
  as_compo:{i:"🧩", t:"As du composite", d:"Niveau 2 sans faute"},
  fine_lame:{i:"🪵", t:"Fine lame du placage", d:"Niveau 3 sans faute"},
  main_verte:{i:"🌳", t:"Main verte du massif", d:"Niveau 4 sans faute"},
  expert:{i:"🏆", t:"Expert agencement", d:"Défi final sans faute"},
  pli_parfait:{i:"📐", t:"Pli parfait", d:"Niveau 5 sans faute"},
  fin_fibre:{i:"🧱", t:"Fin de fibre", d:"Niveau 6 sans faute"},
  contrevent:{i:"🏠", t:"Bien contreventé", d:"Niveau 7 sans faute"},
  conseiller:{i:"🤝", t:"Le bon conseiller", d:"Le bon conseil sans faute"},
  maitre:{i:"🪚", t:"Maître panneautier", d:"Module Experts sans faute"},
  ref_bconfig:{i:"🧩", t:"Référent B’CONFIG", d:"B’CONFIG niveau 2 sans faute"},
  pro_ls:{i:"🛒", t:"Pro du libre-service", d:"Libre-service niveau 4 sans faute"},
  roi_terrasse:{i:"🌿", t:"Roi de la terrasse", d:"Terrasse niveau 4 sans faute"},
  as_bardage:{i:"🏡", t:"As du bardage", d:"Bardage niveau 4 sans faute"},
  maitre_charpentier:{i:"🏗️", t:"Maître charpentier", d:"Charpente & isolation niveau 6 sans faute"},
  eclair:{i:"⚡", t:"Éclair", d:"Niveau réussi en moins de 5 s par question"},
  serie10:{i:"🔥", t:"Série de 10", d:"10 bonnes réponses d’affilée"},
  sansfaute:{i:"⭐", t:"Sans faute", d:"3 étoiles sur un niveau"},
  diplome:{i:"🎓", t:"Diplômé", d:"Les 8 niveaux réussis"}
};

/* ---------- Sauvegarde locale ---------- */
const KEY = "bcb-quiz-v1";
const fresh = () => ({name:"", nom:"", agence:"", prog:{}, badges:[], fam:{}, theme:"light", certDate:""});
let S = fresh();
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(fresh(), JSON.parse(raw)); } catch(e) {}
// Le mode clair est le réglage de base. « Auto » (suivre l’appareil) ne reste que si le joueur l’a choisi lui-même.
if (!S.theme && !S.themeAuto) S.theme = "light";
// Parcours allongé (déc. 2026) : 8 niveaux. L’ancien défi final (5) est à repasser, l’ancien bonus (6) devient le 9.
function progV2(o){ const n = {}; [1,2,3,4].forEach(k => { if (o && o[k]) n[k] = o[k]; }); if (o && o[6]) n[9] = o[6]; return n; }
if (S.v !== 2) { S.prog = progV2(S.prog); S.certDate = ""; S.v = 2; }
function save(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e) {} }
function applyTheme(){ if (S.theme) document.documentElement.setAttribute("data-theme", S.theme); else document.documentElement.removeAttribute("data-theme"); }
applyTheme();

const $app = document.getElementById("app");
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const shuffle = arr => { const a = arr.slice(); for (let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const certified = () => NIV_CERT.every(n => S.prog[n] && S.prog[n].stars > 0);
const maitre = () => !!(S.prog[NIV_EXPERT] && S.prog[NIV_EXPERT].stars > 0);
const unlocked = n => NIV_LIBRES.includes(n) || (n === NIV_EXPERT ? certified() : !!(S.prog[n-1] && S.prog[n-1].stars > 0));
// Le défi final mélange toutes les fiches : il pioche dans les niveaux 1 à 7 et dans ses propres questions
const poolNiveau = n => n === 8 ? Q.filter(q => !q.fam && q.l >= 1 && q.l <= 8) : Q.filter(q => q.l === n);
const totalPts = () => Object.values(S.prog).reduce((s,p)=>s+(p.best||0),0);
const totalStars = () => Object.values(S.prog).reduce((s,p)=>s+(p.stars||0),0);
const fmt = n => Number(n||0).toLocaleString("fr-FR");

const starSVG = on => `<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill="${on?'#FCD415':'var(--surface2)'}" stroke="${on?'#D9B400':'var(--line)'}" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
const tile = lv => `<span class="tile">${lv.layers.map(c=>`<i style="background:${c}"></i>`).join("")}<b>${lv.bonus?"★":lv.expert?"◆":lv.n}</b></span>`;

/* ---------- Comptes et classement (Supabase) ---------- */
const SB_URL = "https://yudbpqktalngxjddgwlc.supabase.co";
const SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl1ZGJwcWt0YWxuZ3hqZGRnd2xjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4MDYzMzgsImV4cCI6MjExMTM4MjMzOH0.O1DEhdZj1oykdg72PharixmENnVVxJ2i4tez7zn41nA";
const CONTACT = "Pour toute question ou demande : robin@bouney.fr";
let sb = null, ME = null, CUR = null;
// Un invité (connexion anonyme) n’est pas un joueur : il ne peut que participer à une salle animée
let INVITE = null;
const LB = {rows:[], state:"init", last:"", sent:"", mode: S.name ? "login" : "signup"};

function initSB(){
  if (!(window.supabase && window.supabase.createClient)) { LB.state = "off"; return; }
  try {
    sb = window.supabase.createClient(SB_URL, SB_KEY, {auth:{persistSession:true, autoRefreshToken:true, detectSessionInUrl:true}});
  } catch(e) { LB.state = "off"; return; }
  sb.auth.onAuthStateChange((ev, session) => {
    const was = ME && ME.id;
    // La session est rafraîchie régulièrement (retour sur l’onglet, jeton renouvelé) : on garde les rôles déjà vérifiés du même joueur
    const anonyme = !!(session && session.user && session.user.is_anonymous);
    INVITE = anonyme ? {id: session.user.id} : null;
    if (anonyme) session = null;
    if (session && !S.compte) { S.compte = true; save(); }
    if (ev === "SIGNED_OUT" && !anonyme && was && S.compte) { S.compte = false; save(); }
    ME = session ? Object.assign(ME && ME.id === session.user.id ? {...ME} : {}, {id: session.user.id, email: session.user.email || "", admin: !!(ME && ME.id === session.user.id && ME.admin)}) : null;
    if (ME && ME.id !== was) setTimeout(syncFromRemote, 0);
    if (!ME && was) refreshStatic();
  });
}
function refreshStatic(){ if (CUR === home || CUR === profile || CUR === leaderboard) CUR(); }

function mergeRemote(r){
  // Une progression enregistrée avant le parcours à 8 niveaux est convertie ; son ancien certificat ne compte plus
  const ancien = !r.prog2;
  Object.entries(r.prog2 || progV2(r.prog)).forEach(([k,p]) => {
    const m = S.prog[k] || {best:0, stars:0};
    S.prog[k] = {best: Math.max(m.best||0, p.best||0), stars: Math.max(m.stars||0, p.stars||0)};
  });
  (r.badges || []).forEach(b => { if (BADGES[b] && !S.badges.includes(b)) S.badges.push(b); });
  Object.entries(r.fam || {}).forEach(([k,f]) => { if (FAM[k] && (!S.fam[k] || (f.n||0) > (S.fam[k].n||0))) S.fam[k] = f; });
  if (!ancien && r.certDate && (!S.certDate || r.certDate < S.certDate)) S.certDate = r.certDate;
}
async function syncFromRemote(){
  if (!sb || !ME) return;
  try {
    const {data, error} = await sb.from("joueurs").select("prenom,nom,agence,progression").eq("id", ME.id).maybeSingle();
    if (error) throw error;
    if (data) {
      mergeRemote(data.progression || {});
      if (data.prenom && data.prenom !== "Anonyme") S.name = data.prenom;
      if (data.nom) S.nom = data.nom;
      if (data.agence) S.agence = data.agence;
      save();
    }
    await pushScore(true);
    await checkAdmin();
  } catch(e) {}
  refreshStatic();
}
async function pushScore(force){
  if (!sb || !ME) return;
  const row = {
    id: ME.id,
    prenom: (S.name || "Anonyme").slice(0,24),
    nom: (S.nom || "").slice(0,40),
    agence: AGENCES.includes(S.agence) ? S.agence : "",
    total: Math.min(totalPts(), 999999),
    etoiles: Math.min(totalStars(), 108),
    certifie: certified(),
    progression: {prog2:S.prog, prog:{1:S.prog[1],2:S.prog[2],3:S.prog[3],4:S.prog[4],6:S.prog[9]}, badges:S.badges, fam:S.fam, certDate:S.certDate, rev:S.rev || {}, serie:S.serie || null, jour:S.jour || null},
    maj: new Date().toISOString()
  };
  const sig = JSON.stringify([row.prenom, row.nom, row.agence, row.progression]);
  if (!force && sig === LB.last) return;
  try { const {error} = await sb.from("joueurs").upsert(row); if (!error) LB.last = sig; } catch(e) {}
}
async function sendLink(email, create){
  const {error} = await sb.auth.signInWithOtp({email, options:{emailRedirectTo: location.origin + location.pathname, shouldCreateUser: create !== false}});
  return error;
}
let onLB = null;
function refreshLB(){ if (onLB) onLB(); }

function openSheet(inner, label){
  closeSheet();
  const bg = document.createElement("div");
  bg.className = "sheet-bg"; bg.id = "sheet";
  bg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(label)}">${inner}<div style="height:16px"></div><button class="btn btn-sec" id="closeSheet">Fermer</button></div>`;
  document.body.appendChild(bg);
  bg.addEventListener("click", e => { if (e.target === bg) closeSheet(); });
  document.getElementById("closeSheet").onclick = closeSheet;
  document.getElementById("closeSheet").focus({preventScroll:true});
}
function privacy(){
  openSheet(`<h2>Confidentialité</h2>
    <h3>Ce que le quiz enregistre</h3><p>Si tu crées un compte : ton adresse e-mail (pour te connecter), le prénom et l’agence que tu choisis, tes résultats (scores, étoiles, badges), tes réponses aux questions (pour repérer les questions difficiles) et les erreurs que tu signales.</p>
    <h3>À quoi ça sert</h3><p>Uniquement à te reconnaître, à garder ta progression sur tous tes appareils et à afficher le classement. Aucune publicité, aucune revente.</p>
    <h3>Qui voit quoi</h3><p>Les joueurs connectés voient ton prénom, ton agence et tes points au classement. Ton adresse e-mail n’est jamais affichée aux autres joueurs. Le responsable du quiz (administrateur) voit en plus ton adresse e-mail, ta dernière connexion et tes résultats, et peut supprimer ton compte.</p>
    <h3>Où sont les données</h3><p>Chez Supabase, sur un serveur en Europe.</p>
    <h3>Supprimer ton compte</h3><p>À tout moment depuis « Mes trophées », bouton « Supprimer mon compte » : ton compte et tes résultats en ligne sont effacés définitivement.</p>
    <h3>Contact</h3><p>${esc(CONTACT)}</p>`, "Confidentialité");
}

/* ---------- Fiches (feuille superposée) ---------- */
function vignetteFiche(k){
  const F = FICHES[k] || {};
  if (F.img && IMG[F.img]) return `<img src="${IMG[F.img]}" alt="">`;
  const mots = (FAM[k] || k).replace(/[^A-Za-zÀ-ÿ0-9 ’'-]/g, " ").split(/[ ’'-]+/).filter(m => m.length > 1);
  return `<span class="fi-txt" aria-hidden="true">${esc(((mots[0] || "?")[0] + ((mots[1] || mots[0] || "")[mots[1] ? 0 : 1] || "")).toUpperCase())}</span>`;
}
function openFiche(f){
  const F = FICHES[f]; if (!F) return;
  openSheet(`${F.img && IMG[F.img] ? `<div class="qimg"><img src="${IMG[F.img]}" alt=""></div>` : ""}
    <h2>${FAM[f]}</h2>
    <div class="aspect">${F.aspect}</div>
    <h3>${F.usage ? "Composition" : "En bref"}</h3><p>${F.comp}</p>
    ${F.usage ? `<h3>Usages</h3><p>${F.usage}</p>` : ""}
    <div class="cle">À retenir : ${F.cle}</div>`, "Fiche " + FAM[f]);
}
function closeSheet(){ const s = document.getElementById("sheet"); if (s) s.remove(); }
document.addEventListener("keydown", e => { if (e.key === "Escape") closeSheet(); });

/* ---------- Écrans ---------- */
function accountCard(){
  if (!sb) return "";
  if (ME) return `<div class="acct"><span>✅ Connecté : <b>${esc(ME.email)}</b></span></div>`;
  if (LB.sent) return `<div class="acct"><b>Code envoyé à ${esc(LB.sent)}</b><span class="small">Tape le code à 6 chiffres reçu par e-mail (pense à regarder dans les indésirables).</span>
    <div class="acct-row"><input id="otp" inputmode="numeric" autocomplete="one-time-code" maxlength="10" placeholder="123456" aria-label="Code reçu par e-mail"><button class="btn btn-jaune" id="verifyOtp">Valider</button></div>
    <span class="small" id="acctMsg" role="status"></span>
    <button class="linkbtn" id="resend">Changer d’adresse ou recevoir un nouveau code</button></div>`;
  const login = LB.mode === "login";
  return `<div class="acct">
    <div class="toggle" role="group" aria-label="Compte"><button data-m="signup" aria-pressed="${!login}">Créer un compte</button><button data-m="login" aria-pressed="${login}">Se connecter</button></div>
    <span class="small">${login ? "Tu as déjà un compte ? Saisis ton e-mail : tu reçois un code de connexion à 6 chiffres, sans mot de passe. Ton nom, ton agence et ta progression seront récupérés." : "Pour apparaître au classement et retrouver ta progression sur tous tes appareils. Remplis d’abord ton prénom, ton nom et ton agence ci-dessous, puis ton e-mail : tu reçois un code à 6 chiffres, sans mot de passe."}</span>
    <div class="acct-row"><input id="email" type="email" inputmode="email" autocomplete="email" placeholder="ton.email@exemple.fr" aria-label="Ton adresse e-mail"><button class="btn btn-jaune" id="sendLink">Recevoir mon code</button></div>
    <span class="small" id="acctMsg" role="status"></span>
  </div>`;
}
function home(){
  stopTimer(); onLB = null; CUR = home;
  $app.innerHTML = `
  <section class="home">
    <div class="home-top">
      <img class="logo" src="${IMG.logo}" alt="B comme bois">
      ${S.name ? `<button class="icon-btn" id="toProfile" aria-label="Mes trophées">🏆</button>` : ""}
    </div>
    <div class="hero"><img src="${IMG.hero}" alt=""><span class="badge-q">${Q.length} questions · 8 niveaux</span></div>
    <div>
      <h1 class="title">Quiz panneaux d’agencement</h1>
      <p class="sub">Mélaminé, compact, solid surface, massif… Choisis toujours le bon panneau.</p>
    </div>
    ${accountCard()}
    <div class="field">
      <label for="name">Ton prénom</label>
      <input id="name" autocomplete="given-name" maxlength="24" value="${esc(S.name)}" placeholder="Ex. Robin">
    </div>
    <div class="field">
      <label for="nom">Ton nom</label>
      <input id="nom" autocomplete="family-name" maxlength="40" value="${esc(S.nom || "")}" placeholder="Ex. Bouney">
    </div>
    <div class="field">
      <label id="agl">Ton agence${sb && (ME || LB.mode !== "login") ? " <span class=\"req\">obligatoire</span>" : ""}</label>
      <div class="chips" role="group" aria-labelledby="agl">
        ${AGENCES.map(a=>`<button class="chip" data-a="${a}" aria-pressed="${S.agence===a}">${a}</button>`).join("")}
      </div>
      <span class="small" id="agMsg" role="status" style="color:var(--rouge)"></span>
    </div>
    <div class="stack">
      <button class="btn btn-main" id="play">Jouer</button>
      <button class="btn btn-sec" id="rev">Réviser sans chrono</button>
      <button class="btn btn-sec" id="fiches">Fiches panneaux</button>
    </div>
    <p class="small">Ton prénom et ton agence apparaissent dans le classement. <button class="linkbtn" id="priv" style="font-size:13px;padding:0">Confidentialité</button></p>
  </section>`;
  $app.querySelectorAll(".chip").forEach(b => b.onclick = () => {
    S.agence = (S.agence === b.dataset.a && !ME) ? "" : b.dataset.a; save(); pushScore();
    const m = document.getElementById("agMsg"); if (m) m.textContent = "";
    $app.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", c.dataset.a === S.agence));
  });
  const keep = () => { S.name = document.getElementById("name").value.trim(); S.nom = document.getElementById("nom").value.trim(); save(); pushScore(); };
  $app.querySelectorAll(".acct .toggle button").forEach(b => b.onclick = () => { keep(); LB.mode = b.dataset.m; home(); });
  document.getElementById("play").onclick = () => {
    keep();
    if (ME && (!S.name || !S.nom)) { const m = document.getElementById("agMsg"); if (m) m.textContent = "Indique ton prénom et ton nom pour jouer."; document.getElementById(S.name ? "nom" : "name").focus(); return; }
    if (ME && !AGENCES.includes(S.agence)) { const m = document.getElementById("agMsg"); if (m) m.textContent = "Choisis ton agence pour jouer."; document.getElementById("agl").scrollIntoView({block:"center"}); return; }
    map("jeu");
  };
  document.getElementById("rev").onclick = () => { keep(); map("revision"); };
  document.getElementById("fiches").onclick = () => { keep(); fiches("home"); };
  const tp = document.getElementById("toProfile"); if (tp) tp.onclick = () => { keep(); profile(); };
  document.getElementById("priv").onclick = privacy;
  const rs = document.getElementById("resend"); if (rs) rs.onclick = () => { LB.sent = ""; keep(); home(); };
  const vo = document.getElementById("verifyOtp");
  if (vo) vo.onclick = async () => {
    const code = document.getElementById("otp").value.replace(/\D/g, ""), msg = document.getElementById("acctMsg");
    if (code.length < 6) { msg.textContent = "Le code fait 6 chiffres."; return; }
    vo.disabled = true; msg.textContent = "Vérification…";
    const {error} = await sb.auth.verifyOtp({email: LB.sent, token: code, type: "email"});
    vo.disabled = false;
    if (error) { msg.textContent = "Code incorrect ou expiré. Vérifie-le, ou demande un nouveau code."; return; }
    LB.sent = ""; home();
  };
  const sl = document.getElementById("sendLink");
  if (sl) sl.onclick = async () => {
    const em = document.getElementById("email").value.trim(), msg = document.getElementById("acctMsg");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { msg.textContent = "Vérifie ton adresse e-mail."; return; }
    if (LB.mode !== "login" && !document.getElementById("name").value.trim()) { msg.textContent = "Indique ton prénom avant de créer ton compte."; document.getElementById("name").focus(); return; }
    if (LB.mode !== "login" && !document.getElementById("nom").value.trim()) { msg.textContent = "Indique ton nom avant de créer ton compte."; document.getElementById("nom").focus(); return; }
    if (LB.mode !== "login" && !AGENCES.includes(S.agence)) { msg.textContent = "Choisis ton agence avant de créer ton compte."; document.getElementById("agl").scrollIntoView({block:"center"}); return; }
    keep(); sl.disabled = true; msg.textContent = "Envoi en cours…";
    const err = await sendLink(em, LB.mode !== "login");
    sl.disabled = false;
    if (err) { msg.textContent = /signup|not allowed|not found/i.test(err.message||"") ? "Aucun compte avec cette adresse : choisis « Créer un compte »." : /rate|limit|security/i.test(err.message||"") ? "Trop de demandes pour l’instant. Réessaie dans quelques minutes." : "L’envoi n’a pas marché. Réessaie dans un instant."; return; }
    LB.sent = em; home();
  };
}

function map(mode){
  stopTimer(); onLB = null; CUR = null;
  const jeu = mode === "jeu";
  $app.innerHTML = `
  <div class="topbar">
    <button class="icon-btn" id="back" aria-label="Retour">←</button>
    <h2>${jeu ? (S.name ? "À toi, "+esc(S.name) : "Niveaux") : "Révision"}</h2>
    ${jeu ? `<span class="pill">${fmt(totalPts())} pts</span>` : ""}
  </div>
  ${jeu ? `<div class="nav3${ME && ME.admin ? " nav4" : ""}">
      <button id="nLb"><span>🏅</span>Classement</button>
      <button id="nFi"><span>📘</span>Fiches</button>
      <button id="nTr"><span>🏆</span>Trophées</button>
      ${ME && ME.admin ? `<button id="nAd"><span>🛠️</span>Admin</button>` : ""}
    </div>` : `<p class="small" style="margin:-6px 0 12px">Tous les niveaux sont ouverts, sans chrono. Les scores ne comptent pas.</p>`}
  <div class="map">
    ${LEVELS.map(lv=>{
      const open = !jeu || unlocked(lv.n);
      const p = S.prog[lv.n] || {};
      return `<button class="lvl${open?"":" locked"}${lv.bonus?" bonus":""}" data-l="${lv.n}" ${open?"":'aria-disabled="true"'}>
        ${tile(lv)}
        <span class="lvl-info">${lv.bonus?'<span class="tag">BONUS</span>':""}<h3>${lv.t}</h3><p>${lv.d} · ${PER[lv.n]} questions</p>
          ${open ? (jeu ? `<span class="stars">${[1,2,3].map(i=>starSVG(i<=(p.stars||0))).join("")}</span>` : "") : `<span class="lock">🔒 Réussis le niveau ${lv.n-1} à 70 %</span>`}
        </span></button>`;
    }).join("")}
  </div>`;
  document.getElementById("back").onclick = home;
  if (jeu){
    document.getElementById("nLb").onclick = leaderboard;
    document.getElementById("nFi").onclick = () => fiches("map");
    document.getElementById("nTr").onclick = profile;
    const na = document.getElementById("nAd"); if (na) na.onclick = admin;
  }
  $app.querySelectorAll(".lvl").forEach(b => b.onclick = () => {
    const n = +b.dataset.l;
    if (jeu && !unlocked(n)) { b.animate && b.animate([{transform:"translateX(-5px)"},{transform:"translateX(5px)"},{transform:"none"}],{duration:250}); return; }
    start(n, mode);
  });
  window.scrollTo(0,0);
}

/* ---------- Partie ---------- */
let G = null, T = null;

function start(n, mode, custom){
  const pool = custom || shuffle(poolNiveau(n)).slice(0, PER[n]);
  G = {n, mode, qs: custom ? shuffle(custom) : pool, i:0, score:0, streak:0, maxStreak:0, ok:0, times:[], wrong:[]};
  question();
}

function question(){
  CUR = null;
  const q = G.qs[G.i];
  const opts = shuffle(q.a.map((t,k)=>({t, ok:k===0})));
  G.opts = opts; G.t0 = performance.now(); G.done = false;
  const jeu = G.mode==="jeu";
  const label = G.mode==="erreurs" ? "Mes erreurs" : "Révision";
  $app.innerHTML = `
  <div class="hud">
    <button class="icon-btn" id="quit" aria-label="Quitter">✕</button>
    ${jeu ? "" : `<span class="pill">${label}</span>`}
    <span class="spacer"></span>
    ${jeu && G.streak>=3 ? `<span class="combo">x${G.streak>=5?3:2} série</span>` : ""}
    ${jeu ? `<span class="pill" id="score">${fmt(G.score)} pts</span>` : ""}
  </div>
  <div class="progress"><span style="width:${(G.i/G.qs.length)*100}%"></span></div>
  ${jeu ? `<div class="timer" id="timer"><span id="tbar"></span></div>` : `<div style="height:16px"></div>`}
  <div class="qcount"><span>Question ${G.i+1} sur ${G.qs.length}${G.n===NIV_BONUS?" · Le bon conseil":G.n===NIV_EXPERT?" · Pour les experts":""}</span>${typeof pastilleFam === "function" ? pastilleFam(q) : ""}</div>
  ${q.img ? `<div class="qimg"><img src="${IMG[q.img]}" alt=""></div>` : ""}
  <h2 class="prompt">${esc(q.q)}</h2>
  <div class="answers">
    ${opts.map((o,k)=>`<button class="ans" data-k="${k}"><span class="k">${"ABC"[k]}</span><span>${esc(o.t)}</span></button>`).join("")}
  </div>
  <div id="fb"></div>`;
  document.getElementById("quit").onclick = () => map(G.mode==="revision" ? "revision" : "jeu");
  $app.querySelectorAll(".ans").forEach(b => b.onclick = () => answer(+b.dataset.k));
  window.scrollTo(0,0);
  if (jeu) runTimer();
}

function runTimer(){
  stopTimer();
  const bar = document.getElementById("tbar"), box = document.getElementById("timer"), D = TIME(G.n);
  const tick = () => {
    if (document.getElementById("sheet")) { T = requestAnimationFrame(tick); return; }
    const el = performance.now() - G.t0, r = Math.max(0, 1 - el/D);
    if (bar) bar.style.transform = `scaleX(${r})`;
    if (box) box.classList.toggle("hurry", r < .25);
    if (r <= 0) { answer(null); return; }
    T = requestAnimationFrame(tick);
  };
  T = requestAnimationFrame(tick);
}
function stopTimer(){ if (T) cancelAnimationFrame(T); T = null; }

function answer(k){
  if (G.done) return; G.done = true; stopTimer();
  const el = (performance.now() - G.t0)/1000;
  const good = k !== null && G.opts[k].ok;
  const jeu = G.mode==="jeu";
  const q = G.qs[G.i];
  if (G.mode !== "erreurs" && FICHES[q.f]) { S.fam[q.f] = S.fam[q.f] || {ok:0,n:0}; S.fam[q.f].n++; if (good) S.fam[q.f].ok++; }
  let gain = 0;
  if (good){
    G.ok++; G.streak++; G.maxStreak = Math.max(G.maxStreak, G.streak); G.times.push(el);
    if (jeu){
      const bonus = el < 10 ? Math.round(50*(10-el)/10) : 0;
      const mult = G.streak>=5 ? 3 : G.streak>=3 ? 2 : 1;
      gain = (100 + bonus) * mult; G.score += gain;
    }
  } else {
    G.streak = 0; G.times.push(TIME(G.n)/1000); G.wrong.push(q);
    if (navigator.vibrate) try { navigator.vibrate(120); } catch(e) {}
  }
  save();
  if (G.mode !== "erreurs") logReponse(q, good, el);
  $app.querySelectorAll(".ans").forEach((b,i) => {
    b.disabled = true;
    if (G.opts[i].ok) b.classList.add("ok");
    else if (i === k) b.classList.add("ko");
    else b.classList.add("dim");
  });
  if (jeu){ const sc = document.getElementById("score"); if (sc) sc.textContent = fmt(G.score)+" pts"; }
  const last = G.i === G.qs.length-1;
  const title = good ? (G.streak>=3 ? `Bien joué, série de ${G.streak} !` : "Bien joué !") : (k===null ? "Temps écoulé" : "Raté");
  document.getElementById("fb").innerHTML = `
    <div class="feedback ${good?"good":"bad"}">
      <h3>${title}${gain ? ` <span class="gain">+${gain}</span>` : ""}</h3>
      <p>${esc(q.x)}</p>
      ${FICHES[q.f] ? `<button class="linkbtn" id="fiche">Voir la fiche ${esc(FAM[q.f])}</button> ` : ""}<button class="linkbtn" id="report"${FICHES[q.f] ? ` style="margin-left:12px"` : ""}>Signaler une erreur</button>
      <button class="btn ${good?"btn-main":"btn-jaune"}" id="next">${last ? "Voir le résultat" : "Question suivante"}</button>
    </div>`;
  { const bf = document.getElementById("fiche"); if (bf) bf.onclick = () => openFiche(q.f); }
  document.getElementById("report").onclick = () => reportQuestion(q);
  const nx = document.getElementById("next"); nx.focus({preventScroll:true});
  nx.scrollIntoView({behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block:"nearest"});
  nx.onclick = () => { if (last) end(); else { G.i++; question(); } };
}

function end(){
  const jeu = G.mode==="jeu";
  const pct = G.ok / G.qs.length;
  const passed = pct >= .7;
  const stars = !passed ? 0 : pct === 1 ? 3 : pct >= .85 ? 2 : 1;
  const lv = LEVELS[G.n-1];
  const newB = [];
  let justCert = false;
  if (jeu){
    const was = certified();
    const p = S.prog[G.n] || {best:0, stars:0};
    G.record = G.score > p.best;
    p.best = Math.max(p.best, G.score); p.stars = Math.max(p.stars, stars);
    S.prog[G.n] = p;
    const give = id => { if (!S.badges.includes(id)) { S.badges.push(id); newB.push(id); } };
    if (pct === 1) { if (lv.badge) give(lv.badge); give("sansfaute"); }
    if (passed && G.times.reduce((a,b)=>a+b,0)/G.times.length < 5) give("eclair");
    if (G.maxStreak >= 10) give("serie10");
    if (!was && certified()) { justCert = true; S.certDate = new Date().toISOString(); give("diplome"); }
    save(); pushScore();
  }
  const nextOpen = jeu && passed && (G.n < 8 || [11,12,13,15,17,19,20,21,23,24,25,27,28,29,31,32,33,34,35].includes(G.n));
  const errs = G.wrong.length;
  const back = G.mode==="revision" ? "revision" : "jeu";
  const head = G.mode==="erreurs" ? (errs ? "Encore un effort" : "Erreurs corrigées !")
             : !jeu ? "Révision terminée"
             : passed ? (stars===3 ? "Sans faute !" : "Niveau réussi") : "Presque";
  $app.innerHTML = `
  <section class="end">
    <h2 style="font-size:26px;font-weight:800">${head}</h2>
    <p class="sub">${G.mode==="erreurs" ? "Révision de tes erreurs · " : ""}${lv.t}</p>
    ${jeu ? `<div class="big-stars">${[1,2,3].map(i=>starSVG(i<=stars)).join("")}</div>
      <div class="score">${fmt(G.score)}</div>
      <p class="small">points${G.record && G.score>0 ? " · nouveau record" : ""}</p>` : ""}
    <div class="stat">
      <span class="pill">${G.ok}/${G.qs.length} bonnes réponses</span>
      ${jeu ? `<span class="pill">Meilleure série : ${G.maxStreak}</span>` : ""}
    </div>
    ${!passed && jeu ? `<p class="small" style="margin-bottom:18px">Il faut 70 % de bonnes réponses pour ${G.n<5?"débloquer la suite":"gagner des étoiles"}.</p>` : ""}
    ${newB.map(id=>`<div class="newbadge"><span class="bdg"><span class="ico">${BADGES[id].i}</span></span><span><b>Badge gagné : ${BADGES[id].t}</b><br><span class="small">${BADGES[id].d}</span></span></div>`).join("")}
    <div class="stack">
      ${justCert ? `<button class="btn btn-jaune" id="toCert">🎓 Voir mon certificat</button>` : ""}
      ${errs ? `<button class="btn ${passed||!jeu?"btn-sec":"btn-main"}" id="errs">Revoir mes erreurs (${errs})</button>` : ""}
      ${nextOpen ? `<button class="btn btn-main" id="nextLvl">Niveau suivant</button>` : ""}
      <button class="btn btn-sec" id="again">${G.mode==="erreurs" ? "Rejouer le niveau" : "Rejouer (nouvelles questions)"}</button>
      ${jeu ? `<button class="btn btn-sec" id="toLb">Voir le classement</button>` : ""}
      <button class="btn btn-sec" id="toMap">Retour aux niveaux</button>
    </div>
  </section>`;
  const on = (id, fn) => { const e = document.getElementById(id); if (e) e.onclick = fn; };
  const wrong = G.wrong.slice(), n = G.n, mode = G.mode;
  on("errs", () => start(n, "erreurs", wrong));
  on("again", () => start(n, mode==="erreurs" ? "jeu" : mode));
  on("toMap", () => map(back));
  on("nextLvl", () => start(n+1, "jeu"));
  on("toLb", leaderboard);
  on("toCert", certificate);
  window.scrollTo(0,0);
  if ((jeu && passed) || (mode==="erreurs" && !errs)) confetti();
}

/* ---------- Classement ---------- */
let lbFilter = "Toutes";
async function loadLB(){
  if (!sb || !ME) return;
  LB.state = "loading"; refreshLB();
  const timer = setTimeout(() => { if (LB.state === "loading") { LB.state = "slow"; refreshLB(); } }, 10000);
  try {
    await pushScore();
    const {data, error} = await sb.from("joueurs").select("id,prenom,nom,agence,total,etoiles,certifie").gt("total", 0).order("total", {ascending:false}).limit(200);
    clearTimeout(timer);
    if (error) throw error;
    LB.rows = data || []; LB.state = "ready";
  } catch(e) { clearTimeout(timer); LB.state = "error"; }
  refreshLB();
}
function leaderboard(){
  stopTimer(); CUR = leaderboard;
  const draw = () => {
    let body;
    if (!sb) body = `<div class="note">Le classement n’est pas disponible pour le moment. Tes scores restent enregistrés sur cet appareil.</div>`;
    else if (!ME) body = `<div class="note">Connecte-toi pour voir le classement et y apparaître. C’est gratuit et sans mot de passe.</div><div style="height:12px"></div><button class="btn btn-main" id="goLogin">Créer mon compte</button>`;
    else if (LB.state === "init" || LB.state === "loading") body = `<div class="note">Chargement du classement…</div>`;
    else if (LB.state === "slow") body = `<div class="note">Le classement met du temps à répondre. Réessaie dans un instant.</div>`;
    else if (LB.state === "error") body = `<div class="note">Le classement n’est pas disponible pour le moment.</div>`;
    else {
      const rows = LB.rows.filter(r => lbFilter === "Toutes" || r.agence === lbFilter);
      body = rows.length ? `<div class="lb">${rows.map((r,i)=>`
          <div class="lbrow${r.id===ME.id?" me":""}">
            <span class="rank${i<3?" r"+(i+1):""}">${i+1}</span>
            <span class="lbname"><b>${esc(r.prenom||"Anonyme")}${r.nom ? " " + esc(r.nom.trim().charAt(0).toUpperCase()) + "." : ""}${r.certifie?" 🎓":""}</b><small>${esc(r.agence||"—")} · ${Number(r.etoiles)||0} ★</small></span>
            <span class="lbpts">${fmt(r.total)} pts</span>
          </div>`).join("")}</div>`
        : `<div class="note">Personne n’a encore de score${lbFilter!=="Toutes"?" pour "+esc(lbFilter):""}. Joue un niveau pour ouvrir le bal.</div>`;
    }
    const box = document.getElementById("lbBody"); if (box) box.innerHTML = body;
    const gl = document.getElementById("goLogin"); if (gl) gl.onclick = home;
  };
  $app.innerHTML = `
  <div class="topbar">
    <button class="icon-btn" id="back" aria-label="Retour">←</button>
    <h2>Classement</h2>
    ${ME ? `<button class="icon-btn" id="reload" aria-label="Actualiser">↻</button>` : ""}
  </div>
  <div class="chips" style="margin-bottom:14px" role="group" aria-label="Filtrer par agence">
    ${["Toutes"].concat(AGENCES).map(a=>`<button class="chip" data-a="${a}" aria-pressed="${lbFilter===a}">${a}</button>`).join("")}
  </div>
  <div id="lbBody"></div>
  <p class="small" style="margin-top:14px">Le classement additionne tes meilleurs scores de chaque niveau.</p>`;
  document.getElementById("back").onclick = () => map("jeu");
  const rl = document.getElementById("reload"); if (rl) rl.onclick = loadLB;
  $app.querySelectorAll(".chip").forEach(b => b.onclick = () => {
    lbFilter = b.dataset.a;
    $app.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", c.dataset.a === lbFilter));
    draw();
  });
  onLB = draw; draw();
  if (ME && LB.state !== "loading") loadLB();
  window.scrollTo(0,0);
}

/* ---------- Fiches ---------- */
function fiches(from){
  stopTimer(); onLB = null; CUR = null;
  $app.innerHTML = `
  <div class="topbar">
    <button class="icon-btn" id="back" aria-label="Retour">←</button>
    <h2>Fiches panneaux</h2>
  </div>
  <p class="small" style="margin:-6px 0 14px">Les 20 fiches de l’Agencement. Touche une fiche pour réviser.</p>
  <div class="fgrid">
    ${Object.keys(FAM).map(f=>`<button class="fcard" data-f="${f}"><span class="fi">${vignetteFiche(f)}</span><b>${FAM[f]}</b><small>${FICHES[f].aspect}</small></button>`).join("")}
  </div>`;
  document.getElementById("back").onclick = () => from === "home" ? home() : map("jeu");
  $app.querySelectorAll(".fcard").forEach(b => b.onclick = () => openFiche(b.dataset.f));
  window.scrollTo(0,0);
}

/* ---------- Profil ---------- */
function profile(){
  stopTimer(); onLB = null; CUR = profile;
  const fams = Object.keys(FAM).filter(f=>S.fam[f]);
  const done = NIV_CERT.filter(n=>S.prog[n]&&S.prog[n].stars>0).length;
  $app.innerHTML = `
  <div class="topbar">
    <button class="icon-btn" id="back" aria-label="Retour">←</button>
    <h2>Mes trophées</h2>
    <span class="pill">${fmt(totalPts())} pts</span>
  </div>
  <div class="card certcard">
    <h3>🎓 Certificat Agencement · Conseiller certifié</h3>
    ${certified() ? `<button class="btn btn-jaune" id="cert">Voir mon certificat</button>`
      : `<p class="small" style="margin:0 0 8px">Réussis les 8 niveaux pour le débloquer : ${done}/8.</p><div class="bar" style="max-width:none"><span style="width:${done*12.5}%;background:#FCD415"></span></div>`}
  </div>
  <div class="card"><h3>Meilleurs scores</h3>
    ${LEVELS.map(lv=>{const p=S.prog[lv.n]||{};return `<div class="row"><span>${lv.bonus?"★":lv.expert?"◆":lv.mod?MODULES[lv.mod].nom+" "+lv.lab+" ·":lv.gamme?"Gamme "+lv.lab+" ·":lv.n+"."} ${lv.t}</span><span class="stars">${[1,2,3].map(i=>starSVG(i<=(p.stars||0))).join("")}</span><b style="min-width:62px;text-align:right">${fmt(p.best)}</b></div>`}).join("")}
  </div>
  <div class="card"><h3>Badges (${S.badges.length}/${Object.keys(BADGES).length})</h3>
    <div class="badges">${Object.entries(BADGES).map(([id,b])=>`<div class="bdg${S.badges.includes(id)?"":" off"}"><span class="ico">${b.i}</span><span><b>${b.t}</b><small>${b.d}</small></span></div>`).join("")}</div>
  </div>
  <div class="card"><h3>Réussite par panneau</h3>
    ${fams.length ? fams.map(f=>{const s=S.fam[f];const r=Math.round(100*s.ok/s.n);return `<button class="row famrow" data-f="${f}"><span>${FAM[f]} ›</span><span class="bar"><span style="width:${r}%"></span></span><b style="min-width:40px;text-align:right">${r} %</b></button>`}).join("") : `<p class="small" style="margin:0">Joue un premier niveau pour voir tes points forts.</p>`}
  </div>
  <div class="card"><h3>Mon compte</h3>
    ${ME ? `<p class="small" style="margin:0 0 10px">Connecté avec ${esc(ME.email)}. Ta progression est sauvegardée en ligne.</p>
      <div class="stack"><button class="btn btn-sec" id="logout">Se déconnecter</button><button class="linkbtn" id="delAcct" style="color:var(--rouge)">Supprimer mon compte</button></div>`
    : `<p class="small" style="margin:0 0 10px">Pas connecté : ta progression reste seulement sur cet appareil.</p><button class="btn btn-main" id="goLogin2">Créer mon compte</button>`}
    <button class="linkbtn" id="priv2">Confidentialité</button>
  </div>
  <div class="card"><h3>Affichage</h3>
    <div class="toggle" role="group" aria-label="Thème">
      ${[["","Auto"],["light","Clair"],["dark","Sombre"]].map(([v,l])=>`<button data-t="${v}" aria-pressed="${S.theme===v}">${l}</button>`).join("")}
    </div>
  </div>
  <button class="btn btn-sec" id="reset">Effacer ma progression</button>`;
  document.getElementById("back").onclick = () => map("jeu");
  const c = document.getElementById("cert"); if (c) c.onclick = certificate;
  document.getElementById("priv2").onclick = privacy;
  const g2 = document.getElementById("goLogin2"); if (g2) g2.onclick = home;
  const lo = document.getElementById("logout"); if (lo) lo.onclick = async () => { await sb.auth.signOut(); ME = null; profile(); };
  const da = document.getElementById("delAcct");
  if (da) da.onclick = async () => {
    if (!confirm("Supprimer définitivement ton compte et tes résultats en ligne ? Cette action est irréversible.")) return;
    da.disabled = true;
    const {error} = await sb.rpc("supprimer_mon_compte");
    if (error) { da.disabled = false; alert("La suppression n’a pas marché. Réessaie dans un instant."); return; }
    await sb.auth.signOut(); ME = null; profile();
  };
  $app.querySelectorAll(".famrow").forEach(b => b.onclick = () => openFiche(b.dataset.f));
  $app.querySelectorAll(".toggle button").forEach(b => b.onclick = () => { S.theme = b.dataset.t; S.themeAuto = !S.theme; save(); applyTheme(); profile(); });
  document.getElementById("reset").onclick = () => {
    if (confirm("Effacer tous tes scores, étoiles et badges sur cet appareil ?")) { const n=S.name, a=S.agence, t=S.theme, ta=S.themeAuto; S = fresh(); S.name=n; S.agence=a; S.theme=t; S.themeAuto=ta; save(); profile(); }
  };
  window.scrollTo(0,0);
}

/* ---------- Certificat ---------- */
function certificate(){
  stopTimer(); onLB = null; CUR = null;
  if (!certified()) { profile(); return; }
  if (!S.certDate) { S.certDate = new Date().toISOString(); save(); }
  const d = new Date(S.certDate).toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"});
  const st = NIV_CERT.reduce((s,n)=>s+(S.prog[n].stars||0),0);
  $app.innerHTML = `
  <div class="topbar">
    <button class="icon-btn" id="back" aria-label="Retour">←</button>
    <h2>Mon certificat</h2>
  </div>
  <div class="cert">
    <img src="${IMG.logo}" alt="B comme bois">
    <div class="k">Certificat</div>
    <h2>${maitre() ? "Maître<br>panneautier" : "Expert panneaux<br>d’agencement"}</h2>
    <p>décerné à</p>
    <div class="who">${esc([S.name, S.nom].filter(Boolean).join(" ") || "Expert anonyme")}</div>
    ${S.agence && S.agence!=="Autre" ? `<p><b>${esc(S.agence)}</b></p>` : ""}
    <div class="cstars">${Array.from({length:15},(_,i)=>`<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill="${i<st?'#FCD415':'#E6D9CE'}"/></svg>`).join("")}</div>
    <p>${st}/24 étoiles · ${fmt(totalPts())} points</p>
    <p>Les 20 familles de panneaux maîtrisées le ${d}</p>
  </div>
  <p class="small" style="text-align:center">Fais une capture d’écran pour le garder ou le partager.</p>`;
  document.getElementById("back").onclick = profile;
  window.scrollTo(0,0);
}

/* ---------- Confettis ---------- */
function confetti(){
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = document.getElementById("confetti"), x = c.getContext("2d");
  const W = c.width = innerWidth * devicePixelRatio, H = c.height = innerHeight * devicePixelRatio;
  c.style.width = innerWidth+"px"; c.style.height = innerHeight+"px";
  const cols = ["#FCD415","#F08A2B","#DE1729","#C77660","#E5AB85"];
  const P = Array.from({length:120}, () => ({x:Math.random()*W, y:-Math.random()*H*.5, w:(6+Math.random()*8)*devicePixelRatio, h:(10+Math.random()*10)*devicePixelRatio, vy:(2+Math.random()*3)*devicePixelRatio, vx:(Math.random()-.5)*2*devicePixelRatio, r:Math.random()*6, vr:(Math.random()-.5)*.2, c:cols[Math.floor(Math.random()*cols.length)]}));
  const t0 = performance.now();
  (function frame(t){
    x.clearRect(0,0,W,H);
    P.forEach(p => { p.y+=p.vy; p.x+=p.vx; p.r+=p.vr; x.save(); x.translate(p.x,p.y); x.rotate(p.r); x.fillStyle=p.c; x.fillRect(-p.w/2,-p.h/2,p.w,p.h); x.restore(); });
    if (t - t0 < 2600) requestAnimationFrame(frame); else x.clearRect(0,0,W,H);
  })(t0);
}

initSB();
home();
