/* ---------- Redesign : l’accueil de l’académie (maquette validée) ---------- */
(function(){
  const st = document.createElement("style");
  st.textContent = `
  .ac-tete{display:flex;align-items:center;gap:12px}
  .ac-tete .lg{width:46px;height:46px;object-fit:contain;background:#fff;border-radius:50%;padding:3px;box-sizing:border-box;flex:none}
  .ac-tete .nom{display:flex;flex-direction:column;flex:1;min-width:0}
  .ac-tete .nom small{font-size:13px;font-weight:600;color:var(--muted)}
  .ac-tete .nom h2{margin:0}
  html .action-jour{position:relative;overflow:hidden;padding-right:150px;min-height:180px}
  html .action-jour .bosco{position:absolute;right:-6px;bottom:-4px;width:132px;height:150px;object-fit:contain;pointer-events:none}
  .ac-h{font-size:18px;font-weight:800;margin:20px 0 10px}
  .ac-row{display:flex;align-items:center;gap:14px;width:100%;text-align:left;background:var(--surface);border-radius:20px;padding:14px 14px 14px 16px;margin:0 0 12px;color:var(--text)}
  .ac-row .tx{display:flex;flex-direction:column;flex:1;min-width:0;gap:2px}
  .ac-row .tx b{font-size:18px;font-weight:800}
  .ac-row .tx span{font-size:14px;font-weight:600}
  .ac-row .tx small{font-size:13px;color:var(--muted)}
  .ac-row.mod{border-top:6px solid var(--fc)}
  .ac-row .pic{width:44px;height:44px;border-radius:14px;background:var(--poussin);display:grid;place-items:center;flex:none}
  .ac-row .defi-info{display:block;font-size:13px;color:var(--muted);font-weight:600}
  .ac-row .cert{background:var(--jaune);color:#1D1D1B;border-radius:999px;padding:2px 8px;font-size:12px;font-weight:800;align-self:flex-start;margin-top:4px}
  .ac-row .cert.vers{background:var(--bg);color:var(--text)}
  .avenir-h{font-size:13px !important;font-weight:700 !important;color:var(--muted) !important;margin:6px 0 8px !important}
  html .av{background:var(--surface);box-shadow:none;padding:6px 11px;font-size:13px;gap:6px}
  html .av .dot{width:10px;height:10px;border-radius:50%;background:var(--fc);flex:none}
  @media (min-width:900px){ html .action-jour{min-height:170px} }`;
  document.head.appendChild(st);
})();

