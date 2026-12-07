/* ---------- Étape 5 : repères de progression ---------- */
(function(){
  const st = document.createElement("style");
  st.textContent = `
  .reperes{display:flex;flex-wrap:nowrap;gap:6px;margin:-4px 0 14px;overflow-x:auto;scrollbar-width:none}
  .reperes::-webkit-scrollbar{display:none}
  .reperes button{flex:none;display:inline-flex;align-items:center;gap:4px;background:var(--surface);border-radius:999px;padding:6px 10px;font-weight:800;font-size:13px;color:var(--text);white-space:nowrap}
  .reperes .rep-flamme{flex:none;display:inline-flex;align-items:center;gap:4px;background:var(--surface);border-radius:999px;padding:6px 10px;font-weight:800;font-size:13px;color:var(--text);white-space:nowrap;cursor:default}
  .reperes .rep-flamme small{font-weight:600;color:var(--muted);font-size:12px}
  .reperes button small{font-weight:600;color:var(--muted);font-size:12px}
  .action-jour{display:block;width:100%;text-align:left;border-radius:22px;padding:18px;margin:0 0 16px;background:#C77660;color:#fff;box-shadow:0 5px 0 #A65E4A}
  .action-jour .lbl{font-size:12px;font-weight:800;letter-spacing:2px;text-transform:uppercase;opacity:.85}
  .action-jour h3{font-size:21px;font-weight:800;margin:6px 0 4px;line-height:1.2}
  .action-jour p{margin:0 0 14px;font-size:14px;opacity:.92}
  .action-jour .cta{display:inline-flex;align-items:center;gap:8px;background:#fff;color:#C77660;font-weight:800;border-radius:999px;padding:10px 18px;font-size:15px}
  .action-jour.fini{background:var(--sauge);box-shadow:0 5px 0 #477373}
  .action-jour.fini .cta{color:var(--sauge)}
  .vers-cert{margin:6px 0 0;font-weight:700;font-size:14px;color:var(--terra)}`;
  document.head.appendChild(st);
})();

const niveauxReussis = () => NIV_CERT.filter(n => S.prog[n] && S.prog[n].stars > 0).length;
const RANG = {txt: "", t: 0};
async function chargerRang(){
  if (!sb || !ME || !AGENCES.includes(S.agence) || S.agence === "Autre") return;
  if (Date.now() - RANG.t < 120000) return;
  const {data} = await sb.from("joueurs").select("id,total").eq("agence", S.agence).order("total", {ascending: false}).limit(500);
  if (!data) return;
  const i = data.findIndex(j => j.id === ME.id);
  RANG.txt = i >= 0 ? `${i + 1}${i === 0 ? "er" : "e"} ${S.agence}` : "";
  RANG.t = Date.now();
  const b = document.getElementById("repRang"); if (b && RANG.txt) { b.style.display = ""; b.innerHTML = `🏅 ${RANG.txt}`; }
}

/* La prochaine chose à faire, choisie pour le joueur */
function actionDuJour(){
  if (!faitAujourdhui()) {
    const due = aRevoir().length;
    return {t: "Tes questions du jour", p: `${due ? `${due} question${due > 1 ? "s" : ""} à revoir · ` : ""}2 minutes pour garder ta série 🔥`, go: lancerJour, cta: "Jouer"};
  }
  const n = NIV_CERT.find(k => !(S.prog[k] && S.prog[k].stars > 0) && unlocked(k));
  if (n) {
    const lv = LEVELS[n - 1];
    return {t: `Niveau ${n} · ${lv.t}`, p: `${niveauxReussis()}/8 vers ton certificat Expert agencement`, go: () => { ACAD.inMod = true; ACAD.mod = "agencement"; start(n, "jeu"); }, cta: "Commencer"};
  }
  if (!(S.prog[NIV_BONUS] && S.prog[NIV_BONUS].stars > 0)) return {t: "Bonus · Le bon conseil", p: "8 mises en situation client pour finir l’Agencement", go: () => { ACAD.inMod = true; ACAD.mod = "agencement"; start(NIV_BONUS, "jeu"); }, cta: "Commencer"};
  if (!maitre()) return {t: "Pour les experts", p: "Normes, marquages, feu : deviens Maître panneautier", go: () => { ACAD.inMod = true; ACAD.mod = "agencement"; start(NIV_EXPERT, "jeu"); }, cta: "Commencer"};
  const g = typeof prochaineGamme === "function" && prochaineGamme();
  if (g) return {t: `Gamme ${g.lab} · ${g.t}`, p: "La gamme agencement · hors certificat", go: () => { ACAD.inMod = true; ACAD.mod = "agencement"; start(g.n, "jeu"); }, cta: "Commencer"};
  const m = LEVELS.find(l => l.mod && !(S.prog[l.n] && S.prog[l.n].stars > 0) && unlocked(l.n));
  if (m) return {t: `${MODULES[m.mod].nom} · ${m.t}`, p: `${MODULES[m.mod].sous} · niveau ${m.lab}`, go: () => { ACAD.inMod = true; ACAD.mod = m.mod; start(m.n, "jeu"); }, cta: "Commencer"};
  if (ME && !DEFI.mine) return {t: `Défi de la semaine ${DEFI.num}`, p: "10 questions, les mêmes pour tout le monde", go: startDefi, cta: "Relever le défi"};
  return {t: "Tout est fait pour aujourd’hui, bravo !", p: "Envie de plus ? Défie un collègue en direct.", go: () => duelHub(), cta: "Lancer un duel", fini: true};
}

