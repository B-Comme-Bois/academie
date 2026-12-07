/* ---------- Redesign : le chemin des niveaux (maquette validée) ---------- */
(function(){
  const st = document.createElement("style");
  st.textContent = `
  .ch-banniere{display:flex;align-items:center;gap:14px;background:#C77660;color:#1D1D1B;border-radius:20px;padding:12px 16px;margin:0 0 8px}
  .ch-banniere b{display:block;font-size:16px;font-weight:800}
  .ch-banniere span span{font-size:14px;font-weight:500}
  .ch-chemin{position:relative;margin:6px auto 0;max-width:440px}
  .ch-chemin svg.trace{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  .ch-noeud{position:absolute;width:72px;height:72px;margin-left:-36px;border-radius:50%;display:grid;place-items:center;font-size:30px;font-weight:800;color:#1D1D1B;z-index:1}
  .ch-noeud.fait{background:var(--jaune);box-shadow:0 5px 0 var(--jaune-d)}
  .ch-noeud.ici{width:84px;height:84px;margin-left:-42px;background:#C77660;box-shadow:0 5px 0 #9E5A47,0 0 0 8px var(--poussin);font-size:34px}
  .ch-noeud.ferme{background:#E6DCD3;cursor:not-allowed}
  .ch-noeud.ouvert{background:var(--surface);box-shadow:inset 0 0 0 3px #C77660,0 5px 0 #E6DCD3;color:var(--text)}
  .ch-sep{position:absolute;left:0;right:0;text-align:center;font-weight:800;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
  .ch-noeud.bonus{background:#1D1D1B}
  .ch-noeud.bonus{outline:2px solid #4D443A;outline-offset:-2px}
  .ch-noeud.expert{color:#FCD415;font-size:26px}
  .ch-noeud.expert svg{color:#C9BEB7}
  .ch-noeud.bonus.fait{box-shadow:0 5px 0 #000}
  .ch-etiq{position:absolute;display:flex;flex-direction:column;gap:2px;z-index:1}
  .ch-etiq b{font-size:14px;font-weight:800;line-height:1.2}
  .ch-etiq small{font-size:13px;color:var(--muted)}
  .ch-etiq .et{font-size:15px;letter-spacing:2px}
  .ch-etiq.ferme b{color:var(--muted)}
  .ch-bulle{background:var(--surface);border-radius:16px;padding:10px 12px;box-shadow:0 6px 18px rgba(29,29,27,.12)}
  .ch-bulle .hand{font-size:22px;line-height:1}
  .ch-bosco{display:flex;align-items:flex-end;justify-content:flex-end;gap:6px;margin:6px auto 0;max-width:440px}
  .ch-bosco .bulle{background:var(--surface);border-radius:14px;padding:8px 10px;font-size:13px;font-weight:700;max-width:150px;margin-bottom:60px}
  .ch-bosco img{width:110px;height:122px;object-fit:contain}
  @media (prefers-reduced-motion:no-preference){ .ch-noeud.ici{animation:chRespire 2.4s ease-in-out infinite} }
  @keyframes chRespire{50%{box-shadow:0 5px 0 #9E5A47,0 0 0 14px var(--poussin)}}`;
  document.head.appendChild(st);
})();

const ICO_OK = `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#1D1D1B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;
const ICO_CADENAS = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#5C534D" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>`;
const ICO_ETOILE = `<svg width="30" height="30" viewBox="0 0 24 24" fill="#FDD400" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z"/></svg>`;

function cheminNiveaux(){
  const mod = (typeof ACAD !== "undefined" && ACAD.mod) || "agencement", liste = niveauxDe(mod);
  const X = [42, 22, 44, 22, 44, 22, 44, 22, 44, 20, 44, 22, 44, 22], PAS = 112, Y0 = 46;
  let y = Y0 - PAS, apresIci = false;
  const aFaire = l => !(S.prog[l.n] && S.prog[l.n].stars > 0) && unlocked(l.n);
  const ici = (liste.filter(l => !l.bonus && !l.expert && !l.gamme).find(aFaire) || liste.filter(l => l.gamme).find(aFaire) || {}).n;
  const nomNiv = l => l.gamme ? "Gamme " + l.lab : (l.lab || l.n);
  const pts = [], noeuds = [];
  liste.forEach((lv, i) => {
    y += PAS + (apresIci ? 40 : 0); apresIci = false;
    if (lv.n === 11) { y += 64; noeuds.push(`<div class="ch-sep" style="top:${y - 118}px">La gamme · hors certificat</div>`); }
    const x = X[i % X.length], p = S.prog[lv.n] || {}, fait = p.stars > 0, ouvert = unlocked(lv.n), lab = nomNiv(lv), court = lv.lab || lv.n;
    const etoiles = `<span class="et">${"★".repeat(p.stars || 0)}<span style="color:var(--line)">${"★".repeat(3 - (p.stars || 0))}</span></span>`;
    pts.push(`${x},${y}`);
    let cls = lv.bonus ? "bonus" : "", contenu = "", etiq = "";
    if (lv.bonus) { cls += fait ? " fait" : ""; contenu = ICO_ETOILE; etiq = `<b>Bonus · ${esc(lv.t)}</b><small>8 cas clients · 4 min</small>${fait ? etoiles : ""}`; }
    else if (lv.expert) { cls = "bonus expert" + (fait ? " fait" : "") + (ouvert ? "" : " ferme"); contenu = ouvert ? "◆" : ICO_CADENAS; etiq = `<b>${esc(lv.t)}</b><small>${fait ? "Tu es Maître panneautier" : ouvert ? "10 questions pour devenir Maître panneautier" : "Obtiens d’abord ton certificat"}</small>${fait ? etoiles : ""}`; }
    else if (fait) { cls = "fait"; contenu = ICO_OK; etiq = `<b>${lab} · ${esc(lv.t)}</b>${etoiles}`; }
    else if (lv.n === ici) { apresIci = true; cls = "ici"; contenu = court; etiq = `<div class="ch-bulle"><span class="hand">C’est ici !</span><b style="display:block;margin-top:4px">${esc(lv.t)}</b><small>10 questions · 3 min</small></div>`; }
    else if (ouvert) { cls = "ouvert"; contenu = court; etiq = `<b>${lab} · ${esc(lv.t)}</b><small>${esc(lv.d)}</small>`; }
    else { cls = "ferme"; contenu = ICO_CADENAS; etiq = `<b>${lab} · ${esc(lv.t)}</b><small>Réussis d’abord le niveau ${nomNiv(liste[i - 1] || lv)}</small>`; }
    const r = cls.includes("ici") ? 42 : 36;
    noeuds.push(`<button class="ch-noeud ${cls}" data-l="${lv.n}" style="left:${x}%;top:${y - r}px" aria-label="Niveau ${lab} : ${esc(lv.t)}${ouvert ? "" : " (verrouillé)"}" ${ouvert ? "" : 'aria-disabled="true"'}>${contenu}</button>
      <div class="ch-etiq ${ouvert ? "" : "ferme"}" style="left:calc(${x}% + ${r + 12}px);top:${y - (cls.includes("ici") ? 40 : 22)}px;width:calc(${100 - x}% - ${r + 14}px)">${etiq}</div>`);
  });
  const H = y + 50;
  return `<div class="ch-chemin" style="height:${H}px">
    <svg class="trace" viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts.join(" ")}" fill="none" stroke="#C9BEB7" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>
    ${noeuds.join("")}</div>`;
}

