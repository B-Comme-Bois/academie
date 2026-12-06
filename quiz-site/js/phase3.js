/* ---------- Phase 3 : app installable, classement par agence, défi de la semaine, partage ---------- */
(function addPhase3Styles(){
  const css = `
  .defi{display:flex;align-items:center;gap:14px;width:100%;text-align:left;border-radius:20px;padding:16px;margin:4px 0 18px;
    background:linear-gradient(135deg,#C77660,#A85E4A);color:#fff;box-shadow:0 4px 0 #8E4E3D}
  .defi .ico{flex:none;width:56px;height:56px;border-radius:16px;background:#FCD415;display:grid;place-items:center;font-size:28px}
  .defi h3{font-size:17px;font-weight:800;margin:0}
  .defi p{margin:2px 0 0;font-size:13px;opacity:.92}
  .defi .go{flex:none;background:#fff;color:#A85E4A;font-weight:800;border-radius:999px;padding:8px 14px;font-size:14px}
  .install{display:flex;gap:12px;align-items:center;background:var(--surface);border-radius:16px;padding:12px 14px}
  .install img{width:44px;height:44px;border-radius:12px;flex:none}
  .install b{display:block;font-size:14px}
  .install span{font-size:12px;color:var(--muted)}
  .install .btn{width:auto;min-height:40px;padding:6px 14px;font-size:14px;margin-left:auto;flex:none}
  .agrow{display:flex;align-items:center;gap:12px;background:var(--surface);border-radius:14px;padding:12px 14px;margin-bottom:8px}
  .agrow.me{outline:3px solid var(--jaune)}
  .agbar{height:8px;background:var(--surface2);border-radius:4px;overflow:hidden;margin-top:6px}
  .agbar span{display:block;height:100%;background:var(--terra)}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
})();

/* ---------- App installable ---------- */
let installEvt = null;
const isStandalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isMobile = () => isIOS() || /android|mobile/i.test(navigator.userAgent) || matchMedia("(pointer: coarse)").matches;
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => { navigator.serviceWorker.register("sw.js").catch(() => {}); });
}
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; if (CUR === home) home(); });
window.addEventListener("appinstalled", () => { installEvt = null; if (CUR === home) home(); });

function installCard(){
  if (isStandalone() || !isMobile()) return "";
  try { if (localStorage.getItem("bcb-install-ferme") === "1") return ""; } catch(e) {}
  if (installEvt) return `<div class="install"><img src="quiz-site/img/icon-192.png" alt=""><div><b>Installe l’app sur ton téléphone</b><span>Une icône sur ton écran d’accueil, en plein écran.</span></div><button class="btn btn-jaune" id="doInstall">Installer</button></div>`;
  if (isIOS()) return `<div class="install"><img src="quiz-site/img/icon-192.png" alt=""><div><b>Ajoute le quiz à ton écran d’accueil</b><span>Dans Safari : touche Partager <span aria-hidden="true">⬆️</span>, puis « Sur l’écran d’accueil ».</span></div><button class="linkbtn" id="closeInstall" aria-label="Masquer">✕</button></div>`;
  return "";
}
const _home = window.home;
window.home = function(){
  _home();
  const card = installCard(); if (!card) return;
  const top = $app.querySelector(".home-top"); if (!top) return;
  top.insertAdjacentHTML("afterend", card);
  const di = document.getElementById("doInstall");
  if (di) di.onclick = async () => { if (!installEvt) return; installEvt.prompt(); try { await installEvt.userChoice; } catch(e) {} installEvt = null; window.home(); };
  const ci = document.getElementById("closeInstall");
  if (ci) ci.onclick = () => { try { localStorage.setItem("bcb-install-ferme", "1"); } catch(e) {} window.home(); };
};
CUR = window.home;

/* ---------- Défi de la semaine ---------- */
function isoWeek(d){
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return {y: t.getUTCFullYear(), w: Math.ceil(((t - y0) / 86400000 + 1) / 7)};
}
const DEFI = {key:"", num:0, mine:undefined};
(function(){ const {y, w} = isoWeek(new Date()); DEFI.key = `${y}-S${String(w).padStart(2,"0")}`; DEFI.num = w; })();

function seeded(str){
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return function(){ h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}
function defiQuestions(){
  // Une question ajoutée en cours de semaine n’entre dans le défi qu’à partir de sa date « des » : le défi en cours ne change pas
  const l = new Date(); l.setDate(l.getDate() - (l.getDay() + 6) % 7);
  const lundi = `${l.getFullYear()}-${String(l.getMonth() + 1).padStart(2, "0")}-${String(l.getDate()).padStart(2, "0")}`;
  const rnd = seeded("bcb-" + DEFI.key), idx = Q.map((_, i) => i).filter(i => !Q[i].des || Q[i].des <= lundi);
  for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return idx.slice(0, 10).map(i => Q[i]);
}
async function loadMyDefi(){
  if (!sb || !ME) { DEFI.mine = null; return; }
  try {
    const {data} = await sb.from("defis").select("score,bonnes").eq("joueur", ME.id).eq("semaine", DEFI.key).maybeSingle();
    DEFI.mine = data || null;
  } catch(e) { DEFI.mine = null; }
}
function defiStatus(){
  if (!ME) return "Connecte-toi pour que ton score compte";
  if (DEFI.mine === undefined) return "…";
  if (DEFI.mine) return `Ton score : ${fmt(DEFI.mine.score)} pts · ${DEFI.mine.bonnes}/10`;
  return "10 questions · 1 seule tentative compte";
}
const _map = window.map;
window.map = function(mode){
  _map(mode);
  if (mode !== "jeu") return;
  const m = $app.querySelector(".map"); if (!m) return;
  m.insertAdjacentHTML("beforebegin", `<button class="defi" id="defiGo">
    <span class="ico" aria-hidden="true">🎯</span>
    <span style="flex:1;min-width:0"><h3>Défi de la semaine ${DEFI.num}</h3><p id="defiSt">${esc(defiStatus())}</p></span>
    <span class="go">${DEFI.mine ? "Rejouer" : "Jouer"}</span></button>`);
  document.getElementById("defiGo").onclick = startDefi;
  if (ME && DEFI.mine === undefined) loadMyDefi().then(() => {
    const st = document.getElementById("defiSt"); if (st) st.textContent = defiStatus();
    const go = $app.querySelector("#defiGo .go"); if (go && DEFI.mine) go.textContent = "Rejouer";
  });
};

function startDefi(){
  G = {n:7, mode:"jeu", defi:true, qs: defiQuestions(), i:0, score:0, streak:0, maxStreak:0, ok:0, times:[], wrong:[]};
  question();
}

const _end = window.end;
window.end = function(){
  if (G && G.defi) return endDefi();
  _end();
  if (G && G.mode === "jeu") addShare(`J’ai fait ${fmt(G.score)} points au niveau « ${LEVELS[G.n-1].t} » du quiz panneaux d’agencement B comme bois (${G.ok}/${G.qs.length}). Tu fais mieux ?`);
};

async function endDefi(){
  const score = G.score, ok = G.ok, n = G.qs.length;
  let note = "";
  $app.innerHTML = `<section class="end"><h2 style="font-size:26px;font-weight:800">Défi de la semaine ${DEFI.num}</h2>
    <p class="sub">10 questions, les mêmes pour tout le monde</p>
    <div class="score" style="margin-top:18px">${fmt(score)}</div><p class="small">points</p>
    <div class="stat"><span class="pill">${ok}/${n} bonnes réponses</span><span class="pill">Meilleure série : ${G.maxStreak}</span></div>
    <p class="small" id="defiNote" style="margin-bottom:18px">Enregistrement…</p>
    <div class="stack">
      <button class="btn btn-main" id="toDefiLb">Voir le classement du défi</button>
      <button class="btn btn-sec" id="toMap">Retour aux niveaux</button>
    </div></section>`;
  document.getElementById("toDefiLb").onclick = () => { LBTAB = "defi"; leaderboard(); };
  document.getElementById("toMap").onclick = () => map("jeu");
  window.scrollTo(0,0);
  if (ok >= 7) confetti();
  addShare(`J’ai fait ${fmt(score)} points (${ok}/10) au défi de la semaine du quiz B comme bois. À toi de jouer !`);
  if (!sb || !ME) note = "Tu n’es pas connecté : ce score ne compte pas au classement du défi.";
  else if (DEFI.mine) note = "Tu avais déjà joué cette semaine : seul ton premier score compte.";
  else {
    const {error} = await sb.from("defis").insert({joueur: ME.id, semaine: DEFI.key, prenom: (S.name||"").slice(0,24), nom: (S.nom||"").slice(0,40), agence: AGENCES.includes(S.agence) ? S.agence : "", score: Math.min(score, 5000), bonnes: ok});
    if (!error) { DEFI.mine = {score, bonnes: ok}; note = "Ton score est enregistré au classement du défi. Rendez-vous lundi pour le prochain !"; }
    else if (String(error.code) === "23505") { await loadMyDefi(); note = "Tu avais déjà joué cette semaine : seul ton premier score compte."; }
    else note = "Ton score n’a pas pu être enregistré. Vérifie ta connexion.";
  }
  const el = document.getElementById("defiNote"); if (el) el.textContent = note;
}

/* ---------- Partage de score ---------- */
function addShare(text){
  const stack = $app.querySelector(".end .stack"); if (!stack) return;
  const url = "https://b-comme-bois.github.io/academie/";
  const b = document.createElement("button");
  b.className = "btn btn-jaune"; b.textContent = "Partager mon score";
  b.onclick = async () => {
    if (navigator.share) { try { await navigator.share({title: "Quiz B comme bois", text, url}); } catch(e) {} return; }
    window.open("https://wa.me/?text=" + encodeURIComponent(text + " " + url), "_blank", "noopener");
  };
  stack.prepend(b);
}

/* ---------- Classements : joueurs, agences, défi ---------- */
let LBTAB = "joueurs";
const DLB = {rows:null, state:"init"};
async function loadDefiLb(){
  if (!sb || !ME) return;
  DLB.state = "loading"; refreshLB();
  try {
    const {data, error} = await sb.from("defis").select("joueur,prenom,nom,agence,score,bonnes").eq("semaine", DEFI.key).order("score", {ascending:false}).limit(200);
    if (error) throw error;
    DLB.rows = data || []; DLB.state = "ready";
  } catch(e) { DLB.state = "error"; }
  refreshLB();
}
const shortName = r => esc(r.prenom || "Anonyme") + (r.nom ? " " + esc(r.nom.trim().charAt(0).toUpperCase()) + "." : "");

window.leaderboard = function(){
  stopTimer(); CUR = window.leaderboard;
  const draw = () => {
    const box = document.getElementById("lbBody"); if (!box) return;
    let body;
    if (!sb) body = `<div class="note">Le classement n’est pas disponible pour le moment. Tes scores restent enregistrés sur cet appareil.</div>`;
    else if (!ME) body = `<div class="note">Connecte-toi pour voir le classement et y apparaître. C’est gratuit et sans mot de passe.</div><div style="height:12px"></div><button class="btn btn-main" id="goLogin">Créer mon compte ou me connecter</button>`;
    else if (LBTAB === "defi") body = drawDefi();
    else if (LB.state === "init" || LB.state === "loading") body = `<div class="note">Chargement du classement…</div>`;
    else if (LB.state === "error" || LB.state === "slow") body = `<div class="note">Le classement n’est pas disponible pour le moment. Réessaie dans un instant.</div>`;
    else body = LBTAB === "agences" ? drawAgences() : drawJoueurs();
    box.innerHTML = body;
    const gl = document.getElementById("goLogin"); if (gl) gl.onclick = () => { LB.mode = "login"; window.home(); };
    $app.querySelectorAll(".chip[data-a]").forEach(b => b.onclick = () => {
      lbFilter = b.dataset.a;
      $app.querySelectorAll(".chip[data-a]").forEach(c => c.setAttribute("aria-pressed", c.dataset.a === lbFilter));
      draw();
    });
  };
  const tabs = [["joueurs","Joueurs"],["agences","Agences"],["defi","Défi de la semaine"]];
  $app.innerHTML = `
  <div class="topbar">
    <button class="icon-btn" id="back" aria-label="Retour">←</button>
    <h2>Classement</h2>
    ${ME ? `<button class="icon-btn" id="reload" aria-label="Actualiser">↻</button>` : ""}
  </div>
  <div class="toggle" role="group" aria-label="Type de classement" style="margin-bottom:14px">
    ${tabs.map(([k,l]) => `<button data-tab="${k}" aria-pressed="${LBTAB===k}">${l}</button>`).join("")}
  </div>
  <div id="lbBody"></div>`;
  document.getElementById("back").onclick = () => map("jeu");
  const rl = document.getElementById("reload"); if (rl) rl.onclick = () => { if (LBTAB === "defi") loadDefiLb(); else loadLB(); };
  $app.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => {
    LBTAB = b.dataset.tab;
    $app.querySelectorAll("[data-tab]").forEach(c => c.setAttribute("aria-pressed", c.dataset.tab === LBTAB));
    if (LBTAB === "defi" && DLB.state !== "loading") loadDefiLb();
    draw();
  });
  onLB = draw; draw();
  if (ME && LB.state !== "loading") loadLB();
  if (ME && LBTAB === "defi" && DLB.state !== "loading") loadDefiLb();
  window.scrollTo(0,0);
};

function drawJoueurs(){
  const rows = LB.rows.filter(r => lbFilter === "Toutes" || r.agence === lbFilter);
  return `<div class="chips" style="margin-bottom:14px" role="group" aria-label="Filtrer par agence">
    ${["Toutes"].concat(AGENCES).map(a=>`<button class="chip" data-a="${a}" aria-pressed="${lbFilter===a}">${a}</button>`).join("")}
  </div>` + (rows.length ? `<div class="lb">${rows.map((r,i)=>`
    <div class="lbrow${r.id===ME.id?" me":""}">
      <span class="rank${i<3?" r"+(i+1):""}">${i+1}</span>
      <span class="lbname"><b>${shortName(r)}${r.certifie?" 🎓":""}</b><small>${esc(r.agence||"—")} · ${Number(r.etoiles)||0} ★</small></span>
      <span class="lbpts">${fmt(r.total)} pts</span>
    </div>`).join("")}</div>`
    : `<div class="note">Personne n’a encore de score${lbFilter!=="Toutes"?" pour "+esc(lbFilter):""}. Joue un niveau pour ouvrir le bal.</div>`)
    + `<p class="small" style="margin-top:14px">Le classement additionne tes meilleurs scores de chaque niveau.</p>`;
}

function drawAgences(){
  const ags = AGENCES.filter(a => a !== "Autre").map(a => {
    const L = LB.rows.filter(r => r.agence === a);
    const moy = L.length ? Math.round(L.reduce((s,r) => s + (Number(r.total)||0), 0) / L.length) : 0;
    return {a, n: L.length, moy, cert: L.filter(r => r.certifie).length};
  }).sort((x,y) => y.moy - x.moy || y.n - x.n);
  const max = Math.max(1, ...ags.map(g => g.moy));
  return ags.map((g,i) => `
    <div class="agrow${g.a===S.agence?" me":""}">
      <span class="rank${i<3 && g.n?" r"+(i+1):""}">${i+1}</span>
      <span style="flex:1;min-width:0"><b style="font-size:15px">${esc(g.a)}</b>
        <small style="display:block;font-size:12px;color:var(--muted)">${g.n} joueur${g.n>1?"s":""} · ${g.cert} certifié${g.cert>1?"s":""}</small>
        <div class="agbar"><span style="width:${Math.round(100*g.moy/max)}%"></span></div></span>
      <span class="lbpts">${fmt(g.moy)} pts</span>
    </div>`).join("") + `<p class="small" style="margin-top:14px">Moyenne des points des joueurs de chaque agence. Plus il y a de joueurs motivés dans ton agence, mieux elle se classe !</p>`;
}

function drawDefi(){
  const head = `<p class="small" style="margin:0 0 12px">Semaine ${DEFI.num} · 10 questions identiques pour tous · seul le premier essai compte · remise à zéro chaque lundi.</p>`;
  if (DLB.state === "init" || DLB.state === "loading") return head + `<div class="note">Chargement…</div>`;
  if (DLB.state === "error") return head + `<div class="note">Le classement du défi n’est pas disponible pour le moment.</div>`;
  const rows = DLB.rows || [];
  return head + (rows.length ? `<div class="lb">${rows.map((r,i)=>`
    <div class="lbrow${r.joueur===ME.id?" me":""}">
      <span class="rank${i<3?" r"+(i+1):""}">${i+1}</span>
      <span class="lbname"><b>${shortName(r)}</b><small>${esc(r.agence||"—")} · ${r.bonnes}/10</small></span>
      <span class="lbpts">${fmt(r.score)} pts</span>
    </div>`).join("")}</div>` : `<div class="note">Personne n’a encore relevé le défi cette semaine. Sois le premier !</div>`)
  + `<div style="height:14px"></div><button class="btn btn-main" id="defiFromLb">${DEFI.mine ? "Rejouer le défi (hors classement)" : "Relever le défi"}</button>`;
}
document.addEventListener("click", e => { if (e.target && e.target.id === "defiFromLb") startDefi(); });

if ($app.querySelector(".home")) window.home();