const _acadR5 = academie;
academie = function(){
  _acadR5();
  const bar = $app.querySelector(".topbar"); if (!bar) return;
  // 1. Repères
  const nr = niveauxReussis(), n = serieActive();
  bar.insertAdjacentHTML("afterend", `<div class="reperes">
    <button id="repPts">⭐ ${fmt(totalPts())} <small>pts</small></button>
    <button id="repRang" style="${RANG.txt ? "" : "display:none"}">🏅 ${RANG.txt}</button>
    ${n ? `<button id="repSerie" title="Série de ${n} jour${n > 1 ? "s" : ""} d’affilée">🔥 ${n} <small>j</small></button>` : ""}
    <button id="repCert">🎓 ${maitre() ? "Maître panneautier" : certified() ? "Certifié" : `${nr}/8`}</button>
  </div>`);
  const on = (id, f) => { const e = document.getElementById(id); if (e) e.onclick = f; };
  on("repPts", () => profile()); on("repCert", () => profile()); on("repRang", () => leaderboard()); on("repSerie", () => lancerJour());
  chargerRang();
  // 2. Action du jour, juste sous la barre d’onglets
  const a = actionDuJour(), nav = $app.querySelector(".nav3");
  if (nav) {
    nav.insertAdjacentHTML("afterend", `<button class="action-jour${a.fini ? " fini" : ""}" id="actionJour">
      <span class="lbl">Ton action du jour</span><h3>${esc(a.t)}</h3><p>${esc(a.p)}</p><span class="cta">${a.cta} →</span></button>`);
    document.getElementById("actionJour").onclick = a.go;
  }
  // 3. Carte Agencement : les vrais niveaux
  const sf = $app.querySelector('.fam.big[data-fam="agencement"] .sf');
  if (sf) sf.textContent = LEVELS.filter(l => !l.bonus && l.n <= 10).map(l => `${l.n}. ${l.t}`).join(" · ") + " · Bonus : Le bon conseil";
};

/* Fin de niveau : la distance au certificat */
const _eR5 = window.end;
window.end = function(){
  const lvR = G && LEVELS[G.n - 1], horsCert = !!(lvR && (lvR.mod || lvR.gamme));
  const niv = G && G.mode === "jeu" && !G.defi && !G.duel && !G.jour && (G.n <= 8 || horsCert) ? G.n : 0;
  const r = _eR5();
  if (niv) {
    const after = $app.querySelector(".end .stat") || $app.querySelector(".end .score");
    const txt = horsCert ? "Progression du module" : certified() ? "🎓 Certificat Expert agencement obtenu !" : `🎓 ${niveauxReussis()}/8 vers ton certificat Expert agencement`;
    if (after) after.insertAdjacentHTML("afterend", `<p class="vers-cert">${txt}</p>`);
  }
  return r;
};

/* Les confettis s’arrêtent aussi au changement d’écran */
const _confR5 = confetti;
confetti = function(){ const c = document.getElementById("confetti"); if (c) c.style.visibility = ""; return _confR5.apply(this, arguments); };
new MutationObserver(muts => {
  if (!muts.some(m => m.removedNodes.length) || $app.querySelector(".end")) return;
  const c = document.getElementById("confetti"); if (c) c.style.visibility = "hidden";
}).observe($app, {childList: true});

if (document.querySelector(".fams")) academie();