const _mapCN = window.map;
window.map = function(mode){
  _mapCN(mode);
  if (mode !== "jeu") return;
  const carte = $app.querySelector(".map"); if (!carte) return;
  const nr = niveauxReussis(), reste = 8 - nr;
  const tousAg = niveauxDe("agencement"), faitAg = tousAg.filter(l => S.prog[l.n] && S.prog[l.n].stars > 0).length;
  const gammeReste = tousAg.filter(l => l.gamme && !(S.prog[l.n] && S.prog[l.n].stars > 0)).length;
  const gTxt = `${gammeReste} niveau${gammeReste > 1 ? "x" : ""} de gamme`;
  const titre = maitre() ? (gammeReste ? "Maître panneautier !" : "Agencement terminé, bravo !") : certified() ? "Certificat obtenu, bravo !" : "Ton chemin vers le certificat";
  const sous = maitre() ? (gammeReste ? `Il te reste ${gTxt} à découvrir` : "Tu as le grade le plus élevé de l’Agencement")
    : certified() ? `Il reste le module Pour les experts${gammeReste ? ` et ${gTxt}` : ""}`
    : `Encore ${reste} niveau${reste > 1 ? "x" : ""} pour devenir Expert agencement`;
  const bulle = maitre() ? (gammeReste ? "Maître panneautier ! La gamme t’attend en bas du chemin." : "Maître panneautier, rien que ça !") : certified() ? "Tu es Expert agencement, chapeau !" : reste === 8 ? "Allez, on commence par le niveau 1 !" : `Plus que ${reste} niveau${reste > 1 ? "x" : ""}, tu y es presque !`;
  carte.outerHTML = `
  <div class="ch-banniere">${anneau(faitAg, tousAg.length, "#1D1D1B")}<span><b>${titre}</b><span>${sous}</span></span></div>
  ${cheminNiveaux()}
  <div class="ch-bosco"><span class="bulle">${bulle}</span>${imgSure(IMG.boscoSourire, "Bosco, la mascotte B comme bois", "")}</div>`;
  const ban = $app.querySelector(".ch-banniere svg text"); if (ban) ban.setAttribute("fill", "#1D1D1B");
  $app.querySelectorAll(".ch-noeud").forEach(b => b.onclick = () => {
    const n = +b.dataset.l;
    if (!unlocked(n)) { b.animate && b.animate([{transform: "translateX(-5px)"}, {transform: "translateX(5px)"}, {transform: "none"}], {duration: 250}); return; }
    start(n, "jeu");
  });
};

/* Les modules à part (B’CONFIG, Nos services) : même chemin, avec leur propre bannière */
const _mapMod = window.map;
window.map = function(mode){
  _mapMod(mode);
  if (mode !== "jeu") return;
  const mod = (typeof ACAD !== "undefined" && ACAD.mod) || "agencement"; if (mod === "agencement") return;
  const M = MODULES[mod], L = niveauxDe(mod), fait = L.filter(l => S.prog[l.n] && S.prog[l.n].stars > 0).length;
  const ban = $app.querySelector(".ch-banniere");
  if (ban) { ban.innerHTML = `${anneau(fait, L.length, "#1D1D1B")}<span><b>${esc(M.nom)}</b><span>${esc(M.acc)}</span></span>`; const t = ban.querySelector("svg text"); if (t) t.setAttribute("fill", "#1D1D1B"); }
  const bu = $app.querySelector(".ch-bosco .bulle"); if (bu) bu.textContent = fait === L.length ? "Module terminé, bravo !" : `${L.length} niveaux, et tu sais tout présenter !`;
};
