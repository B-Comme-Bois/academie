/* ---------- Redesign : la fin de niveau (maquette validée) ---------- */
(function(){
  const st = document.createElement("style");
  st.textContent = `
  .fin-bosco{width:100%;height:190px;background:var(--poussin);border-radius:26px;display:flex;justify-content:center;align-items:flex-end;overflow:hidden;margin:0 0 10px}
  .fin-bosco img{height:182px;width:auto;object-fit:contain}
  .fin-cert{width:100%;box-sizing:border-box;background:var(--surface);border-radius:18px;padding:12px 14px;display:flex;flex-direction:column;gap:8px;margin:8px 0 0;text-align:left}
  .fin-cert .l{display:flex;justify-content:space-between;align-items:center;font-size:15px;font-weight:800}
  .fin-cert .cases{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}
  .fin-cert .cases span{height:10px;border-radius:5px;background:var(--line)}
  .fin-cert .cases span.ok{background:#C77660}
  .fin-badges{width:100%;box-sizing:border-box;display:flex;align-items:center;gap:12px;background:var(--surface);border-radius:18px;padding:10px 14px;margin:8px 0 0;color:var(--text);text-align:left}
  .fin-badges .pile{display:flex}
  .fin-badges .pile span{width:34px;height:34px;border-radius:50%;background:var(--jaune);border:2px solid var(--surface);display:grid;place-items:center;font-size:17px;margin-left:-10px}
  .fin-badges .pile span:first-child{margin-left:0}
  .fin-badges b{flex:1;font-size:15px}
  .fin-badges .voir{font-size:14px;font-weight:700}
  .fin-liste{width:100%;display:none}
  .fin-liste.ouverte{display:block}`;
  document.head.appendChild(st);
})();

const ICO_CHAPEAU = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/></svg>`;

const _eCF = window.end;
window.end = function(){
  const r = _eCF();
  const fin = $app.querySelector(".end"); if (!fin || !fin.querySelector(".big-stars") || fin.querySelector(".fin-bosco")) return r;
  const h = fin.querySelector("h2"), reussi = h && !/manquait|Presque/.test(h.textContent);
  // 1. Bosco célèbre (ou encourage)
  if (h) h.insertAdjacentHTML("beforebegin", `<div class="fin-bosco">${imgSure(reussi ? IMG.boscoChampagne : IMG.boscoSourire, reussi ? "Bosco lève sa coupe pour fêter le niveau" : "Bosco t’encourage à retenter", "")}</div>`);
  // 2. La progression vers le certificat, en cases
  const vc = fin.querySelector(".vers-cert");
  const lvF = G && LEVELS[G.n - 1];
  if (vc && lvF && (lvF.mod || lvF.gamme)) {
    // Niveau hors certificat : la progression du module, pas « x/8 vers ton certificat »
    const L = lvF.mod ? niveauxDe(lvF.mod) : LEVELS.filter(l => l.gamme), fait = L.filter(l => S.prog[l.n] && S.prog[l.n].stars > 0).length;
    const nomM = lvF.mod ? MODULES[lvF.mod].nom : "la gamme agencement";
    vc.outerHTML = `<div class="fin-cert"><span class="l">${fait}/${L.length} niveaux · ${esc(nomM)}</span><span class="cases" role="img" aria-label="${fait} niveaux réussis sur ${L.length}">${L.map((l, i) => `<span class="${i < fait ? "ok" : ""}"></span>`).join("")}</span></div>`;
  } else if (vc) {
    const nr = niveauxReussis();
    vc.outerHTML = `<div class="fin-cert">${certified()
      ? `<span class="l">${maitre() ? "Maître panneautier, chapeau !" : "Certificat Expert agencement obtenu !"}${ICO_CHAPEAU}</span><button class="btn btn-sec" id="finCert">Voir mon certificat</button>`
      : `<span class="l">${nr}/8 vers ton certificat${ICO_CHAPEAU}</span><span class="cases" role="img" aria-label="${nr} niveaux réussis sur 8">${NIV_CERT.map(i => `<span class="${i <= nr ? "ok" : ""}"></span>`).join("")}</span>`}</div>`;
    const fc = document.getElementById("finCert"); if (fc) fc.onclick = () => certificate();
  }
  // 3. Les badges regroupés sur une ligne, dépliables
  const bs = [...fin.querySelectorAll(".newbadge")];
  if (bs.length) {
    const liste = document.createElement("div"); liste.className = "fin-liste"; liste.id = "finListe";
    bs[0].before(liste); bs.forEach(b => liste.appendChild(b));
    const icos = bs.map(b => (b.querySelector(".ico") || {}).textContent || "★").slice(0, 4);
    liste.insertAdjacentHTML("beforebegin", `<button class="fin-badges" id="finBadges" aria-expanded="false" aria-controls="finListe"><span class="pile">${icos.map(i => `<span>${i}</span>`).join("")}</span><b>${bs.length} badge${bs.length > 1 ? "s" : ""} gagné${bs.length > 1 ? "s" : ""}</b><span class="voir">Voir</span></button>`);
    const bt = document.getElementById("finBadges");
    bt.onclick = () => { const o = liste.classList.toggle("ouverte"); bt.setAttribute("aria-expanded", o); bt.querySelector(".voir").textContent = o ? "Masquer" : "Voir"; };
  }
  return r;
};

/* Sur l’écran de fin, Bosco célèbre déjà : la planche « Bravo » ferait doublon */
const _bjCF = bienJoue;
bienJoue = function(gain, mot, sous){
  if (mot === "Bravo" && $app.querySelector(".fin-bosco")) { try { navigator.vibrate && navigator.vibrate([30, 60, 40]); } catch(e) {} return; }
  return _bjCF(gain, mot, sous);
};
