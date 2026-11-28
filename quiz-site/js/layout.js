/* ---------- Mise en page : Questions du jour + Défi côte à côte, onglet « À plusieurs » ---------- */
(function(){
  const st = document.createElement("style");
  st.textContent = `
  .duo{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:0 0 18px}
  .duo > button{flex-direction:column;align-items:flex-start;justify-content:space-between;margin:0;padding:14px;gap:10px;height:100%;min-height:170px}
  .duo .ico{width:44px!important;height:44px!important;font-size:22px!important;border-radius:13px!important}
  .duo h3{font-size:15px!important;line-height:1.2}
  .duo p{font-size:12px!important;line-height:1.3}
  .duo .go{align-self:stretch;text-align:center;padding:8px 10px!important}
  .nav3 button{position:relative}
  .nav3 .dbadge{top:-6px;right:-4px}
  .fam .fstate{flex-wrap:wrap;row-gap:8px}
  @media (max-width:600px){ .fam.big .go-mod{flex-basis:100%;margin-left:0;text-align:center;padding:9px 14px} }
  @media (min-width:900px){ .duo{gap:16px} .duo > button{min-height:150px} }`;
  document.head.appendChild(st);
})();

const _acadL = academie;
academie = function(){
  _acadL();
  const jour = document.getElementById("jourGo"), defi = document.getElementById("defiGo");
  if (jour && defi) {
    const duo = document.createElement("div"); duo.className = "duo";
    jour.before(duo); duo.append(jour, defi);
  }
  const duel = document.getElementById("duelGo"); if (duel) duel.remove();
  const salle = $app.querySelector(".sallecard"); if (salle) salle.remove();
  const nav = $app.querySelector(".nav3");
  if (nav && !document.getElementById("nEns")) {
    nav.classList.add("nav4");
    nav.insertAdjacentHTML("beforeend", `<button id="nEns"><span>⚔️</span>À plusieurs<span class="dbadge" id="duelBadge" style="display:none">0</span></button>`);
    document.getElementById("nEns").onclick = ensemble;
    if (typeof updateDuelBadge === "function") updateDuelBadge();
  }
};

/* ---------- L’onglet « À plusieurs » : Duels et Quiz en salle ---------- */
function ensemble(){
  stopTimer(); onLB = null; CUR = null;
  $app.innerHTML = `
  <div class="topbar"><button class="icon-btn" id="back" aria-label="Retour">←</button><h2>À plusieurs</h2></div>
  <p class="small" style="margin:-4px 0 16px">Défie un collègue en direct, ou rejoins une session sur grand écran avec un animateur.</p>
  <button class="duelcard" id="duelGo"><span class="ico" aria-hidden="true">⚔️</span>
    <span style="flex:1;min-width:0"><h3>Duel en direct</h3><p>Défie un collègue : mêmes questions, en même temps</p></span>
    <span class="go">Défier</span><span class="dbadge" id="duelBadge" style="display:none">0</span></button>
  <div class="sallecard"><span class="ico" aria-hidden="true">📺</span>
    <span style="flex:1;min-width:0"><h3>Quiz en salle</h3><p>Tous ensemble, sur grand écran, avec un animateur</p></span>
    <span class="acts"><button id="sJoinGo">Rejoindre</button>${ME && ME.anim ? `<button id="sHostGo">Animer</button>` : ""}</span></div>`;
  document.getElementById("back").onclick = () => academie();
  document.getElementById("duelGo").onclick = duelHub;
  document.getElementById("sJoinGo").onclick = salleEntree;
  const hg = document.getElementById("sHostGo"); if (hg) hg.onclick = salleConfig;
  if (typeof updateDuelBadge === "function") updateDuelBadge();
  window.scrollTo(0,0);
}

/* Les écrans Duels et Quiz en salle reviennent à l’onglet « À plusieurs » */
const _dhL = duelHub;
duelHub = function(){ const p = _dhL(); const b = document.getElementById("back"); if (b) b.onclick = ensemble; return p; };
const _seL = salleEntree;
salleEntree = function(){ _seL(); const b = document.getElementById("back"); if (b) b.onclick = ensemble; };

if (document.querySelector(".fams")) academie();