const CHEVRON = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>`;
const anneau = (n, sur, coul) => {
  const r = 26, c = 2 * Math.PI * r, part = c * n / sur;
  return `<svg width="64" height="64" viewBox="0 0 64 64" role="img" aria-label="${n} sur ${sur}" style="flex:none"><circle cx="32" cy="32" r="${r}" fill="none" stroke="var(--bg)" stroke-width="8"/><circle cx="32" cy="32" r="${r}" fill="none" stroke="${coul}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${part.toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle" font-family="Jost, sans-serif" font-size="16" font-weight="800" fill="currentColor">${n}/${sur}</text></svg>`;
};
/* L’Agencement compte tous ses niveaux : les 8 du certificat, le bonus, les experts et la gamme */
const reussiNiv = n => !!(S.prog[n] && S.prog[n].stars > 0);
const prochaineGamme = () => LEVELS.find(l => l.gamme && !reussiNiv(l.n) && unlocked(l.n));
function prochainNiveau(){
  const n = NIV_CERT.find(k => !(S.prog[k] && S.prog[k].stars > 0) && unlocked(k));
  if (n) return {txt: `Suivant : ${LEVELS[n - 1].t}`, meta: `Niveau ${n} · 10 questions · 3 min`};
  if (!(S.prog[NIV_BONUS] && S.prog[NIV_BONUS].stars > 0)) return {txt: "Suivant : le bonus Le bon conseil", meta: "8 mises en situation client · 4 min"};
  if (!maitre()) return {txt: "Suivant : le module Pour les experts", meta: "Pour devenir Maître panneautier"};
  const g = prochaineGamme();
  if (g) return {txt: `Suivant : Gamme ${g.lab} · ${g.t}`, meta: "La gamme · 10 questions · hors certificat"};
  return {txt: "Tout est réussi, bravo !", meta: "Rejoue pour améliorer tes étoiles"};
}

const _acadCA = academie;
academie = function(){
  _acadCA();
  // 1. En-tête : logo, « L’académie », prénom manuscrit
  const bar = $app.querySelector(".topbar"), h = bar && bar.querySelector("h2");
  if (bar && h && !bar.querySelector(".ac-tete")) {
    const tete = document.createElement("div"); tete.className = "ac-tete";
    tete.innerHTML = `<img class="lg" src="${IMG.logo}" alt="B comme bois"><span class="nom"><small>L’académie</small></span>`;
    tete.querySelector(".nom").appendChild(h);
    bar.prepend(tete); tete.style.flex = "1";
  }
  // 2. Action du jour avec Bosco, puis les onglets dessous
  const action = document.getElementById("actionJour"), nav = $app.querySelector(".nav3");
  if (action) {
    if (!action.querySelector(".bosco")) action.insertAdjacentHTML("beforeend", imgSure(IMG.boscoAssis, "", "bosco"));
    const p = action.querySelector("p"); if (p && action.querySelector("h3").textContent.includes("questions du jour") && !/min/.test(p.textContent)) p.textContent = "2 min · " + p.textContent;
    if (nav) action.after(nav);
  }
  // 3. Les questions du jour sont dans l’action du jour et la flamme : la case en double disparaît
  const duo = $app.querySelector(".duo"), defiAncien = document.getElementById("defiGo");
  if (duo) duo.remove(); else if (defiAncien) defiAncien.remove();
  // 4. Mes formations : la carte Agencement avec son anneau
  const fams = $app.querySelector(".fams");
  if (fams && nav) {
    const f = FAMILLES.find(x => x.dispo), nr = niveauxReussis(), suiv = prochainNiveau();
    const tousAg = niveauxDe("agencement"), faitAg = tousAg.filter(l => reussiNiv(l.n)).length;
    fams.insertAdjacentHTML("beforebegin", `<h3 class="ac-h">Mes formations</h3>`);
    fams.innerHTML = `<button class="ac-row mod" id="famAgencement" style="--fc:${f.c}">
      ${anneau(faitAg, tousAg.length, f.c)}
      <span class="tx"><b>${esc(f.nom)}</b><span>${esc(suiv.txt)}</span><small>${esc(suiv.meta)}</small>${certified() ? `<span class="cert">🎓 Certifié</span>` : `<span class="cert vers">🎓 Certificat ${nr}/${NIV_CERT.length}</span>`}</span>
      ${CHEVRON}</button>
      ${["bconfig", "services", "libre-service", "terrasse", "bardage", "charpente"].map(m => { const M = MODULES[m], L = niveauxDe(m), fait = L.filter(l => S.prog[l.n] && S.prog[l.n].stars > 0).length;
        return `<button class="ac-row mod" data-mod="${m}" style="--fc:${M.c}">
      ${anneau(fait, L.length, M.c)}
      <span class="tx"><b>${esc(M.nom)}</b><span>${esc(M.sous)}</span><small>${L.length} niveaux · 10 questions chacun</small></span>
      ${CHEVRON}</button>`; }).join("")}
      <button class="ac-row" id="defiGo">
      <span class="pic"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1D1D1B" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="#1D1D1B"/></svg></span>
      <span class="tx"><b style="font-size:16px">Défi ${esc(DEFI.num)}</b><p style="margin:0"><small>${DEFI.mine ? esc(defiStatus()) : "10 questions · 4 min · seul le premier essai compte"}</small></p></span>
      ${CHEVRON}</button>`;
    document.getElementById("famAgencement").onclick = () => { ACAD.inMod = true; ACAD.mod = "agencement"; window.map("jeu"); };
    fams.querySelectorAll("[data-mod]").forEach(b => b.onclick = () => { ACAD.inMod = true; ACAD.mod = b.dataset.mod; window.map("jeu"); });
    document.getElementById("defiGo").onclick = startDefi;
    if (typeof majDefiInfo === "function") majDefiInfo();
  }
  // 5. Bientôt dans l’académie : pastilles aux couleurs officielles
  const avh = $app.querySelector(".avenir-h"); if (avh) avh.textContent = "Bientôt dans l’académie";
  $app.querySelectorAll(".av").forEach(b => {
    const f = FAMILLES.find(x => x.id === b.dataset.fam); if (!f) return;
    b.style.setProperty("--fc", f.c);
    const ic = b.querySelector("span[aria-hidden]"); if (ic) ic.outerHTML = `<span class="dot" aria-hidden="true"></span>`;
  });
};

if (document.querySelector(".fams")) academie();
